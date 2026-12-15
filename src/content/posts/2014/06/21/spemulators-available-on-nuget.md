---
title: "SPEmulators available on nuget"
date: "2014-06-21T14:53:00+00:00"
updated: "2014-07-03T13:58:44+00:00"
slug: "spemulators-available-on-nuget"
wpId: 448
wpGuid: "https://mkaufmannblog.wordpress.com/?p=448"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["development","sharepoint","tdd"]
tags: ["development","sharepoint","sharepoint2013","spemulators","tdd"]
excerpt: "Every SharePoint developer that does TDD is desperately waiting for Microsoft to release a Version of the Microsoft.SharePoint.Emulators for SharePoint 2013. Unfortunately it seems that Microsoft…"
---
Every SharePoint developer that does TDD is desperately waiting for Microsoft to release a Version of the Microsoft.SharePoint.Emulators for SharePoint 2013. Unfortunately it seems that Microsoft does not have any plans to publish a new release in the near future. This is completely incomprehensible since there are a lot of SP2010 solutions that must be migrated to SP2013. To close the gap there is now the the [nuget package SPEmulators](https://www.nuget.org/packages/SPEmulators/). The source code is available in a repository on [GitHub](https://github.com/wulfland/SPEmulators).

# Installation

To install SPEmulators, run the following command in the Package Manager Console: Install-Package SPEmulators. You can also search for the package in “Manage nugget packages…” and click “install”.

![](/wp-content/uploads/2014/06/image.png)

Note: the latest stable build was created against the .net 4.5.1 (see the comments of this thread). If you want to use the package with .net 4.5 you can use the [prerelease version](https://www.nuget.org/packages/SPEmulators/1.0.0.1-pre).

[![image](/wp-content/uploads/2014/07/image_thumb.png "image")](/wp-content/uploads/2014/07/image.png)

# Creating the first tests

To use the SPEmulators framework you have to create the SPEmulationContext. The context is disposable and must be disposed after your test. You can do this in a TestCleanup-Method or within a using statement.

```csharp
using (var context = new SPEmulationContext(IsolationLevel.Fake))
{
    //...
}
```

# IsolationLevel

The constructor with one argument of the type IsolationLevel is for compatibility with the Microsoft.SharePoint.Emulators. The EmulationMode Enabled maps to the IsolationLevel Fake. The emulationMode Passthrough maps to the IsolationLevel None.

For new code you can use the constructor that takes to argument: the IsolationLevel and the url.

| IsolationLevel | Description |
| --- | --- |
| Fake | Indicates, that tests run against a faked SharePoint API. The code runs against sharepoint objects that do not exist and are very fast. The context provides you with a Web and a Site property that can be used to access the current web. The context also takes care of the ShimsContext. Use this mode to run fast UnitTests. |
| Integration | Indicates, that tests run against the SharePoint API as integration tests. The shim context will be initialized and the SPWeb and SPSite objects will be added to a fake SPContext.
The test run against a real SharePoint web that is injected in the SPContext using Shims. Make sure to pass in a valid url and that the required lists exist in the site. The tests are slow and should be used for integration tests.

 |
| None | Indicates, that tests run against the SharePoint API without a shim context. No SPContext will be initialized.

This is for compatibility. This mode should only be used for tests that would also run without SPEmulators.

 |

The context takes care of creating the web and site objects and injecting them to the spcontext in integration mode. You can access the web and site thru properties of the context.

```csharp
using (var context = new SPEmulationContext(IsolationLevel.Fake, &quot;http://localhost/&quot;))
{
    var web = context.Web;
    var site = context.Site;

    // ...
}
```

If you want to get a list in integration mode you can access it using the web property:

```csharp
var list = context.Web.Lists[name];
```

If you are in fake mode you have to add the list first to the fake web:

```csharp
var id = context.Web.Lists.Add(name, string.Empty, type);
var list = context.Web.Lists[id];
```

Since working with lists is the most common task in SharePoint the context already as a function for you that does this depending of the isolation level. You can use the function GetOrCreateList of the context to access lists in tests.

```csharp
var list = context.GetOrCreateList(&quot;ListName&quot;, SPListTemplateType.GenericList, &quot;Fieldname1&quot;, &quot;Fieldname2&quot;);
```

The function takes the list name and type as parameters. You can also pass in an optional array of field names. If the list is generated in fake mode the fields will already be added (as simple text fields!). This will not cover all scenarios. You might have to create the list on your own.

# Performance

The performance varies depending of the selected isolation level. The same test might only take a view milliseconds in isolation level fake that takes some seconds in isolation mode integration.

![](/wp-content/uploads/2014/06/image1.png)

# Best practices

If you plan to use the same tests as unit and integration tests, its best practice to store the isolation level and url in the app settings file. This way you can easily configure all your tests by simply deploying an app.config along with your tests.

![](/wp-content/uploads/2014/06/image2.png)

# The tests

Writing the tests is not different from writing tests with the Microsoft.SharePoint.Emulators. There is a lot of [documentation](http://msdn.microsoft.com/en-us/library/jj822928.aspx) and sample source on msdn and other blogs. I won’t cover this here in more detail. I just add a sample, how a test class could look.

```csharp
[TestClass]
public class CustomerListRepositoryTest
{
    SPEmulationContext context;
    SPList customerList;
    CustomerListRepository repository;

    [TestInitialize]
    public void TestInitialize()
    {
        context = new SPEmulationContext(Settings.Default.IsolationLevel, Settings.Default.Url);
        customerList = context.GetOrCreateList(CustomerListRepository.ListName, SPListTemplateType.GenericList);
        repository = new CustomerListRepository();
    }

    [TestMethod]
    public void CanAddCustomer()
    {
        var itemCount = customerList.ItemCount;
        repository.Add(new Customer { Name = &quot;Customer 3&quot; });

        Assert.AreEqual(itemCount + 1, customerList.Items.Count);
    }

    [TestMethod]
    public void CanGetCustomerByName()
    {
        if (context.IsolationLevel == IsolationLevel.Fake)
        {
            var item2 = this.customerList.Items.Add();
            item2[&quot;Title&quot;] = &quot;Customer 1&quot;;
            item2.Update();

            new ShimSPList(this.customerList)
            {
                GetItemsSPQuery = (q) =&gt;
                {
                    var shim = new ShimSPListItemCollection();
                    shim.Bind(new[] { item2 });
                    return shim.Instance;
                }
            };
        }

        var result = repository.GetByName(&quot;Customer 1&quot;);
        Assert.IsNotNull(result);
    }

    [TestMethod]
    public void GetCustomerByNameReturnsNull()
    {
        if (context.IsolationLevel == IsolationLevel.Fake)
        {
            var item = this.customerList.Items.Add();
            item[&quot;Title&quot;] = &quot;Customer 1&quot;;
            item.Update();

            new ShimSPList(customerList)
            {
                GetItemsSPQuery = (q) =&gt;
                {
                    var shim = new ShimSPListItemCollection();
                    shim.Bind(new SPListItem[0]);
                    return shim.Instance;
                }
            };
        }

        var result = repository.GetByName(&quot;Customer XXX&quot;);
        Assert.IsNull(result);
    }

    [TestMethod]
    public void CanGetCustomerById()
    {
        if (context.IsolationLevel == IsolationLevel.Fake)
        {
            var item = this.customerList.Items.Add();
            item[&quot;Title&quot;] = &quot;Customer 1&quot;;
            item.Update();
        }

        var result = repository.GetById(1);
        Assert.IsNotNull(result);
        Assert.AreEqual(&quot;Customer 1&quot;, result.Name);
    }

    [TestMethod]
    public void GetCustomerByIdReturnsNull()
    {
        var repository = new CustomerListRepository();
        var result = repository.GetById(10);
        Assert.IsNull(result);
    }

    [TestMethod]
    public void CanGetListOfCustomers()
    {
        if (context.IsolationLevel == IsolationLevel.Fake)
        {
            var item = this.customerList.Items.Add();
            item[&quot;Title&quot;] = &quot;Customer 1&quot;;
            item.Update();

            var item2 = this.customerList.Items.Add();
            item2[&quot;Title&quot;] = &quot;Customer 1&quot;;
            item2.Update();

            new ShimSPList(customerList)
            {
                GetItemsSPQuery = (q) =&gt;
                {
                    var shim = new ShimSPListItemCollection();
                    shim.Bind(new[] { item, item2 });
                    return shim.Instance;
                }
            };
        }

        var result = repository.GetAll();
        Assert.AreEqual(2, result.Count());
    }

    [TestCleanup]
    public void TestCleanUp()
    {
        if (this.context.IsolationLevel != IsolationLevel.Fake)
        {
            var startId = 3; // if you have items deployed by default set start id to appropriate value
            var itemsToClear = from i in customerList.Items.Cast&lt;SPListItem&gt;()
                                where i.ID &gt;= startId
                                select i.ID;

            foreach (var id in itemsToClear)
                customerList.Items.DeleteItemById(id);
        }

        context.Dispose();
    }
}
```

# Conclusion

JavaScript and the new app model become more and more important for SharePoint development. But the farm solutions won’t disappear completely for a while. The #SPEmulators will help to create robust farm solutions with a high quality and test coverage for #SP2013.

NuGet: [https://www.nuget.org/packages/SPEmulators/](https://www.nuget.org/packages/SPEmulators/)

Repository: [https://github.com/wulfland/SPEmulators](https://github.com/wulfland/SPEmulators)
