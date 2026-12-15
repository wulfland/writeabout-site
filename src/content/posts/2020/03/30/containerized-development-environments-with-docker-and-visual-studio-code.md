---
title: "Containerized development environments with docker and Visual Studio Code"
date: "2020-03-30T19:39:38+01:00"
updated: "2020-03-30T19:39:38+01:00"
slug: "containerized-development-environments-with-docker-and-visual-studio-code"
wpId: 1749
wpGuid: "http://writeabout.net/?p=1749"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["alm","cloud","devops"]
tags: ["code","docker","remote-container","remote-wsl","vscode","wsl","wsl2"]
excerpt: "How to set up a containerized development environment with wsl2, docker and Visual Studio Code."
cover: "/wp-content/uploads/2020/03/2020-03-30-19_31_09-devcontainer.json-python-dev-dev-container_-python-3-visual-studio-code.png"
---
I’ve never developed anything with python – but I had to install and run it on many build agents. Python was always painful, because of the many different version. In my current project there are many solutions with python script, and I must work on some of them. So – I’m going to learn Python, yeah!

But I don’t just want to learn python. I want to do it in an isolated and reusable environment. So instead of installing python, my idea was to use docker and Visual Code. And if we are here – let’s use docker on the Windows Subsystem for Linux (WSL) “2”. The setup looks like this:

-   Windows 10 Home
-   Windows Subsystem for Linux (WSL) 2 with Ubuntu
-   **Docker** Edge
-   **Visual Studio Code**
-   **Remote Container Extension**

**Note: You don’t need to use WSL 2 for this. This works perfectly with Docker without WSL! But I work a lot with WSL anyway and wanted to have docker work with the new WSL2. If you want to run in normally on Docker you can go to** [Install Visual Studio Code and the Remote Container Extension](#install-vscode).

## Install WSL 2 with Ubuntu

For WSL 2 you need the **Insider Preview** Build 18975 or later. That means you have to switch to the insider “**Slow**” ring, if you are not already. This can take some time, until the updates are installed.

Once you are on the insider build, you can activate WSL and install Ubuntu from the store. To enable WSL execute the following commands:

```powershell
dism.exe /online /enable-feature /featurename:Microsoft-Windows-Subsystem-Linux /all /norestart
dism.exe /online /enable-feature /featurename:VirtualMachinePlatform /all /norestart
```

Restart your machine.

Now go to the Microsoft Store and install [Ubuntu](https://www.microsoft.com/en-us/p/ubuntu/9nblggh4msv6?activetab=pivot:overviewtab) app. Open the app and provide a root password for your user.

Now open a shell `wsl -l -v`. You see now a list of all your distros (at least Ubuntu). Now enter `wsl –set-version <name> 2`. The name must be exactly the name from the output of the previous command. If you want to make wsl 2 your default, you can do this with `wsl –set-default-version 2`.

![Configure WSL 2 for your Linux distribution.](/wp-content/uploads/2020/03/2020-03-30-18_41_36-kaufm.png)

## Install Docker

Now download the [Edge Version of Docker for Windows](https://download.docker.com/win/edge/Docker%20Desktop%20Installer.exe) from [docker.com](https://hub.docker.com/editions/community/docker-ce-desktop-windows/). The setup will detect that you are running wsl 2 and ask you, if you want to use it. Say yes.

After the installation, go to docker settings (right click docker icon in tray à settings). Under Resources / WSL Integration you find you WSL 2 distro. Select the distro you want to run docker on.

![Select WSL Instance in Docker](/wp-content/uploads/2020/03/2020-03-30-18_50_24-settings.png)

Now open a terminal and type `docker run -it alpine`. This starts a docker container. If you now open an Ubuntu shell you can type `docker ps` and you can see the running alpine instance.

![Run a docker container](/wp-content/uploads/2020/03/2020-03-30-18_56_39-kaufm.png)

![See docker container in ubuntu](/wp-content/uploads/2020/03/2020-03-30-20_17_36-..c_users_kaufm.png)

## Install Visual Studio Code and the Remote Container Extension

Download and install [Visual Studio Code](https://code.visualstudio.com/download) . I recommend the following extensions (F1 à Install Extensions):

1.  [Docker](https://marketplace.visualstudio.com/items?itemName=ms-azuretools.vscode-docker)
2.  [Remote-WSL](https://code.visualstudio.com/remote-tutorials/wsl/getting-started)
3.  [Remote-Containers](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-containers)

## Set-Up your repo to support containerized development

Clone your repo (in my case a repo containing some python files). Click the small green icon in the left bottom corner and select “Remote-Containers: Open Folder in Container…”. Select your repository. Now you can select a template for your docker container.

![](/wp-content/uploads/2020/03/2020-03-30-19_22_29-my-python-development-environment.docx-word.png)

In my case it’s Python 3. There are a lot of templates. Also C# or F# with .NET, Java, Go and many more.

![](/wp-content/uploads/2020/03/2020-03-30-19_23_23-visual-studio-code.png)

The extension creates a folder `.devcontainer` that contains a dockerfile and a `devcontainer.json` file. The dockerfiles defines the container. The devcontainer.json does all the magic. Use this file to install for example your dependencies in a post create command.

![Show VS Code connected to the container with config files.](/wp-content/uploads/2020/03/2020-03-30-19_31_09-devcontainer.json-python-dev-dev-container_-python-3-visual-studio-code.png)

You are now connected to the container. You can see this in the left corner. Note that I don’t have python installed on my machine – but I can run python in the terminal in the container.

## Environment Variables

Normally you need some environment variables inside your container (access tokens, URLs, config etc.). You can specify them in the `devontainer.json`. You can add a section “containerEnv” that sets variables that should apply to the entire container. Or you use “remoteEnv” for variables that are only available for Visual Studio Code and related processes. Note that the file has syntax highlighting. It’s easy to add new configuration sections.

![](/wp-content/uploads/2020/03/2020-03-30-19_39_46-e2978f-devcontainer.json-python-dev-dev-container_-python-3-visual-studio-code.png)

The other option is to use a .env file (i.e .devcontainer/devcontainer.env). Add the variables line by line with KEY=value syntax. Specify the .env file as a runarg in the devcontainer.json:

```javascript
"runArgs": ["--env-file",".devcontainer/devcontainer.env"]
```

## Conclusion

Now I have a complete python development environment with all dependencies running in docker container on my Ubuntu distro in WSL2. I can run tests and debug the application. This is really awesome. It’s a little bit more time to set it up – but onboarding new team members is so much easier – with only one new member you have to time back that you spent for automation.

I can’t wait to try this out with a real programming language like .NET Core 😉

#### Additional Links

[Install WSL2](https://docs.microsoft.com/en-us/windows/wsl/wsl2-install)

[Docker for WSL Tech Preview](https://docs.docker.com/docker-for-windows/wsl-tech-preview/#download)

[Docker in WSL2](https://code.visualstudio.com/blogs/2020/03/02/docker-in-wsl2)

[Remote-Containers Advanced](https://code.visualstudio.com/docs/remote/containers-advanced)
