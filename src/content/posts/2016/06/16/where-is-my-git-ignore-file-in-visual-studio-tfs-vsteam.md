---
title: "Where is my git ignore file in Visual Studio?"
date: "2016-06-16T16:41:03+00:00"
updated: "2016-06-16T16:41:03+00:00"
slug: "where-is-my-git-ignore-file-in-visual-studio-tfs-vsteam"
wpId: 951
wpGuid: "https://mkaufmannblog.wordpress.com/?p=951"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["alm","github","tfs","visual-studio","vsts"]
tags: ["git","gitignore","tfs","vso","vsts"]
excerpt: "If you work a lot with github, then you are used to add a .gitignore file when you initialize your repository. If you create a project in TFS or Visual Studio Team Services this is not the case. You…"
---
If you work a lot with github, then you are used to add a .gitignore file when you initialize your repository.

[![GitHub\_GitIgnore\_File](/wp-content/uploads/2016/06/clip_image002_thumb.jpg "GitHub_GitIgnore_File")](/wp-content/uploads/2016/06/clip_image002.jpg)

If you create a project in TFS or Visual Studio Team Services this is not the case. You have to add your .gitignore file using the team project settings. Under settings navigate to repository settings.

[![Team Explorer\_Settings](/wp-content/uploads/2016/06/clip_image002_thumb.gif "Team Explorer_Settings")](/wp-content/uploads/2016/06/clip_image002.gif)

[![Team Explorer\_Repository Settings](/wp-content/uploads/2016/06/clip_image0024_thumb.gif "Team Explorer_Repository Settings")](/wp-content/uploads/2016/06/clip_image0024.gif)

Look for the “Ignore File” and click “add”. Edit the file if you need to do any modifications.

[![Add and edit gitignore file](/wp-content/uploads/2016/06/clip_image001_thumb.jpg "Add and edit gitignore file")](/wp-content/uploads/2016/06/clip_image001.jpg)

Now commit the .ignorefile and push your changes to the server.

The git integration in Visual Studio and TFS is pretty good – but a lot of features are well hidden. And some things are not that intuitive as they should be.
