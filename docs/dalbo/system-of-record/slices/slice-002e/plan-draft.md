# slice-002e: a fresh project, a fresh dalbo, taken all the way through

**State: a first draft, 2026-12-23,** by cl-albo1. Not designed: this has what's wanted, a way to do it, and what to ask.

## Why

devalbo, 2026-12-23, agreeing to workflows from a file: "we probably need some type of e2e test that starts a fresh (or canned with history) project with a fresh dalbo install to test all these default behaviors are integrated and working as expected".

Every scenario now runs this repo's own source, on a store made for it, with git stood in for. **So nothing shows that dalbo works once it's installed somewhere else:** that its default files come with it, that `dalbo init` leaves a repo ready to use, or that the steps join up from a design to a landing on real git.

## What it does

1. **dalbo is packed and installed** into a project outside this repo, as another repo would have it.
2. **Two projects to start from:**
   - **fresh:** an empty repo, one commit, no history of dalbo's;
   - **with history:** a small canned repo, kept as a git bundle and a `facts export` zip, with slices landed, one under way, and messages.
3. **On each, a person's whole goal,** as scenarios in `docs/dalbo/features/e2e/`:
   - `dalbo init`, then commit what it wrote: the store, `dalbo/workflows.json`, the labels;
   - a `small` slice, from `slice add` to signed off, and a `three-part` one, the messages and `poll` with it, `slices` giving each place on the way;
   - the repo changes its own workflow: the slice under way keeps the old one, and the next takes the new.
4. **With history, dalbo brought up to date:** the project's store is an older version, migrated, and every slice still reads as it did.

## What a try found, 2026-12-23

**dalbo can't be installed in another repo today.** Tried by cl-albo1 in scratch, at slice-031b's `3fd6aa31`, on Node 26.15.1:

- **`pnpm pack` refuses:** no `version` in `package.json`, in any of our packages.
- **Given one, the six pack and install,** in under a second, offline.
- **Then `dalbo help` crashes:** `ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING`. Node won't run TypeScript from under `node_modules`, and dalbo is TypeScript run as it is. A `link:`, as site-devalbo.com has, works, since the files aren't really there.

So a version for each package, and a build to JavaScript as it's packed, come before any of this.

## When it's built

**In two, by my recommendation (ask 68):**

1. **First, before slice-035: dalbo installs.** A version, the build to JavaScript, the packages packed together, and one test: a fresh project, `dalbo init`, `slice add`, `slices`, `poll`. What's here now, with the project with history begun.
2. **Then each slice adds its own steps to it,** slice-035's, 002c's and 003b's, so a whole workflow is walked as soon as there is one; the landing with slice-003c. The migration of slice-035 is tried on the project with history before the shared store.

devalbo, 2026-12-23: "the full e2e test with fresh install/workflow should probably be built and run against this".

## To ask devalbo, when it's designed

- **Real git in a test.** AGENTS.md has "Tests never run real git", and the guide's test design has e2e as "over several commands and real git", agreed with slice-002e. So the rule needs an exception for this folder: a temporary repo, no remote, no credentials.
- **How it's installed:** from `pnpm pack`'s files, or from the repo by a git address, as bfg-mono-repo would. The packages of slice-031b have to come with it either way.
- **When it runs:** in every `pnpm check`, or in the candidate and the daily. Its time isn't known; I'd measure it first.

## The story so far

- **2026-12-06:** added by devalbo, "the cycles tested end to end".
- **2026-12-23:** this draft, from devalbo's words above.
- **2026-12-23:** tried: dalbo can't be installed today, and why. Cut in two.
- **2026-12-23:** devalbo: "yes, quick check, then installability": its first part goes after the quick check and before slice-035.
- **2026-12-23:** for the project with history: `dalbo-store.json` holds the JSON store's folder in full, so a copied project writes to the first one's till that's changed (met by cl-albo1, slice-031e's trial).
- **Next:** devalbo is interviewed on its first part, and it's designed.
