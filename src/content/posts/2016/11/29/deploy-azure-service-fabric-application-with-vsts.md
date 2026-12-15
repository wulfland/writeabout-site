---
title: "Deploy Azure Service Fabric Application with VSTS"
date: "2016-11-29T14:22:30+01:00"
updated: "2018-09-22T10:37:06+01:00"
slug: "deploy-azure-service-fabric-application-with-vsts"
wpId: 1287
wpGuid: "https://mkaufmannblog.wordpress.com/?p=1287"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["alm","azure","cloud","vsteam","vsts"]
tags: ["azure","cloud","microservice","servicefabric","vsteam","vsts"]
excerpt: "Configure a build and release pipeline for a Azure Service Fabric microservice application with Visual Studio Team services."
cover: "/wp-content/uploads/2016/11/introazureservicefabric_960.jpg"
---
The [Azure Service Fabric](https://azure.microsoft.com/en-us/services/service-fabric/) is one of the most mature platforms for building microservice-based applications. It has a lot of built in functionality and integrates great with Visual Studio and Visual Studio Team Services (VSTS).

If you want to start playing around with it you can use a lot of samples from [GitHub](https://github.com/Azure-Samples/service-fabric-dotnet-getting-started). I always use the VisualObject projects because it’s nice to show Automatic Update and Self-Heeling.

To build a azure service application you can use the special template. You don’t have to change anything – just run the build with the default steps.

[![Create-ServiceFabric-Build](/wp-content/uploads/2016/11/image_thumb9.png "Create-ServiceFabric-Build")](/wp-content/uploads/2016/11/image9.png)

The output generates a application package and project artifacts containing all projects from the solution.

[![Build-Artifafacts-For-ServiceFabric](/wp-content/uploads/2016/11/image_thumb10.png "Build-Artifafacts-For-ServiceFabric")](/wp-content/uploads/2016/11/image10.png)

To create a Release definition you can also use the template to start with.

[![create-release-definition](/wp-content/uploads/2016/11/image_thumb11.png "create-release-definition")](/wp-content/uploads/2016/11/image11.png)

In the “Deploy Service Fabric Application” click “Add” to add a new Service Connection.

[![Add-service-connection](/wp-content/uploads/2016/11/image_thumb12.png "Add-service-connection")](/wp-content/uploads/2016/11/image12.png)

Depending the configuration of your cluster you can choose Azure Active Directory or Certificate Based authentication. My cluster is configured to use certificate bases authentication.

[![image](/wp-content/uploads/2016/11/image_thumb13.png "image")](/wp-content/uploads/2016/11/image13.png)

If your certificate is stored in KeyVault you can use the following script to get the certificate and password.

```powershell
Login-AzureRmAccount
$s = Get-AzureKeyVaultSecret -VaultName {KeyVaultName} -Name {CertThumbPrint} -Version {Version}

$arr = ([System.Convert]::FromBase64String($s.SecretValueText))
$json = ConvertFrom-Json ([System.Text.Encoding]::UTF8.GetString($arr))

$json.data

$json.password
```

If you have to certificate as a pfx you can do `[System.Convert]::ToBase64String([System.IO.File]::ReadAllBytes("C:\path\to\certificate.pfx"))`.

If you want, you can override the upgrade settings from the publish profile.

[![image](/wp-content/uploads/2016/11/image_thumb14.png "image")](/wp-content/uploads/2016/11/image14.png)

This will ensure that every change is rolled out to the cluster.

That’s it. if you have checked continuous integration and continuous deployment every change to your repository will now trigger a release to your cluster.
