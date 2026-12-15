---
title: "Cast vs. As/Is-Operator"
date: "2012-09-12T07:12:45+00:00"
updated: "2013-06-11T07:23:08+00:00"
slug: "cast-vs-asis-operator"
wpId: 166
wpGuid: "https://mkaufmannblog.wordpress.com/?p=166"
author: "Michael (Mike) Kaufmann"
lang: "de"
categories: ["daily-sharp","development"]
tags: ["c","development","net"]
excerpt: "C# ist ja eine stark typisierte Sprache (von dynamic in C# 4.0 abgesehen). Mit den “Generics” wurde der Bedarf der Typumwandlung auch sehr reduziert. Trotzdem gibt es immer wieder die Situation, in…"
---
C# ist ja eine stark typisierte Sprache (von dynamic in C# 4.0 abgesehen). Mit den “Generics” wurde der Bedarf der Typumwandlung auch sehr reduziert. Trotzdem gibt es immer wieder die Situation, in der man ein Objekt umwandeln muss. Zum Beispiel bei der Verwendung von Hashtables. In diesem Fall hat man 2 Möglichkeiten:

**Verwendung des AS-Operators**

```csharp
object obj = Factory.GetObject();
var t = obj as MyType;
if (t != null)
{
    // work with t. It's a MyType
}
else
{
    // Report failure
}
```

**Verwendung von Cast**

```csharp
object obj = Factory.GetObject();
try
{
    var t = (MyType)obj;
    // work with t. It's a MyType
}
catch (InvalidCastException)
{
    // Report failure
}
```

Ich denke es ist offensichtlich, dass die erste Variante übersichtlicher und damit wartbarer ist. Außerdem hat sie einen Geschwindigkeitsvorteil, wenn das Objekt nicht von dem entsprechenden Typ ist, da keine Exception geworfen wird.

Wichtig ist, dass nicht erst mit IS geprüft wird, da der IS-Operator intern auch eine Umwandlung durchführt. Besser ist es mit AS umzuwandeln und das Ergebnis auf NULL zu prüfen.

Wann kann nun der AS-Operator nicht verwendet werden? Der AS-Operator funktioniert nur mit Referenztypen und nicht mit Value-Typen. Folgende Zeile würde also nicht kompilieren:

```csharp
object obj = Factory.GetObject();
var i = obj as int; // does not compile
```

Das Verhalten ist ganz klar, da ein Int ja nie NULL sein kann. Deshalb kann der AS-Operator nicht verwendet werden. Um nun keine Exceptions als Mittel des normalen Programmflusses zu verwenden, können wir den Is-Operator verwenden:

```csharp
object obj = Factory.GetObject();
int i;
if (obj is int)
{
    i = (int)obj;
    // work with i. It's an int
}
```

Um zur Laufzeit herauszubekommen, von welchem Typ ein Objekt ist, muss man bei der Verwendung des IS-Operators vorsichtig sein. Er gibt WAHR für alle Typen zurück, die von dem entsprechenden Typ erben. Um einen konkreten Laufzeittyp zu finden ist es besser folgendes zu tun:

if (obj.GetType() == typeof(MyType))

![](/wp-content/uploads/2013/06/061113_0712_castvsasis1.png)Vermeiden Sie Typumwandlungen. Wenn es doch nötig ist, dann verwende AS für Referenztypen und IS in Verbindung mit einem Cast für Value-Typen.

![](/wp-content/uploads/2013/06/061113_0712_castvsasis2.png)Verwenden Sie IS mit Vorsicht. Ggf. ist es besser den Lauzeittyp direkt zu vergleichen.

![](/wp-content/uploads/2013/06/061113_0712_castvsasis3.png)Verwenden Sie Casts, wenn es um Typumwandlungen geht, bei denen Daten verloren gehen können oder Seiteneffekte entstehen können.
