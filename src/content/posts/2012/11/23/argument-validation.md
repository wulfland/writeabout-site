---
title: "Argument Validation"
date: "2012-11-23T18:45:21+00:00"
updated: "2013-06-03T18:51:41+00:00"
slug: "argument-validation"
wpId: 71
wpGuid: "https://mkaufmannblog.wordpress.com/?p=71"
author: "Michael (Mike) Kaufmann"
lang: "de"
categories: ["daily-sharp","development"]
tags: ["c","development","error-handling","net","programming","source-code"]
excerpt: "Es ist gute Praxis alle Argumente zu validieren, bevor sie verwendet werden. Würde in diesem Beispiel das Argument nicht geprüft, dann würde eine DivideByZeroException geworfen werden (was…"
---
Es ist gute Praxis alle Argumente zu validieren, bevor sie verwendet werden.

```csharp
public static double Divide(double divident, double divisor)

{

    if (divisor <= 0)

        throw new ArgumentOutOfRangeException("divisor", "Divisor must be nonnegative.");

    return divident / divisor;

}
```

Würde in diesem Beispiel das Argument nicht geprüft, dann würde eine DivideByZeroException geworfen werden (was zugegebenermaßen in diesem Beispiel auch nicht ganz sinn frei wäre – aber ich denke der Gedanke dahinter ist klar).

Besonders bei Referenztypen ist es kritisch, da diese NULL sein können. Wird die Validierung vergessen, dann wird eine NullReferenceException geworfen. Deshalb gibt es in der Codeanalyse auch die Regel [CA1062: Validate arguments of public methods](http://msdn.microsoft.com/en-us/library/ms182182.aspx).

Würde eine Methode so aussehen:

```csharp
public void CallMethodUnvaildated(object obj, string s)

{

    string msg = obj.ToString() + s.TrimEnd('/');

    Console.WriteLine(msg);

}
```

Würde man eine NullReferenceException bekommen, wenn das Objekt NULL wäre. Außerdem muss man aufpassen, dass das System nicht in einen inkonsistenten Zustand kommt. Besser ist es so:

```csharp
public void CallMethodVaildated(object obj, string s)

{

    if (obj == null)

        throw new ArgumentNullException("obj");

    if (s == null)

        throw new ArgumentNullException("s");

    string msg = obj.ToString() + s.TrimEnd('/');

    Console.WriteLine(msg);

}
```

Jetzt wird eine

```csharp
ArgumentNullException
```

geworfen, die den Namen des Parameters enthält.

Nun besteht eine Anwendung aber aus vielen Schichten. Für das öffentliche Interface ist das relevant. Intern produzieren wir aber einen Haufen Code, der nichts bringt, da wir besser auf Clientseite sicherstellen, dass NULL erst gar nicht übergeben wird. Dieser Code macht die Funktionen schlechter lesbar und muss mit gewartet werden. Außerdem braucht jede Validierung auch einen eigenen Test, da sonst die Codeabdeckung in die Knie geht. Viel Arbeit also für nix…

Wenn die Methoden nur intern aufgerufen werden, dann ist es besser Sie als internal und nicht als public zu kennzeichnen. Ist der Code in einer anderen Assembly, dann kann das InternalVisibleToAttribute in der AssemblyInfo.cs verwendet werden:

```csharp
[assembly:InternalsVisibleTo("AssemblyNameOhneDLL")]
```

Dieses Attribut ist übrigens auch für das Testen sehr hilfreich. Ist die Assembly signiert, dann muss die Gegen-Assembly auch signiert werden und das PublicToken angegeben werden (siehe [http://wp.me/p3AlMw-M](/2013/01/17/internalsvisibleto-attribut/)).

Ist es nicht möglich, die Methode mit internal zu markieren, dann kann u.U. die Meldung auch unterdrückt werden:

```csharp
[SuppressMessage("Microsoft.Design", "CA1062:Validate arguments of public methods", Justification = "Only called internally.")]

public void TrustedCallers(object obj, string s)

{

    string msg = obj.ToString() + s.TrimEnd('/');

    Console.WriteLine(msg);

}
```

Allerdings muss man darauf achten dabei keine Sicherheitslücken entstehen zu lassen.

-   In “wirklich” öffentlichen Methoden immer alle Argumente validieren.
-   Bei der Validierung eine ArgumentXXXException mit dem ParameterNamen werfen.
-   Interne Methoden nach Möglichkeit als internal markieren.
