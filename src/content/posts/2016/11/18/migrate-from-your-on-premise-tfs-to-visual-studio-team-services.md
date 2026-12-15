---
title: "Migrate from your on premise TFS to Visual Studio Team Services"
date: "2016-11-18T17:43:57+01:00"
updated: "2016-12-13T17:07:07+01:00"
slug: "migrate-from-your-on-premise-tfs-to-visual-studio-team-services"
wpId: 1241
wpGuid: "https://mkaufmannblog.wordpress.com/?p=1241"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["alm","tfs","vsteam","vsts"]
tags: ["migration","tfs","vsteam","vsts"]
excerpt: "We migrated our on premise TFS to the cloud using third party tools. This was really hard and took us over a year. I’m glad I had not tried this with a customer. The good new is: Microsoft announced…"
cover: "/wp-content/uploads/2016/11/migration-steps.png"
---
We migrated our on premise TFS to the cloud using third party tools. This was really hard and took us over a year. I’m glad I had not tried this with a customer. The good new is: Microsoft announced this week the availability of the [migration service](http://aka.ms/TFSImportData "http://aka.ms/TFSImportData"). The service allows you to migrate your projects with a defined process.

The service offers a migration tool that helps you to prepare your projects and do the migration. Under the hood there are two ways the migration works. For small databases it uses a dacpac package. For large databases (>150 GB) you have to restore the database in Azure and the import directly accesses the database.

You can download the [migration guide](https://aka.ms/vstsmigrationguide "https://aka.ms/vstsmigrationguide") and the migration tool.

There are a few [DevOps partners](https://devopsms.com/#featuredPartners "https://devopsms.com/#featuredPartners") that participated in a boot camp in Redmond and have the skills and resources to help you with the migration. I’m happy that [Alegri](http://www.alegri.eu) is one of them. The partners also have access to additional resources and funding from Microsoft – so I advice you to contact one if you plan to move to the cloud.
