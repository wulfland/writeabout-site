---
title: "Set assembly and app version to a matching build name in TFS 2015 or VSO Build.VNext"
date: "2015-11-01T01:24:59+00:00"
updated: "2021-10-14T10:34:58+01:00"
slug: "set-assembly-and-app-version-to-a-matching-build-name-in-tfs-2015-or-vso-build-vnext"
wpId: 586
wpGuid: "https://mkaufmannblog.wordpress.com/?p=586"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["alm","devops","o365","powershell","sharepoint"]
tags: ["build","powershell","tfs","vnext","vso"]
excerpt: "One of the most common customizations in TFS XAML build templates was to automatically update the assembly version number. This can also be done in build vNext using a small power shell script. I…"
cover: "/wp-content/uploads/2015/11/image.png"
---
One of the most common customizations in TFS XAML build templates was to automatically update the assembly version number. This can also be done in build vNext using a small power shell script. I also added the option to apply the version to SharePoint / Office 365 apps.

The out of the box build name for VNext builds is not very descriptive. It’s just a number that consists of the current date and a revision number: $(date:yyyyMMdd)$(rev:.r)
If you have many build this is not very helpful.  So its always a good thing to customize you build name and at least add the build definition name (you can use the variable  $(BuildDefinitionName) for this) to it. You can do this on the “General” tab under “Build Number Format”.

[![image](/wp-content/uploads/2015/11/image_thumb.png "image")](/wp-content/uploads/2015/11/image.png)

What you can do is to add variables that you define on the variable tab – like major and minor version.

[![image](/wp-content/uploads/2015/11/image_thumb1.png "image")](/wp-content/uploads/2015/11/image1.png)

You can then use the variables in the name of the build. Here is an example that consists of the build definition name, a major and minor version that are configured via build variables and a revision number that is build from the year and “dayofyear” to ensure a valid sorting of the builds:

$(BuildDefinitionName)\_$(MajorVersion).$(MinorVersion).$(Year:yy)$(DayOfYear)$(rev:.rr)

You can then use a PowerShell script [Set-AssemblyVersion.ps1](https://github.com/wulfland/ScriptRepository/blob/master/TFSBuild/TFSBuild/AssemblyVersion/Set-AssemblyVersion/Set-AssemblyVersion.ps1 "Set-AssemblyVersion.ps1") in a VNext build to set all assembly versions – and optionally the version of SharePoint / O365 Apps – to a build number that is extracted from the build name using a regular expression.

```powershell
<#
.Synopsis
Sets the assembly version of all assemblies in the source directory.
.DESCRIPTION
A build script that can be included in TFS 2015 or Visual Studio Online (VSO) vNevt builds that update the version of all assemblies in a workspace.
It uses the name of the build to extract the version number and updates all AssemblyInfo.cs files to use the new version.
.EXAMPLE
Set-AssemblyVersion
.EXAMPLE
Set-AssemblyVersion -SourceDirectory $Env:BUILD_SOURCESDIRECTORY -BuildNumber $Env:BUILD_BUILDNUMBER
.EXAMPLE
Set-AssemblyVersion -SourceDirectory ".\SourceDir" -BuildNumber "Dev_1.0.20150922.01" -VersionFormat "\d+\.\d+\.\d+\.\d+"
#>

[CmdletBinding(SupportsShouldProcess=$true, ConfirmImpact='Medium')]
[Alias()]
[OutputType([int])]
Param
(
# The path to the source directory. Default $Env:BUILD_SOURCESDIRECTORY is set by TFS.
[Parameter(Mandatory=$false, Position=0)]
[ValidateNotNullOrEmpty()]
[string]$SourceDirectory = $Env:BUILD_SOURCESDIRECTORY,

# The build number. Default $Env:BUILD_BUILDNUMBER is set by TFS and must be configured according your regex.
[Parameter(Mandatory=$false, Position=1)]
[ValidateNotNullOrEmpty()]
[string]$BuildNumber = $Env:BUILD_BUILDNUMBER,

# The build number. Default $Env:BUILD_BUILDNUMBER is set by TFS and must be configured according your regex.
[Parameter(Mandatory=$false, Position=2)]
[ValidateNotNullOrEmpty()]
[string]$VersionFormat = "\d+\.\d+\.\d+\.\d+",

# Set the version number also in all AppManifest.xml files.
[Parameter(Mandatory=$false)]
[switch]$SetAppVersion
)

<#
.Synopsis
Sets the assembly version of all assemblies in the source directory.
.DESCRIPTION
A build script that can be included in TFS 2015 or Visual Studio Online (VSO) vNevt builds that update the version of all assemblies in a workspace.
It uses the name of the build to extract the version number and updates all AssemblyInfo.cs files to use the new version.
.EXAMPLE
Set-AssemblyVersion
.EXAMPLE
Set-AssemblyVersion -SourceDirectory $Env:BUILD_SOURCESDIRECTORY -BuildNumber $Env:BUILD_BUILDNUMBER
.EXAMPLE
Set-AssemblyVersion -SourceDirectory ".\SourceDir" -BuildNumber "Dev_1.0.20150922.01" -VersionFormat "\d+\.\d+\.\d+\.\d+"
#>
function Set-AssemblyVersion
{
[CmdletBinding(SupportsShouldProcess=$true, ConfirmImpact='Medium')]
[Alias()]
[OutputType([int])]
Param
(
# The path to the source directory. Default $Env:BUILD_SOURCESDIRECTORY is set by TFS.
[Parameter(Mandatory=$false, Position=0)]
[ValidateNotNullOrEmpty()]
[string]$SourceDirectory = $Env:BUILD_SOURCESDIRECTORY,

# The build number. Default $Env:BUILD_BUILDNUMBER is set by TFS and must be configured according your regex.
[Parameter(Mandatory=$false, Position=1)]
[ValidateNotNullOrEmpty()]
[string]$BuildNumber = $Env:BUILD_BUILDNUMBER,

# The build number. Default $Env:BUILD_BUILDNUMBER is set by TFS and must be configured according your regex.
[Parameter(Mandatory=$false, Position=2)]
[ValidateNotNullOrEmpty()]
[string]$VersionFormat = "\d+\.\d+\.\d+\.\d+",

# Set the version number also in all AppManifest.xml files.
[Parameter(Mandatory=$false)]
[switch]$SetAppVersion
)

if (-not (Test-Path $SourceDirectory)) {
throw "The directory '$SourceDirectory' does not exist."
}

$Version = Get-Version -BuildNumber $BuildNumber -VersionFormat $VersionFormat

$files = Get-Files -SourceDirectory $SourceDirectory

Set-FileContent -Files $files -Version $Version -VersionFormat $VersionFormat

if ($SetAppVersion.IsPresent)
{
$files = Get-AppManifest -SourceDirectory $SourceDirectory
Set-AppManifest -Files $files -Version $Version
}
}

function Get-Version
{
[CmdletBinding()]
[Alias()]
[OutputType([string])]
Param
(
[Parameter(Mandatory=$true, Position=0)]
[ValidateNotNullOrEmpty()]
[string]$BuildNumber,

[Parameter(Mandatory=$true, Position=1)]
[ValidateNotNullOrEmpty()]
[string]$VersionFormat
)

$VersionData = [regex]::matches($BuildNumber,$VersionFormat)

if ($VersionData.Count -eq 0){
throw "Could not find version number with format '$VersionFormat' in BUILD_BUILDNUMBER '$BuildNumber'."
}

return $VersionData[0]
}

function Get-Files
{
[CmdletBinding()]
[Alias()]
[OutputType([System.IO.FileSystemInfo[]])]
Param
(
[Parameter(Mandatory=$true, Position=0)]
[ValidateNotNullOrEmpty()]
[string]$SourceDirectory
)

$folders = Get-ChildItem $SourceDirectory -Recurse -Include "*Properties*" | Where-Object { $_.PSIsContainer }

return $folders | ForEach-Object { Get-ChildItem -Path $_.FullName -Recurse -include AssemblyInfo.* }
}

function Get-AppManifest
{
[CmdletBinding()]
[Alias()]
[OutputType([System.IO.FileSystemInfo[]])]
Param
(
[Parameter(Mandatory=$true, Position=0)]
[ValidateNotNullOrEmpty()]
[string]$SourceDirectory
)

return Get-ChildItem -Path $SourceDirectory -Recurse -Filter "AppManifest.xml"
}

function Set-FileContent
{
[CmdletBinding(SupportsShouldProcess=$true, ConfirmImpact='Medium')]
[OutputType([int])]
Param
(
[Parameter(Mandatory=$true, Position=0)]
[System.IO.FileSystemInfo[]]$Files,

[Parameter(Mandatory=$true, Position=1)]
[string]$Version,

[Parameter(Mandatory=$true, Position=2)]
[string]$VersionFormat
)

foreach ($file in $Files)
{
$filecontent = Get-Content $file

if ($PSCmdlet.ShouldProcess("$file", "Set-AssemblyVersion"))
{
attrib $file -r
$filecontent -replace $VersionFormat, $Version | Out-File $file
Write-Verbose -Message "Applied Version '$Version' $($file.FullName) - version applied"
}
}
}

function Set-AppManifest
{
[CmdletBinding(SupportsShouldProcess=$true, ConfirmImpact='Medium')]
[OutputType([int])]
Param
(
[Parameter(Mandatory=$true, Position=0)]
[System.IO.FileSystemInfo[]]$Files,

[Parameter(Mandatory=$true, Position=1)]
[string]$Version
)

foreach ($file in $Files)
{
[xml]$xml = Get-Content $file

$xml.App.Version = $Version

if ($PSCmdlet.ShouldProcess("$file", "Set-AppManifest")){
$xml.Save($file.FullName)
}
}
}

if (-not ($myinvocation.line.Contains("`$here\`$sut"))) {
Set-AssemblyVersion -SourceDirectory $SourceDirectory -BuildNumber $BuildNumber -VersionFormat $VersionFormat
}
```

Just add a “PowerShell Script” build step for your actual build step and reference the script in your repository.

[![image](/wp-content/uploads/2015/11/image_thumb2.png "image")](/wp-content/uploads/2015/11/image2.png)

I really love the new build system. It’s so easy and customizable. With a little script as the starting point you can configure everything according to the needs of your customers.
