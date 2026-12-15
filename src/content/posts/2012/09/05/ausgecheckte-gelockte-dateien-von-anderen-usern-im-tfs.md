---
title: "Ausgecheckte gelockte Dateien von anderen Usern im TFS"
date: "2012-09-05T07:53:14+00:00"
updated: "2013-06-11T07:55:48+00:00"
slug: "ausgecheckte-gelockte-dateien-von-anderen-usern-im-tfs"
wpId: 176
wpGuid: "https://mkaufmannblog.wordpress.com/?p=176"
author: "Michael (Mike) Kaufmann"
lang: "de"
categories: ["development"]
tags: ["team-foundation-server","tfs"]
excerpt: "Wenn im TFS mal wieder Dateien von Kollegen gesperrt sind, die gerade nicht erreichbar sind, die im Urlaub sind oder die sogar die Firma verlasen haben, dann kann man über die Kommandozeile einen…"
---
Wenn im TFS mal wieder Dateien von Kollegen gesperrt sind, die gerade nicht erreichbar sind, die im Urlaub sind oder die sogar die Firma verlasen haben, dann kann man über die Kommandozeile einen “undo” machen:

![](/wp-content/uploads/2013/06/061113_0753_ausgecheckt1.png)

Zum Beispiel könnte das so aussehen:

```powershell
tf undo /workspace:<machinename>;<username> $/<TeamProject>/Main /recursive /collection:https://<urltocollection>
```
