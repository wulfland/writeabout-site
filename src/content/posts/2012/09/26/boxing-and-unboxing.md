---
title: "Boxing and Unboxing"
date: "2012-09-26T06:31:19+00:00"
updated: "2013-06-11T06:38:08+00:00"
slug: "boxing-and-unboxing"
wpId: 154
wpGuid: "https://mkaufmannblog.wordpress.com/?p=154"
author: "Michael (Mike) Kaufmann"
lang: "de"
categories: ["daily-sharp","development"]
tags: ["c","development","net"]
excerpt: "Welche Variante gefällt Ihnen besser: Instinktiv werden die meisten erst einmal Variante a bevorzugen. 10.ToString() sieht einfach komisch aus. Dafür gibt es auch noch nicht einmal Unterstützung…"
---
Welche Variante gefällt Ihnen besser:

```csharp
// A:
Console.WriteLine("Zahlen: {0}, {1}, {2}", 10, 20, 30);

// B:
Console.WriteLine("Zahlen: {0}, {1}, {2}", 10.ToString(), 20.ToString(), 30.ToString());
```

Instinktiv werden die meisten erst einmal Variante a bevorzugen. 10.ToString() sieht einfach komisch aus. Dafür gibt es auch noch nicht einmal Unterstützung durch IntelliSense.

Aber schauen wir uns mal Variante A genauer an:

Die Zahlen sind Integer-Werte (und Integer-Werte sind Value-Typen!). Die Methode Console.WriteLine() hat aber keine Überladung, die Integer-Werte übernimmt. Sie übernimmt nur Paramter vom Typ System.Object. Wenn ein Wertetyp als Object verwendet wird, stellt der JIT-Compiler auf dem Heap eine Box in die eine Kopie des Objektes gelegt wird. Jeder Zugriff auf das Objekt erfolgt über eine Kopie aus der “Box”. Dieser Prozess nennt sich [boxing und unboxing](http://msdn.microsoft.com/en-us/library/yz2be5wk\(v=vs.80\).aspx) und ist leider aufwendig. Was passiert ist quasi folgendes:

```csharp
int i = 10;
object obj = i; // boxing
SomeMethod(obj);
void SomeMethod(object obj)
{
    int i = (int)obj; // unboxing
    Console.WriteLine("...", i.ToString());
}
```

So Code würde natürlich niemand schreiben! Deshalb ist es wichtig darauf zu achten, wann Wertetypen als Object übergeben werden. Variante b wäre also in diesem Fall vorzuziehen.
