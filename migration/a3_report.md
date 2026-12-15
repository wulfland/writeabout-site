# A3 report: talks data

Files: `src/data/talks.yaml` (111 entries), `scripts/check-talks.mjs`, `migration/talks_open.md` (35 open items, O-01 to O-35),
this report. devDependency `yaml` added (`package.json`, `package-lock.json`).

Optional fields added beyond the brief: `id` (unique, checked), `event_dates` (ISO range of the whole event, used when the
talk day is unknown and `date` is `YYYY-MM`). City/country are left out for online events and where no source names them.

## Acceptance criteria

1. Source on every entry: pass. `check-talks.mjs` reports "missing source" and exits 1; tested on a copy of the file with one
   `source` line removed (exit 1, "#1 ... missing source"). All 111 entries carry a source.
2. Coverage: pass, table below. Every item of the old /conferences/ page and every dated keynote or session in
   Publication_List.md §5 is an entry id or an open-list id with a reason.
3. No duplicates: pass. The script fails on a repeated (event, date, title) and on a repeated id; it passes.
4. No submitted/in-evaluation/declined event from Events.md: pass. Only row 9 (.NET Developer Conference '26, 24 Nov 2026)
   is used. Exclusions are listed in `talks_open.md` section D.
5. Sorted newest first, check script passes: pass (exit 0; sort key pads missing month/day with 00).
6. Counts and open items: below; open items are `migration/talks_open.md` (35 rows, G1).

## Counts

Entries by year: 2026: 2, 2025: 9, 2024: 12, 2023: 23, 2022: 17, 2021: 9, 2020: 4, 2019: 10, 2018: 7, 2017: 7, 2016: 11 (total 111).
By type: keynote 8, track-keynote 3, talk 63, workshop 22, panel 2, track-chair 6, meetup 7.

| Year | keynote | track-keynote | talk | workshop | panel | track-chair | meetup |
|---|---|---|---|---|---|---|---|
| 2026 | 1 | 0 | 1 | 0 | 0 | 0 | 0 |
| 2025 | 0 | 2 | 3 | 1 | 0 | 3 | 0 |
| 2024 | 2 | 0 | 4 | 4 | 0 | 2 | 0 |
| 2023 | 2 | 1 | 11 | 9 | 0 | 0 | 0 |
| 2022 | 0 | 0 | 7 | 7 | 1 | 0 | 2 |
| 2021 | 0 | 0 | 7 | 0 | 0 | 1 | 1 |
| 2020 | 1 | 0 | 2 | 0 | 1 | 0 | 0 |
| 2019 | 2 | 0 | 8 | 0 | 0 | 0 | 0 |
| 2018 | 0 | 0 | 5 | 0 | 0 | 0 | 2 |
| 2017 | 0 | 0 | 5 | 1 | 0 | 0 | 1 |
| 2016 | 0 | 0 | 10 | 0 | 0 | 0 | 1 |

Confidence: verified and self-reported only (no inferred entries; those are in `talks_open.md`).
Keynotes in yaml: 8 keynote + 3 track-keynote, all from Publication_List.md §5 (the BWI and Málaga keynotes lack titles: O-01, O-02).
The check script warns (does not fail) about three on-site entries without city/country (O-32).

## Corrections applied

- EKON "Zurück in die Zukunft" keynote: EKON 27, Düsseldorf, 6-8 Nov 2023 (`2023-11-ekon-27-zuruck-in-die`, date `2023-11`,
  `event_dates` 2023-11-06/08), not January 2023.
- DevOpsCon Munich 2023 keynote: 6 Dec 2023, Munich (not Berlin).
- KCDC 2023 title resolved by Publication_List.md ("Application security and DevSecOps – end to end", 23 Jun 2023).
- Old page typo "08.-10.08.20022" read as 2022; "7.-10.12.21" as Dec 2021.

## Coverage table A: Publication_List.md §5 (dated keynotes and sessions)

| Source item | Entry id or open id |
|---|---|
| Keynote Xebia, Zurich, 2 Jun 2026 | 2026-06-02-xebia-ai-where-software-delivery |
| Track keynote DDC Cologne 26 Nov 2025 (+ track chair) | 2025-11-26-ddc-cologne-meet-your-new; 2025-11-26-ddc-cologne-track-chair-methodology |
| Track keynote Developer Week Jul 2025 (+ track chair) | 2025-07-developer-week-unlocking-the-power; 2025-07-developer-week-track-chair-devops |
| Keynote EKON 28, 5 Nov 2024 | 2024-11-05-ekon-28-unlocking-the-power |
| Keynote DevOpsCon Berlin 18 Jun 2024 | 2024-06-18-devopscon-berlin-revolutionizing-devops-harnessing |
| Opening keynote Global DevOps Experience Málaga 15 Jun 2024 | O-02 (title missing) |
| Keynote BWI Innovation Day 2024 | O-01 (title and date OPEN) |
| Opening keynote DevOpsCon Munich 6 Dec 2023 | 2023-12-06-devopscon-munich-revolutionizing-devops-harnessing |
| Opening keynote EKON 27 6-8 Nov 2023 | 2023-11-ekon-27-zuruck-in-die |
| Track keynote Developer Week Jun 2023 | 2023-06-developer-week-accelerate-innovation-with |
| Keynote DDC online 25 Nov 2020 | 2020-11-25-ddc-net-zuruck-in-die |
| Opening keynote DevOpsWorld Frankfurt 14 Nov 2019 | 2019-11-14-devopsworld-conference-back-to-the |
| Opening keynote WROC# 29 Mar 2019 | 2019-03-29-wroc-2019-devops-from-0 |
| AI: Agentic DevOps, WeAreDevelopers 9 Jul 2025 (+ chair) | 2025-07-09-wearedevelopers-world-agentic-devops-how; 2025-07-wearedevelopers-world-track-chair-leadership |
| Talks DevOps transformation: Developer Week 4 Jul 2024; DDC 27 Nov 2024; DevOpsCon Munich Dec 2023 | O-04; O-03; O-05 (titles not recorded) |
| DevOpsCon Munich 7 Dec 2022 | 2022-12-07-devopscon-munich-from-application-security |
| IT-Tage Frankfurt Dec 2022 (inferred) | O-19; verified Feb 2023 talk: 2023-02-16-it-tage-developer-security-statt |
| NDC London 25 Jan 2023 | 2023-01-25-ndc-london-from-application-security |
| Developer Week Jun 2023 (Application to Developer Security) | 2023-06-developer-week-from-application-security |
| DevSum Stockholm 25 May 2023 | 2023-05-25-devsum-2023-from-application-security |
| CyberWise / DevOps Pro Europe Vilnius May 2024 (inferred) | O-17 |
| NDC Porto Apr 2022; KCDC Aug 2022 "Application security from start to finish" | 2022-04-ndc-porto-application-security-from; 2022-08-kcdc-application-security-from |
| KCDC 23 Jun 2023; NDC Porto 16 Oct 2024 "... end to end" | 2023-06-23-kcdc-application-security-and; 2024-10-16-ndc-porto-application-security-and |
| Techorama 9 Oct 2024 | 2024-10-09-techorama-security-101-a |
| Vilnius 21 May 2025 + panel | 2025-05-21-devdays-europe-security-101-a; panel: O-18 |
| IT Security Summit Munich 16 May 2022 | 2022-05-16-it-security-sichere-anwendungen-von |
| IT Security Summit Berlin 22 May 2023; EKON 28 Nov 2024 "Sichere Anwendungen und DevSecOps" | 2023-05-22-it-security-sichere-anwendungen-und; 2024-11-ekon-28-sichere-anwendungen-und |
| JAX 10 May 2023 | 2023-05-10-jax-2023-developer-security-statt |
| IT Security Summit Berlin 18 Jun 2024 "Software Supply Chain" | 2024-06-18-it-security-software-supply-chain |
| entwickler.de Security Day 10 Jan 2023 | O-07 |
| BASTA! Spring 23 Feb 2023 "Rugged DevOps" | 2023-02-23-basta-spring-von-devops-zu |
| Online event "Fortifying Cybersecurity ..." 4 Apr 2025 | 2025-04-04-entwickler-de-fortifying-cybersecurity-with |
| DevOpsCon Berlin 13 Jun 2023 "10% Tools ... 90% People" | 2023-06-13-devopscon-berlin-devops-10-tools |
| IT-Beschaffungskonferenz Bern 22 Aug 2023 | O-08 |
| BASTA! Spring 24 Feb 2022 "Besser zusammenarbeiten"; EKON 27 7 Nov 2023 | 2022-02-24-basta-spring-besser-zusammenarbeiten-mit; 2023-11-07-ekon-27-besser-zusammenarbeiten-mit |
| "Accelerate DevOps" GitHub/Azure Meetup Stuttgart 21 Sep 2022; DevOps Vancouver 30 Nov 2022 | 2022-09-21-github-meetup-accelerate-devops-what; 2022-11-30-devops-vancouver-accelerate-devops-what |
| Human Centered DevOps, PM Forum 2018 | 2018-10-pm-forum-human-centered-devops |
| AMA DevOpsCon Berlin 21 Jun 2022 | 2022-06-21-devopscon-berlin-ama-ask-me |
| Microsoft Build 24 May 2022 (two sessions) | 2022-05-24-microsoft-build-devsecops-sicherheit-in; second session O-09 |
| Microsoft Ignite Oct 2022 | O-10 |
| Git for Fun: .NET Day CH May 2019; DeveloperDays Warsaw Oct 2019; BASTA! Frankfurt 2019 | 2019-05-28-net-day-git-for-fun; 2019-10-net-developerdays-git-for-fun; 2019-02-basta-frankfurt-git-for-fun |
| "To Sign or not to sign", Developer Week Jun 2023 | 2023-06-developer-week-to-sign-or |
| "Technische Schulden meistern", BASTA! Mainz Sep 2019 | 2019-09-basta-mainz-technische-schulden-meistern |
| Track chair: Developer Week 2024, 2025; DDC 2024, 2025; WeAreDevelopers 2025 | 2024-07-04-developer-week-track-chair-devops; 2025-07-developer-week-track-chair-devops; 2024-11-27-ddc-cologne-track-chair-tools; 2025-11-26-ddc-cologne-track-chair-methodology; 2025-07-wearedevelopers-world-track-chair-leadership |
| GitHub Bootcamp: DevOpsCon 23 Jun 2022; Developer Week 2022, 2023; BASTA! 25 Sep 2023; EKON 28 | 2022-06-23-devopscon-berlin-github-bootcamp; 2022-07-developer-week-github-bootcamp; 2023-06-developer-week-github-bootcamp; 2023-09-25-basta-herbst-github-bootcamp; 2024-11-ekon-28-from-0-to |
| "From 0 to hero: GitHub Actions kick start": NDC Porto Apr 2022; NDC Oslo 26 May 2023; DevOpsCon 15 Jun 2023 | 2022-04-ndc-porto-from-0-to; 2023-05-26-ndc-oslo-from-0-to; 2023-06-15-devopscon-berlin-from-0-to |
| "Deep Dive into Git": BASTA! 22 Feb 2022; NDC Porto 2022 and 16 Oct 2024; DevOpsCon Munich Dec 2022 (inferred); NDC Oslo 2023; EKON 27; Developer Week Jul 2025 | 2022-02-22-basta-spring-deep-dive-into; 2022-04-ndc-porto-deep-dive-into; 2024-10-16-ndc-porto-deep-dive-into; O-20; 2023-05-ndc-oslo-deep-dive-into; 2023-11-ekon-27-deep-dive-into; 2025-07-developer-week-deep-dive-into |
| GHAS workshops: IT Security Summit 22 May 2023 and 21 Jun 2024; GitHub Day 24 Aug 2023; DevOpsCon 20 Jun 2024 | 2023-05-22-it-security-devsecops-intensivkurs-github; 2024-06-21-it-security-devsecops-intensivkurs-github; 2023-08-24-github-day-devsecops-intensive-course; 2024-06-20-devopscon-berlin-github-advanced-security |
| "Hands-on Code to Cloud", KCDC 2022; "Microservices the cloud-native way", Developer Week Jun 2023 | 2022-08-kcdc-hands-on-code; 2023-06-developer-week-microservices-the-cloud |
| Open: DevOpsCon Munich 2021 | O-06 |
| Open: in-house Infineon, Swisscom, Bühler; internal kick-off 5 Jun 2024 | talks_open.md section B (excluded: internal) |

## Coverage table B: old /conferences/ page (reference snapshot)

| Old page item | Entry id or open id |
|---|---|
| 23.-27.01.2023 NDC London, session, handout | 2023-01-25-ndc-london-from-application-security (slides = handout PDF) |
| 26.-28.09.2022 European Cloud Summit, featured speaker | O-11 (no title) |
| 08.-10.08.2022 KCDC: workshop, session | 2022-08-kcdc-hands-on-code; 2022-08-kcdc-application-security-from |
| 04.-08.07.2022 Developer Week: workshop, session, workshop | 2022-07-developer-week-github-bootcamp; 2022-07-developer-week-sichere-anwendungen-von; 2022-07-developer-week-deep-dive-into |
| 20.-23.06.2022 DevOpsCon Berlin workshop | 2022-06-23-devopscon-berlin-github-bootcamp |
| 24.-26.05.2022 Microsoft Build: Table Topic and Learning Live | O-09 (conflicts with Publication_List.md); DevSecOps talk from PL in 2022-05-24-microsoft-build-devsecops-sicherheit-in |
| 16.-18.05.2022 IT Security Summit Munich | 2022-05-16-it-security-sichere-anwendungen-von |
| 25.-29.04.2022 NDC Porto: session, 2 workshops, handout | 2022-04-ndc-porto-application-security-from (slides = handout post); 2022-04-ndc-porto-deep-dive-into; 2022-04-ndc-porto-from-0-to |
| 21.-25.02.2022 Basta Frankfurt | 2022-02-24-basta-spring-besser-zusammenarbeiten-mit (booth: no entry) |
| 7.-10.12.21 Azure Solution Summit | O-12 (no titles) |
| 7.07.21 DevOps Forum | 2021-07-07-microsoft-devops-devops-security-devsecops |
| 28.6-2.07.2021 Developer Week '21: track host, 3 sessions | 2021-06-developer-week-track-host-devops; 2021-06-developer-week-zuruck-in-die; 2021-06-developer-week-git-verstehen-ein; 2021-06-developer-week-secure-devops-sicherheit |
| 25.02.2021 DevOps Meetup Stuttgart | 2021-02-25-devops-meetup-git-for-fun |
| 19.02.2021 My Coding Zone | 2021-02-19-my-coding-git-for-fun |
| 15.02.2021 DevOps Forum | 2021-02-15-microsoft-devops-why-devops |
| 25.11.2020 DDC 2020 keynote | 2020-11-25-ddc-net-zuruck-in-die |
| 24.09.2020 BASTA! online | 2020-09-24-basta-2020-git-verstehen |
| 9.07.2020 Digital Business Week panel | 2020-07-09-digital-business-devops-in-enterprise |
| 29.06.2020 DWX 2020 | 2020-06-29-developer-week-kulturwandel |
| 25.04.2020 Global Azure Stuttgart | O-13 (no session) |
| 14.11.2019 DevOpsWorld keynote | 2019-11-14-devopsworld-conference-back-to-the |
| 23.-25.10.2019 .NET DeveloperDays | 2019-10-net-developerdays-git-for-fun |
| 24.-26.09.2019 BASTA! Mainz | 2019-09-basta-mainz-technische-schulden-meistern |
| 30.06.2019 Azure Camp: 2 sessions | 2019-06-30-azure-camp-git-for-fun; 2019-06-30-azure-camp-devops-from-0 |
| 24.-27.06.2019 Developer Week | 2019-06-developer-week-technical-debt-with |
| 28.05.2019 .NET Day Switzerland | 2019-05-28-net-day-git-for-fun |
| 29.03.2019 WROC# keynote | 2019-03-29-wroc-2019-devops-from-0 (video Y-tXZPCoKt4) |
| 26.-28.02.2019 Basta Frankfurt: 2 sessions | 2019-02-basta-frankfurt-git-for-fun; 2019-02-basta-frankfurt-das-karriere-zen |
| 23.-24.10.2018 PM Forum | 2018-10-pm-forum-human-centered-devops |
| 17.10.2018 Azure DevOps (Azure Meetup Stuttgart) | 2018-10-17-azure-meetup-azure-devops |
| 18.-19.09.2018 Developer Days Warsaw: 2 talks | 2018-09-net-developerdays-from-0-to; 2018-09-net-developerdays-continuous-delivery-with |
| 25.-28.06.2018 Developer Week | 2018-06-developer-week-das-karriere-zen |
| 20.-21.06.2018 Clean Code Days | 2018-06-clean-code-clean-code-is |
| 16.06.2018 Global DevOps Bootcamp Cologne | excluded: organiser (talks_open.md C) |
| 17.04.2018 Azure Meetup Hamburg | 2018-04-17-azure-meetup-asp-net-core |
| 25.-29.09.2017 BASTA! Mainz | 2017-09-basta-mainz-feature-flags-in |
| 04.07.2017 Azure Meetup Stuttgart | 2017-07-04-azure-meetup-asp-net-core |
| 26.-29.06.2017 Developer Week: session, session + workshop | 2017-06-developer-week-continuous-delivery-with; 2017-06-developer-week-asp-net-core; see O-16 |
| 24.06.2017 Azure Saturday | 2017-06-24-azure-saturday-continuous-delivery-with |
| 17.06.2017 Global DevOps Bootcamp Munich | excluded: helper (talks_open.md C) |
| 21.-22.06.2017 Clean Code Days | 2017-06-clean-code-clean-code-und |
| 23.03.2017 connect.IT | 2017-03-23-connect-it-devops-on-the |
| 06.-08.12.2016 Technical Summit | 2016-12-technical-summit-entwurf-und-bereitstellung |
| 15.-18.11.2016 Manage Agile | 2016-11-manage-agile-der-agile-festpreis |
| 14.11.2016 ScrumTisch Stuttgart | 2016-11-14-45-scrumtisch-agil-mit-devops |
| 19.-23.09.2016 BASTA! Mainz | 2016-09-basta-mainz-entwurf-und-bereitstellung |
| 20.-23.06.2016 Developer Week | 2016-06-developer-week-entwurf-und-bereitstellung |
| 13.-14.04.2016 ALM Days (Channel 9) | 2016-04-13-alm-days-der-agile-festpreis |
| 11.4.2016 .NET User Group: 2 sessions | 2016-04-11-net-user-entwurf-und-bereitstellung; 2016-04-11-net-user-entwicklung-von-powershell |
| TechTalk ALM Series episodes 64, 65, 66 (2/2/2016) | 2016-02-02-microsoft-techtalk-alm-series-professionelles; ...-alm-series-build; ...-alm-series-releasemanagement |

Extra entries beyond the two lists (from entwickler.de cards, MVP portal, Online_Talks_Teaching.md): EKON 28 workshop (covered above),
dotnetMÁLAGA 2021 "Entendamos Git" (es, 2021-09-dotnetm-laga-entendamos-git), DevOpsCon Berlin 2024 and EKON etc. as listed in table A.

## Events.md

Row 9 only: `2026-11-24-net-developer-meet-your-new`. All other rows (submitted, in evaluation, declined, watch, research, open,
closed) are excluded; see `talks_open.md` D.
