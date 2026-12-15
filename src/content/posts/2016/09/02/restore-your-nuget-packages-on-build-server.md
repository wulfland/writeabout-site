---
title: "Restore your nuget packages on build server"
date: "2016-09-02T09:03:36+00:00"
updated: "2016-11-28T17:42:18+01:00"
slug: "restore-your-nuget-packages-on-build-server"
wpId: 1077
wpGuid: "https://mkaufmannblog.wordpress.com/?p=1077"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["alm","github","tfs","visual-studio","vsteam","vsts"]
tags: ["agent","build","nuget","tfs","visualstudio","vsteam","vsts"]
excerpt: "Disable source control Integration for all your nuget packages and resore them on the build server."
cover: "/wp-content/uploads/2016/09/clip_image0025.jpg"
---
Some time ago I wrote about how you can [manage your dependencies with nuget](/2016/04/28/manage-dependencies-with-nuget-and-tfs/ "https://writeabout.net/2016/04/28/manage-dependencies-with-nuget-and-tfs/"). What I left out is how you configure Visual Studio to not check in the packages but to restore them during build on the CI server.

# Disable Source Control Integration

To disable source control integration in Visual Studio you have to add a nuget.config to your solution folder. In the file set disableSourceControlIntegration for the solution element to true.

```xml
<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <solution>
    <add key="disableSourceControlIntegration" value="true" />
  </solution>
</configuration>
```

If you use TFSVC you also have to add a file with the name .tfignore add solution level to source control if it does not yet exist. Add a line with \\packages to the file.

If you use git then check that [your gitignore file](/2016/06/16/where-is-my-git-ignore-file-in-visual-studio-tfs-vsteam/ "where is the gitignore file") contains the following line:

\*\*/packages/\*

Now you can delete the packages folder from source control. New packages will not added by Visual Studio and VS will automatically restore them for you.

# Restore nuget packages on the build server

If your build server is behind a proxy you can configure the proxy in the nuget.config file.

```xml
<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <config>
    <add key="http_proxy" value=http://server:Port />
  </config>
</configuration>
```

To enable the build server to find all your packages you have to specify the package sources.

Be extremely careful to specify the URL to nuget.org corectly! There is a lot of documentation out there that does not work any more. If your URI points to the V3 API you also have to specify protocolVersion=”3”. Check the URL in your Visual Studio Settings in case this changes with a future update.

[![nuget.org in Visual Studio settings dialog](/wp-content/uploads/2016/09/clip_image002_thumb.jpg "nuget.org in Visual Studio settings dialog")](/wp-content/uploads/2016/09/clip_image002.jpg)

```xml
<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <packageSources>
    <add key="nuget.org" value="https://api.nuget.org/v3/index.json" protocolVersion="3" />
    <add key="Share" value=\\server\share />
    <add key="NuGet Server" value=http://server/nuget />
  </packageSources>
</configuration>
```

In your build you don’t need the “NuGet Installer” task. It is sufficient to check the “Restore NuGet Packages” check box for your build task – even if you have custom packages sources.

[![Restore NuGet packages in Visual Studio Build task](/wp-content/uploads/2016/09/clip_image0025_thumb.jpg "Restore NuGet packages in Visual Studio Build task")](/wp-content/uploads/2016/09/clip_image0025.jpg)

# Troubleshooting nuget on the build server

If you have problems with restoring packages on the build server – it is really hard to get a verbose output. The best thing you can do is to [download the latest nuget.exe](https://dist.nuget.org/win-x86-commandline/latest/nuget.exe) and add it to your source control. Then use the NuGet Installer task and specify the path to the exe. Add “-Verbosity detailed” to the NuGet Arguments.

[![Trouble shooting nuget restore on the build server](/wp-content/uploads/2016/09/clip_image0027_thumb.jpg "Trouble shooting nuget restore on the build server")](/wp-content/uploads/2016/09/clip_image0027.jpg)

This gave me a detailed output of the API calls that are performed by nuget.exe that helped me troubleshooting. I have no idea why this does not work with the default nuget.exe.
