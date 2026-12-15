The most popular workflow for git is still [git-flow](https://nvie.com/posts/a-successful-git-branching-model). I did a poll on Twitch with a friend some time ago and still over 50% of the audience said they were using it. And this is strange, because even [Vincent Driessen](https://nvie.com/about/), the author of the original post about git-flow, wrote a note in March 2020 in the post that git-flow is not the best workflow for cloud services, apps, or web applications. So why is it still so popular? I think there are three reasons:

1. It's very detailed, specific, and it provides guidance for people that are new to git.
2. It has a great name that is good to memorize.
3. It has a good visualization.

And what's the problem with GitHub Flow? Well, the name sounds too close to GitFlow and the description of the workflow is not very precise. How do you deploy? How do you work with long-lived feature branches? How do you support different versions for different customers?

> I think what we need is a good new workflow with a good name and a nice chart!

So let me introduce you to… **MyFlow**. MyFlow is a lightweight, [trunk-based](https://trunkbaseddevelopment.com/) workflow based on pull requests. MyFlow is not a new invention! Many teams already work this way. It is a very natural way to branch and merge if you focus on collaboration with pull requests. I just try to give it a name and add some explanations for engineers that are new to git.

<figure class="wide">
  <img src="/wp-content/uploads/2021/12/b17827_11_005.png" width="4290" height="1746" loading="lazy" decoding="async" alt="MyFlow: private topic branches merged into main through pull requests; releases are tags on main." />
  <figcaption>MyFlow – a successful git branching model for DevOps teams</figcaption>
</figure>

## The main branch

MyFlow is trunk-based – that means there is only one main branch called `main`. The main branch should always be in a clean state in which a new release can be created at any time. That's why you should protect your main branch with a [branch protection rule](https://docs.github.com/en/github/administering-a-repository/about-protected-branches). A good branch protection rule would include:

- Require a minimum of two pull request reviews before merging.
- Dismiss stale pull request approvals when new commits are pushed.
- Require reviews from [Code Owners](https://docs.github.com/en/github/creating-cloning-and-archiving-repositories/about-code-owners).
- Require status checks to pass before merging that include your CI build, test execution, code analysis, and linters.
- Include administrators in the restrictions.
- Permit force pushes.

The more you automate using the workflow that is triggered by your pull request, the more likely it is that you can keep your branch in a clean state.

## Private topic branches

Private topic branches can be used to work on new features, documentation, bugs, infrastructure, and everything else that is in your repository. They are private – so they belong to one specific user. Other team members can check out the branch to test it – but they are not allowed to directly push changes to this branch. Instead they must use [suggestions in pull requests](http://haacked.com/archive/2019/06/03/suggested-changes/) to suggest changes to the author of the pull request.

To indicate that the branches are private, I recommend a naming convention like `users/*` or `private/*` that makes this obvious. Don't use naming conventions like `features/*` – they imply that multiple developers may work on one feature. A good convention would be `users/<username>/<id>_<topic>`.

To start working on a new topic you create a new branch locally, add a first change, and push it with an upstream:

```bash
$ git switch -c users/kaufm/42_new-feature
$ git add .
$ git commit
$ git push --set-upstream origin users/kaufm/42_new-feature
```

Note that I did not specify the `-m` parameter in `git commit`. I prefer that my default editor opens the `COMMIT_EDITMSG` so that I can see the files with changes and have a visual help where the lines should break. If, for example, you prefer Visual Studio Code, set it as your default editor:

```bash
$ git config --global core.editor "code --wait"
```

Now you create a pull request in draft mode with the [GitHub CLI](https://cli.github.com/). This way the team knows that you are working on that specific topic:

```bash
$ gh pr create --fill --draft
```

### Rewriting your own history

You can use the full power of git on a private branch. To combine all the commits in the branch into one commit, reset softly to `main` and commit again; to rearrange freely, rebase interactively. Then push with a plus before the branch name – a force push to that branch only:

```bash
# squash everything since main into one commit
git reset --soft main && git commit

# or rearrange interactively, then force-push this branch only
git rebase -i main
git push origin +users/kaufm/42_new-feature
```

Whenever you feel your work is ready, you change the state of your pull request from draft to ready and activate auto-merge: <kbd>gh pr ready</kbd>, then `gh pr merge --auto --delete-branch --rebase`.

## Releasing

Once your changes have been merged to `main`, the push trigger on `main` will start the CI build and the deployment to production. If you release your software as a service – like a web application, mobile app, or a cloud service – then you are done here. If you have to maintain multiple versions in the wild and provide hotfixes for them, you can use tags together with semantic versioning and GitHub releases.

### About semantic versioning

[Semantic versioning](https://semver.org/) is a formal convention for specifying version numbers for software. Examples are `1.0.0` or `1.5.99-beta`. The format is `<major>.<minor>.<patch>-<pre>`:

| Part | Increased when | Example |
| --- | --- | --- |
| Major | The version is not backwards compatible and has breaking changes. Zero is for initial development. | `2.0.0` |
| Minor | New features are added and the version is backwards compatible. | `1.6.0` |
| Patch | Backwards-compatible bug fixes are released. New patches should always be installed. | `1.5.1` |
| Pre | A text identifier appended with a hyphen; `-alpha` < `-beta` < `-rc`. | `1.0.0-rc.1` |

Use the release trigger in a workflow to release the application. [GitVersion](https://gitversion.net/docs/) calculates the version from your tags – note that you need the full history (`fetch-depth: 0`) for this to work:

```yaml
name: Release
on:
  release:
    types: [created]

jobs:
  publish:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0 # GitVersion needs every tag
      - name: Install GitVersion
        uses: gittools/actions/gitversion/setup@v0.9.7
        with:
          versionSpec: '5.x'
      - name: Determine Version
        id: gitversion
        uses: gittools/actions/gitversion/execute@v0.9.7
      - name: Change NPM version
        uses: reedyuk/npm-version@1.1.1
        with:
          version: ${{ steps.gitversion.outputs.semVer }}
```

The same version can drive a .NET build. A small helper that refuses to publish a pre-release from `main`:

```csharp
using System.Text.RegularExpressions;

public sealed record SemVer(int Major, int Minor, int Patch, string? Pre = null)
{
    private static readonly Regex Pattern =
        new(@"^(?<major>\d+)\.(?<minor>\d+)\.(?<patch>\d+)(?:-(?<pre>[0-9A-Za-z-.]+))?$", RegexOptions.Compiled);

    public bool IsPreRelease => !string.IsNullOrEmpty(Pre);

    public static SemVer Parse(string value)
    {
        var m = Pattern.Match(value.TrimStart('v'));
        if (!m.Success) throw new FormatException($"'{value}' is not a semantic version.");
        return new(int.Parse(m.Groups["major"].Value), int.Parse(m.Groups["minor"].Value),
                   int.Parse(m.Groups["patch"].Value), m.Groups["pre"].Success ? m.Groups["pre"].Value : null);
    }

    public override string ToString() => IsPreRelease ? $"{Major}.{Minor}.{Patch}-{Pre}" : $"{Major}.{Minor}.{Patch}";
}
```

## Hotfix

If you have to provide a hotfix for an older release, you create a new hotfix branch based on the tag of the release. Fix the bug in a normal, private topic branch first (upstream first), then cherry-pick the commit with the fix to the hotfix branch. On a Windows build agent the same steps look like this in PowerShell:

```powershell
param(
    [Parameter(Mandatory)] [string] $Tag,
    [Parameter(Mandatory)] [string] $Commit
)

$branch = "hotfix/$Tag"
git switch -c $branch $Tag
if ($LASTEXITCODE -ne 0) { throw "Could not create $branch from $Tag" }

git cherry-pick $Commit
git push --set-upstream origin $branch
Write-Host "Cherry-picked $Commit onto $branch" -ForegroundColor Green
```

<figure>
  <img src="/wp-content/uploads/2021/12/b17827_11_006.png" width="3771" height="2035" loading="lazy" decoding="async" alt="Hotfix upstream first: fix in a topic branch on main, then cherry-pick the commit into the hotfix branch created from the release tag." />
  <figcaption>Performing hotfixes upstream first.</figcaption>
</figure>

## Automation

If you have a workflow with naming conventions, there are certain sequences of commands that you use very often. To reduce typos, automate them with git aliases in your `.gitconfig` (`git config --global --edit`):

```ini
[alias]
    mfstart = "!f() { \
        git switch -c users/$1/$2_$3 && \
        git commit && \
        git push --set-upstream origin users/$1/$2_$3 && \
        gh pr create --fill --draft; \
    };f"
```

This alias is called with the username, issue id, and topic: `git mfstart kaufm 42 new-feature`. Note that you have to end each line with the backslash `\`; if you want the next command to only run when the previous one succeeded, chain them with `&&`.

## Conclusion

The perfect git workflow for your team depends on many things: the number of developers working on one product, the complexity of the product, mono repo or multiple repos, the experience your developers have with git, your git service (GitHub, GitLab, Bitbucket, …), and how you release your product.

There is no one-size-fits-all solution. But teams need some kind of guidance, either if they are new to git or change the platform. I hope MyFlow is a good starting point for many teams. But don't forget to adapt the workflow to your needs! I posted [MyFlow also on GitHub](https://wulfland.github.io/MyFlow/) to make it easier to discuss topics or to contribute.
