---
title: "Keine Angst vor dem Mergen…"
date: "2012-11-20T18:59:15+00:00"
updated: "2013-06-03T19:03:24+00:00"
slug: "keine-angst-vor-dem-mergen"
wpId: 93
wpGuid: "https://mkaufmannblog.wordpress.com/?p=93"
author: "Michael (Mike) Kaufmann"
lang: "de"
categories: ["development"]
tags: ["development","microsoft","team-foundation-server","tfs"]
excerpt: "Immer wieder sehe ich, dass Entwickler Probleme mit dem Mergen von Code im Repository haben. Das Mergen ist aber kein mystischer Vorgang, bei dem uns der TFS unseren Code zerstört. Das Mergen ist…"
---
Immer wieder sehe ich, dass Entwickler Probleme mit dem Mergen von Code im Repository haben. Das Mergen ist aber kein mystischer Vorgang, bei dem uns der TFS unseren Code zerstört. Das Mergen ist einfach nur das Zusammenführen von Änderungen mehrerer Personen an denselben Dateien. Wenn z.B. zwei Entwickler einer Klasse je eine Funktion hinzufügen, dann meldet der TFS einen Konflikt.

![](/wp-content/uploads/2013/06/060313_1858_keineangstv1.png)

Die Funktionen “Keep Local Version” und “Take Server Version” dienen nur zum Zurücksetzen und spielen hier keine Rolle. Ein Klick auf “Merge Changes In Merge Tool” öffnet das Mergetool. In den oberen beiden Fenstern sieht man die Änderungen: lokal (Yours) und vom Server (Theirs). Im unteren Fenster sieht man die fertige Datei.

![](/wp-content/uploads/2013/06/060313_1858_keineangstv2.png)

Wenn hier beide Funktionen übernommen werden sollen, dann muss man einfach nur jede Änderungen aus dem Kontextmenü mit “Apply Change” anwenden. Im untern Fenster kann man dann die Änderungen sehen.

![](/wp-content/uploads/2013/06/060313_1858_keineangstv3.png)

Nach Bestätigung auf OK sind die Änderungen LOKAL verfügbar. Jetzt muss man den Merge testen: Build erstellen, Codeanalyse und UnitTests durchführen etc. Dieser Teil wird oft vergessen oder vernachlässigt! Sind alle Tests erfolgreich, dann können die Änderungen eingecheckt werden.

Eine sehr komfortable Version ist der AutoMerge. Wenn dieser aktiviert ist, dann kann sie problemlos benutzen werden. Wenn der TFS Änderungen nicht automatisch zusammenführen kann, dann ist die Funktion deaktiviert und der Merge muss von Hand durchgeführt werden.

![](/wp-content/uploads/2013/06/060313_1858_keineangstv4.png)

Probleme beim Mergen werden oft durch veränderte Projektdateien (.csproj) verursacht. Dabei verhalten sich diese Dateien genau wie anderen auch. Im Beispielprojekt wurde von 2 Entwicklern je eine Datei hinzugefügt:

![](/wp-content/uploads/2013/06/060313_1858_keineangstv5.png)

Man muss jetzt nur über Apply Both Changes…

![](/wp-content/uploads/2013/06/060313_1858_keineangstv6.png)

beide Dateien übernehmen. Fertig.

![](/wp-content/uploads/2013/06/060313_1858_keineangstv7.png)

Auch komplexe Änderungen lassen sich so einfach zusammenführen. Gelöschter Text wird immer rot angezeigt. Blau sind Änderungen. Hinzugefügte Elemente werden grün angezeigt. Mit gedrückter Ctrl./STRG Taste können mehrere Änderungen selektiert und dann “Apply Change” angewendet werden.

![](/wp-content/uploads/2013/06/060313_1858_keineangstv8.png)

Wie man in folgender Abbildung sieht, wurden alle Änderungen sauber zusammengeführt.

![](/wp-content/uploads/2013/06/060313_1858_keineangstv9.png)

Weiterführende Informationen finden Sie auf MSDN:

-   [Resolve Conflicts between Two Files](http://msdn.microsoft.com/en-us/library/ms181433%28v=vs.100%29.aspx)

-   [Specify AutoResolve Resolution Options](http://msdn.microsoft.com/en-us/library/dd548067\(v=vs.100\).aspx)
