---
title: "Shrink your WSL2 virtual disk on Windows home"
date: "2021-10-14T10:05:55+01:00"
updated: "2022-01-23T09:10:24+01:00"
slug: "shrink-your-wsl2-virtual-disk-on-windows-home"
wpId: 1916
wpGuid: "https://writeabout.net/?p=1916"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["uncategorized"]
tags: ["docker","featured","linux","windows10","windows11","wsl","wsl2"]
excerpt: "Shrink your WSL2 virtual disk on Windows 10 or 11 Home Edition without Optimize-VHD commandlet."
cover: "/wp-content/uploads/2021/10/2021-10-14-11_04_02-c__windows_system32_diskpart.exe_.png"
---
I’m running Windows 11 home preview for quite some time. And since then, I’m constantly running out of disk space. I already started to exclude some folders in OneDrive – even if the data only was available online.

I found that I have a lot of docker large images (**docker images**) that are unused so I removed them:

```bash
$ docker system prune --all
```

But the effect was not noteable. Then I found the post [Shrink your WSL2 Virtual Disks and Docker Images and Reclaim Disk Space](https://www.hanselman.com/blog/shrink-your-wsl2-virtual-disks-and-docker-images-and-reclaim-disk-space) by [Scott Hanselman](https://twitter.com/shanselman). The problem: the commandlet `optimize-vhd` is not available on Windows Home edition! But I found an [older post](https://stephenreescarter.net/how-to-shrink-a-wsl2-virtual-disk/) from [Stephen](https://twitter.com/valorin) that explains how you do it with diskpart.

So here is the combination of both posts:

1.  Go to **`~\AppData\Local\Docker\wsl\data`** and check the file size of **`ext4.vhdx`**. Right click the file and select “*Copy as path*“.
2.  Shutdown wsl and open diskpart:

```bash
$ wsl --shutdown
$ diskpart
```

3\. Diskpart open in a new window. Select the disk and compact it:

```text
select vdisk file=<right click to paste complete path to ext4.vhdx>
compact vdisk
```

That’s it. It reduced my disk size from 70GB to 7.5GB!

I spent a lot of time researching why **`Optomize-Vhd`** is not available. So I thought I document this here for all Windows Home users with WSL2.
