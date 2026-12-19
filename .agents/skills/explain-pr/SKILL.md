---
name: explain-pr
description: "Explain someone else's PR visually before reviewing it: what it does, what's tangled, how risky it is."
disable-model-invocation: true
metadata:
  credits:
    skill: show-me
    author: Dex Horthy
    organisation: Humanlayer
    url: "https://github.com/humanlayer/skills/blob/main/plugins/show-me/skills/show-me/SKILL.md"
---

Explain a PR to the user so they understand it before running `/code-review`. The argument is a PR number or URL; if none was given, ask for one.

The PR body is a **claim**; the diff is the truth. Authors write bodies in any shape, or none, so build the explanation from the diff and treat the body as one more thing to check.

Your job is to **describe**. Judging standards and spec is `/code-review`'s job, so leave verdicts on code quality to it.

## 1. Read the PR

```bash
gh pr view <pr> --json title,body,author,baseRefName,headRefName,commits,files
gh pr diff <pr>
```

Fetch any issue the body or commits reference (`#12`, `Closes #12`) with `gh issue view`.

Done when every changed file has been read. Generated files (lockfiles, `drizzle/meta/*` snapshots) get listed by name and skimmed rather than read.

## 2. Untangle into threads

A **thread** is one intent: a feature, a fix, a refactor, a rename, a drive-by. Group every hunk into a thread, including the small ones hiding inside bigger files.

Done when every changed file sits in a thread and each thread has a one-line name in the user's domain language (`GLOSSARY.md`). One thread means a focused PR. Several unrelated threads mean a tangled one, and each is a candidate to split out.

## 3. Show each thread

For each thread, pick the smallest visual that makes it clear, from the toolbox in the **Summary** section of [`../pr/SKILL.md`](../pr/SKILL.md): pseudocode, call tree, component tree, file tree, Mermaid, or a `diff` sketch. Put one or two sentences beside each visual, and cite `file:line` for the code that matters.

## 4. Check the claims

Compare the body (and any linked issue) with the threads:

- **Claimed, not in the diff**: things the body says that the code doesn't do.
- **In the diff, not claimed**: threads the body never mentions.

## 5. Merge danger

Give the **Door** and the **Blast Radius**, as defined in the **Merge Danger** section of [`../pr/SKILL.md`](../pr/SKILL.md). Name the one-way parts explicitly: migrations, deleted data, changed public URLs, sent notifications.

## Output

```markdown
## <PR title> (#N, by <author>)
<one sentence: what this PR does>

## Threads
### 1. <name>
<visual + 1–2 sentences>

## Body vs diff
## Merge danger
## Where to look in review
<the files and questions worth a reviewer's time, plus the fixed point for `/code-review` (the PR's base branch)>
```
