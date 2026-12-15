---
title: "Release management trial license has expired"
date: "2016-01-27T10:06:30+00:00"
updated: "2016-01-27T10:06:57+00:00"
slug: "release-management-trial-license-has-expired"
wpId: 698
wpGuid: "https://mkaufmannblog.wordpress.com/?p=698"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["alm","devops","tfs"]
tags: ["alm","releasemanagement","tfs"]
excerpt: "The license of the Release Management Server at one of my client expired multiple times. This time I was really sure that I had installed the correct version from MSDN. When I looked around I found…"
---
The license of the Release Management Server at one of my client expired multiple times.

[![err](/wp-content/uploads/2016/01/err_thumb.png "err")](/wp-content/uploads/2016/01/err.png)

This time I was really sure that I had installed the correct version from MSDN. When I looked around I found the [answer on msdn](http://blogs.msdn.com/b/aseemb/archive/2015/08/28/release-management-trial-license-has-expired.aspx). As it turned out the problem is not, that the license had expired. The user under which the application pool is running has to load a user profile to read the license. This can be configured in iis.

[![image](/wp-content/uploads/2016/01/image_thumb26.png "image")](/wp-content/uploads/2016/01/image26.png)
