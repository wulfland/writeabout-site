---
title: "There is a security issue, and here is how to fix it!"
date: "2020-06-30T16:06:26+01:00"
updated: "2020-06-30T16:06:26+01:00"
slug: "there-is-a-security-issue-and-here-is-how-to-fix-it"
wpId: 1770
wpGuid: "http://writeabout.net/?p=1770"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["github"]
tags: ["dependabot","devsecops","github","opensource","oss","security"]
excerpt: "Today I received an alert mail from GitHub Dependabot. One of my demo projects on GitHub has a dependency on bootstrap. Here is what the mail looks like: It seems my project has a dependency on a…"
cover: "/wp-content/uploads/2020/06/github_dependabot_pr.png"
---
Today I received an alert mail from GitHub Dependabot. One of my demo projects on GitHub has a dependency on bootstrap. Here is what the mail looks like:

![](/wp-content/uploads/2020/06/github_dependabot_mail.png)

It seems my project has a dependency on a version of bootstrap that has a known security vulnerability that allows a XSS attack. But not only does GitHub inform you, if you use a dependency in your open source project – it also provides you with a solution. Dependabot automatically creates a Pull-Request that fixes the issue!

![](/wp-content/uploads/2020/06/github_dependabot_pr.png)

With one click on **Merge pull request** I can fix the issue.

I could also get Dependabot to do certain things by commenting on the PR. For example:

```javascript
@dependabot rebase
```

Dependabot will then rebase the changes on master

```javascript
@dependabot merge
@dependabot squash and merge
```

Will merge this PR after your CI passes on it

```javascript
@dependabot close
@dependabot reopen
```

Will close this PR and stop Dependabot recreating it. You can achieve the same result by closing it manually. Reopen the PR with the reopen command.

```javascript
@dependabot use these [labels|reviewers|assignees|milestone]
```

Tells Dependabot to use the current \[labels|reviewers|assignees|milestone\] as a default for future PRs.

Isn’t that awesome? I’m really impressed. That\`s the experience I want to have. Tell me there is a security issue AND provide me a fix!
