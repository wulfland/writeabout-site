---
title: "Fix slow performance of npm tasks on TFS build agent"
date: "2017-07-31T09:04:09+01:00"
updated: "2017-07-31T09:04:09+01:00"
slug: "fix-slow-performance-of-npm-tasks-on-tfs-build-agent"
wpId: 1394
wpGuid: "https://mkaufmannblog.wordpress.com/?p=1394"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["alm","tfs","vsts"]
tags: ["build","nodejs","npm","tfs"]
excerpt: "Problem TFS or VSTS builds that contain npm tasks take a very long time on a private build agent. As you can see in the image, each npm stept takes more then 6 minutes – even a npm config. If you…"
cover: "/wp-content/uploads/2017/07/1_slow_npm_on_tfs_build_agent.png"
---
# Problem

TFS or VSTS builds that contain npm tasks take a very long time on a private build agent.

[![slow\_npm\_on\_tfs\_build\_agent](/wp-content/uploads/2017/07/1_slow_npm_on_tfs_build_agent_thumb.png "slow npm on tfs build agent")](/wp-content/uploads/2017/07/1_slow_npm_on_tfs_build_agent.png)

As you can see in the image, each npm stept takes more then 6 minutes – even a npm config. If you run npm from the console the performance is normal.

[![fast\_npm\_on\_tfs\_build\_agent\_console](/wp-content/uploads/2017/07/2_slow_npm_on_tfs_build_agent_console_thumb.png "fast npm on tfs build agent console")](/wp-content/uploads/2017/07/2_slow_npm_on_tfs_build_agent_console.png)

If you look in the npm log there is a 3 minute gap between npm steps.

```text
...
2017-07-20T11:25:42.9862610Z ; "npm config ls -l" to show all defaults.
2017-07-20T11:28:51.0460295Z ##[debug]rc:0
...
2017-07-20T11:29:52.2615357Z npm info ok
2017-07-20T11:32:00.7048922Z ##[debug]rc:0
```

# Solution

In my case I had a very new version of nodejs (8.2.0) installed on the build agent. The downgrade to the latest LTS (long term support) version (6.11.1) resolved the issue for me.

[![3\_fast\_npm\_on\_tfs\_build\_agent\_with\_nodejs\_lts](/wp-content/uploads/2017/07/3_fast_npm_on_tfs_build_agent_with_nodejs_lts_thumb.png "3_fast_npm_on_tfs_build_agent_with_nodejs_lts")](/wp-content/uploads/2017/07/3_fast_npm_on_tfs_build_agent_with_nodejs_lts.png)

What’s important: this is not a general issue. I tried the version 8.2 on a azure build machine with vsts and had no issues. This seems related to the specific environment. But as long as there is no need to update nodejs I will stay on the latest LTS on my build machines. There is also a separate chocolatey package for lts versions of nodejs.
