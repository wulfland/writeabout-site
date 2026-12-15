---
title: "SPOEmulators 0.2-pre released on nuget"
date: "2015-08-24T15:43:59+00:00"
updated: "2015-08-24T15:43:59+00:00"
slug: "spoemulators-0-2-pre-released-on-nuget"
wpId: 566
wpGuid: "https://mkaufmannblog.wordpress.com/?p=566"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["alm","o365","sharepoint","tdd"]
tags: ["alm","fakes","nuget","o365","office365","tdd"]
excerpt: "I had no support for Visual Studio 2015 in my first beta. I fixed this and added a pester test script to test the init.ps1. I also notices that there are problems with older versions of SharePoint…"
---
I had no support for Visual Studio 2015 in my first beta. I fixed this and added a pester test script to test the init.ps1.

I also notices that there are problems with older versions of SharePoint on premises. Therefor I created a second nuget package. The original package [SPOEmulators](https://www.nuget.org/packages/SPOEmulators/ "https://www.nuget.org/packages/SPOEmulators/") now uses the dependent package Microsoft.SharePointOnline.CSOM as the source for the CSOM assemblies (version 16). The new package [SPOEmulators (on-premises)](https://www.nuget.org/packages/SPOEmulators15/ "https://www.nuget.org/packages/SPOEmulators15/") directly references the version 15 of the CSOM assemblies.

For details how to use the SPOEmulators refer to the readme on [github.com](https://github.com/wulfland/SPOEmulators "https://github.com/wulfland/SPOEmulators") or to my original [post here](/2015/08/05/spoemulators-beta-available/ "http://writeabout.net/2015/08/05/spoemulators-beta-available/").
