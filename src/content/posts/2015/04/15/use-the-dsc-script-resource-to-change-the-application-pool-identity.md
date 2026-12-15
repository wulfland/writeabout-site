---
title: "Use the DSC Script resource to change the application pool identity"
date: "2015-04-15T07:12:11+00:00"
updated: "2015-04-15T07:12:12+00:00"
slug: "use-the-dsc-script-resource-to-change-the-application-pool-identity"
wpId: 536
wpGuid: "https://mkaufmannblog.wordpress.com/?p=536"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["alm","devops","dsc","powershell"]
tags: ["dsc","pdsc","powershell"]
excerpt: "The Desired State Configuration (DSC) module xWebAdministration does not yet support changing the identity of an application pool. There is a community fork cWebAdministration that seems to support…"
---
The Desired State Configuration (DSC) module xWebAdministration does not yet support changing the identity of an application pool. There is a community fork [cWebAdministration](https://github.com/PowerShellOrg/cWebAdministration) that seems to support it –  but I have not tested it yet.

What I did was to use the script resource to change the identity using the module WebAdministration. This is pretty straight forward so I just share the code here. Note that after changing the identity the state of the application pool is stopped. You can use the xWebAppPool resource to start it again.

```powershell
Configuration WebServerConfiguration
{
	Node $AllNodes.NodeName
	{
        Script ChangeAppPoolIdentity
        {
            GetScript = { return @{ AppPoolName = "$($using:Node.WebAppPoolName)" }}
            TestScript =
            {
                import-module webadministration -verbose:$false
                $pool = get-item("IIS:\AppPools\$($using:Node.WebAppPoolName)")
                return $pool.processModel.userName -eq $using:AppPoolUserName
            }
            SetScript =
            {
                import-module webadministration -verbose:$false

                $pool = get-item("IIS:\AppPools\LSK.Services");

                $pool.processModel.userName = [String]($using:AppPoolUserName)
                $pool.processModel.password = [String]($using:AppPoolPassword)
                $pool.processModel.identityType = [String]("SpecificUser");

                $pool | Set-Item
            }
            DependsOn = "[xWebsite]WebSite"
        }

        xWebAppPool NewWebAppPool
        {
            Name            = $Node.WebAppPoolName
            Ensure          = "Present"
            State           = "Started"
			DependsOn       = "[Script]ChangeAppPoolIdentity"
        }
	}
}
```
