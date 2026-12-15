---
title: "Fail your Azure DevOps pipeline if SonarQube Quality Gate fails"
date: "2018-09-25T08:00:16+01:00"
updated: "2019-04-19T09:34:51+01:00"
slug: "fail-your-azure-devops-pipeline-if-sonarqube-quality-gate-fails"
wpId: 1620
wpGuid: "http://writeabout.net/?p=1620"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["azuredevops","technicaldept","tfs","vsts"]
tags: ["azuredevops","sonarqube","vsts"]
excerpt: "Right now, there’s no way to fail your pipeline in Azure DevOps (a.k.a Visual Studio Team Services, VSTS) when your SonarQube Quality Gate fails. To do this you have to call the SonarQube REST API…"
cover: "/wp-content/uploads/2018/09/configure_powershell_task.png"
---
Right now, there’s no way to fail your pipeline in Azure DevOps (a.k.a Visual Studio Team Services, VSTS) when your SonarQube Quality Gate fails. To do this you have to call the SonarQube REST API from your pipeline. Here is a small tutorial how to do this.

### Generate token

First you have to create a token in SonarQube. The token is used to call the API.

![Generate\_Token\_In\_SonarQube](/wp-content/uploads/2018/09/generate_token_in_sonarqube.png)

### Add token as encrypted variable

In you pipeline you can now add the token as a variable. Make sure to encrypt it.

![Add\_encrypted\_variable\_for\_token](/wp-content/uploads/2018/09/add_encrypted_variable_for_token.png)

### Add PowerShell task after “Publish Quality Gate Result”

Now add a new PowerShell task. Make it inline and add the following script:

```powershell
$token = [System.Text.Encoding]::UTF8.GetBytes($env:SonarToken + ":")
$base64 = [System.Convert]::ToBase64String($token)

$basicAuth = [string]::Format("Basic {0}", $base64)
$headers = @{ Authorization = $basicAuth }

$result = Invoke-RestMethod -Method Get -Uri http://alegrisource.westeurope.cloudapp.azure.com/api/qualitygates/project_status?projectKey=alegri-cockpit20 -Headers $headers
$result | ConvertTo-Json | Write-Host

if ($result.projectStatus.status -eq "OK") {
Write-Host "Quality Gate Succeeded"
}else{
throw "Quality gate failed"
}
```

Add a new Environment Variable called “SonarToken” with the value $(SonarToken).

![Configure\_PowerShell\_Task](/wp-content/uploads/2018/09/configure_powershell_task.png)

That’s it. Now your pipeline will fail, if your quality gate fails.

![Result](/wp-content/uploads/2018/09/result.png)
