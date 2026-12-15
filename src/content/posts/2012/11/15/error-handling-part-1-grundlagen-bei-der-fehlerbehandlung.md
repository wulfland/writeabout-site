---
title: "Error Handling Part 1: Grundlagen bei der Fehlerbehandlung"
date: "2012-11-15T19:11:29+00:00"
updated: "2013-06-03T20:16:02+00:00"
slug: "error-handling-part-1-grundlagen-bei-der-fehlerbehandlung"
wpId: 110
wpGuid: "https://mkaufmannblog.wordpress.com/?p=110"
author: "Michael (Mike) Kaufmann"
lang: "de"
categories: ["daily-sharp","development"]
tags: ["c","development","exception-handling","net"]
excerpt: "In letzter Zeit wurde ich immer wieder gebeten etwas über Fehlerbehandlung zu schreiben. Da das Thema komplex und sehr umfangreich ist habe ich mich immer wieder darum gedrückt. Man sieht aber in…"
---
In letzter Zeit wurde ich immer wieder gebeten etwas über Fehlerbehandlung zu schreiben. Da das Thema komplex und sehr umfangreich ist habe ich mich immer wieder darum gedrückt. Man sieht aber in der Praxis leider doch, dass es immer wieder Probleme damit gibt. Deshalb habe ich mich jetzt endlich aufgerafft das Thema anzugehen.

Da das Thema zu Komplex für einen einzelnen Beitrag ist, werde ich das Ganze als Serie aufbauen:

1.  [Grundlagen der Fehlerbehandlung](/2012/11/15/error-handling-part-1-grundlagen-bei-der-fehlerbehandlung/)
2.  [Eigene Ausnahamen werfen](/2012/11/11/error-handling-part-2-eigene-ausnahmen-werfen/)
3.  [Guidelines nach David Abrahams](/2012/11/23/error-handling-part-3-guidelines-nach-david-abrahams/)
4.  [Fehlerbehandlung auf Anwendungsebene](/2012/12/12/error-handling-part-4-fehlerbehandlung-auf-anwendungsebene/)

Beim Verwenden einer Try-Catch-Anweisung kann man wirklich viel falsch machen. Viel mehr als einem meistens bewusst ist. Deshalb ist es wichtig sich die Grundlagen nochmals genauer anzusehen.

**Try-Anweisung
**Die Try-Anweisung schließt den Code ein, der auf Ausnahmen überwacht werden soll. Der Code darin wird bis zu der Stelle ausgeführt an der ein Fehler auftritt. Dort wird die Ausführung abgebrochen. Wichtig ist dabei sich im Klaren zu sein, welchen Statusänderungen ev. **nicht** ausgeführt werden. Eine Try-Anweisung benötigt immer eine catch oder eine finally Anweisungen – oder beide.

```csharp
object obj = null;
try
{
    int i = (int)obj;
}
```

**Catch-Anweisung
**Die Catch-Anweisung wird aufgerufen, wenn im try-block eine Ausnahme aufgetreten ist. Ein catch benötigt nicht unbedingt einen Ausnahmetyp:

```csharp
catch
{
}
```

In diesem Falle würde einfach bei allen Ausnahmen die Anweisung (hier nichts!) ausgeführt werden.
Wird ein Typ angegeben, so wird für jeden Ausnahmetyp die entsprechende Anweisung aufgerufen:

```csharp
catch (NullReferenceException)
{
}
catch (Exception)
{
}
```

Die Statements müssen immer von der speziellen zur allgemeineren Ausnahme gehen – ansonsten beschwert sich der Compiler. Ein variablentyp ist nicht erforderlich – um die Ausnahme zu behandeln macht es aber i.d.R. Sinn:

```csharp
catch (NullReferenceException ex)
{
    DoSomeThing(ex);
}
catch (Exception ex)
{
    DoSomeThing(ex);
}
```

Da jede Catch-Anweisung einen eigenen Scope hat kann immer derselbe Variablennamen verwendet werden.

**Finally
**

Die Finally-Anweisung wird im Anschluss an den Code im Try-Block ausgeführt – egal ob ein Fehler auftrat oder nicht. Sie eignet sich daher zum Aufräumen (Dispose von Objekten, Löschen von temp. Dateien etc.).

```csharp
finally
{
    CleanUp();
}
```

Man muss darauf Achten, dass beim Auftreten eines Fehlers ev. Nicht alle Objekte initialisiert wurde. Deshalb muss immer auf NULL geprüft werden.

**Fehlerbehandlung auf Klassenebene
**Wenn man nicht gerade das Fehlerhandling auf Applikationsebene implementiert, dann gibt es eigentlich nur folgende Gründe eine Fehlerbehandlung zu implementieren:

1.  Man muss Aufräumarbeiten erledigen – auch wenn Fehler auftreten: in diesem Fall reicht ein try-finally und man kann einfach auf den catch verzichten. Die originale Ausnahme wird dann an das aufrufende Programm weitergegeben und man verliert keine Informationen aus dem StackTrace.

2.  Man muss Fehler loggen damit Administratoren die Ursache beseitigen können. In diesem Fall muss man den Fehler im Catch-Bereich Loggen. Da das System aber immer noch in einem Fehlerhaften Zustand ist sollte man die Ausnahme trotzdem an das aufrufende Programm weitergeben.

3.  Man will oder muss den Fehler mit eigenen Informationen anreichern. Zum Beispiel könnte eine “FileNotFoundException” nicht deutlich genug sein. In diesem Falle sollten man ergänzen welche Datei fehlt, wozu wir sie brauchen etc. Hier ist es wichtig den richtigen Fehler zu fangen. Es darf hier auf keinen Fall System.Exception gefangen werden. Außerdem sollte darauf geachtet werden den StackTrace nicht zu verlieren.

4.  Man muss einen Fehler “schlucken”, da man zum Beispiel auf eine Bedingung testet und dann einen alternativen Weg wählen. Hier ist es ebenso wichtig den richtigen Fehler zu fangen. Es darf auch hier auf keinen Fall System.Exception gefangen werden!

**Rethrow
**Wenn man einen Fehler weiterreichen muss (2 + 3), dann muss wir darauf Achten, dass der StackTrace erhalten bleibt. Dies erreicht man durch einen einfachen Aufruf von throw.

```csharp
catch (Exception ex)
{
    throw;
}
```

Bitte nicht folgende machen, da dabei der Stack verloren gehen würde:

```csharp
throw ex;
```

Wenn wir den Fehler anreichen, dann sollten wir immer die originale Exception als InnerException angeben:

```csharp
catch (Exception ex)
{
    throw new Exception("Add significans to the error.", ex);
}
```

Soweit die Grundlagen zur Fehlerbehandlung in Klassen. Nochmal zusammengefasst:

![](/wp-content/uploads/2013/06/060313_1911_errorhandli1.png)Niemals Syste.Exception als Fehler fangen und “schlucken”!
![](/wp-content/uploads/2013/06/060313_1911_errorhandli2.png)Niemals das System nach einer Ausnahme in einem undefinierten Zustand lassen.
![](/wp-content/uploads/2013/06/060313_1911_errorhandli3.png)Keine Ausnahmen weiterleiten durch throw ex oder ohne die originale Ausnahme als InnerException anzuhängen.
![](/wp-content/uploads/2013/06/060313_1911_errorhandli4.png)Für Aufräumarbeiten nur try-finally verwenden
![](/wp-content/uploads/2013/06/060313_1911_errorhandli5.png)Immer darauf achten, dass das System nicht in einen undefinierten Zustand gerät!
![](/wp-content/uploads/2013/06/060313_1911_errorhandli6.png)Fehler durch eigene Informationen anreichern.

Weiterführende Informationen findet man auf MSDN:

-   [http://msdn.microsoft.com/en-us/library/vstudio/0yd65esw.aspx](http://msdn.microsoft.com/en-us/library/vstudio/0yd65esw.aspx)
-   [http://msdn.microsoft.com/en-us/library/vstudio/zwc8s4fz.aspx](http://msdn.microsoft.com/en-us/library/vstudio/zwc8s4fz.aspx)
-   [http://msdn.microsoft.com/en-us/library/vstudio/dszsf989.aspx](http://msdn.microsoft.com/en-us/library/vstudio/dszsf989.aspx)
