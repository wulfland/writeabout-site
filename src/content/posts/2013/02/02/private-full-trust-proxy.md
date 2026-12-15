---
title: "Private full trust proxy"
date: "2013-02-02T20:21:12+00:00"
updated: "2013-06-03T20:29:38+00:00"
slug: "private-full-trust-proxy"
wpId: 130
wpGuid: "https://mkaufmannblog.wordpress.com/?p=130"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["sharepoint"]
tags: ["sandboxed-solution","sharepoint"]
excerpt: "Einem Kunden von uns wollte nicht, dass ein FullTrustProxy für andere Anwendungen erreichbar ist. Deshalb wird zukünftig der Proxy wie folgt gesichert. Der Text soll in den Development Guidelines…"
---
*Einem Kunden von uns wollte nicht, dass ein FullTrustProxy für andere Anwendungen erreichbar ist. Deshalb wird zukünftig der Proxy wie folgt gesichert. Der Text soll in den Development Guidelines des Kunden ergänzt werden und ist deshalb in Englisch verfasst.*

In your projects you don’t want your full trust proxy to be accessible for other solutions. This would be a security issue. To secure your full trust proxy so that it can only be used by your application you have to provision your proxy arguments in a separate (common) assembly and mark the argument type with the internal modifier. To use these arguments in the farm- and sandboxed solutions you have to add the [InternalsVisibleToAttribute](http://msdn.microsoft.com/en-us/library/system.runtime.compilerservices.internalsvisibletoattribute.aspx) to the common assembly. The attribute is added to the Properties.cs like this:

```csharp
[assembly: InternalsVisibleTo("AssemblyName, PublicKey=…")]
```

You can get the public key by using the tool sn.exe with the option –Tp:

```powershell
sn.exe –Tp assembly.dll
```

In your proxy you can then evaluate the arguments by checking their type against you internal type:

```csharp
var convertedArgs = args as MyArgs;
if (convertedArgs == null)
    throw new SecurityException("This proxy operation can only be called with 'MyArgs'.")
```

The common assembly must be packaged in the farm and in the sandboxed solution.

![](/wp-content/uploads/2013/06/060313_2021_privatefull1.png)
