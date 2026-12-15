---
title: "24 tips for being more productive with git"
date: "2020-12-03T08:00:21+01:00"
updated: "2021-12-11T17:15:22+01:00"
slug: "gitvent-a-git-tip-every-day"
wpId: 1784
wpGuid: "http://writeabout.net/?p=1784"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["git","github"]
tags: ["featured","git","gitvent","linux","terminal","windows"]
excerpt: "24 little expert #git tips – delivered every day until Christmas. Follow #GitVent on Twitter."
cover: "/wp-content/uploads/2020/12/gitvent-copy.png"
---
I posted a tweet with a useful tip for #Git under the hashtag #GitVent every day before Christmas this year. The topics are completely mixed – from git aliases over Window Terminal to filter-repo.

I hope you enjoyed it. Let me know what you think.

## Day 1: Git Aliases

Git aliases are a powerful way to help you to type less. Set an alias for commands that you often use.

```bash
$ git config --global alias.unstage 'reset HEAD --'
$ git config --global alias.last 'log -1 HEAD'
$ git config --global alias.graph 'log --oneline --graph'
```

> [#GitVent](https://twitter.com/hashtag/GitVent?src=hash&ref_src=twsrc%5Etfw) #1
> Use [#git](https://twitter.com/hashtag/git?src=hash&ref_src=twsrc%5Etfw) aliases to automate commands that you type often:
>
> $ git config –global alias.unstage 'reset HEAD –’
> $ git config –global alias.last 'log -1 HEAD'
> $ git config –global alias.graph 'log –oneline –graph' [pic.twitter.com/rJsTqb9htx](https://t.co/rJsTqb9htx)
>
> — Michael Kaufmann (@mike\_kaufmann) [December 1, 2020](https://twitter.com/mike_kaufmann/status/1333678510976724993?ref_src=twsrc%5Etfw)

## Day 2: Multi-Line Aliases with Arguments

You can also run multiple commands in an alias. Use `$1`, `$2`, `$3`… and `$@` for all arguments that are passed to the alias. This example creates a branch, commits all changes, pushes them to the server and creates a pull-request (PR) via the CLI and sets it ti auto-complete:

```text
[alias]
mp = "!f() { \
	git switch -c feature/$1; \
	git add .; \
	git commit -m \"$2\"; \
	git push --set-upstream origin feature/$1; \
	git pr create --title \"$2\" --auto-complete --delete-source-branch; \
};f"
```

You would call this alias like this:

```bash
$ git mp Name-Feature-Without-Blank "Titel for Commit and PR"
```

For this to work you have to install the CLI from your Git Service (GitHub, Azure Repos…) and create a git alias to create a pr.

> [#GitVent](https://twitter.com/hashtag/GitVent?src=hash&ref_src=twsrc%5Etfw) #2
> Use $1, $2, $3… or $@ for arguments in [#git](https://twitter.com/hashtag/git?src=hash&ref_src=twsrc%5Etfw) aliases. Use a function "!f() { echo $@; };f" for multi-line aliases.
> See my magic push as an example the creates a branch, commits the changes and creates a pull request on the server with the cli. [pic.twitter.com/Dii0Mp5dtR](https://t.co/Dii0Mp5dtR)
>
> — Michael Kaufmann (@mike\_kaufmann) [December 2, 2020](https://twitter.com/mike_kaufmann/status/1334030103936950273?ref_src=twsrc%5Etfw)

## Day 3: A better diff experience

A nice tool to get better diffs on the command line is [diff-so-fancy](https://github.com/so-fancy/diff-so-fancy). It highlights the changes in the lines and help you spot the differences.

Install it with `npm` or `homebrew` and activate it in your git config:

```bash
$ git config --global core.pager "diff-so-fancy | less --tabs=4 -RFX"
```

> [#GitVent](https://twitter.com/hashtag/GitVent?src=hash&ref_src=twsrc%5Etfw) #3
> Use diff-so-fancy in [#git](https://twitter.com/hashtag/git?src=hash&ref_src=twsrc%5Etfw) for a more human readable diffs.
>
> Install it with brew, npm or manual and configure it as the default pager:
>
> $ git config –global core.pager "diff-so-fancy | less –tabs=4 -RFX"
>
> Install it now and thank me later![https://t.co/YvEUiDLDW5](https://t.co/YvEUiDLDW5) [pic.twitter.com/wHwNmO0Los](https://t.co/wHwNmO0Los)
>
> — Michael Kaufmann (@mike\_kaufmann) [December 3, 2020](https://twitter.com/mike_kaufmann/status/1334373484181532672?ref_src=twsrc%5Etfw)

## Day 4: Autocorrect yout git commands

This tip is for all people like me that often mistype git commands. Activate autocorrect and git will automatically call the command that is closest to the one you typed:

```bash
$ git config --global help.autocorrect 20
```

> [#GitVent](https://twitter.com/hashtag/GitVent?src=hash&ref_src=twsrc%5Etfw) #4
>
> Often mistype your [#git](https://twitter.com/hashtag/git?src=hash&ref_src=twsrc%5Etfw) commands and get the message 'did you mean \<real command>'?
>
> You can use help.autocorrect to automatically have git call the correct command. The timeout is in 0.1 seconds – so 20 are two seconds. [pic.twitter.com/kNRtksqgH8](https://t.co/kNRtksqgH8)
>
> — Michael Kaufmann (@mike\_kaufmann) [December 4, 2020](https://twitter.com/mike_kaufmann/status/1334769409030811652?ref_src=twsrc%5Etfw)

## Day 5: The git stash

The `git stash` is a temporary store for changes that you are not yet sure if you want to commit them to a branch or not. The stash is a LIFO list – last in first out. If you have changes in your stash you can directly create a branch out of them:

```bash
$ git stash push -m "My Changes"

$ git stash branch <branch-name>
```

> [#GitVent](https://twitter.com/hashtag/GitVent?src=hash&ref_src=twsrc%5Etfw) #5
>
> Use the stash to park changes you may need later. You can create a [#git](https://twitter.com/hashtag/git?src=hash&ref_src=twsrc%5Etfw) branch directly from the stash entry or you can pop an item into an existing branch. Use –index if you want to apply an item at another position then 0. [pic.twitter.com/aXHHVdpqEy](https://t.co/aXHHVdpqEy)
>
> — Michael Kaufmann (@mike\_kaufmann) [December 5, 2020](https://twitter.com/mike_kaufmann/status/1335131800377692161?ref_src=twsrc%5Etfw)

## Day 6: Search with git grep

Use `git grep` to search inside you working directory – or inside specific revisions.

> [#GitVent](https://twitter.com/hashtag/GitVent?src=hash&ref_src=twsrc%5Etfw) #6
>
> Use git grep to search in your files – not only in the working directory but also in the history. The following example searches for the words 'Add' and 'void' in the same line in all files with the [#git](https://twitter.com/hashtag/git?src=hash&ref_src=twsrc%5Etfw) tag v1.0.1-pre. [pic.twitter.com/tdM7g043Yo](https://t.co/tdM7g043Yo)
>
> — Michael Kaufmann (@mike\_kaufmann) [December 6, 2020](https://twitter.com/mike_kaufmann/status/1335494183373557761?ref_src=twsrc%5Etfw)

## Day 7: Check whitespaces and indentation

You can let git check your code files for whitespace rules. For example indentation (blanks or tabs), trailing spaces and so on. You can enable this using `git config --global core.whitespace` and set the rules separated by commas.

> [#GitVent](https://twitter.com/hashtag/GitVent?src=hash&ref_src=twsrc%5Etfw) #7
>
> You ca have [#git](https://twitter.com/hashtag/git?src=hash&ref_src=twsrc%5Etfw) enforce handling of whitespaces. This includes indentation, tabs vs. blanks, trailing spaces and line endings.
>
> $ git config –global core.whitespace space-before-tab,tab-in-indent,tabwith=4,cr-at-eol,trailing-whitespace [pic.twitter.com/9VI9IVYYoy](https://t.co/9VI9IVYYoy)
>
> — Michael Kaufmann (@mike\_kaufmann) [December 7, 2020](https://twitter.com/mike_kaufmann/status/1335886772295913473?ref_src=twsrc%5Etfw)

## Day 8: Record your manual merge conflict resolution with rerere

With git rerere (Reuse Recorded Resolution) you can record manual merge conflict resolution and let git apply this resolution each time the conflict occurs.

```bash
$ git config --global rerere.enabled true
```

> [#GitVent](https://twitter.com/hashtag/GitVent?src=hash&ref_src=twsrc%5Etfw) #8:
>
> Did you know? You can record resolution of merge conflicts with git rerere (Reuse Recorded Resolution)
>
> $ git config –global rerere.enabled true
>
> With auto update the the merge gets also added to the index:
>
> $ git config –global rerere.autoupdate true [pic.twitter.com/hapdKdzMf3](https://t.co/hapdKdzMf3)
>
> — Michael Kaufmann (@mike\_kaufmann) [December 8, 2020](https://twitter.com/mike_kaufmann/status/1336245634786062336?ref_src=twsrc%5Etfw)

## Day 9: Automatically fix whitespaces

If you have configured your whitespace handling (see day 7 and day 24) you can let git automatically fix it in a `git rebase` or `git apply` with the argument `--whitespace=fix`.

> [#GitVent](https://twitter.com/hashtag/GitVent?src=hash&ref_src=twsrc%5Etfw) #9:
>
> If you enforce the handling of whitespaces in [#git](https://twitter.com/hashtag/git?src=hash&ref_src=twsrc%5Etfw) with
>
> $ git config –global core.whitespace
>
> you can check with git diff –check or git diff-index –check. You can also have git fix it with git apply or git rebase with the argument –whitespace=fix [pic.twitter.com/nS6U8mj5de](https://t.co/nS6U8mj5de)
>
> — Michael Kaufmann (@mike\_kaufmann) [December 9, 2020](https://twitter.com/mike_kaufmann/status/1336611042575540224?ref_src=twsrc%5Etfw)

## Day 10: Test individual commits with rebase –exec

You can test every individual commit in a branch using the `git rebase --exec <test command> <ref>` command. If you are using dotnet and you want to test all commits from the beginning you could run:

```bash
$ git rebase --exec "dotnet test" --root
```

> [#GitVent](https://twitter.com/hashtag/GitVent?src=hash&ref_src=twsrc%5Etfw) #10
>
> If you are not squashing your changes when merging pull requests, every commit should be valid. If you have played around with your history can test every individual commit with:
>
> $ git rebase –exec \<test command> \<ref>
>
> i.e.
> $ git rebase –exec "dotnet test" main [pic.twitter.com/q4iqNzX8Yu](https://t.co/q4iqNzX8Yu)
>
> — Michael Kaufmann (@mike\_kaufmann) [December 10, 2020](https://twitter.com/mike_kaufmann/status/1336971165525368837?ref_src=twsrc%5Etfw)

## Day 11: Use GitVersion for semantic versioning from git

Use [GitVersion](https://github.com/GitTools/GitVersion) to create semantic versions from your git workflow. You can use tags, branch names, merge commit messages or a config files. This works not only in .NET. You can use it as a json document in all languages (Java, C++, JavaScript and so on).

> [#GitVent](https://twitter.com/hashtag/GitVent?src=hash&ref_src=twsrc%5Etfw) #11
>
> Want to generate your app version from [#Git](https://twitter.com/hashtag/Git?src=hash&ref_src=twsrc%5Etfw)? GitVersion ([https://t.co/PPo8XchVxy](https://t.co/PPo8XchVxy)) using:
> – Tags
> – Version numbers in branches (i.e release/2.0.0)
> – Merge commit messages
> – A config file GitVersion.yml
>
> This is NOT only .NET. Use it in i.e. [#Java](https://twitter.com/hashtag/Java?src=hash&ref_src=twsrc%5Etfw), C++, [#JavaScript](https://twitter.com/hashtag/JavaScript?src=hash&ref_src=twsrc%5Etfw)!
>
> — Michael Kaufmann (@mike\_kaufmann) [December 11, 2020](https://twitter.com/mike_kaufmann/status/1337333805045051392?ref_src=twsrc%5Etfw)

## Day 12: Append changes to your last commit with –amend

If you forgot some changes in you last commit you can add them using `git commit --amend`.

> [#GitVent](https://twitter.com/hashtag/GitVent?src=hash&ref_src=twsrc%5Etfw) #12
>
> You can add missing changes to your last commit using the –amend parameter:
>
> $ git add missingfile.cs
> $ git commit –amend
>
> You can leave the commit message or give it a new one. [pic.twitter.com/5PQb0a39GY](https://t.co/5PQb0a39GY)
>
> — Michael Kaufmann (@mike\_kaufmann) [December 12, 2020](https://twitter.com/mike_kaufmann/status/1337693172982571008?ref_src=twsrc%5Etfw)

## Day 13: Force-Push to a single branch

The `git push` is the critical moment when you have modified commits (rebase, amend, reset and so on). If you force push changes that other people have pulled and committed changes upon, this will result in a lot of conflicts. To make sure you only force-push to your own branch use the plus sign (+) before your branch name instead of the `--force` argument:

```bash
$ git push origin +<branch-name>
```

> [#GitVent](https://twitter.com/hashtag/GitVent?src=hash&ref_src=twsrc%5Etfw) #13:
>
> You can Force-Push (push –force) to a single branch using the + sign:
>
> $ git push origin +\<branch-name>
>
> Make sure nobody had pulled from that branch and created his on commits on top of it.
>
> This good if you have "private" branches on the server. [pic.twitter.com/1Usa3iAXAp](https://t.co/1Usa3iAXAp)
>
> — Michael Kaufmann (@mike\_kaufmann) [December 13, 2020](https://twitter.com/mike_kaufmann/status/1338072170300260355?ref_src=twsrc%5Etfw)

## Day 14: Restore files in your working directory

Use `git restore` to restore files in your working directory.

In this tweet I mistyped the hashtag. Thats why I could not find my tweet and I created a special tweet for you (after day 21).

> \# GitVent #14:
>
> Messed up you working directory? Restore files with:
>
> $ git restore \<filename>
>
> You can restore files using a wildcard "\*" or all files ".".
>
> Individual changes can be restored using -p.
>
> If you want to reset from another branch use –source \<ref>. [pic.twitter.com/xXqeV7xmK8](https://t.co/xXqeV7xmK8)
>
> — Michael Kaufmann (@mike\_kaufmann) [December 14, 2020](https://twitter.com/mike_kaufmann/status/1338412412194709506?ref_src=twsrc%5Etfw)

## Day 15: Use the git time machine to travel back in time

Use the `git reflog` as your time machine to undo all changes – event rebases and resets.

```bash
$ git reflog
# look up index before the changes you want to undo
$ git reset --hard 'HEAD@{index}'
```

> [#GitVent](https://twitter.com/hashtag/GitVent?src=hash&ref_src=twsrc%5Etfw) #15
>
> Messed up your [#git](https://twitter.com/hashtag/git?src=hash&ref_src=twsrc%5Etfw) timeline? Your reference log records everything you do:
>
> $ git reflog
> \> 0b30667 (main) HEAD@{0}: commit: msg 1
> \> …
> \> 97c291f (main) HEAD@{n}: commit: msg n
>
> You can travel to any point in time:
>
> $ git reset –hard 'HEAD@{n}' [pic.twitter.com/QLxF5nvjFL](https://t.co/QLxF5nvjFL)
>
> — Michael Kaufmann (@mike\_kaufmann) [December 15, 2020](https://twitter.com/mike_kaufmann/status/1338780840264777739?ref_src=twsrc%5Etfw)

## Day 16: Configure your default editor (or learn VIM)

In the comments to one of my tweets someone mentioned that he problems using vim – and exiting it. If you want to learn vim use `vimtutor` – and exit vim with `:wq`. If not configure another editor (I recommend Visual Studio Code):

```bash
$ git config --global core.editor "code --wait"
```

> [#GitVent](https://twitter.com/hashtag/GitVent?src=hash&ref_src=twsrc%5Etfw) #16:
>
> VIM still opens when you do some [#git](https://twitter.com/hashtag/git?src=hash&ref_src=twsrc%5Etfw) commands and you don't know how to exit?
>
> Option 1: Learn VIM with vimtutor and exit with :wq
>
> Option2: Install another editor (like [@code](https://twitter.com/code?ref_src=twsrc%5Etfw)) and configure it as the default:
>
> $ git config –global core.editor "code –wait"
>
> — Michael Kaufmann (@mike\_kaufmann) [December 16, 2020](https://twitter.com/mike_kaufmann/status/1339160843964059649?ref_src=twsrc%5Etfw)

## Day 17: Use Carbon to make pretty images of code

###### Do you like the images of my code I used for my tweets? They are dome with [https://carbon.now.sh/](https://carbon.now.sh/).

> [#GitVent](https://twitter.com/hashtag/GitVent?src=hash&ref_src=twsrc%5Etfw) #17
>
> You want to make pretty images of you code to share them on Twitter? This is your website 👇👌[https://t.co/C2r7Yu6h9l](https://t.co/C2r7Yu6h9l)
>
> — Michael Kaufmann (@mike\_kaufmann) [December 17, 2020](https://twitter.com/mike_kaufmann/status/1339479191583113219?ref_src=twsrc%5Etfw)

## Day 18: Use the new git version on Linux

Linux normally has git already preinstalled – but not the latest version. To get the latest version with apt you have to figure another repository:

```bash
$ sudo add-apt-repository ppa:git-core/ppa
```

> [#GitVent](https://twitter.com/hashtag/GitVent?src=hash&ref_src=twsrc%5Etfw) #18:
>
> Are using [#linux](https://twitter.com/hashtag/linux?src=hash&ref_src=twsrc%5Etfw) and you have not the most current [#git](https://twitter.com/hashtag/git?src=hash&ref_src=twsrc%5Etfw) version?
> Try git –version and if your version is not the current one, you can switch to another repository:
>
> $ sudo add-apt-repository ppa:git-core/ppa
> $ sudo apt update
> $ sudo apt install git [pic.twitter.com/wGVMupkKkR](https://t.co/wGVMupkKkR)
>
> — Michael Kaufmann (@mike\_kaufmann) [December 18, 2020](https://twitter.com/mike_kaufmann/status/1339862467120300034?ref_src=twsrc%5Etfw)

## Day 19: Use VSCode as a diff and merge tool

Visual Studio Code is a great diff and merge tool. Set it up im your `.gitconfig` like in the image in the tweet:

```text
[merge]
  tool = code

[mergetool "code"]
  cmd = code --wait $MERGES

[diff]
  tool = code

[difftool "code"]
  cmd = code --wait --diff $LOCAL $REMOTE
```

> [#GitVent](https://twitter.com/hashtag/GitVent?src=hash&ref_src=twsrc%5Etfw) #19[@code](https://twitter.com/code?ref_src=twsrc%5Etfw) is a great [#git](https://twitter.com/hashtag/git?src=hash&ref_src=twsrc%5Etfw) diff and merge tool.
>
> Set the config with \`code –wait [$MERGED](https://twitter.com/search?q=%24MERGED&src=ctag&ref_src=twsrc%5Etfw)\` and \`code –wait –diff [$LOCAL](https://twitter.com/search?q=%24LOCAL&src=ctag&ref_src=twsrc%5Etfw) $ REMOTE\` in:
>
> $ git config –global -e
>
> Then call:
>
> $ git difftool
> $ git mergetool
>
> It has a side by side view and an inline view. Try it! [pic.twitter.com/booWKmdofP](https://t.co/booWKmdofP)
>
> — Michael Kaufmann (@mike\_kaufmann) [December 19, 2020](https://twitter.com/mike_kaufmann/status/1340220828693106695?ref_src=twsrc%5Etfw)

## Day 20: Rebase your changes when pulling from a remote

A `git pull` does a `git fetch` and a `git merge` in the background. You can change this behavior to a rebase: `git pull --rebase`. If you want this to be the default you can set it in your configuration like this:

```bash
$ git config --global pull.rebase true
```

> [#GitVent](https://twitter.com/hashtag/GitVent?src=hash&ref_src=twsrc%5Etfw) #20
>
> If you pull from your remote repository, [#git](https://twitter.com/hashtag/git?src=hash&ref_src=twsrc%5Etfw) is doing a fetch and a merge in the background. Instead of the merge, you can also have git do a rebase:
>
> $ git pull –rebase
>
> If you want this to be the default:
>
> $ git config –global pull.rebase true [pic.twitter.com/PuyfKCzvWb](https://t.co/PuyfKCzvWb)
>
> — Michael Kaufmann (@mike\_kaufmann) [December 20, 2020](https://twitter.com/mike_kaufmann/status/1340586521867542529?ref_src=twsrc%5Etfw)

## Day 21: GitHub Mobile

[GitHub Mobile](https://github.com/mobile) is available for Android and iPhone. I’m really impressed how good pull-requests can be done from a mobile device. Check it out!

> [#GitVent](https://twitter.com/hashtag/GitVent?src=hash&ref_src=twsrc%5Etfw) #21
>
> Ever tried the [@GitHub](https://twitter.com/github?ref_src=twsrc%5Etfw) mobile app [https://t.co/S1eoujJNqe](https://t.co/S1eoujJNqe)? It works on Android and iOS and helps you respond to issues and review pull request. And it has a dark mode! Give it a try: the pull request experience is really great for such small devices! [pic.twitter.com/U0EKleHBuV](https://t.co/U0EKleHBuV)
>
> — Michael Kaufmann (@mike\_kaufmann) [December 21, 2020](https://twitter.com/mike_kaufmann/status/1340950888903544832?ref_src=twsrc%5Etfw)

## Special: Filter-Repo

When I thought I forgot day 14 I asked for a topic to tweet – and [Sebastian](https://twitter.com/RazorSPoint) asked me to post something on how to remove strings – like secrets – entirely from the history. Thats why I created the special about `git filter-repo`.

Install [Filter-Repo](https://github.com/newren/git-filter-repo) with the package manager of your choice.

> [#GitVent](https://twitter.com/hashtag/GitVent?src=hash&ref_src=twsrc%5Etfw) [#Special](https://twitter.com/hashtag/Special?src=hash&ref_src=twsrc%5Etfw) (1)
> You need to remove a secret from your [#git](https://twitter.com/hashtag/git?src=hash&ref_src=twsrc%5Etfw) history? This can be done in many ways – but the recommended way now is with git filter-repo:[https://t.co/P2lK7p3E7d](https://t.co/P2lK7p3E7d)
>
> Install it with your favorite package manager (i.e. brew on mac)
>
> $ brew install git-filter-repo
>
> — Michael Kaufmann (@mike\_kaufmann) [December 21, 2020](https://twitter.com/mike_kaufmann/status/1340959729095458816?ref_src=twsrc%5Etfw)

To remove text like passwords inside your code files you can use expressions. Just write your password inside a expressions.txt file and call filter-repo like this:

```bash
$ git filter-repo --replace-text expressions.txt
```

This will replace your password with the text `***REMOVED***`.

> (2) If you have a password inside code files, you can remove it using an expression:
>
> $ echo "P455w0rd" > expressions.txt
> $ git filter-repo –replace-text expressions.txt
>
> This will replace the expression with \*\*\*REMOVED\*\*\* in all files – i.e.
>
> string secret = "\*\*\*REMOVED\*\*\*"
>
> — Michael Kaufmann (@mike\_kaufmann) [December 21, 2020](https://twitter.com/mike_kaufmann/status/1340959730714484737?ref_src=twsrc%5Etfw)

If your secrets are in a separate file and you want to remove it completely you can use invert-paths:

```bash
$ git filter-repo --invert-paths --path secrets.txt
```

> (3) If you have your secret inside a file and you want to remove the entire file from history, just use:
>
> $ git filter-repo –invert-paths –path secrets.txt
>
> But be careful with these commands. They will create new a new hash value for all commits! [@RazorSPoint](https://twitter.com/RazorSPoint?ref_src=twsrc%5Etfw)
>
> — Michael Kaufmann (@mike\_kaufmann) [December 21, 2020](https://twitter.com/mike_kaufmann/status/1340959732140568579?ref_src=twsrc%5Etfw)

## Day 22: Toggle Windows Terminal

If you use Windows Terminal you can toggle it if you pin it to the task bar. Just hold the Windows-key and push the number of the position in the task bar. I always have the terminal at position one – so WIN+1 toggles my terminal.

> [#GitVent](https://twitter.com/hashtag/GitVent?src=hash&ref_src=twsrc%5Etfw) #22
>
> Are you using the [#Windows](https://twitter.com/hashtag/Windows?src=hash&ref_src=twsrc%5Etfw) Terminal? Then pin it to you taskbar and you can open it with the windows key and and the position in the taskbar. If you move it to the first position WIN+1 will toggle the terminal.
>
> WIN+ENTER will toggle full screen mode.
>
> — Michael Kaufmann (@mike\_kaufmann) [December 22, 2020](https://twitter.com/mike_kaufmann/status/1341314534993252353?ref_src=twsrc%5Etfw)

## Day 23: Rename master

Since git 2.28 you can set the default branch to something different then master:

```bash
$ git config --global init.defaultBranch main
```

If you want to rename your branch in existing repositories use the `git branch -m` command:

```bash
$ git branch -m master main
$ git push -u origin main
```

> [#GitVent](https://twitter.com/hashtag/GitVent?src=hash&ref_src=twsrc%5Etfw) #23
>
> You want to rename your master branch to main?
>
> $ git branch -m master main
> $ git push -u origin main
>
> If you want this to be the default, you can set the default branch since version 2.28:
>
> $ git config –global init.defaultBranch main [pic.twitter.com/Lnqt378fH0](https://t.co/Lnqt378fH0)
>
> — Michael Kaufmann (@mike\_kaufmann) [December 23, 2020](https://twitter.com/mike_kaufmann/status/1341678181317636096?ref_src=twsrc%5Etfw)

## Day 24: Different whitespace handling per file type

In the `.gitattributes` you can set different whitespace rules for each file type. The git can check these or automatically fix it (rebase or apply).

> [#GitVent](https://twitter.com/hashtag/GitVent?src=hash&ref_src=twsrc%5Etfw) #24
>
> You want [#git](https://twitter.com/hashtag/git?src=hash&ref_src=twsrc%5Etfw) to check whitespaces for individual files? You can set whitespace rules in the .gitattributes file.
>
> I hope you enjoyed [#GitVent](https://twitter.com/hashtag/GitVent?src=hash&ref_src=twsrc%5Etfw) and found some of it useful. Check out [@Git4Dummies](https://twitter.com/Git4Dummies?ref_src=twsrc%5Etfw) if you speak German and are interested in more tips.
>
> Merry Christmas! [pic.twitter.com/wcXjYwOyWm](https://t.co/wcXjYwOyWm)
>
> — Michael Kaufmann (@mike\_kaufmann) [December 24, 2020](https://twitter.com/mike_kaufmann/status/1342029244407435264?ref_src=twsrc%5Etfw)

I hope you enjoyed the #GitVent and find some of the tips useful. If you want to read more about git – my book [Git für Dummies](https://www.amazon.de/Git-f%C3%BCr-Dummies-Michael-Kaufmann/dp/3527716971) will be available January 27th (in German only).

I wish you all a merry Christmas!
