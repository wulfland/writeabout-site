---
title: "Missing files in MSDeploy package"
date: "2016-02-04T11:58:06+00:00"
updated: "2016-02-04T11:58:06+00:00"
slug: "missing-files-in-msdeploy-package-when-you-build-app-tfs-sharepoint-o365"
wpId: 733
wpGuid: "https://mkaufmannblog.wordpress.com/?p=733"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["alm","development","o365","sharepoint","tfs","vsts"]
tags: ["app","build","msdeploy","o365","sharepoint","tfs","vso","vsts"]
excerpt: "Problem If you create an MSDeploy package for a SharePoint or O365 AddIn (a.k.a App) in a team build the package does not include all files (like i.e. language resources). Reason This seems to be a…"
---
# Problem

If you create an MSDeploy package for a SharePoint or O365 AddIn (a.k.a App) in a team build the package does not include all files (like i.e. language resources).

# Reason

This seems to be a bug in MSDeploy. If you build the app only with **/p:Ispackaging=True** everything works fine. You get a web package inside the app.publish folder that contains all files.

[![image](/wp-content/uploads/2016/02/image_thumb.png "image")](/wp-content/uploads/2016/02/image.png)

[![image](/wp-content/uploads/2016/02/image_thumb1.png "image")](/wp-content/uploads/2016/02/image1.png)

If you work with multiple Publishing Profiles and specify an explicit profile strange things happen.

**/p:DeployOnBuild=true /p:PublishProfile=NameOfPackageProfile**

You still get the package but if you look inside the package the folders are missing.

[![image](/wp-content/uploads/2016/02/image_thumb2.png "image")](/wp-content/uploads/2016/02/image2.png)

# Solution

If you can switch back to only using /P:IsPublishing=True your good. If not you have to look for the correct package.

If you use Build.VNext the package is in the source folder of your web project. You can use a copy file task to copy it to the staging directory before publishing your build artifacts.

[![image](/wp-content/uploads/2016/02/image_thumb3.png "image")](/wp-content/uploads/2016/02/image3.png)

If you use the classic XAML Builds you have to look for a \_PublishedWebsites folder in your output (Binaries) directory.

[![image](/wp-content/uploads/2016/02/image_thumb4.png "image")](/wp-content/uploads/2016/02/image4.png)

I hope this helps. This fooled me in some projects yet.
