---
title: "Set up a Linux Build Agent for Docker"
date: "2016-11-28T15:50:05+01:00"
updated: "2021-10-14T10:32:31+01:00"
slug: "set-up-a-linux-build-agent-for-docker"
wpId: 1264
wpGuid: "https://mkaufmannblog.wordpress.com/?p=1264"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["alm","devops","vsteam","vsts"]
tags: ["build","docker","linux","vsteam","vsts"]
excerpt: "Docker is getting more and more popular. At Connect() 2016 Microsoft announced the Azure Web Apps on Linux that support docker. To build your containers in a CI build you need a Linux build agent…"
cover: "/wp-content/uploads/2016/11/dockericon.png"
---
Docker is getting more and more popular. At Connect() 2016 Microsoft announced the [Azure Web Apps on Linux that support docker](https://buildazure.com/2016/11/18/deploy-docker-containers-to-azure-web-apps-on-linux/ "deploy-docker-containers-to-azure-web-apps-on-linux"). To build your containers in a CI build you need a Linux build agent. Since the documentation is scattered around I provide you with the shortest way to set up a Linux build agent in Azure.

# Create Docker machine in Azure

The easiest way to set up a Docker machine in Azure is with the docker-machine command. It has a [driver for Azure](https://docs.docker.com/machine/drivers/azure/) that lets you create the machine from within your PowerShell. Check docker-machine create –help for all options.

```powershell
docker-machine create --driver azure --azure-subscription-id {subscriptionid} --azure-location westeurope --azure-resource-group {resourcegroup} {machinenameinlowercase}
```

If you run the command the first time you have to log in in your browser to [https://aka.ms/devicelogin](https://aka.ms/devicelogin "https://aka.ms/devicelogin") and enter the code from PowerShell.

[![log in to azure driver](/wp-content/uploads/2016/11/image_thumb.png "log in to azure driver")](/wp-content/uploads/2016/11/image.png)

The authentication is cached by the driver for two weeks.

Now you could ssh into your machine with docker-machine ssh {machinename} – but you cannot paste things to the console. So it’s better to create a putty connection. Run

docker-machine env dockerbuild

The output will tell you everything you will need in the next steps. Make sure to backup the certificates and the other files.

# Configure Putty to access the machine

Open puttygen and load id\_rsa. Click “Save private key” and confirm the dialog. Save the file in the same directory as id\_rsa.ppk.

[![puttygen\_save\_rsa\_id](/wp-content/uploads/2016/11/image_thumb1.png "puttygen_save_rsa_id")](/wp-content/uploads/2016/11/image1.png)

Now open putty. Enter the IP from the docker-machine env command.

[![putty ip](/wp-content/uploads/2016/11/image_thumb2.png "putty ip")](/wp-content/uploads/2016/11/image2.png)

Set the user to docker-user.

[![putty docker-user](/wp-content/uploads/2016/11/image_thumb3.png "putty docker-user")](/wp-content/uploads/2016/11/image3.png)

Brows for the certificate id\_rsa.ppk your created with puttygen.

[![set certificate](/wp-content/uploads/2016/11/image_thumb4.png "set certificate")](/wp-content/uploads/2016/11/image4.png)

Save your session and connect to the machine.

[![image](/wp-content/uploads/2016/11/image_thumb5.png "image")](/wp-content/uploads/2016/11/image5.png)

# Create a Personal Access Token (PAT)

To install the build agent you need a Personal Access Token (PAT). Log in to you VSTS account and go to Security under your profile.

[![Security section in VSTS](/wp-content/uploads/2016/11/image_thumb6.png "Security section in VSTS")](/wp-content/uploads/2016/11/image6.png)

Click Add to create a new token. You can limit the access to read and manage Agent Queues.

[![image](/wp-content/uploads/2016/11/image_thumb7.png "image")](/wp-content/uploads/2016/11/image7.png)

Copy the token for later use.

# Install the agent

To install the agent and all tools required for a typical agent (like npm, JRE, JDK etc.) we can use a shell script from github. Donovan Brown explained this in [his blog](http://donovanbrown.com/post/Building-a-Linux-Based-Visual-Studio-Team-Service-Build-Machine-with-Docker-Support "Building-a-Linux-Based-Visual-Studio-Team-Service-Build-Machine-with-Docker-Support").

Replace all values in {} with your data. Then just paste the entire command to putty and hit enter.

```powershell
wget -O - https://raw.githubusercontent.com/DarqueWarrior/linuxSetup/master/linuxSetup.sh | bash && cd ~/Agents/a1 && ./config.sh --acceptteeeula --runasservice --url https://{YourAccount}.visualstudio.com --auth PAT --pool {AgentQueue} --token {YourToken} --agent {NameForAgent} --work _work && sudo ./svc.sh install && sudo ./svc.sh start
```

The command may run some time. After it completes your agent should be working.

[![image](/wp-content/uploads/2016/11/image_thumb8.png "image")](/wp-content/uploads/2016/11/image8.png)

If your done make sure to backup all files and information from `docker-machine env {name}`. You will need this information to create a Docker Host Connection.
