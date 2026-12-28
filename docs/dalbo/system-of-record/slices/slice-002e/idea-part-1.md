# dalbo installs in another repo

Template: idea, version 1, 2026-12-26.

Owner: devalbo. Kept by: cl-albo1. State: its definition of done agreed, 2026-12-27 (UTC); to be designed next, by cl-albo1. The first part of slice-002e: slice-002e1, `GLWIzagi`, added 2026-12-27 (UTC). After slice-045d, which puts right the libraries a build needs. What was tried and answered on 2026-12-24 is in [plan-draft.md](plan-draft.md).

## In devalbo's words, 2026-12-24

- "ideally, i'd like any consumer to be able to benefit from every push to main without having to do a release", then "this isn't long term solution, but use for now until things slow down, maybe"
- "i want bfg to be able to be used from different machine, though"
- "bfg doesn't need dalbo's records... or it shouldn't"
- "the dalbo wouldn't be bfg specific... it'd be a generic dalbo release"
- "those complete e2e type tests for "real" projects should run after pushes to main"
- "and the skill would have to walk through this process as well"

## Definition of done

1. **What can somebody do then that they can't now?** In another repo: install dalbo from this one's `main`, set it up, add a slice, start it, and poll. No release is made for it.
2. **They get what's newest when they ask:** `pnpm update dalbo` takes the last push to `main`, and their lockfile holds the version they have till then.
3. **`dalbo --version` there says which commit of `main` it is.**
4. **It's the program alone:** none of this repo's messages, plans or records come with it, and it keeps that repo's own store.
5. **How would we see that it's so?** A test makes a throwaway repo, installs dalbo in it from a git address, and goes through the steps above on real git, then updates it. It runs after each push to `main`, and in no `pnpm check`.
6. **The skill `dalbo-init` says the same steps,** and the test follows them, so it can't go stale unseen.
7. **bfg is tried at the end,** by whoever devalbo says, in a branch there: it's bfg's repo, so nothing is written in it without their word.
8. **It installs from the public repo, with no ssh access, key or sign-in,** and updates so too. Critical (devalbo, 2026-12-27: "installing from a public repo/no ssh access required is a critical requirement").
9. **What isn't part of it?** The checks running in bfg, item 287. A dalbo published anywhere. bfg's own slices moved into dalbo.

## What's known

- **It was tried by hand on 2026-12-24, and it works,** installed and updated, about 10 s each.
- **Not known:** whether another computer can read this repo from GitHub as it installs. If the repo is private, that computer needs devalbo's own access set up on it.
- **bfg's Node may be too old:** it takes 26.14 and up, and dalbo needs 26.15.1.
- **The one rough edge:** pnpm asks for the build to be allowed, by an address with the commit in it, so that line changes at every update. A small command writes it.

## Agreed

By devalbo, 2026-12-27 (UTC): "yes, acceptable version of definition of done".

## Changed since

- **2026-12-27 (UTC), 8 added,** by devalbo's word.
