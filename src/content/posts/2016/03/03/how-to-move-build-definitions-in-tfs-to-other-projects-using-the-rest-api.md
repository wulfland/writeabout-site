---
title: "How to move build definitions in TFS to other projects using the REST API"
date: "2016-03-03T15:36:43+00:00"
updated: "2016-07-15T06:09:40+00:00"
slug: "how-to-move-build-definitions-in-tfs-to-other-projects-using-the-rest-api"
wpId: 754
wpGuid: "https://mkaufmannblog.wordpress.com/?p=754"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["alm","tfs","visual-studio","vsts"]
tags: ["build","rest","tfs","vso","vsts"]
excerpt: "The new build system in TFS or VSTS supports saving build definitions as templates. The problem is, that this only works inside a single TFS project. If you want to share your definition with other…"
---
The new build system in TFS or VSTS supports saving build definitions as templates. The problem is, that this only works inside a single TFS project. If you want to share your definition with other projects you have to use the REST API.

First you have to extract your current build definition. Get a list of all build definitions and check the ids.

```powershell
$url = "https://<server>/tfs/DefaultCollection/ProjectName/_apis/build/definitions?api-version=2.0"
(Invoke-RestMethod -Uri $url -Method Get -UseDefaultCredentials -ContentType application/json).value
```

Then use this ID to get the full definition.

```powershell
$url = "https://<server>/tfs/DefaultCollection/ProjectName/_apis/build/definitions/18"
$json = Invoke-RestMethod -Uri $url -Method Get -UseDefaultCredentials -ContentType application/json
$json
```

Now save the json to a file and remove all the clutter like \_links, revision etc. I’ve marked all the sections that you can remove in the following picture.

[![image](/wp-content/uploads/2016/03/image_thumb.png "image")](/wp-content/uploads/2016/03/image.png)

Then search for your project name and replace it with \_\_ProjectName\_\_.

That’s it. You can now use the following PowerShell to create the build definition in any project. The script loads the json for the build from a file, replaces the project name with the parameter and then creates the build definition in the project.

```powershell
$json = Get-Content .\Build.json
$json = $json.Replace("__ProjectName__", $ProjectName)

$url = "https://<server>/tfs/DefaultCollection/$ProjectName/_apis/build/definitions?api-version=2.0"
Invoke-RestMethod -Uri $url -Method Post -UseDefaultCredentials -Body $json -ContentType application/json
```

See [this post](/2016/06/17/get-a-list-of-all-releases-in-tfs-or-visual-studio-team-services/) if you want to use the script with VSTS. In this case you have to create a personal Access token.

Update: There is now a [ExportImportBuildDefinition Extension](https://marketplace.visualstudio.com/items?itemName=onlyutkarsh.ExportImportBuildDefinition) available in the market place from Utkarsh Shigihalli. You can still use the REST API if you want to template your builds or move them from TFS to VSTS or vice versa.
