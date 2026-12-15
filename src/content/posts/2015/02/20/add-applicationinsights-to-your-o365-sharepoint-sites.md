---
title: "Add ApplicationInsights to your O365 SharePoint sites"
date: "2015-02-20T16:56:21+00:00"
updated: "2015-02-20T20:10:41+00:00"
slug: "add-applicationinsights-to-your-o365-sharepoint-sites"
wpId: 491
wpGuid: "https://mkaufmannblog.wordpress.com/?p=491"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["alm","development","o365","powershell"]
tags: ["applicationinsights","csom","o365","powershell"]
excerpt: "If you use ApplicationInsights in your SharePoint Apps you might also want to include it in all sites of the hosting web. You can do this by injecting the corresponding JavaScript using the client…"
---
If you use ApplicationInsights in your SharePoint Apps you might also want to include it in all sites of the hosting web. You can do this by injecting the corresponding JavaScript using the client side object model (CSOM) and UserCustomActions.

Go to [https://portal.azure.com/](https://portal.azure.com/ "https://portal.azure.com/") and open your ApplicationInsights-Application or create a new one. Go to “Quick start” – “Get code to monitor my web pages” and copy the code insight the script tags.

[![image](/wp-content/uploads/2015/02/image_thumb2.png "image")](/wp-content/uploads/2015/02/image2.png)

Save the script to a JavaScript file and upload it to your O365 site (i.e. to /Style%20Library).

[![image](/wp-content/uploads/2015/02/image_thumb3.png "image")](/wp-content/uploads/2015/02/image3.png)

Use the following PowerShell script to inject the JavaScript file without modifying the master page or deploying any kind of solution.

```powershell
$username = &quot;user@xxx.onmicrosoft.com&quot;
$password = &quot;&lt;your password&gt;&quot;
$url      = &quot;https://xxx.sharepoint.com/sites/xxx&quot;
$jsurl    = &quot;$url/Style%20Library/AppInsights.js&quot;

$securePassword = ConvertTo-SecureString $Password -AsPlainText -Force

[System.Reflection.Assembly]::LoadWithPartialName(&quot;Microsoft.SharePoint.Client&quot;)
[System.Reflection.Assembly]::LoadWithPartialName(&quot;Microsoft.SharePoint.Client.Runtime&quot;)

$clientContext = New-Object Microsoft.SharePoint.Client.ClientContext($url)
$clientContext.Credentials = New-Object Microsoft.SharePoint.Client.SharePointOnlineCredentials($username, $securePassword)

if (!$clientContext.ServerObjectIsNull.Value)
{
    Write-Host &quot;Connected to SharePoint Online site: '$Url'&quot; -ForegroundColor Green
}

$id       = &quot;AppInsights&quot;
$revision    = [guid]::NewGuid().ToString().Replace(&quot;-&quot;, &quot;&quot;)
$jsLink      = &quot;$($jsurl)?rev=$revision&quot;
$scriptBlock = &quot;var headID = document.getElementsByTagName('head')[0];
                var newScript = document.createElement('script');
                newScript.type = 'text/javascript';
                newScript.src = '$jsLink';
                headID.appendChild(newScript);&quot;

$web = $clientContext.Web

$existingActions = $web.UserCustomActions
$clientContext.Load($existingActions)
$clientContext.ExecuteQuery()

foreach ($action in $existingActions)
{
    if ($action.Description -eq $id -and $action.Location -eq &quot;ScriptLink&quot;)
    {
        $action.DeleteObject()
        $clientContext.ExecuteQuery()
    }
}

$newAction = $existingActions.Add()
$newAction.Description = $id
$newAction.Location = &quot;ScriptLink&quot;
$newAction.ScriptBlock = $scriptBlock
$newAction.Update()
$clientContext.Load($web)
$clientContext.ExecuteQuery()
```
