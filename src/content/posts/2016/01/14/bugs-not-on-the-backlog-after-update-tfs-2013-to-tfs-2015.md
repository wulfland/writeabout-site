---
title: "Bugs not on the backlog after Update"
date: "2016-01-14T15:00:50+00:00"
updated: "2016-01-14T15:00:50+00:00"
slug: "bugs-not-on-the-backlog-after-update-tfs-2013-to-tfs-2015"
wpId: 690
wpGuid: "https://mkaufmannblog.wordpress.com/?p=690"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["alm","tfs"]
tags: ["backlog","bug","tfs"]
excerpt: "If you Update yout TFS on premise from 2013 to 2015 or from 2015 to 2015 Update 1 you might experience that your bugs are no longer displayed in your backlog. This is can now be configured for…"
---
If you Update yout TFS on premise from 2013 to 2015 or from 2015 to 2015 Update 1 you might experience that your bugs are no longer displayed in your backlog.

[![image](/wp-content/uploads/2016/01/image_thumb21.png "image")](/wp-content/uploads/2016/01/image21.png)

This is can now be configured for individual teams. Open the settings for your project.

[![image](/wp-content/uploads/2016/01/image_thumb22.png "image")](/wp-content/uploads/2016/01/image22.png)

Click on the team that you want to configure.

[![image](/wp-content/uploads/2016/01/image_thumb23.png "image")](/wp-content/uploads/2016/01/image23.png)

Got to settings and configure how the bugs are handled in the backlog of the team.

[![image](/wp-content/uploads/2016/01/image_thumb24.png "image")](/wp-content/uploads/2016/01/image24.png)

The bugs then appear again on your backlog.

[![image](/wp-content/uploads/2016/01/image_thumb25.png "image")](/wp-content/uploads/2016/01/image25.png)

What you shouldn’t do is modify the workitem categories like some posts suggest. If you do this you will lose the capability to configure it per team. If you want this anyways you can export the categories using witadmin, add the bug to the requirements category and import the file again.

```powershell
witadmin exportcategories /collection:https://<server>/tfs/<collection> /p:<project> /f:C:\temp\categories.xml
```

```xml

<CATEGORY refname="Microsoft.RequirementCategory" name="Requirement Category">
    <DEFAULTWORKITEMTYPE name="Product Backlog Item" />
    <WORKITEMTYPE name="Bug" />
</CATEGORY>
```

```powershell
witadmin importcategories /collection:https://<server>/tfs/<collection> /p:<project> /f:C:\temp\categories.xml
```
