---
title: "PowerShell DSC for SharePoint"
date: "2016-05-31T11:29:37+00:00"
updated: "2016-06-17T09:28:40+00:00"
slug: "powershell-dsc-sharepoint-xsharepoint"
wpId: 940
wpGuid: "https://mkaufmannblog.wordpress.com/?p=940"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["devops","dsc","powershell","sharepoint"]
tags: ["dsc","powershell","sharepoint","sharepointdsc","xsharepoint"]
excerpt: "I stopped the work on my DSC modules for SharePoint (xSharePointAdministration) some time ago because the PowerShell team was working on the xSharePoint module. The module has now reached Version…"
---
I stopped the work on my DSC modules for SharePoint ([xSharePointAdministration](https://github.com/wulfland/xsharepointadministration)) some time ago because the PowerShell team was working on the [xSharePoint](https://github.com/PowerShell/xSharePoint "https://github.com/PowerShell/xSharePoint") module. The module has now reached Version 1.0 and was renamed to SharePointDSC.

The module is already pretty mayor and can be used to deploy SharePoint 2013 and [SharePoint 2016](http://nikcharlebois.com/installing-sharepoint-2016-beta-2-with-powershell-desired-state-configuration-dsc/). It supports PowerShell 4.0 and 5.0. I already started using it in some customer projects.

It’s not yet perfect – but what the PowerShell team does is really “Open Development” and not just “Open source”. I contributed the [xSPFarmSolution resource](https://github.com/PowerShell/xSharePoint/pull/160 "https://github.com/PowerShell/xSharePoint/pull/160"), the [version parameter for the xFeature resource](https://github.com/PowerShell/xSharePoint/pull/181 "https://github.com/PowerShell/xSharePoint/pull/181") and the [xSPWeb resource](https://github.com/PowerShell/xSharePoint/pull/260 "https://github.com/PowerShell/xSharePoint/pull/260") and it was really a great experience. Many thanks to [Brian Farnhill](https://github.com/BrianFarnhill "https://github.com/BrianFarnhill") and [Travis Plunk](https://github.com/TravisEz13 "https://github.com/TravisEz13"). So start using it for future deployments. If you find any bug or need additional resources you get a great support from the community.

If you are new to PowerShell DSC you can watch the [the video from Brian](https://www.youtube.com/watch?v=FeSyWIXLkEk "https://www.youtube.com/watch?v=FeSyWIXLkEk"). It gives you a great introduction in DSC in general, the SharePointDSC module (formally xSharePoint) and how you use it together in Azure.

**Update:** The module was released as Version 1.0 on 6/7/2016. See [this post](/2016/06/17/sharepointdsc-1-0-0-0-released/) for more Details.
