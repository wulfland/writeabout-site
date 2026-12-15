---
title: "Visual Studio Release Management and PaaS"
date: "2015-10-20T15:58:41+00:00"
updated: "2015-10-23T11:36:51+00:00"
slug: "visual-studio-release-management-and-paas"
wpId: 573
wpGuid: "https://mkaufmannblog.wordpress.com/?p=573"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["alm","cloud","devops"]
tags: ["alm","azure","paas","releasemanagement","tfs","visual-studio","vso"]
excerpt: "Can you deploy Platform as a Service (PaaS) components to Azure using Visual Studio Release Management? I get this question quite often lately. Short answer: yes you can. And how? Via a virtual…"
---
Can you deploy Platform as a Service (PaaS) components to Azure using Visual Studio Release Management? I get this question quite often lately.

Short answer: yes you can. And how? Via a virtual machine. Yes – this is Infrastructure as a Service (IaaS) and not PaaS. Yes – this is not what you expected. Me neither. But it’s the only supported way right now. I hope this will change in future versions and that we get a “Azure PowerShell” like we have in Build.VNext. But right now this is the way to go.

If you watch [BREAKPOINT: Release Management and PaaS Deployments](https://channel9.msdn.com/Blogs/Breakpoint/s02e11 "https://channel9.msdn.com/Blogs/Breakpoint/s02e11") the title and the first minutes make you think you can directly deploy PaaS components. But it only refers to [How to use VSO and RMO to deploy an Azure Website](http://www.donovanbrown.com/post/2014/11/21/How-to-use-VSO-and-RMO-to-deploy-an-Azure-Website "http://www.donovanbrown.com/post/2014/11/21/How-to-use-VSO-and-RMO-to-deploy-an-Azure-Website") from [Donovan Brown](https://twitter.com/DonovanBrown "https://twitter.com/DonovanBrown"). He does the same thing that I did in [my demo on the alm days 2015](https://channel9.msdn.com/Events/Visual-Studio/ALM-Days-2015/DevOps-fuer-SharePoint-und-O365-End-2-End). He uses a deployment machine to execute the scripts.

The good thing is, that this scales quite well if you host you machine in azure and connect it with Visual Studio Release Management. If you only a have few projects and do not deploy very often you can start and shutdown the machine during you deployment. So you don’t have to pay a machine that runs all the time. If you have a lot of projects and release very frequent you can have one machine deploy a lot of projects to a lot of stages. You don’t have to host a machine for every project because the RM Server only pushes the PowerShell scripts to the machine and executes them.

**EDIT: I was a too quick on this. I just tried it and you can’t use the same machine for all deployments. You need at least one machine for every stage because you can’t reuse environments in different stages. So the minimum is one machine per stage.**

So I hope Microsoft will add the capability as a hosted service in future versions, Until then we have to stick with deployments machines (IaaS) if we want to use Release Management to release PaaS components.
