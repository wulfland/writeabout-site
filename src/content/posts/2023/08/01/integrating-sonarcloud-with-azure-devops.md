---
title: "Integrating SonarCloud with Azure DevOps"
date: "2023-08-01T07:11:21+01:00"
updated: "2023-08-03T08:39:01+01:00"
slug: "integrating-sonarcloud-with-azure-devops"
wpId: 2345
wpGuid: "https://writeabout.net/?p=2345"
author: "Marius Boden"
lang: "en"
categories: ["azure","azuredevops","cloud","development","devops","devsecops","sonarcloud","xpirit"]
tags: ["azure","azure-devops","ci","code-analysis","code-coverage","code-quality","configuration","continuous-integration","devops","integration","policy","pull-request","quality-gates","setup","sonarcloud","status-checks","xpirit"]
excerpt: "This is an article about how to integrate Azure DevOps with SonarCloud. The author demonstrates a pull request workflow utilizing SonarCloud quality gates as status checks by setting the right…"
cover: "/wp-content/uploads/2023/08/main2-1.jpg"
---
I recently had a conversation with a customer who is working with Azure DevOps and wants to implement SonarCloud. My colleague [@mkaufmannblog](/mentions/mkaufmannblog/) had an [article](/2019/04/18/use-pull-request-decoration-in-azure-devops-with-sonarcloud/comment-page-1/#comment-9127) about that 4 years ago, but tools continue to evolve so here’s an update on that.

SonarCloud did an amazing job on guiding you through setup on their side (see the [docs](https://docs.sonarcloud.io/getting-started/azure-devops/#:~:text=Connect%20your%20Azure%20DevOps%20organization%20with%20SonarCloud&text=To%20create%20the%20token%2C%20go,Create%20to%20generate%20the%20token.)). However, there is a gap in what you need to do on the Azure DevOps side. My goal is to fill this gap.

[![](/wp-content/uploads/2023/08/main2-1.jpg)](/wp-content/uploads/2023/08/main2-1.jpg)

I asume that you already have set up an organization and your project in SonarCloud. If not, do so and keep the required Azure DevOps PAT (Personal Access Token) with the Code (read and write) permissions for later usage. Fine, now we will enable each tool to interact with the other.

## Enable SonarCloud for Pull Request Analysis with Azure DevOps

First enable SonarCloud for interaction with Azure DevOps. This can be set up in the Administration Tab.

[![](/wp-content/uploads/2023/07/sonarcloudgeneralsettings_markers.jpg)](/wp-content/uploads/2023/07/sonarcloudgeneralsettings_markers.jpg)

In the *Pull Request* Menu select the Provider *Azure DevOps Service* and enter an Azure DevOps Personal Access token with *Code (read and write)* permissions (I used the same as for importing the organization).

Do not forget to click on both save buttons!!! 😉

[![](/wp-content/uploads/2023/07/sonarcloudgeneralsettingspullrequest_markers.jpg)](/wp-content/uploads/2023/07/sonarcloudgeneralsettingspullrequest_markers.jpg)

## Trigger SonarCloud Analysis from Azure DevOps Pipelines

Afterwards set up Azure DevOps to interact with SonarCloud. Go back to the project start page and choose *With Azure DevOps Pipeline* as your analysis method.

[![](/wp-content/uploads/2023/07/sonarcloudsetuppipeline_markers-2.jpg)](/wp-content/uploads/2023/07/sonarcloudsetuppipeline_markers-2.jpg)

This guides you through installing the necessary extension in your AzureDevOps organization and gives you a token, that you can use to create a service connection to SonarCloud in your Azure DevOps project.

[![](/wp-content/uploads/2023/07/sonarcloudsetuppipelinetoken_markers.jpg)](/wp-content/uploads/2023/07/sonarcloudsetuppipelinetoken_markers.jpg) [![](/wp-content/uploads/2023/07/azuredevopsserviceconnection_markers.jpg)](/wp-content/uploads/2023/07/azuredevopsserviceconnection_markers.jpg)

As I want to analyze a JavaScript project, I’ll choose the option other *Other* to configure my pipeline. This gives me detailed instructions on how to configure the *SonarCloudPrepare* task.

[![](/wp-content/uploads/2023/07/sonarcloudsetupjspipeline_markers.jpg)](/wp-content/uploads/2023/07/sonarcloudsetupjspipeline_markers.jpg)

The pipeline for my JS project looks like this:

```yaml
# Node.js
# Build a general Node.js project with npm.
# Add steps that analyze code, save build artifacts, deploy, and more:
# https://docs.microsoft.com/azure/devops/pipelines/languages/javascript

trigger:
  branches:
    include:
    - 'main'

pool:
  vmImage: ubuntu-latest

steps:
- checkout: self
  fetchDepth: 0

- task: NodeTool@0
  inputs:
    versionSpec: '16.x'
  displayName: 'Install Node.js'

- task: SonarCloudPrepare@1
  inputs:
    SonarCloud: 'SonarCloud' # name of your SonarCloud service connection
    organization: 'mboden' # name of the SonarCloud organization as given above
    scannerMode: 'CLI'
    projectKey: 'mboden_sonarcloud-demo' # SonarCloud project key as given above
    projectName: 'sonarcloud-demo' # SonarCloud project name as given above
  displayName: 'SonarCloud Configure'

- script: |
    npm install
  displayName: 'Install Dependencies'

- script: |
    npm run tslint
  displayName: 'Lint'

- script: |
    npm run build
  displayName: 'Build'

- script: |
    npm run test
  displayName: 'Test'

- task: SonarCloudAnalyze@1
  inputs:
    jdkversion: 'JAVA_HOME_11_X64'
  displayName: 'SonarCloud Analyze'

- task: SonarCloudPublish@1
  inputs:
    pollingTimeoutSec: '300'
  displayName: 'SonarCloud Publish'
```

Setting up this pipeline in Azure DevOps and running it once will already show some results for the main branch in SonarCloud.

[![](/wp-content/uploads/2023/07/sonarcloudmainbranch.jpg)](/wp-content/uploads/2023/07/sonarcloudmainbranch.jpg)

Now I want to analyze a topic branch and make use of the pull request quality gates of SonarCloud. This requires me to set up some branch policies for the main branch.

[![](/wp-content/uploads/2023/07/azuredevopsbranchpolicies_markers.jpg)](/wp-content/uploads/2023/07/azuredevopsbranchpolicies_markers.jpg)

Enabling *Check for comment resolution* will require any reviewer of the pull request to resolve the comments made by SonarCloud within the pull request. To enable pull request validation in SonarCloud a build validation for the pipeline has to be set up.

[![](/wp-content/uploads/2023/07/azuredevopsbranchpoliciesadd_markers.jpg)](/wp-content/uploads/2023/07/azuredevopsbranchpoliciesadd_markers.jpg)

I select the sonarcloud-demo pipeline I created earlier, leave all settings to default and give it a nice display name.

[![](/wp-content/uploads/2023/07/azuredevopsbuildpolicy_markers.jpg)](/wp-content/uploads/2023/07/azuredevopsbuildpolicy_markers.jpg)

Now everything is set up to create a branch, check in some code that does not pass the validation and push it to the repo. Afterwards I will create a pull request to see the quality gates failed. As we can see, SonarCloud did all the checks and not only we can see the quality gates are not passed but sonarcloud also created comments with necessary changes.

[![](/wp-content/uploads/2023/07/azuredevopspullrequest_markers-1.jpg)](/wp-content/uploads/2023/07/azuredevopspullrequest_markers-1.jpg)

A click on *Quality Gate Failed* directly redirects to SonarCloud.

[![](/wp-content/uploads/2023/07/sonarcloudresult-1.jpg)](/wp-content/uploads/2023/07/sonarcloudresult-1.jpg)

After running this once on a pull request, azure devops got the first analysis results and you can setup status checks. This will prevent the pull request from being merged as long as the quality gates are failed. To do so switch again to the the branch policy settings for your default branch.

[![](/wp-content/uploads/2023/07/azuredevopsbranchpoliciesaddstatuscheck_markers.jpg)](/wp-content/uploads/2023/07/azuredevopsbranchpoliciesaddstatuscheck_markers.jpg)

Select the status check and either give custom *Genre* and *Name* or stay with the defaults. Click save.

**Note:** The pipeline has to run at least once for a pull request, before the corresponding status checks will appear in the Dropdown list.

[![](/wp-content/uploads/2023/07/azuredevopsstatuscheck_markers-1.jpg)](/wp-content/uploads/2023/07/azuredevopsstatuscheck_markers-1.jpg)

That’s it! We successfully integrated SonarCloud code quality checks with Azure DevOps pipelines and pull requests and prevent pull request from being merged before the quality gates are passed and detected issues are resolved.

**Links**

Sonarcloud Project: [https://sonarcloud.io/project/configuration/AzurePipe?id=mboden\_sonarcloud-demo](https://sonarcloud.io/project/configuration/AzurePipe?id=mboden_sonarcloud-demo)

Azure DevOps Project: [https://dev.azure.com/mboden/sonarcloud-demo](https://dev.azure.com/mboden/sonarcloud-demo)

Azure DevOps Pull Request: [https://dev.azure.com/mboden/sonarcloud-demo/\_git/sonarcloud-demo/pullrequest/2](https://dev.azure.com/mboden/sonarcloud-demo/_git/sonarcloud-demo/pullrequest/2)

**About the author**

[![](/wp-content/uploads/2023/07/dsc6677-1.png)](/wp-content/uploads/2023/07/dsc6677-1.png)

Marius Boden is passionate about technology and software development. Being a hybrid of developer, architect and DevOps consultant, he can keep track of the big picture and help teams at any point in the development lifecycle to get to the next level.
