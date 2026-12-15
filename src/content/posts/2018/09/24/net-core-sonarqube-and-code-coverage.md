---
title: ".NET Core, SonarQube and Code Coverage"
date: "2018-09-24T09:57:13+01:00"
updated: "2019-04-29T08:21:36+01:00"
slug: "net-core-sonarqube-and-code-coverage"
wpId: 1604
wpGuid: "http://writeabout.net/?p=1604"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["alm","azuredevops","devops","productivity","technicaldept","tfs","vsts"]
tags: ["azuredevops","codecoverage","net","sonarqube","vsts"]
excerpt: "How to get .NET Core Code Analysis to SonarQube including Code Coverage."
cover: "/wp-content/uploads/2018/09/2018-09-22-10_32_53.png"
---
Analyzing .Net applications in Azure DevOps (a.k.a. Visual Studio Team Services – short VSTS) and sending the results to SonarQube was pretty easy – but with .NET Core it has become quite a challenge.

### Upate

I found a better solution that uses Opencover. It runs on Windows and Linux ans also displays a nice report in Azure DevOps and is a yml build file. See [.NET Core Code Coverage Done Right](/2019/04/27/net-core-code-coverage-done-right/) for more.

### Modify .csproj file

First of all you need to modify the project files you want to analyze. You have to add a ‘ProjectGuid’ element. This is a new guid.

```xml
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>netstandard2.0</TargetFramework>
    <ProjectGuid>{B1EDAD5E-A5B7-400D-A37F-B3C455013C9D}</ProjectGuid>
  </PropertyGroup>
</Project>
```

You can generate it with the following line:

```powershell
[Guid]::NewGuid()
```

If you don’t want to analyse your test projects you just don’t add the attribute there.

### Add “Prepare analysis on SonarQube” task to your pipeline

Add the task to your pipeline and configure your endpoint. For the code coverage to work you have to add the following attribute under Advanced:

![Prepare Analysis](/wp-content/uploads/2018/09/2018-09-22-10_29_54-microsoft-edge.png)

### Configure test task

In the test task you have to add –collect:”Code Coverage” for the task to add a logger for code coverage.

![Collect Code Coverage](/wp-content/uploads/2018/09/2018-09-22-10_31_37-microsoft-edge.png)

### Convert Code Coverage Files

This is the tricky part. The test task only generates .coverage files for each test project. But SonarQube needs a .coveragexml and does not understand the .coverage file format. To convert the file you have to call CodeCoverage.exe with the (undocumented) parameter /analyse. I’ve created a PowerShell script for that.

```powershell
$ver = (Get-ChildItem $env:USERPROFILE\.nuget\packages\Microsoft.CodeCoverage | Select-Object -Property Name | Sort-Object -Descending | Select-Object -First 1).Name

Get-ChildItem -Recurse -Filter "*.coverage" | % {
$outfile = "$([System.IO.Path]::GetFileNameWithoutExtension($_.FullName)).coveragexml"
$output = [System.IO.Path]::Combine([System.IO.Path]::GetDirectoryName($_.FullName), $outfile)
"Analyse '$($_.FullName)' with output '$output'..."
. $env:USERPROFILE\.nuget\packages\microsoft.codecoverage\$ver\build\netstandard1.0\CodeCoverage\CodeCoverage.exe analyze /output:$output $_.FullName
}
"Done"
```

You can add this script in a PowerShell task as a inline script. Make sure the WorkingDirectory is the $(Agent.TempDirectory).

![2018-09-22 10\_32\_53-](/wp-content/uploads/2018/09/2018-09-22-10_32_53.png)

So that’s it.
Your .NET Core analysis should now show up in SonarQube including Code Coverage.

![2018-09-22 10\_34\_28-Projects](/wp-content/uploads/2018/09/2018-09-22-10_34_28-projects.png)
