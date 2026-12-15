---
title: "VSTS Plugin for FeatureSwitcher"
date: "2017-08-03T08:59:39+01:00"
updated: "2017-08-02T21:05:47+01:00"
slug: "vsts-plugin-for-featureswitcher"
wpId: 1419
wpGuid: "https://mkaufmannblog.wordpress.com/?p=1419"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["alm","community","devops","github","tfs","vsts"]
tags: ["devops","featureflag","featureswitch","oss","vsts"]
excerpt: "Today I released a Visual Studio Team Service (VSTS) Plugin for FeatureSwitcher – an open source .NET project to help you with FeatureFlags. The FeatureSwitcher.VstsConfiguration allows you to store…"
cover: "/wp-content/uploads/2017/08/customworkitemtype.png"
---
Today I released a Visual Studio Team Service (VSTS) Plugin for [FeatureSwitcher](https://github.com/mexx/FeatureSwitcher) – an open source .NET project to help you with FeatureFlags. The [FeatureSwitcher.VstsConfiguration](https://github.com/AlegriGroup/FeatureSwitcher.VstsConfiguration "VstsConfiguration") allows you to store and manage FeatureFlags as WorkItems in VSTS.

# Getting started

The package is available via [NuGet](https://www.nuget.org/packages/FeatureSwitcher.VstsConfiguration/). Install it in your project.

```powershell
Install-Package FeatureSwitcher.VstsConfiguration
```

Now add the using directives for FeatureSwitcher.VstsConfiguration and FeatureSwitcher.Configuration.

```csharp
using FeatureSwitcher.VstsConfiguration;
using FeatureSwitcher.Configuration;
```

Configure FeatureSwitcher to use VSTSConfig. You have to specify the url to your VSTS project ([https://youraccount.visualstudio.com/ProjectName](https://youraccount.visualstudio.com/ProjectName)) and a [personal access tokens](https://www.visualstudio.com/en-us/docs/setup-admin/team-services/use-personal-access-tokens-to-authenticate "https://www.visualstudio.com/en-us/docs/setup-admin/team-services/use-personal-access-tokens-to-authenticate"). This is enough if you want to use the default configuration.

```csharp
Features.Are.ConfiguredBy
.VstsConfig()
.WithVSTSUrl(new Uri("http://youraccount.visualstudio.com/yourproject"))
.WithPrivateAccessToken("Your PAT token");
```

The code will create a WorkItem of the type task by default and add a tag “FeatureFlag”. The title of the task will contain the name of your feature (depending on your naming conventions). The value is stored in the description field. Change the value from “False” to “True” and save the WorkItem. Your feature flag is now turned on.

[![DefaultTask](/wp-content/uploads/2017/08/defaulttask_thumb.png "DefaultTask")](/wp-content/uploads/2017/08/defaulttask.png)

# Environments

The solution supports the concept of environments. The environment is added as a separate tag to the WorkItem and allows multiple flags with the same name (normally it must be unique). Like this you can use the flag in Dev, Test, QA and Prod with different values.

```csharp
Features.Are.ConfiguredBy
.VstsConfig()
.WithVSTSUrl(new Uri("http://youraccount.visualstudio.com/yourproject")
.WithPrivateAccessToken("Your PAT token")
.WithEnvironment("Dev");
```

# Custom WorkItemTypes

You can customize how the FeatureFlags are stored in VSTS. You can specify your own WorkItemType, the fields and the query that is used to retrieve them.

For example: you can create a new WorkItemType called “FeatureFlag” and add fields to store the name and the value of the flag. You can add additional fields like priority and additional tags and expand the query to filter WorkItems based on these values.

This helps you organize your flags and allows multiple projects, environments, users etc. in one VSTS project.

```csharp
var settings = new VstsSettings
{
    Url = new Uri("http://youraccount.visualstudio.com/yourproject"),
    PrivateAccessToken = "Your PAT token",
    WorkItemType = "FeatureFlag",
    NameField = "FeatureFlag.Name",
    ValueField = "FeatureFlag.Value",
    AdditionalQueryFilter = "and [System.Tags] Contains 'XYZ' and [Microsoft.VSTS.Common.Priority] = 1",
};
settings.AdditionalFields.Add("Microsoft.VSTS.Common.Priority", "1");
settings.AdditionalFields.Add("System.Tags", "XYZ");

Features.Are.ConfiguredBy
    .VstsConfig().WithSettings(settings);
```

[![CustomWorkItemType](/wp-content/uploads/2017/08/customworkitemtype_thumb.png "CustomWorkItemType")](/wp-content/uploads/2017/08/customworkitemtype.png)

# Summary

So that’s it for the first introduction. Let me know what you think of the solution. I hope to use it in my next projects – so hopefully it will involve. It is complete open source – so you are welcome to contribute.
