---
title: "Use SonarLint to work on your technical debt in Visual Studio"
date: "2016-05-16T19:54:47+00:00"
updated: "2016-05-16T19:54:47+00:00"
slug: "use-sonarlint-to-work-on-your-technical-debt-in-visual-studio"
wpId: 891
wpGuid: "https://mkaufmannblog.wordpress.com/?p=891"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["devops","technicaldept","visual-studio"]
tags: ["sonar","technicaldept","visualstudio"]
excerpt: "SonarQube is a really great solution to monitor and track your technical debt over time. But wouldn’t it be great if the developer could already see in Visual Studio the impact that his commit will…"
---
[SonarQube](http://www.sonarqube.org/) is a really great solution to monitor and track your technical debt over time. But wouldn’t it be great if the developer could already see in Visual Studio the impact that his commit will have to the sonar dashboard? If you use Visual Studio 2015 and the C# Plugin for SonarQube you can do this with the extension [SonarLint](http://www.sonarlint.org/visualstudio/ "http://www.sonarlint.org/visualstudio/").

The extension depends on the latest version of the [C# Plugin](http://docs.sonarqube.org/display/PLUG/C%23+Plugin) – so make sure that you have the latest version (5.2) installed.

In Visual Studio install the extension in the “Extensions and Updated” dialog.

[![Install SonarLint Extension](/wp-content/uploads/2016/05/image_thumb.png "Install SonarLint Extension")](/wp-content/uploads/2016/05/image1.png)

This adds a new Tile ‘SonarQube’ to your Team Explorer.

[![SonarLint Menu in Team Explorer](/wp-content/uploads/2016/05/image_thumb1.png "SonarLint Menu in Team Explorer")](/wp-content/uploads/2016/05/image2.png)

You can use this tile to connect to your SonarQube instance.

[![Configure SonarLint Connection](/wp-content/uploads/2016/05/image_thumb2.png "Configure SonarLint Connection")](/wp-content/uploads/2016/05/image3.png)

Once connected you can bind your current solution to a project from the SonarQube instance.

[![Bind Solution ti Sonar Project](/wp-content/uploads/2016/05/image_thumb3.png "Bind Solution ti Sonar Project")](/wp-content/uploads/2016/05/image4.png)

Now all the Errors and Warnings from your SonarQube project will show up in the error window in Visual Studio.

[![Sonar Error in Visual Studio](/wp-content/uploads/2016/05/image_thumb4.png "Sonar Error in Visual Studio")](/wp-content/uploads/2016/05/image5.png)

SonarLint uses Roslyn to perform the analysis so that you can use all tooling that you get from the roslyn compiler. You can suppress the message from within the code if you like.

[![Roslyn and Suppresions](/wp-content/uploads/2016/05/image_thumb5.png "Roslyn and Suppresions")](/wp-content/uploads/2016/05/image6.png)

You also can leverage the new features from the static code analysis in Visual Studio like only showing messages for the changed documents.

[![Filter Errors](/wp-content/uploads/2016/05/2016-05-16-21_07_11-sop-microsoft-visual-studio.png "Filter Errors")](/wp-content/uploads/2016/05/2016-05-16-21_07_11-sop-microsoft-visual-studio.png)

So that’s it. A really small extension with a very big impact. I’ve always been a big fan the FxCopy and the static code analysis – But I’ve always missed a central point to manage the rules and to monitor the output over time. SonarQube is perfect for that – but without a Visual Studio integration it was not a complete solution. SonarLint closes that gap and integrates the Visual Studio toolchain perfectly with SonarQube.
