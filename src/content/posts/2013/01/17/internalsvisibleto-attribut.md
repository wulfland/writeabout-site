---
title: "InternalsVisibleTo-Attribut"
date: "2013-01-17T17:11:34+00:00"
updated: "2013-06-03T17:17:23+00:00"
slug: "internalsvisibleto-attribut"
wpId: 48
wpGuid: "https://mkaufmannblog.wordpress.com/?p=48"
author: "Michael (Mike) Kaufmann"
lang: "de"
categories: ["development"]
tags: ["development","net"]
excerpt: "Das InternalsVisibleTo Attribut erlaubt es interne Methoden in anderen Bibliotheken zu verwenden. Besonders für das Testen ist das sehr wichtig – aber es hilft auch die größten Teile der Anwendung…"
---
Das [InternalsVisibleTo](http://msdn.microsoft.com/en-us/library/system.runtime.compilerservices.internalsvisibletoattribute.aspx) Attribut erlaubt es interne Methoden in anderen Bibliotheken zu verwenden. Besonders für das Testen ist das sehr wichtig – aber es hilft auch die größten Teile der Anwendung geschlossen zu halten und das extern sichtbare Interface so klein wie möglich zu halten. Bei signierten Projekten muss man den Publik-Key wie folgt angeben:

```csharp
[assembly: InternalsVisibleTo("Assemblyname, PublicKey=...")]
```

Den PublicKey erhält man über sn.exe mit der Option -Tp:

```powershell
sn -Tp AssemblyFileName.dll
```
