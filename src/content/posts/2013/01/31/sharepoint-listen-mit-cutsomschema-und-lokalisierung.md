---
title: "SharePoint: Listen mit CutsomSchema und Lokalisierung"
date: "2013-01-31T20:34:29+00:00"
updated: "2013-06-03T20:36:02+00:00"
slug: "sharepoint-listen-mit-cutsomschema-und-lokalisierung"
wpId: 136
wpGuid: "https://mkaufmannblog.wordpress.com/?p=136"
author: "Michael (Mike) Kaufmann"
lang: "de"
categories: ["sharepoint"]
tags: ["localization","mui","sharepoint"]
excerpt: "Wird im SharePoint eine ListInstance mit einem CustomSchema deployed, dann funktioniert darin die Lokalisierung mit MUI nicht. D.h. die Liste zieht die Texte aus den Resource-Dateien beim Anlegen…"
---
Wird im SharePoint eine ListInstance mit einem CustomSchema deployed, dann funktioniert darin die Lokalisierung mit MUI nicht. D.h. die Liste zieht die Texte aus den Resource-Dateien beim Anlegen und man kann die Sprache danach nicht umschalten. Das Verhalten tritt in Farm- und in Sandboxed-Solutions auf.

Die Lösung ist das Listschema separat als eigenes Element zu deployen. Wenn das Listschema nicht sichtbar sein soll kann es auf “Hidden” gestellt werden.
