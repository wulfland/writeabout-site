# A7 verification report

Base: https://writeabout.kaufmannm.workers.dev (preview of the deployed site; to run on https://writeabout.net)
Build: `npm run build` (astro build + pagefind), dist/ with 359 HTML files. Date: 2026-12-15. Node 22.

## Summary

| Check | Acceptance criterion | Result | Failures |
|---|---|---|---|
| A | 144/144 posts return 200 at exact old URL; no-slash variant gives one 301 to it | PASS: 144/144 posts 200 (exact URL); 144/144 no-slash variants give a single 301 to the slash URL | 0 |
| B | All old sitemap URLs: 200, or one 301 to a 200 page; zero 404 | PASS: 800/800 rows of migration/urls.csv: 328 x 200, 472 x 301 (each target answers 200), 0 x 404 | 0 |
| C | ?p=ID for all 144 IDs: one 301 to the right post | PASS: 144/144 unique IDs, one 301 each to the matching post, which answers 200 | 0 |
| D | Zero broken internal links, zero missing images | FAIL: 6 broken internal links on 4 pages (see below); images PASS: 639 `<img>` refs (486 unique) under /wp-content/ or /images/, 0 missing or empty. The 359 `/feed/` links are Worker-served, not a broken link | 6 |
| E | No WordPress references outside the allowed list | FAIL: 0 occurrences of wordpress.com or wp.com; `mkaufmannblog` found on 12 HTML pages (21 matches incl. 1 in feed/index.xml) | 12 pages |

Overall: A, B, C pass. D and E fail on the items listed below. External links are report-only: 481 of 563 OK, 82 broken.

## Failures

### D. Broken internal links (6 links, 4 pages)

Each path below returns 404 on the preview (checked with curl).

- /2019/04/18/use-pull-request-decoration-in-azure-devops-with-sonarcloud/ : `href="/mentions/mkaufmannblog/"` (404)
- /2023/08/01/integrating-sonarcloud-with-azure-devops/ : `href="/mentions/mkaufmannblog/"` (404)
- /2023/08/01/integrating-sonarcloud-with-azure-devops/ : `href="/2019/04/18/use-pull-request-decoration-in-azure-devops-with-sonarcloud/comment-page-1/#comment-9127"` (404; the `#comment-9127` anchor is ignored by the check)
- /styleguide/ : `href="/tag/github-actions/"` (404)
- /styleguide/sample-post/ : `href="/tag/git-flow/"` (404)
- /styleguide/sample-post/ : `href="/tag/trunk-based-development/"` (404)

Note on /feed/: 359 pages link `/feed/`. The file is dist/feed/index.xml, and the Worker serves it at /feed/ (src/worker.ts, line 35). The check reads only dist/, so these are false positives and are excluded from the 6 above. The live /feed/ returns 200.

### E. WordPress references (not in the allowed list)

`mkaufmannblog` (old WordPress.com handle) on these pages:
- /2013/08/27/fluent-assertions/
- /2014/06/21/spemulators-available-on-nuget/
- /2014/08/23/spemulators-v1-1-0-available/
- /2015/01/07/xsharepointadministration-module-powershell-desired-state-configuration-dsc/
- /2015/06/24/be-careful-with-custom-variable-names-in-release-management/
- /2015/09/02/new-version-of-spemulators-available-on-nuget/
- /2015/11/01/set-assembly-and-app-version-to-a-matching-build-name-in-tfs-2015-or-vso-build-vnext/
- /2016/01/31/sync-your-git-github-fork-upstream-repository-from-within-visual-studio/
- /2016/02/04/missing-files-in-msdeploy-package-when-you-build-app-tfs-sharepoint-o365/
- /2016/03/03/how-to-move-build-definitions-in-tfs-to-other-projects-using-the-rest-api/
- /2019/04/18/use-pull-request-decoration-in-azure-devops-with-sonarcloud/ (`/mentions/mkaufmannblog/` link, `@mkaufmannblog` text)
- /2023/08/01/integrating-sonarcloud-with-azure-devops/ (same two items)

Most of these are comment author names (e.g. `<strong>mkaufmannblog</strong>`). Feed item for the 2019 post also contains the `/mentions/mkaufmannblog/` link. The two `/mentions/` links are the same broken links as in D.

The RSS guid values (`https://writeabout.net/?p=N`) are not counted: they are not WordPress domains. No wordpress.com or wp.com string exists in dist/.

## Check 1: URL parity (migration/verify_report.md)

945 checks, 945 passed, 0 failed. Copied to migration/a7_url_report.md. No HTTP 429 was seen, so no rerun was needed. The original report files are kept.

| type | ok | fail |
|---|---|---|
| post | 144 | 0 |
| page | 4 | 0 |
| category | 35 | 0 |
| tag | 245 | 0 |
| archive-year | 14 | 0 |
| archive-month | 75 | 0 |
| archive-day | 134 | 0 |
| shortlink | 144 | 0 |
| special | 4 | 0 |
| sitemap-other | 1 | 0 |
| post-noslash | 144 | 0 |
| feed-content-type | 1 | 0 |

## Check 2: Internal links (scripts/check-links.mjs)

8919 internal href/src values checked in 359 HTML files: 8037 resolve to files, 13 match a _redirects rule, 0 missing trailing slash. 869 occurrences broken, 365 unique page/link pairs. Of those, 359 are the `/feed/` Worker false positives and 6 are the real failures in D.

## Check 3: Images

639 `<img>` references with src under /wp-content/ or /images/ (486 unique). All exist in dist/ with size > 0.

## Check 4: WordPress leftovers

See E. Allowed (feed guids) excluded. Nothing else under wordpress.com or wp.com.

## Check 5: External links (report only)

563 unique external http/https hrefs from dist/ html (excluding writeabout.net). HEAD first, GET on 4xx/5xx/error, 10 s timeout, 8 parallel. 138 needed GET.

Result: 481 OK (2xx/3xx), 82 not OK: 57 4xx, 2 5xx, 7 timeouts, 16 DNS/TLS/connection errors.

Not OK list (status, URL, first page it appears on):
- 403 http://blogs.msdn.com/b/jimlamb/archive/2010/04/13/configuring-multiple-tfs-build-services-on-one-machine.aspx (on /2011/11/21/tfs-2010-teambuild-fur-sharepoint-und-silverlight-projekte/index.html)
- 404 http://sdrv.ms/10ssEx0 (on /2012/02/25/modeling-requirements-and-software-architecture-in-visual-studio-2010/index.html)
- 410 http://www.dotnetpro.de/articles/onlinearticle4331.aspx (on /2012/12/17/artikel-uber-tdd-mit-sharepoint-2010-in-dotnetpro/index.html)
- 404 http://www.microsoft.com/learning/en/us/mcsd-application-lifecycle-management.aspx (on /2013/03/06/mcsd-is-back/index.html)
- 404 http://www.microsoft.com/learning/en/us/mcsd-web-apps-certification.aspx (on /2013/03/06/mcsd-is-back/index.html)
- 404 http://support.microsoft.com/kb/2835600 (on /2013/06/28/visual-studio-2012-update-3-erhaltlich/index.html)
- 410 http://www.dotnetpro.de/articles/onlinearticle4597.aspx (on /2013/08/13/artikel-uber-tdd-mit-sharepoint-in-dotnetpro/index.html)
- error:ENOTFOUND http://fluentassertions.codeplex.com/documentation (on /2013/08/27/fluent-assertions/index.html)
- 403 https://skydrive.live.com/download?resid=13C408C2A74C02CE!7684 (on /2013/09/23/codegenerierung-aus-modeling-projects-part-3/index.html)
- 404 http://tfs.visualstudio.com/en-us/learn/work-in-sprints.aspx (on /2013/10/30/multitasking-mit-visual-studio-2013-mywork/index.html)
- 404 http://channel9.msdn.com/Series/Visual-Studio-2012-Premium-and-Ultimate-Overview/Visual-Studio-Ultimate-2012-How-to-multi-task-with-My-Work (on /2013/10/30/multitasking-mit-visual-studio-2013-mywork/index.html)
- error:ENOTFOUND http://cksdev.codeplex.com/ (on /2013/12/04/eigene-webservices-in-sharepoint-2010-und-2013-deep-dive/index.html)
- 403 https://skydrive.live.com/download.aspx?cid=13C408C2A74C02CE&resid=13C408C2A74C02CE%218513&authkey=ANbrgpOTbWkzToI (on /2013/12/04/eigene-webservices-in-sharepoint-2010-und-2013-deep-dive/index.html)
- 404 http://blog.entos.at/Lists/Posts/Post.aspx?ID=19 (on /2014/03/05/fosl-not-an-infopath-replacement-but-another-way-of-creating-forms/index.html)
- 403 http://blogs.msdn.com/b/briankel/archive/2013/08/02/visual-studio-2013-application-lifecycle-management-virtual-machine-and-hands-on-labs-demo-scripts.aspx (on /2014/03/24/agile-entwicklung-mit-tfs-2013-und-der-scrum-prozessvorlage-part-1/index.html)
- 404 http://gallery.technet.microsoft.com/scriptcenter/Sync-profile-pictures-from-c6d7608a (on /2014/05/23/import-von-profilbildern-aus-einem-fileshare-direkt-in-den-sharepoint/index.html)
- 403 http://blogs.msdn.com/b/visualstudioalm/archive/2012/11/26/introducing-sharepoint-emulators.aspx (on /2014/06/21/spemulators-auf-nuget-verfgbar/index.html)
- 403 http://www.gartner.com/technology/reprints.do?id=1-20TBOUS&ct=140903&st=sb (on /2014/09/11/gartner-sieht-microsoft-als-einen-der-top-leader-bei-software-testing/index.html)
- 404 https://gallery.technet.microsoft.com/scriptcenter/xSharePointAdministration-176ed7c2 (on /2015/01/07/xsharepointadministration-module-powershell-desired-state-configuration-dsc/index.html)
- 404 https://gallery.technet.microsoft.com/scriptcenter/xDscResourceDesigne-Module-22eddb29 (on /2015/01/07/xsharepointadministration-module-powershell-desired-state-configuration-dsc/index.html)
- 403 https://portal.azure.com/ (on /2015/02/20/add-applicationinsights-to-your-o365-sharepoint-sites/index.html)
- 404 https://github.com/PowerShellOrg/cWebAdministration (on /2015/04/15/use-the-dsc-script-resource-to-change-the-application-pool-identity/index.html)
- 404 https://gallery.technet.microsoft.com/office/xSharePointProvisioning-bc0a83fc (on /2015/04/18/xsharepointprovisioning-module-powershell-desired-state-configuration-dsc/index.html)
- 403 http://blogs.msdn.com/b/powershell/archive/2014/01/31/want-to-secure-credentials-in-windows-powershell-desired-state-configuration.aspx (on /2015/04/18/xsharepointprovisioning-module-powershell-desired-state-configuration-dsc/index.html)
- 404 http://www.microsoft.com/en-us/download/details.aspx?id=40855 (on /2015/04/18/xsharepointprovisioning-module-powershell-desired-state-configuration-dsc/index.html)
- 404 https://virtualevents.blob.core.windows.net/almdays2015/Vortraege/214_DevOps%20fuer%20Sharepoint%20und%20O365.pdf (on /2015/05/06/side-notes-for-sharepoint-and-o365-developers-from-msignite/index.html)
- timeout http://alm-days.de/ (on /2015/05/06/side-notes-for-sharepoint-and-o365-developers-from-msignite/index.html)
- 403 http://blogs.msdn.com/b/visualstudioalm/archive/2013/12/12/configuring-release-management-to-work-across-untrusted.aspx (on /2015/06/01/deploy-to-none-domain-machines-with-visual-studio-release-management-vnext/index.html)
- error:CERT_HAS_EXPIRED https://visualstudiogallery.msdn.microsoft.com/81cdcbeb-7c10-4b3c-8ca6-b23a44777266 (on /2015/07/03/new-version-of-release-explorer-available/index.html)
- 404 http://blogs.msdn.com/b/jrspinella/ (on /2015/07/03/new-version-of-release-explorer-available/index.html)
- 404 https://github.com/wulfland/SPOEmulators/tree/master/src/CSOMSample, (on /2015/08/05/spoemulators-beta-available/index.html)
- 403 http://blogs.msdn.com/b/visualstudioalm/archive/2014/10/10/trigger-release-from-build-with-release-management-for-visual-studio-2013-update-3.aspx (on /2015/10/23/trigger-a-vnext-release-from-build-in-tfs-20132015-on-premise/index.html)
- 404 http://www.codewrecks.com/blog/index.php/2015/10/17/integrating-gitversion-and-gitflow-in-your-vnext-build/ (on /2015/11/01/set-assembly-and-app-version-to-a-matching-build-name-in-tfs-2015-or-vso-build-vnext/index.html)
- 403 http://stackoverflow.com/questions/34497669/how-do-you-checkin-files-as-part-of-the-build-in-visual-studio-team-services (on /2015/11/01/set-assembly-and-app-version-to-a-matching-build-name-in-tfs-2015-or-vso-build-vnext/index.html)
- error:ENOTFOUND http://openlivewriter.org/ (on /2015/12/23/wlw-plugin-for-open-live-writer-olw-available/index.html)
- 404 http://adamdriscoll.github.io/poshtools/ (on /2016/01/01/visual-studio-github-powershell-pester/index.html)
- timeout http://blog.nethouse.se/2015/07/21/build-your-github-repository-with-vso/ (on /2016/01/02/run-pester-tests-in-github-with-vsts-vso-build-badge/index.html)
- timeout http://bentaylor.work/2016/09/visual-studio-online-vso-powershell-pester-invoke-scriptanalyzer-hosted-build-agent/ (on /2016/01/02/run-pester-tests-in-github-with-vsts-vso-build-badge/index.html)
- 403 http://blogs.msdn.com/b/aseemb/archive/2015/08/28/release-management-trial-license-has-expired.aspx (on /2016/01/27/release-management-trial-license-has-expired/index.html)
- 410 https://visualstudio.uservoice.com/forums/330519-team-services/suggestions/10189500-support-the-ability-to-push-git-tags-to-remote (on /2016/01/31/sync-your-git-github-fork-upstream-repository-from-within-visual-studio/index.html)
- 403 http://stackoverflow.com/a/38488448/533460 (on /2016/03/03/how-to-move-build-definitions-in-tfs-to-other-projects-using-the-rest-api/index.html)
- timeout http://alm-days.de/#speakers (on /2016/03/11/alm-days-2016-in-kln/index.html)
- error:ENOTFOUND https://clients.event-team.com/almdays/2016/registration.aspx?TID=20160311 (on /2016/03/11/alm-days-2016-in-kln/index.html)
- error:ENOTFOUND http://www.alegri.eu/ (on /2016/03/11/alm-days-2016-in-kln/index.html)
- timeout http://alm-days.de/#schedule (on /2016/03/11/der-agile-festpreis-mit-scrum-und-prince2/index.html)
- error:ENOTFOUND https://$(webdeploysitename).scm/ (on /2016/03/23/how-to-deploy-sharepoint-apps-with-vsts-release-management/index.html)
- 404 http://www.microsoft.com/en-us/download/details.aspx?displaylang=en&id=11774 (on /2016/04/25/setup-sonarqube-in-azure-vm/index.html)
- error:ECONNREFUSED http://localhost:9000/ (on /2016/04/25/setup-sonarqube-in-azure-vm/index.html)
- timeout http://www.alm-days.de/ (on /2016/05/04/der-agile-festpreis-mit-scrum-und-prince2-2/index.html)
- 404 https://docs.sonarqube.org/plugins/servlet/mobile?contentId=6954799#content/view/6954799 (on /2016/05/16/use-sonarlint-to-work-on-your-technical-debt-in-visual-studio/index.html)
- 404 http://nikcharlebois.com/installing-sharepoint-2016-beta-2-with-powershell-desired-state-configuration-dsc/ (on /2016/05/31/powershell-dsc-sharepoint-xsharepoint/index.html)
- 503 https://www.visualstudio.com/en-us/docs/integrate/api/rm/releases (on /2016/06/17/get-a-list-of-all-releases-in-tfs-or-visual-studio-team-services/index.html)
- error:ENOTFOUND https://testcloud.xamarin.com/ (on /2016/06/29/12-steps-to-get-started-mobile-devops-xamarin-hockeyapp/index.html)
- error:ENOTFOUND https://rink.hockeyapp.net/ (on /2016/06/29/12-steps-to-get-started-mobile-devops-xamarin-hockeyapp/index.html)
- error:ENOTFOUND https://www.hockeyapp.net/apps/ (on /2016/06/29/12-steps-to-get-started-mobile-devops-xamarin-hockeyapp/index.html)
- 404 https://github.com/Microsoft/vsts-tasks/issues/2521 (on /2016/09/02/fix-tfs-vsteam-release-management-error-found-value-abcd-with-no-corresponding-key/index.html)
- timeout https://alm-days.de/ (on /2016/09/19/alm-days-meet-technical-summit/index.html)
- error:ERR_TLS_CERT_ALTNAME_INVALID https://devopsms.com/#featuredPartners (on /2016/11/18/migrate-from-your-on-premise-tfs-to-visual-studio-team-services/index.html)
- 404 https://docs.docker.com/machine/drivers/azure/ (on /2016/11/28/set-up-a-linux-build-agent-for-docker/index.html)
- 404 https://github.com/AutoScout24/FeatureBee (on /2016/12/21/there-is-no-devops-without-feature-flags/index.html)
- 404 https://launchdarkly.com/pricing.html (on /2016/12/21/there-is-no-devops-without-feature-flags/index.html)
- error:ENOTFOUND https://myserver/tfs/DefaultCollection/%5C_git/Proj/%E2%80%99 (on /2017/02/03/git-for-windows-with-tfs-and-ssl-behind-a-proxy/index.html)
- 404 https://datasift.github.io/gitflow/IntroducingGitFlow.html (on /2018/05/04/git-branching-guidance-for-devops-teams/index.html)
- 404 https://www.visualstudio.com/learn/use-git-microsoft/ (on /2018/05/04/git-branching-guidance-for-devops-teams/index.html)
- 403 https://stackoverflow.com/questions/50906497/sonarqube-v-4-3-0-vsts-task-publish-analysis-result-throw-error-could-not-fet (on /2018/09/24/net-core-sonarqube-and-code-coverage/index.html)
- error:ENOTFOUND http://alegrisource.westeurope.cloudapp.azure.com/api/qualitygates/project_status?projectKey=alegri-cockpit20 (on /2018/09/25/fail-your-azure-devops-pipeline-if-sonarqube-quality-gate-fails/index.html)
- error:ENOTFOUND https://api/qualitygates/project_status?projectKey= (on /2018/09/25/fail-your-azure-devops-pipeline-if-sonarqube-quality-gate-fails/index.html)
- 409 http://xx.xxx.xxx.xxx/api/qualitygates/project_status?projectKey=Test (on /2018/09/25/fail-your-azure-devops-pipeline-if-sonarqube-quality-gate-fails/index.html)
- error:ENOTFOUND https://www.devoteam-alegri.eu/ (on /2020/02/17/time-to-say-goodbye/index.html)
- 403 https://www.devoteam.com/ (on /2020/02/17/time-to-say-goodbye/index.html)
- 404 https://github.com/actions/virtual-environments/issues/628 (on /2020/03/25/x509-certificate-signed-by-unknown-authority/index.html)
- 404 https://code.visualstudio.com/remote-tutorials/wsl/getting-started (on /2020/03/30/containerized-development-environments-with-docker-and-visual-studio-code/index.html)
- 502 https://www.sandra-parsick.de/ (on /2021/01/20/git-special-in-javamagazin-2-2021/index.html)
- 403 https://github.com/signup (on /2021/11/01/deploy-to-google-kubernetes-engine-using-github-actions/index.html)
- 404 https://twitter.com/janoschfelde?ref_src=twsrc%5Etfw (on /2022/07/11/developer-week-dwx-nuremberg/index.html)
- 404 https://twitter.com/XpiritDE?ref_src=twsrc%5Etfw (on /2022/07/11/developer-week-dwx-nuremberg/index.html)
- 404 https://twitter.com/Xpiritbv?ref_src=twsrc%5Etfw (on /2022/07/11/developer-week-dwx-nuremberg/index.html)
- 404 https://t.co/uIoALscv4r (on /2023/01/27/speaking-at-ndc-london/index.html)
- 404 https://twitter.com/danielmarbach/status/1618201691534544896?ref_src=twsrc%5Etfw (on /2023/01/27/speaking-at-ndc-london/index.html)
- 403 https://xpirit.com/the-epic-story-of-blinky/ (on /2023/01/30/xpirit-innovation-day-cologne/index.html)
- 403 https://xpirit.com/team/mkaufmann/ (on /2023/08/10/elevate-your-git-security-signing-github-commits-with-1password-in-windows-wsl-and-containers/index.html)
- 403 https://devops.com/dora-2025-faster-but-are-we-any-better/ (on /2026/02/24/stop-counting-keystrokes-why-ai-isnt-making-developers-more-productive-yet-and-how-to-fix-your-measurement/index.html)
