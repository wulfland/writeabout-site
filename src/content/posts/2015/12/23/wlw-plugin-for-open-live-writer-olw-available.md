---
title: "WLW Plugin for Open Live Writer #OLW available"
date: "2015-12-23T13:02:05+00:00"
updated: "2015-12-23T13:02:05+00:00"
slug: "wlw-plugin-for-open-live-writer-olw-available"
wpId: 591
wpGuid: "https://mkaufmannblog.wordpress.com/?p=591"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["uncategorized"]
tags: ["olw","openlivewriter"]
excerpt: "I use Windows Live Writer for quite some time to write my post for my WordPress blog. The last version that was published by Microsoft was in the year 2012. So I was very happy when a few days ago…"
---
I use Windows Live Writer for quite some time to write my post for my WordPress blog. The last version that was published by Microsoft was in the year 2012. So I was very happy when a few days ago the [Open Live Writer (OLW)](http://openlivewriter.org/) was announced. The OLW is an open source clone of the Windows Live Writer and is supported by a group of volunteers. Check out the [post from Scott Hanselman](http://www.hanselman.com/blog/AnnouncingOpenLiveWriterAnOpenSourceForkOfWindowsLiveWriter.aspx) for more details.

What kept me from using it until now was the missing [WLW Pluging](http://richhewlett.com/wlwsourcecodeplugin/) (The Live Writer Source Code Plug-in For WordPress.com Blogs) from [Rich Hewlett](http://richhewlett.com/). I always used to insert my code snippets. So when I mentioned this two days ago on twitter [Scott Lovegrove](https://twitter.com/scottisafool "https://twitter.com/scottisafool") got in touch with Rich Hewlett and a few hours later we had the first beta version of the Plugin. Here is the link to the post from Rich Hewlett: [http://richhewlett.com/2015/12/22/openlivewriter-version-of-syntax-highlighter-plugin-available-now/](http://richhewlett.com/2015/12/22/openlivewriter-version-of-syntax-highlighter-plugin-available-now/ "http://richhewlett.com/2015/12/22/openlivewriter-version-of-syntax-highlighter-plugin-available-now/")

I downloaded the plugin today and installed it without any problems just by copying the files to $($env:LOCALAPPDATA)\\OpenLiveWriter\\app-0.5.1.3\\Plugins and unblocking them.

[![image](/wp-content/uploads/2015/12/image_thumb.png "image")](/wp-content/uploads/2015/12/image.png)

The plugin in action:

```csharp
public void HelloWorld()
{
    Console.WriteLine("Hello World!");
}
```

The OLW hast still some minor bugs and is missing spellchecking – but so far it works good and I will use it for all the post from now on. Thanks to Scott Lovegrove and Rich Hewlett for the fast help. And thanks to everyone involved in the OLW project. You did a great job and I hope I can help in the futre.
