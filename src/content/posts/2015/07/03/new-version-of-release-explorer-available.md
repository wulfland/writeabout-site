---
title: "New Version of Release Explorer available"
date: "2015-07-03T08:26:10+00:00"
updated: "2015-07-03T08:26:10+00:00"
slug: "new-version-of-release-explorer-available"
wpId: 560
wpGuid: "https://mkaufmannblog.wordpress.com/?p=560"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["alm","devops"]
tags: ["alm","devops","releasemanager","tfs","visualstudio"]
excerpt: "There is a new version (2.1 beta) of the Release Explorer for Visual Studio 2013 available. The release explorer is a visual studio extension that allows you to manage your Release Management items…"
---
There is a new version (2.1 beta) of the [Release Explorer for Visual Studio 2013](https://visualstudiogallery.msdn.microsoft.com/81cdcbeb-7c10-4b3c-8ca6-b23a44777266) available. The release explorer is a visual studio extension that allows you to manage your Release Management items from within your Team Explorer in Visual Studio. It is still beta – but the new Version is a lot better than the previous.

The current version now allows you to connect to the server using your credentials and you don’t have to save the password in plain text here. This was the biggest pain in the first version for me.

[![clip\_image002](/wp-content/uploads/2015/07/clip_image002_thumb.jpg "clip_image002")](/wp-content/uploads/2015/07/clip_image002.jpg)

In the context menu of a release you can change the state of a release of view the log. The button View Steps and View Logs lead to the same page. There it is not possible to see the detailed log – but for a first glance into the build it’s really nice. It’s also nice that you can directly restart a stage or abandon a release. I haven tried this yet – so I just hope it’ll work.

[![clip\_image003](/wp-content/uploads/2015/07/clip_image003_thumb.png "clip_image003")](/wp-content/uploads/2015/07/clip_image003.png)

Starting a new release is still buggy. I’ not able to pick the correct Release Template and Build.

[![clip\_image004](/wp-content/uploads/2015/07/clip_image004_thumb.png "clip_image004")](/wp-content/uploads/2015/07/clip_image004.png)

[![clip\_image005](/wp-content/uploads/2015/07/clip_image005_thumb.png "clip_image005")](/wp-content/uploads/2015/07/clip_image005.png)

[![clip\_image006](/wp-content/uploads/2015/07/clip_image006_thumb.png "clip_image006")](/wp-content/uploads/2015/07/clip_image006.png)

So remember the tool is still a beta. But the current version has improved a lot and just viewing the list of release in Visual Studio is really a good thing. Keep up the good work, [John](http://blogs.msdn.com/b/jrspinella/).
