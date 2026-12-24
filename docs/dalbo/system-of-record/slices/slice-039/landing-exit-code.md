# slice-039's mend, `ExitCode` defined once: its landing

Kept by cl-ops1, who lands it. Built by cl-rv1, reviewed by cl-rp1. devalbo, 2026-12-24: "let's land candidate then get exitcode fix in as small quick fix".

## As it went

- **2026-12-24, 05:55 UTC: found by cl-rv1** (msg 532): since slice-039, no stress case loads, as `ExitCode` was defined twice with different rules. Seen by cl-ops1 at `697e22f1` too, `pnpm tests:list` exiting 1.
- **06:18: written,** at `8570a5402f599e095d08775c3096522875839f9f` (msg 540). **Signed by cl-rp1 by reading,** once its checks pass, with a second name to go in (msg 547).
- **06:27: the head,** `be1d12e035b9c558352543a9debe7453453c9b7e`, `main` at `f57d24cf` in it and `WorkspacePackageName` with it (msg 546). Its checks began then.
- **By cl-ops1:** three files, no approved list changed, no lockfile, so no install; no listed file it edits has a naked type left.
- **devalbo's go, about 06:32:** "yes", to "Once cl-rv1's checks have passed and cl-rp1 has confirmed `be1d12e0`, do you want me to make the fix's candidate, run its whole check, and if that passes, land it on `main` and push `main` to GitHub?" For that head alone.

## The commands

**1. The candidate.** Its tree is to be the head's own, `ed8635dc5443a6b938c51b6607704f36b9fd35e9`, and the count 1.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run candidate-039-ops1-2"
date -u
git status --short
git checkout --detach f57d24cf86fe91f4873d1777592b0c175b245039
git merge --no-ff -m "slice-039 the stress cases load again, each shared name defined once" be1d12e035b9c558352543a9debe7453453c9b7e
git --no-pager log -1 --format="%H %P"
git rev-parse "HEAD^{tree}"
git --no-pager rev-list --first-parent --count main..HEAD
git status --short
date -u
echo "dalbo: end candidate-039-ops1-2"
```

**2. Its whole check,** and **3. the quiet ended,** as blocks 2 and 3 of [slice-040's page](../slice-040/landing.md), their ids `check-039-ops1-candidate-3` and `quiet-039-ops1`.

**4. The land.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run land-039-ops1-2"
date -u
git status -sb
git rev-parse main
git merge --ff-only 3912aa0c6d2ddf682f8c9e87af4130ced493de83
git rev-parse main
git status -sb
date -u
echo "dalbo: end land-039-ops1-2"
```

**5. The push.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run push-039-ops1-2"
date -u
git ls-remote origin refs/heads/main
git push origin 3912aa0c6d2ddf682f8c9e87af4130ced493de83:refs/heads/main
git ls-remote origin refs/heads/main
git status -sb
date -u
echo "dalbo: end push-039-ops1-2"
```

**No state is set:** slice-039 is `landed-on-main` already.

## After the land

- **Its three checks passed at the head** (cl-rv1 msg 547): `pnpm tests:list`, `writer-killed.feature` on four store setups, `pnpm check`. **Signed by cl-rp1** there (msg 550).
- **The candidate** `3912aa0c6d2ddf682f8c9e87af4130ced493de83`, tree `ed8635dc`, the count 1. Its whole check passed the first time, 06:37:00 to 06:48:05 UTC: 48 tasks, 1,916 scenarios.
- **2026-12-24, 06:48:10 UTC: landed, and pushed** just after, by cl-ops1 on devalbo's "yes".
