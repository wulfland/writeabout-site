---
title: "Sandboxed Solutions und PropertyBags"
date: "2011-12-08T11:52:31+00:00"
updated: "2013-05-31T11:56:39+00:00"
slug: "sandboxed-solutions-und-propertybags"
wpId: 28
wpGuid: "https://mkaufmannblog.wordpress.com/?p=28"
author: "Michael (Mike) Kaufmann"
lang: "de"
categories: ["sharepoint"]
tags: ["development","sandboxed-solution","sharepoint"]
excerpt: "In einer Sandboxed Solution den PropertyBag im Code zu setzen ist eine echte Herausforderung. Folgendes gibt es zu beachten: Properties steht nicht zur Verfügung. Nur AllProperties Wer AllProperties…"
---
In einer Sandboxed Solution den PropertyBag im Code zu setzen ist eine echte Herausforderung. Folgendes gibt es zu beachten:

-   Properties steht nicht zur Verfügung. Nur AllProperties

-   Wer AllProperties direkt setzt wird erstaunt sein, das die Änderungen einfach Still geschluckt werden

-   Änderungen sind nur über die neuen Methoden SPWeb.AddProperty und SPWeb.SetProperty möglich

-   Auch wenn die Methoden ein Object übernehmen darf man nur string werte übergeben. Sonst bekommt man eine NullReferenceException

```csharp
static void SetProperty(SPWeb web, string key, string value)
{
    if (!web.AllProperties.ContainsKey(key))
    {
        web.AddProperty(key, value);
    }
    else
    {
        web.SetProperty(key, value);
    }
}
```
