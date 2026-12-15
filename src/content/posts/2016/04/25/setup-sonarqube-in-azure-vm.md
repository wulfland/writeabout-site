---
title: "Setup SonarQube in Azure VM"
date: "2016-04-25T07:08:47+00:00"
updated: "2016-05-03T15:37:46+00:00"
slug: "setup-sonarqube-in-azure-vm"
wpId: 828
wpGuid: "https://mkaufmannblog.wordpress.com/?p=828"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["alm","azure","devops","technicaldept"]
tags: ["alm","azure","sonarqube","tfs","vsteam"]
excerpt: "If you have installed and integrated SonarQube once in TFS 2012 you know it was really painful. But a lot of things have changed and now it’s really easy to setup a new SonarQube instance in Azure…"
---
If you have installed and integrated SonarQube once in TFS 2012 you know it was really painful. But a lot of things have changed and now it’s really easy to setup a new SonarQube instance in Azure and integrate it into you build process and in Visual Studio. I did it this week and it was really fast and straight forward.

# Setup a machine in Azure

I wanted to have a machine for trainings and demos. That’s why I decided to use SQL Server 2014 on Windows 2012 R2. Like this I can turn the machine on and of easily.

[![New Azure VM](/wp-content/uploads/2016/04/image_thumb.png "New Azure VM")](/wp-content/uploads/2016/04/image.png)

[![SQL Server 2014 SP1 image](/wp-content/uploads/2016/04/image_thumb1.png "SQL Server 2014 SP1 image")](/wp-content/uploads/2016/04/image1.png)

Enter the basic data.

[![Vm Basic Data](/wp-content/uploads/2016/04/image_thumb2.png "Vm Basic Data")](/wp-content/uploads/2016/04/image2.png)

Use the size you like. I chose DS12.

[![VM Size](/wp-content/uploads/2016/04/image_thumb3.png "VM Size")](/wp-content/uploads/2016/04/image3.png)

Use the default values for the rest of the dialog and provision the machine.

# Open Port in Network Security Group

In classic mode you had to define endpoints for your virtual Machines. This concept does not exist any more. Now you have to go to the network security group that was provisioned with you VM and add an inbound rule.

[![Add inbound rule](/wp-content/uploads/2016/04/image_thumb4.png "Add inbound rule")](/wp-content/uploads/2016/04/image4.png)

The default port for Sonar is 9000 – but you can use any port you want.

[![Inbound rule properties](/wp-content/uploads/2016/04/image_thumb5.png "Inbound rule properties")](/wp-content/uploads/2016/04/image5.png)

It’s not longer required to open a port to the sql server to integrate Sonar in your CI process. So with the one port open we are done here.

# Create Sonar Database

First create a new windows user in computer management. The sonar service will later run with this account and access the database using windows authentication.

[![Create sonat database](/wp-content/uploads/2016/04/image_thumb6.png "Create sonat database")](/wp-content/uploads/2016/04/image6.png)

Now open Management Studio and create a new database. Set the collation to “Latin1\_General\_100\_CS\_AS” and the recovery model to “Simple”.

[![image](/wp-content/uploads/2016/04/image_thumb7.png "image")](/wp-content/uploads/2016/04/image7.png)

Create a login for the new user and make him db owner of the new database.

[![Create sonar login](/wp-content/uploads/2016/04/image_thumb8.png "Create sonar login")](/wp-content/uploads/2016/04/image8.png)

# Install Java JDK

Download the [latest version of Java](http://www.oracle.com/technetwork/java/javase/downloads/jdk8-downloads-2133151.html "jdk8") and install it. Note were the JDK was installed. In my case it is “C:\\Program Files\\Java\\jdk1.8.0\_91”. Now go to “Advanced system settings” and create a new Environment Variable  JAVA\_HOME the points to your JDK path.

[![Install JDK](/wp-content/uploads/2016/04/image_thumb9.png "Install JDK")](/wp-content/uploads/2016/04/image9.png)

Edit the Environment Variable “Path” and append “;%JAVA\_HOME%” to it.

[![Set Path variable](/wp-content/uploads/2016/04/image_thumb10.png "Set Path variable")](/wp-content/uploads/2016/04/image10.png)

Next download the [JDBC Driver package](http://www.microsoft.com/en-us/download/details.aspx?displaylang=en&id=11774). Extract the 64 bit version of sqljdbc\_auth.dll from the archive. Make sure that it is “unblocked” and copy it to a folder in your “Path” environment variable (I used the java home).

# Install SonarQube

Download the [latest version of SonarQube](http://www.sonarqube.org/downloads/) (currently 5.4). Unblock the archive and copy the output to your target folder (i.e. C:\\Sonar). Open sonar.properties in the conf folder and look for the “Microsoft SQLServer” section. Uncomment the sonar.jdbc.url line and make sure your database name is correct.

As my friend [Colin](https://twitter.com/colindembovsky) pointed out, the connection string is case sensitive. Make sure that you database name has the correct casing!

[![Configure SonarQube](/wp-content/uploads/2016/04/image_thumb11.png "Configure SonarQube")](/wp-content/uploads/2016/04/image11.png)

If you want to run Sonar on Port 9000 your are done. Otherwise look for the property “sonar.web.port” and change it.

Open a command prompt as an administrator, go to \\bin\\windows-x86-64 inside your Sonar folder and run InstallNTService.bat. Because sonar service depends on the sql server we have to set this dependency.

```powershell
sc config SonarQube depend=MSSQLSERVER
```

Open services.msc and locate the service SonarQube. Set the log on account to the windows user you created and that is db owner of your sonar database.

[![Set Account for SonarQube Service](/wp-content/uploads/2016/04/image_thumb12.png "Set Account for SonarQube Service")](/wp-content/uploads/2016/04/image12.png)

Star the service. Open a browser and open “[http://localhost:9000/](http://localhost:9000/ "http://localhost:9000/")”. If everything went well you should see the sonar home screen:

[![Local Homescreen](/wp-content/uploads/2016/04/image_thumb13.png "Local Homescreen")](/wp-content/uploads/2016/04/image13.png)

If there are errors look in the event log and the sonar log.

Log in as “admin” with the password “admin”. Change the password under My Account –> Security.

[![Change admin password](/wp-content/uploads/2016/04/image_thumb14.png "Change admin password")](/wp-content/uploads/2016/04/image14.png)

Also consider changing your security profile. Sonar is public by default.

[![Modify security profile](/wp-content/uploads/2016/04/image_thumb15.png "Modify security profile")](/wp-content/uploads/2016/04/image15.png)

To access sonar from the public endpoint we also have to open the port in the windows firewall. Add a rule to the firewall

```powershell
netsh advfirewall firewall add rule name=Sonar dir=in action=allow protocol=TCP localport=9000
```

That’s it now. You should now be able to browse sonar over your public address and log in with your admin account.

[![Public home screen](/wp-content/uploads/2016/04/image_thumb16.png "Public home screen")](/wp-content/uploads/2016/04/image16.png)

In the [next post](/2016/04/26/integrate-sonarqube-in-your-tfs-or-vsts-build/) I will integrate sonar in a Visual Studio Team Service build and use SonarLint to integrate SonarQube in your Visual Studio project.
