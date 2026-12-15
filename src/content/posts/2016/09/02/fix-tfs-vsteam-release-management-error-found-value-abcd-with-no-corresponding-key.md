---
title: "Fix Release Management Error ‘Found value ‘aBcD’ with no corresponding key’"
date: "2016-09-02T08:43:49+00:00"
updated: "2016-09-29T07:14:47+00:00"
slug: "fix-tfs-vsteam-release-management-error-found-value-abcd-with-no-corresponding-key"
wpId: 1084
wpGuid: "https://mkaufmannblog.wordpress.com/?p=1084"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["alm","powershell","tfs","vsteam","vsts"]
tags: ["build","powershell","releasemanagement","tfs","vsteam","vsts"]
excerpt: "How to fix the error: ‘The running command stopped because the preference variable “ErrorActionPreference” or common parameter is set to Stop: Found value ‘aBcD’ with no corresponding key’ in Relese…"
---
I had a strange error with the TFS / VSTeam Release Management and the ‘PowerShell on Target Machines’ task. The error only occurred in some environments:

2016-09-01T15:15:23.8214226Z ##\[error\]The running command stopped because the preference variable “ErrorActionPreference” or common parameter is set to Stop: **Found value ‘aBcD’ with no corresponding key**

‘aBcD’ were random characters that gave absolutely no results in google.

After a long analysis I finally found the solution in the diagnostics log on the build server:

```text
15:15:23.799421 InputSessionVariables=$AppPoolPassword=ab,aBcD, $AppPoolUserName=customer\serviceuser
15:15:23.814424 System.Management.Automation.ActionPreferenceStopException: The running command stopped because the preference variable &amp;quot;ErrorActionPreference&amp;quot; or common parameter is set to Stop: Found value 'aBcD' with no corresponding key
   at System.Management.Automation.Runspaces.PipelineBase.Invoke(IEnumerable input)
   at System.Management.Automation.PowerShell.Worker.ConstructPipelineAndDoWork(Runspace rs, Boolean performSyncInvoke)
   at System.Management.Automation.PowerShell.Worker.CreateRunspaceIfNeededAndDoWork(Runspace rsToUse, Boolean isSync)
   at System.Management.Automation.PowerShell.CoreInvokeHelper[TInput,TOutput](PSDataCollection`1 input, PSDataCollection`1 output, PSInvocationSettings settings)
   at System.Management.Automation.PowerShell.CoreInvoke[TInput,TOutput](PSDataCollection`1 input, PSDataCollection`1 output, PSInvocationSettings settings)
   at Microsoft.TeamFoundation.DistributedTask.Handlers.PowerShellHandler.Execute(ITaskContext context, CancellationToken cancellationToken)
   at Microsoft.TeamFoundation.DistributedTask.Worker.JobRunner.RunTask(ITaskContext context, TaskWrapper task, CancellationTokenSource tokenSource)
```

The problem was in one of the Session Variables of the ‘PowerShell on Target Machines’ task. I used a encrypted variable here to pass in a password. The password contained a comma and therefor was split in two parts and broke the syntax of the command.

[![PowerShell on Target Machines Session Variables](/wp-content/uploads/2016/09/image_thumb3.png "PowerShell on Target Machines Session Variables")](/wp-content/uploads/2016/09/image3.png)

I fixed this for now by removing the comma from the password – but I think it should be possible to enclose the variables in quotation marks. I will update this post if I find a syntax that works.

**Update:** You can’t just add quotation marks to the variables. I know there is some documentation that show it like this. But the quotation marks get passed with the value down to your script. So in your script you have to append a .Trim(“‘”) to your variable whenever you use it. I created [an issue](https://github.com/Microsoft/vsts-tasks/issues/2521) on github and it is supposed to be on the backlog.
