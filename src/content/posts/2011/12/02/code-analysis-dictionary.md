---
title: "Verwenden eines Wörterbuches für die Codeanalyse (Code Analysis Dictionary)"
date: "2011-12-02T11:18:53+00:00"
updated: "2013-05-31T11:47:19+00:00"
slug: "code-analysis-dictionary"
wpId: 18
wpGuid: "https://mkaufmannblog.wordpress.com/?p=18"
author: "Michael (Mike) Kaufmann"
lang: "de"
categories: ["development"]
tags: ["code-analysis","development","net"]
excerpt: "Um der Codeanalyse Eigennamen beizubringen, kann man dem Projekt eine “Dictionary” hinzufügen. Warning 6 CA1704 : Microsoft.Naming : Correct the spelling of ‘Alegri’ in assembly name…"
---
Um der Codeanalyse Eigennamen beizubringen, kann man dem Projekt eine “Dictionary” hinzufügen.

Warning    6    CA1704 : Microsoft.Naming : Correct the spelling of **‘Alegri’** in assembly name ‘Alegri.SharePoint.FarmSolution1.dll’.    Alegri.SharePoint.FarmSolution1

Warning    6    CA1709 : Microsoft.Naming : Correct the casing of **‘MPP’** in namespace name ‘Alegri.SharePoint.FarmSolution1.eMPP’ by changing it to ‘Mpp’.    Alegri.SharePoint.FarmSolution1

Einfach eine XML Datei mit dem Namen CustomDictionary.xml dem Projekt hinzufügen.

```xml
<?xml version="1.0" encoding="utf-8" ?>
<Dictionary>
<Words>
<Unrecognized>
<Word></Word>
</Unrecognized>
<Recognized>
<Word>Alegri</Word>
</Recognized>
<Deprecated>
<Term PreferredAlternate=""></Term>
</Deprecated>
<Compound>
<Term CompoundAlternate=""></Term>
</Compound>
<DiscreteExceptions>
<Term></Term>
</DiscreteExceptions>
</Words>
<Acronyms>
<CasingExceptions>
<Acronym>MPP</Acronym>
</CasingExceptions>
</Acronyms>
</Dictionary>
```

Danach die Buildaction für die Datei auf “CodeAnalysisDictionary” stellen und die Warnungen sind weg.

![](/wp-content/uploads/2013/05/053113_1118_verwendenei1.png)
Eine ausführliche Beschreibung findet ihr auf [msdn](http://msdn.microsoft.com/en-us/library/bb514188.aspx).
