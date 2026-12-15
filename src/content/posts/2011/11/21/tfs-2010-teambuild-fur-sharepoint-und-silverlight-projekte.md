---
title: "TFS 2010 Teambuild für SharePoint- und Silverlight Projekte"
date: "2011-11-21T11:03:58+00:00"
updated: "2013-05-31T11:10:11+00:00"
slug: "tfs-2010-teambuild-fur-sharepoint-und-silverlight-projekte"
wpId: 13
wpGuid: "https://mkaufmannblog.wordpress.com/?p=13"
author: "Michael (Mike) Kaufmann"
lang: "de"
categories: ["development"]
tags: ["development","team-build","team-foundation-server","tfs"]
excerpt: "Ein Teambuild erhöht in hohem Maße die Qualität – ganz besonders, wenn Unterschiedliche Entwickler (z.B. Silverlight und SharePoint) zusammen an einem Projekt arbeiten. Besonders in Verbindung mit…"
---
Ein Teambuild erhöht in hohem Maße die Qualität – ganz besonders, wenn Unterschiedliche Entwickler (z.B. Silverlight und SharePoint) zusammen an einem Projekt arbeiten. Besonders in Verbindung mit dem “Gated Check-In” wird sichergestellt, dass nur Änderungen eingecheckt werden, die sich auch in einer “neutralen” Umgebung bauen lassen. Leider gibt es bei der Konfiguration einige Stolperfallen.

**Buildservice pro Project Collection
**

Um einen Teambuild einzurichten, muss der aktuellen Project Collection ein Buildserver zugewiesen werden. Es gibt zwar die Möglichkeit [mehrere Instanzen der Buildservices auf einem Rechner](http://blogs.msdn.com/b/jimlamb/archive/2010/04/13/configuring-multiple-tfs-build-services-on-one-machine.aspx) einzurichten. Da dies aber nicht supported ist benötigt mal prinzipiell einen Buildserver pro Project Collection.

**Workspace
**

**Workspace für Gated Check-In
**

Damit der Gate auch nur für den Branch gilt, den er auch betrifft, muss der Workspace entsprechend angepasst werden. In Abbildung 1 wird der Gated Check-In z.B. nur im DEV Branch eingerichtet.

![](/wp-content/uploads/2013/05/053113_1103_tfs2010team1.jpg)

**Abbildung 1: Workspace**

**The specified path, file name, or both are too long
**

Der Fehler mit dem man sich am häufigsten herumärgert, ist dass die Pfadlängen das Windows Maximum überschreiten. In TFS 2008 hat man sich damit behelfen können, das man bei “Build Agend Folder” einen festen Pfad eingetragen hat (z.B. D:\\Build\\Kunde\\Projekt). In TFS 2010 sollte man das nicht tun, da es ja normal mehrere Agents gibt, die den Build ausführen. Ein Ordner im Dateisystem lässt sich aber nur in einen Workspace mappen – und jeder Agent hat seinen eigenen Workspace. Der Feste Pfad funktioniert also nur so lange, bis der nächste Agent den Build ausführt.

Der bessere Weg ist es den Wert $(SourceDir) anzupasseb. Dies geschieht über die Eigenschaften der Agents.

![](/wp-content/uploads/2013/05/053113_1103_tfs2010team2.png)

Als Minimum muss hier eine Variable für den Agent und den Build verwendet werden. Die hier gezeigte Konfiguration würde zum Beispiel für Agent 1 und den Build 5 folgenden Pfad ergeben: D:\\Builds\\1\\5\\…

**Process Parameters
**

Dann gibt es noch ein paar Parameter, an denen man drehen muss.

**Silverlight
**

Bei Silverlight Projekten muss man zwingend die MSBuildPlattform auf X86 stellen. Sonst bekommt man Fehlermeldungen, dass Targets nicht gefunden werden können. Bei der Verwendung von Silverlight UnitTests muss man die Tests über “Disable Tests” deaktiviewren, da leider momentan OOB noch keinen Silverlight Tests unterstützt werden.

**SharePoint
**

Soll beim Build eine WSP Datei erstellt werden, so muss dem Build das Argument /p:IsPackaging=True übergeben werden.

![](/wp-content/uploads/2013/05/053113_1103_tfs2010team3.jpg)

Alle anderen Dinge sollten eigentlich selbsterklärend und einfach sein.
