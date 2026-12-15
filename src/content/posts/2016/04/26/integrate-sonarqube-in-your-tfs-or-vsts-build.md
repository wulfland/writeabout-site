---
title: "Integrate SonarQube in your TFS or VSTS Build"
date: "2016-04-26T16:48:13+00:00"
updated: "2016-04-26T16:48:13+00:00"
slug: "integrate-sonarqube-in-your-tfs-or-vsts-build"
wpId: 837
wpGuid: "https://mkaufmannblog.wordpress.com/?p=837"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["alm","technicaldept","tfs","vsts"]
tags: ["sonarqube","tfs","vsts"]
excerpt: "Since the last update to TFS we also have the build steps available to easily integrate SonarQube in your Visual Studio CI process. If you don’t have a SonarQube instance running you can set up one…"
---
Since the last update to TFS we also have the [build steps available](https://blogs.msdn.microsoft.com/visualstudioalm/2015/08/24/build-tasks-for-sonarqube-analysis/ "Build tasks for SonarQube") to easily integrate SonarQube in your Visual Studio CI process. If you don’t have a SonarQube instance running you can [set up one in Azure](/2016/04/25/setup-sonarqube-in-azure-vm/ "Setup SonarQube in Azure VM") in nearly no time.

# Set up service endpoint for SonarQube

First you have to set up a service endpoint for your SonarQube instance in TFS or VSTS. Go to the settings of your project (“manage project”), go to services and click “New Service Endpoint”. Select “Generic” and enter the URL to your SonarQube instance and the credentials to connect with.

[![Set up service endpoint for SonarQube](/wp-content/uploads/2016/04/image_thumb17.png "Set up service endpoint for SonarQube")](/wp-content/uploads/2016/04/image17.png)

# Add and configure build steps

Add the two build steps to your build “SonarQube for MSBuild – Begin Analysis” and “SonarQube for MSBuild – End Analysis”

[![Add sonarQube build steps](/wp-content/uploads/2016/04/image_thumb18.png "Add sonarQube build steps")](/wp-content/uploads/2016/04/image18.png)

You have to move the “Begin” step before the “Visual Studio Build” and the “End” after the “Visual Studio Test”

In the “Begin” step – select the service endpoint you created earlier. Set values for Sonar Project, Key and Version. I want to save the build as a template so I use variables and not fix values.

Since SonarQube v5.2 it’s not longer required to have a database connection.

[![Configure sonarQube build steps](/wp-content/uploads/2016/04/image_thumb19.png "Configure sonarQube build steps")](/wp-content/uploads/2016/04/image19.png)

That’s it. Run the build and your project will show up in your SonarQube instance.
