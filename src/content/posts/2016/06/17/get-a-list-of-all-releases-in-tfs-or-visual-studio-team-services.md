---
title: "Get a list of all Releases in TFS or Visual Studio Team Services"
date: "2016-06-17T08:02:38+00:00"
updated: "2016-06-17T08:06:06+00:00"
slug: "get-a-list-of-all-releases-in-tfs-or-visual-studio-team-services"
wpId: 958
wpGuid: "https://mkaufmannblog.wordpress.com/?p=958"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["devops","powershell","tfs","vsts"]
tags: ["powershell","releasemanagement","rest","tfs","vso","vsteam","vsts"]
excerpt: "List all releases for all projects – eather in TFS or VSTS Release Management"
---
I have a customer that is transitioning from the old version of Release Management to the new one. The question today was, how he can get an overview of all releases in all projects that are going on.

I don’t think this is possible yet with the UI – so I cam up [with a small script](https://github.com/wulfland/ScriptRepository/blob/master/DevOps/DevOps/Get-TFSRelease.ps1 "Get-TFSRelease.ps1") that uses the REST API to get the releases. The script gets all projects for a project collection and retrieves all the releases for each project. It then sorts the output and displays it as a table.

You could also dump it to a json and display it in a html site if you want to display the releases in a dashboard.

```powershell
[CmdletBinding()]
Param (
    [Parameter(Mandatory=$true, Position=0)]
    $ProjectCollection
)

$projectsResult = Invoke-RestMethod "$ProjectCollection/_apis/projects?api-version=1.0" -Method Get -UseDefaultCredentials

$releases = @()

$projectsResult.value | % {

    $project = $_.name

    $url = "$ProjectCollection/$project/_apis/release/releases?api-version=2.2-preview.1"

    $result = Invoke-RestMethod $url -Method Get -UseDefaultCredentials

    if ($result.count -gt 0){

        $result.value | % {

            $releases += [pscustomobject]@{
                Project = $project
                Name = $_.Name
                Status = $_.status
                CreatedOn = [datetime]$_.createdOn
                ModifiedOn = [datetime]$_.modifiedOn
            }
        }
    }
}

$releases | Sort-Object -Property ModifiedOn -Descending | Format-Table -AutoSize
```

If you want to use the same technique in VSTS you have to create a personal access token first. The good thing with personal access tokens is, that you can restrict access to certain features (like Release (read)) and revoke access later.

To create the token click under you Name on My Security and create the token with the correct permissions (see image).

[![Create personal access token in VSTS VSO](/wp-content/uploads/2016/06/tmp_thumb.png "Create personal access token in VSTS VSO")](/wp-content/uploads/2016/06/tmp.png)

Copy the personal access token and use it as a parameter to the script.

[![Copy personal access token](/wp-content/uploads/2016/06/tmp_thumb1.png "Copy personal access token")](/wp-content/uploads/2016/06/tmp1.png)

Here is [the script](https://github.com/wulfland/ScriptRepository/blob/master/DevOps/DevOps/Get-VSTSRelease.ps1) to get the releases in VSTS.

```powershell
[CmdletBinding()]
Param (
    [Parameter(Mandatory=$true, Position=0)]
    $Account,

    [Parameter(Mandatory=$true, Position=1)]
    $Accesstoken
)

$passkey = ":$($Accesstoken)"
$encodedKey = [System.Convert]::ToBase64String([System.Text.Encoding]::ASCII.GetBytes($passkey))
$token = "Basic $encodedKey"

$projectsResult = Invoke-RestMethod "https://$Account.visualstudio.com/_apis/projects?api-version=1.0" -Method Get  -Headers @{ Authorization = $token }

$releases = @()

$projectsResult.value | % {

    $project = $_.name

    $url = "https://$Account.vsrm.visualstudio.com/$project/_apis/release/releases?api-version=3.0-preview.2"

    $result = Invoke-RestMethod $url -Method Get -Headers @{ Authorization = $token }

    if ($result.count -gt 0){

        $result.value | % {

            $releases += [pscustomobject]@{
                Project = $project
                Name = $_.Name
                Status = $_.status
                CreatedOn = [datetime]$_.createdOn
                ModifiedOn = [datetime]$_.modifiedOn
            }
        }
    }
}

$releases | Sort-Object -Property ModifiedOn -Descending | Format-Table -AutoSize
```

Note that the URL points to vsrm.visualstudio.com and that the api version is also different.

If one of the scripts does not work then check the current state of the api version in the [REST documentation](https://www.visualstudio.com/en-us/docs/integrate/api/rm/releases "REST API Reference").
