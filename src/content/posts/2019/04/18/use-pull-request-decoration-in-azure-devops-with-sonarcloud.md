---
title: "Use pull request decoration in Azure DevOps with SonarCloud"
date: "2019-04-18T15:38:35+01:00"
updated: "2019-04-18T15:38:35+01:00"
slug: "use-pull-request-decoration-in-azure-devops-with-sonarcloud"
wpId: 1659
wpGuid: "http://writeabout.net/?p=1659"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["azuredevops","devops","sonarqube","technicaldept"]
tags: ["azuredevops","sonarcloud","sonarqube","technicaldept"]
excerpt: "How to use SonarCloud pull request analysis, pull request decoration and quality gates in Azure DevOps."
cover: "/wp-content/uploads/2019/04/1_feature.png"
---
Some time ago I wrote about [how to fail your Azure Pipeline, if your SonarQube quality gate fails](/2018/09/25/fail-your-azure-devops-pipeline-if-sonarqube-quality-gate-fails/). I often get the request how you can do the same thing with SonarCloud. But it’s much better to use **[pull request decoration](https://sonarcloud.io/about/sq/branch-analysis-and-pr-decoration).** This is really an awesome feature. You get the SonarQube Errors directly in the pull request and the quality gate is evaluated.

[![](/wp-content/uploads/2019/04/1_feature.png)](/wp-content/uploads/2019/04/1_feature.png)

The configuration is a bit tricky and the options are pretty hard to find. And this only works in SonarCloud or with the SonarQube Developer Edition! I switched completely to SonarCloud – this is much more convenient.

I asume that you already have a build with the prepare, run and publish tasks configured. Note that there is a different extension for SonarCloud then for SonarQube. Add and configure the tasks accordingly and run the build with the analysis.

[![](/wp-content/uploads/2019/04/azure-pipeline-with-sonarcloud-analysis.png)](/wp-content/uploads/2019/04/azure-pipeline-with-sonarcloud-analysis.png)

Now got to the project in SonarCloud. Go to “Generell Settings”, “Pull Requests”. Select VSTS and enter a [Personal Access Token](https://docs.microsoft.com/de-de/azure/devops/organizations/accounts/use-personal-access-tokens-to-authenticate?view=azure-devops) for Azure DevOps that SonarCloud uses to connect to Azure DevOps.

[![](/wp-content/uploads/2019/04/general-settings.png)](/wp-content/uploads/2019/04/general-settings.png) [![](/wp-content/uploads/2019/04/enter-personal-access-token.png)](/wp-content/uploads/2019/04/enter-personal-access-token.png)

Now run the build again. If the analysis is complete got the the branch policy in your Azure Repo. If you now add a new Status Policy you will find in the drop down a policy called “SonarCloud/quality gate”. Select it and save the policy.

[![](/wp-content/uploads/2019/04/branch-policies.png)](/wp-content/uploads/2019/04/branch-policies.png) [![](/wp-content/uploads/2019/04/status-policy.png)](/wp-content/uploads/2019/04/status-policy.png)

That’s it! Now create a pull request and enjoy the SonarCloud decoration. The Status Policy will fail the PR if the SonarCloud Quality Gate fails.
