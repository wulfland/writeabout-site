---
title: "SPEmulators v1.1.0 available"
date: "2014-08-23T18:44:20+00:00"
updated: "2015-10-23T08:46:09+00:00"
slug: "spemulators-v1-1-0-available"
wpId: 457
wpGuid: "https://mkaufmannblog.wordpress.com/?p=457"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["development","sharepoint"]
tags: ["development","sharepoint","sp2013","tdd"]
excerpt: "I just released the new Version (v1.1.0) of the #SPEmulators on nuget. The release contains the following changes: Support for test projects that target .net 4.5 (previous 4.5.1) Support for VS…"
---
I just released the new Version (v1.1.0) of the #SPEmulators on [nuget](https://www.nuget.org/packages/SPEmulators/1.1.0). The release contains the following changes:

-   Support for test projects that target .net 4.5 (previous 4.5.1)
-   Support for VS Premium with version 2012 Update 2 or higher (thanks to Tiliavir for the support)
-   The assembly is now signed
-   Added support to create lists by schema.xml and elements.xml to GetOrCreateList

The last feature is quite experimental. There is support for fields (text, number, date, user, lookup) from schema.xml. There is also support for the basic properties in the elements.xml. I also added support for default data that is deployed thru elements.xml. This was pretty important to me, since I use it frequently to have test data available after deployment.

I added sample projects to the source on [GitHub](https://github.com/wulfland/SPEmulators). Please let me know what you think. If you like this feature I will continue to support more field types.
