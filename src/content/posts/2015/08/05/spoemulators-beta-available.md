---
title: "SPOEmulators beta available"
date: "2015-08-05T20:04:18+00:00"
updated: "2015-08-05T20:04:18+00:00"
slug: "spoemulators-beta-available"
wpId: 564
wpGuid: "https://mkaufmannblog.wordpress.com/?p=564"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["alm","devops","o365","sharepoint","tdd"]
tags: ["fakes","o365","sharepoint","tdd","unittest"]
excerpt: "Today I published the first beta of SPOEmulators on NuGet.org. The project is open source (MIT license) and is available on GitHub. SPOEmulators is a framework that helps you to write unit and…"
---
Today I published the first beta of SPOEmulators on [NuGet.org](https://www.nuget.org/packages/SPOEmulators/0.1.0-Pre "https://www.nuget.org/packages/SPOEmulators/0.1.0-Pre"). The project is open source (MIT license) and is available on [GitHub](https://github.com/wulfland/SPOEmulators/ "https://github.com/wulfland/SPOEmulators/").

SPOEmulators is a framework that helps you to write unit and integration tests against Office 365 or SharePoint on premise using the client side object model (CSOM). It uses the Microsoft Fakes Framework to emulate the SharePoint or O365 CSOM.

The benefit is, that you an write your tests against the real backend as integration tests. If your code works you can add a little more effort to convert the test to an isolated unit test. Like this it executes much faster and you do not have to wrestle with passwords in your app.config file. To ensure that the code still works you can add a separate config file on your test machine an execute the same test as an integration test.

# Installation

You can install the package with the following command at the Package Manager Console:

```powershell
Install-Package SPOEmulators -pre
```

If you want to install it with the Gui, make sure to “Include Prereleases”.

[![image](/wp-content/uploads/2015/08/image_thumb.png "image")](/wp-content/uploads/2015/08/image.png)

# Prerequisits

The package depends on the Microsoft Fakes Framework. This was only available in Visual Studio 2012 in the Ultimate Edition until Update 3. In later Versions it is available in the Premium and Enterprise edition.

# Usage

You begin by creating a `SPOEmulationContext`. There are three options for the isolation level parameter.

| **Isolation Level** | **Description** |
| --- | --- |
| Fake | All calls to the SharePoint CSOM are isolated. You do not need to provide any further parameters in this mode. A `ShimsContext` is also created for you. |
| Integration | All calls are executed against the real SharePoint server. You need to specify minimum a URL if you are on premise. For O365 you also need to pass in the user name and passwort using the `ConnectionInformation` object. The `SPOEmulationContext` creates a seperate `ClientContext` that can be used to clean up or prepare the target site in your tests. It also creates a `ShimsContext`. |
| None | The same like integration but with absolute nothing enabled. No `ShimsContext` and no `ClientContext` are created. |

```powershell
using (var context = new SPOEmulationContext(IsolationLevel.Fake)
{
    // you test code
}
```

# Sample

You can find a [sample project](https://github.com/wulfland/SPOEmulators/tree/master/src/CSOMSample,) in the source code. The sample also provide sample config files for integration and unit testing.

```csharp
[TestClass]
public class WebTests
{
    IsolationLevel _isolationLevel = Settings.Default.IsolationLevel;
    ConnectionInformation _connectionInformation = new ConnectionInformation
    {
        Url = new Uri(Settings.Default.Url)
    };

    public WebTests()
    {
        if (_isolationLevel != IsolationLevel.Fake)
        {
            _connectionInformation.UserName = Settings.Default.User;
            _connectionInformation.SetPassword(Settings.Default.Password);
        }
    }

    [TestMethod]
    public void ProvisioningEngine_sets_web_title_to_department_name()
    {
        using (var context = new SPOEmulationContext(_isolationLevel, _connectionInformation))
        {
            // Get title
            context.ClientContext.Load(context.ClientContext.Web, w => w.Title);
            context.ClientContext.ExecuteQuery();
            var originalTitle = context.ClientContext.Web.Title;

            var sut = new ProvisioningEngine();

            // set title of web to department name
            sut.SetDepartmentTitle(context.ClientContext, context.ClientContext.Web);

            context.ClientContext.Load(context.ClientContext.Web, w => w.Title);
            context.ClientContext.ExecuteQuery();
            Assert.AreEqual("Department A", context.ClientContext.Web.Title);

            // Clean up title for integration testing
            if (_isolationLevel != IsolationLevel.Fake)
            {
                context.ClientContext.Web.Title = originalTitle;
                context.ClientContext.Web.Update();
                context.ClientContext.ExecuteQuery();
            }
        }
    }
}
```

I will provide you soon with more samples and features. Please let me know what you think and what features would be the most important for you. Please remember that it is still a beta. Only a very small part of the CSOM API is tested.
