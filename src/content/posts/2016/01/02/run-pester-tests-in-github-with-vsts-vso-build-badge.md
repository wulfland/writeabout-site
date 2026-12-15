---
title: "Run your Pester tests from GitHub in a VSTS/VSO build"
date: "2016-01-02T10:30:00+00:00"
updated: "2016-02-23T10:47:06+00:00"
slug: "run-pester-tests-in-github-with-vsts-vso-build-badge"
wpId: 605
wpGuid: "https://mkaufmannblog.wordpress.com/?p=605"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["alm","dsc","pester","powershell","sharepoint"]
tags: ["bdd","build","github","pester","powershell","tdd","vso","vsts"]
excerpt: "End-To-End Scenario how to author PowerShell with Visual Studio, GitHub and Pester and test your script in Visual Studio Team Services VSTS / VSO."
---
With your PowerShell scripts in a repository like GitHub and working Pester tests it’s you no want to set up a continuous integration build that executes all your tests after each commit and indicates that current state of your build on the public repository. This can be done with any CI platform – but I will show you how easy it is to set it up with Visual Studio Team Services (VSTS).

This is Part 3 of the series “Develop next level PowerShell with Visual Studio and Pester” and assumes that you have a working solution with pester tests in GitHub.

| Post | Content |
| --- | --- |
| [Part 1: Develop next level PowerShell with Visual Studio and Pester](/2016/01/01/visual-studio-github-powershell-pester/) | In this post I focus on creating the project in Visual Studio and interacting with a source control system like git. |
| [Part 2: Use Pester to author your PowerShell scripts using TDD/BDD](/2016/01/02/use-pester-to-author-your-powershell-scripts-visual-studio/) | This post focuses on writing PowerShell scripts or modules using Pester as a TDD/BDD framework. |
| Part 3: Run your Pester tests in a VSTS build | In this post I show you how you can run you tests in a continuous integration build and display the build status with a badge in your repository. |

# Connect VSTS to GitHub

To build your repository on GitHub you first have to connect your VSTS project to your GitHub project. Go to the settings of your Team Project and under “Services” open “New Service Endpoint” and select GitHub.

[![image\_thumb10\_thumb](/wp-content/uploads/2015/12/image_thumb10_thumb_thumb.png "image_thumb10_thumb")](/wp-content/uploads/2015/12/image_thumb10_thumb.png)

Click “Authorize” and log in to GitHub with your credentials.

[![image\_thumb11\_thumb\[1\]](/wp-content/uploads/2015/12/image_thumb11_thumb1_thumb.png "image_thumb11_thumb[1]")](/wp-content/uploads/2015/12/image_thumb11_thumb1.png)

Give the connection a name and save it.

[![image\_thumb12\_thumb](/wp-content/uploads/2015/12/image_thumb12_thumb_thumb.png "image_thumb12_thumb")](/wp-content/uploads/2015/12/image_thumb12_thumb.png)

# Create a VSTS CI build

Create a new build in your team project by clicking the “Plus” under “Builds”.

[![image\_thumb13\_thumb](/wp-content/uploads/2015/12/image_thumb13_thumb_thumb.png "image_thumb13_thumb")](/wp-content/uploads/2015/12/image_thumb13_thumb.png)

Select the empty template and GitHub as the source and enable continuous integration.

[![image\_thumb14\_thumb](/wp-content/uploads/2015/12/image_thumb14_thumb_thumb.png "image_thumb14_thumb")](/wp-content/uploads/2015/12/image_thumb14_thumb.png)

To execute the pester tests we have to use a [PowerShell script](https://github.com/wulfland/PSVSTS/blob/master/PSVSTS/MyPowerShellProject.Tests/Run-Tests.ps1). The problem is, that Pester is not installed on the hosted build agent. So if we don’t want to set up a separate machine we have to install pester inside the script. The problem is, that psget and chocolatey are not working on the hosted build agent because of security restrictions. I found a nice script from [Johan Classon](https://twitter.com/johan_classon) in [his post](http://blog.nethouse.se/2015/07/21/build-your-github-repository-with-vso/) that I had to adjust slightly. The script downloads Pester from github as a zip file and installs it. It then runs Invoke-Pester on the entire repository – so all scripts that contains a .test in the name are executed. The output is stored in a file in NUnit format and can be published to VSTS later on. The EnableExit switch fails the build if a test fails.

```powershell
param(
	[string]$SourceDir = $env:BUILD_SOURCESDIRECTORY,
    [string]$TempDir = $env:TEMP
)
$ErrorActionPreference = &quot;Stop&quot;

$modulePath = Join-Path $TempDir Pester-master\Pester.psm1

if (-not(Test-Path $modulePath)) {

	# Note: PSGet and chocolatey are not supported in hosted vsts build agent
    $tempFile = Join-Path $TempDir pester.zip
    Invoke-WebRequest https://github.com/pester/Pester/archive/master.zip -OutFile $tempFile

    [System.Reflection.Assembly]::LoadWithPartialName('System.IO.Compression.FileSystem') | Out-Null
    [System.IO.Compression.ZipFile]::ExtractToDirectory($tempFile, $tempDir)

    Remove-Item $tempFile
}

Import-Module $modulePath -DisableNameChecking

$outputFile = Join-Path $SourceDir &quot;TEST-pester.xml&quot;

Invoke-Pester -Path $SourceDir -PassThru -OutputFile $outputFile -OutputFormat NUnitXml -EnableExit
```

Place the script anywhere in your repository and commit and push.

No add two build steps to your build: one to execute the PowerShell script and one to publish the test results.

[![image](/wp-content/uploads/2016/01/image_thumb10.png "image")](/wp-content/uploads/2016/01/image10.png)

[![image](/wp-content/uploads/2016/01/image_thumb11.png "image")](/wp-content/uploads/2016/01/image11.png)

In the PowerShell task, brows your script in your repository.

[![image](/wp-content/uploads/2016/01/image_thumb12.png "image")](/wp-content/uploads/2016/01/image12.png)

Then set the “Test Result Format” of the Publish Test Results” to “NUnit”.

[![image](/wp-content/uploads/2016/01/image_thumb13.png "image")](/wp-content/uploads/2016/01/image13.png)

# Enable Badge

You can add an image to the GitHub indicating the last status of the build. To do this, go to general, check “Enable Badge” and click the link “Show Url…”. Copy the url to your clipboard and save your build.

[![image](/wp-content/uploads/2016/01/image_thumb14.png "image")](/wp-content/uploads/2016/01/image14.png)

Go to GitHub, navigate to yout readme.md and edit it.

[![image](/wp-content/uploads/2016/01/image_thumb15.png "image")](/wp-content/uploads/2016/01/image15.png)

Insert the URL of the badge into your markdown !\[Build Status\]([https://…/badge](https://…/badge)). Enter a comment and commit your changes directly to the master branch.

[![image](/wp-content/uploads/2016/01/image_thumb16.png "image")](/wp-content/uploads/2016/01/image16.png)

The commit of the readme now triggers automatically a build. Go to VSTS and wait for the build to finish. In the build sumary page you now see all your test results.

[![image](/wp-content/uploads/2016/01/image_thumb17.png "image")](/wp-content/uploads/2016/01/image17.png)

In your start page of your GitHub repo you see the content of your readme.md that contains the badge indicating the current build status.

[![image](/wp-content/uploads/2016/01/image_thumb18.png "image")](/wp-content/uploads/2016/01/image18.png)

# What’s next?

I hope I could give you an introduction how you can leverage the Power of Visual Studio, Pester and VSTS together with an external platform like GitHub to write high quality scripts with continuous integration. If you want to try it, you can use [the sample code from my repo on github](https://github.com/wulfland/PSVSTS).

What I’m working on next is to get the code coverage results from Pester to a universal format so that I can publish them to the build results. I also will try to add the [PSScriptAnalyzer (static code analysis for PowerShell)](https://github.com/PowerShell/PSScriptAnalyzer) to the ci pipeline and publish the results to the build.
