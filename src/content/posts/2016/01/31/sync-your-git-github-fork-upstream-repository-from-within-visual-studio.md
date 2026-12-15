---
title: "Sync your GitHub fork from within Visual Studio"
date: "2016-01-31T15:36:17+00:00"
updated: "2016-02-01T16:27:32+00:00"
slug: "sync-your-git-github-fork-upstream-repository-from-within-visual-studio"
wpId: 716
wpGuid: "https://mkaufmannblog.wordpress.com/?p=716"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["alm","development","github","visual-studio"]
tags: ["fork","github","visualstudio"]
excerpt: "Sync a github fork with the upstream repository using git command or Visual Studio."
---
If you work with GitHub, a pretty common task is to update your fork with changes from the original repository. The [documentation on github](https://help.github.com/articles/syncing-a-fork) explains how you can do it from the command line. But since this is such a common task and merging is so much nicer from within Visual Studio I wanted to document the steps you need to do in Visual Studio.

Because Visual Studio has a native git support you can perform each step either on the command line or within Visual Studio.

# Add Upstream Repository

First we have to add the remote repository as the upstream repository.

```bash
$ git remote add upstream https://github.com/otheruser/repo.git
```

In Visual Studio Team Explorer go to Settings / Repository Settings and add the upstream repository to remotes.

[![image](/wp-content/uploads/2016/01/image_thumb27.png "image")](/wp-content/uploads/2016/01/image27.png)

[![image](/wp-content/uploads/2016/01/image_thumb28.png "image")](/wp-content/uploads/2016/01/image28.png)

[![image](/wp-content/uploads/2016/01/image_thumb29.png "image")](/wp-content/uploads/2016/01/image29.png)

# Fetch changes

Then we can fetch changes from the upstream repository:

```bash
$ git fetch upstream
```

In Team Explorer under Sync / Fetch you can now select Upstream as the source.

[![image](/wp-content/uploads/2016/01/image_thumb30.png "image")](/wp-content/uploads/2016/01/image30.png)

[![image](/wp-content/uploads/2016/01/image_thumb31.png "image")](/wp-content/uploads/2016/01/image31.png)

# Merge changes

To merge changes to your branch, you find your upstream repository in Team Explorer under Branches and can initiate the merge there.

```bash
$ git merge upstream/master
```

[![image](/wp-content/uploads/2016/01/image_thumb32.png "image")](/wp-content/uploads/2016/01/image32.png)

[![image](/wp-content/uploads/2016/01/image_thumb33.png "image")](/wp-content/uploads/2016/01/image33.png)

[![image](/wp-content/uploads/2016/01/image_thumb34.png "image")](/wp-content/uploads/2016/01/image34.png)

The Git integration in Visual Studio is pretty mature. But a lot of features are well hidden in the depth of the menus. But once you find the trick, everything seems much more comfortable then from the command line. You don’t need any “cheat sheets” any more.
