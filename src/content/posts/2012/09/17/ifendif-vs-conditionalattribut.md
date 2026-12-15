---
title: "#if/#endif vs. ConditionalAttribut"
date: "2012-09-17T06:43:43+00:00"
updated: "2013-06-11T06:58:55+00:00"
slug: "ifendif-vs-conditionalattribut"
wpId: 160
wpGuid: "https://mkaufmannblog.wordpress.com/?p=160"
author: "Michael (Mike) Kaufmann"
lang: "de"
categories: ["daily-sharp","development"]
tags: []
excerpt: "Mit #if und #endif erstellter Code, der von der Build-Konfiguration anhängt, gilt in C# als schlechte Praxis. Es führt in den meisten Fällen zu schlecht les- und wartbarem Code. Außerdem können sich…"
---
Mit #if und #endif erstellter Code, der von der Build-Konfiguration anhängt, gilt in C# als schlechte Praxis. Es führt in den meisten Fällen zu schlecht les- und wartbarem Code. Außerdem können sich schnell Bugs einschleichen, die extrem schwer zu finden sind. Der folgende Code veranschaulicht, wie so etwas zum Beispiel passieren kann:

```csharp
string msg = null;
#if DEBUG
msg = GetDiagnosticData();
#endif
Console.WriteLine(msg);
```

Wenn jetzt aber doch eine abhängige Konfiguration benötigt wird? Ein typisches Beispiel ist Trace. Das .NET Framework hat dafür das [ConditionalAttribut](http://msdn.microsoft.com/en-us/library/system.diagnostics.conditionalattribute.aspx). Das Attribut wird z.B. von den Trace- und Debug-Klassen im System.Diagnostics-Namensraum verwendet. Das Attribut muss auf einer Funktion vom Typ void angebracht sein:

```csharp
static void Main(string[] args)
{
    WriteDebugString();
    Console.WriteLine("Done.");
    Console.ReadKey();
}
[Conditional("DEBUG")]
private static void WriteDebugString()
{
    Console.WriteLine("Conditional Text");
}
```

Der große Vorteil ist, dass seine solche Funktion an vielen Stellen verwendet werden kann. Ist das Compiler-Symbol nicht definiert, dann wird auch der Funktionsaufruf nicht kompiliert. Im Release-Build würde der obige Code im IL Code wie folgt aussehen:

```csharp
static void Main(string[] args)
{
    Console.WriteLine("Done.");
    Console.ReadKey();
}
```

Es spart sich also die Performance-Kosten gegenüber einer Funktion, die intern mit #if/#end if bedingten Code hat, da ja bei jedem Aufruf sonst eine leere Funktion aufgreufen würde.

![](/wp-content/uploads/2013/06/061113_0643_ifendifvs1.png)Vermeide konfigurationsabhängigen Code wann immer möglich.

![](/wp-content/uploads/2013/06/061113_0643_ifendifvs2.png)Wenn wirklich nötig, dann verwende das ConditionalAttribut anstelle von #if/#endif.
