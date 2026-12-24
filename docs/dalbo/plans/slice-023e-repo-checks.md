# slice-023e: bfg's repo-wide checks: repeated lists, one version each, package cycles, doc links

Branch `slice-023e-repo-checks`. Decided by devalbo.

Affects: `packages/limits/src/packageRules/`; `packages/lint/src/repo/`; one or two moon tasks, `check` scripts and `DEV_CHECK_TYPES`; the dailies.

**State: building** since 2026-12-24 (UTC), by cl-vk7; cl-rv1 reviews. **Approved** 2026-12-24 (UTC) by devalbo, with `linkinator` 8.1.0: "yes", at blob `9f78177e87f9940b46e981000703ba4f85d20724`. Drafted the same day by cl-albo1, from backlog item 258. Part of [slice-023](../slice-023/plan-draft.md). It waits for slice-023a, whose package half of it goes in, can be built beside slice-023d, and is read against `main` again before its start.

## Why this slice

bfg-mono-repo checks things over the whole repo that no check of dalbo's sees (backlog item 258).

## Interview

- devalbo, 2026-12-24: "i want to get code smell and checks from bfg monorepo all integrated ASAP"; then, of copying bfg's files, "yes, feel free to copy them" and "they should be reviewed, but hopefully not much to tweak/implement".
- The rest is in slice-023's plan, "Interview".

## Goal

a list of values written out twice, a library at two versions, packages that depend on each other in a ring, and a link to nowhere are each found.

## Done when

- [x] **`package-rules`, three more lines of it:** a library at two versions, one of our packages not by `workspace:*`, and a ring in `uses`, each named and refused.
- [x] **`closed-sets-spelled-once`:** a closed set written out in full in two packages is named, both places.
- [x] **`doc-links`:** a link in a `.md` of `main`'s to a file or heading that isn't there is named.
- [x] **A doc's link breaks as the file it goes to is moved, and `doc-links` runs and says so,** not passed from the cache (a test, or by hand).
- [x] **Each has a fixture that fails as it should,** and says what to do.
- [ ] The docs in the same commits: the style guide, the concepts' checks and the dailies' part, on `records`, and `AGENTS.md`'s list of checks where it changes.

## Design and contracts

### The subslices

One slice, whole: a builder, and one reviewer who isn't the builder, both named at its kickoff.

### The design

1. **Copied, then fitted, in commits of their own.** The first has bfg's files as they are at `7ce6e0de0`, with their tests, each with its source's path and commit at its head. Every one after it is a fitting. So the review reads the fittings, by `git diff` from the first, and doesn't read bfg's again.
2. **`one-version-each`, `workspace-links` and `no-dependency-cycle` go in `package-rules`,** which reads every `package.json` already: a few lines each, written here and not copied, and no `syncpack` (cl-rp1/476#10). A ring is looked for in `uses` alone: `dalbo-brands` and `dalbo-vitest-preset` need each other through `devDependencies`, which `PACKAGE_RULES` allows by name (#9).
3. **What's copied:** `closedSets/spelledOnce.ts` with `sources/closedSetLists.ts` (289 lines), and `docs/docLinks.ts`, with their tests.
4. **Where each runs:** one that finds nothing on the day goes in `pnpm check`. One that finds something goes in the dailies, its finds listed there, with a backlog item for clearing them, and into `pnpm check` once they are. So the slice lands without clearing old faults first.
5. **`doc-links` is never cached, so every `pnpm check` pays for it:** what it takes is written below, and past 5 seconds it goes in the dailies alone (cl-ops1/391#6). It isn't cached because a link breaks when what it goes to is moved, and any file may be linked to (#11). It reads files in this repo, never the web, and `main`'s docs alone; `records`' are read by the daily, in its worktree.
6. **Tried on dalbo:** each of the 28 packages in our `package.json`s is at one version. What `closed-sets-spelled-once` finds isn't known.
   - **`doc-links`, by bfg's linkinator, 8.1.0, on `main` at `b13771a6`:** 3 seconds for every `.md` outside the archive, 3,764 links, 64 broken. **One is in a doc we keep up,** `docs/guide/README.md`, to a heading `#role` that isn't in the concepts. The rest are 21 in nine plans, 39 in `main`'s old copy of `docs/dalbo/system-of-record/`, and 3 in a test's fixtures.
   - **So it leaves out** `archive/`, `docs/dalbo/plans/`, `docs/dalbo/system-of-record/` and `tests/`, each with why: history, or not written to be followed. The one is mended here, and it goes in `pnpm check`.
   - **bfg's `--skip` pattern is kept as it is.** Another that skipped linkinator's own server at `127.0.0.1` read no links and passed. So a run that reads none fails, with a test. `--directory-listing` is added, or a link to a folder is called broken.
7. **Dependencies for development:** `linkinator` 8.1.0, approved by devalbo 2026-12-24; and `oxc-parser` 0.164.0, approved by devalbo 2026-12-24 with slice-023d, added by this slice or slice-023d, whichever is first.
8. **`config-by-convention` isn't here:** it's a subslice of its own, most of bfg's lines and all of its fitting (#12).

## Implementation steps

1. The three in `package-rules`.
2. bfg's files, copied; `closed-sets-spelled-once`, then `doc-links`, fitted.
3. Each one's moon task, where Design 4 puts it.

## Validation

bfg's tests pass on the fitted copies; each check is run on dalbo, and what it found is written below. Then `pnpm check`, and `pnpm check:all` once, on its candidate.

## Timings

On `packages/` as they are, 2026-12-24:

- **`doc-links`:** 1.8 seconds, 1.0 through moon, for 67 docs: under the 5 of Design 5, so it's in `pnpm check`.
- **`closed-sets-spelled-once`:** 1.0 second.
- **`package-rules`:** as before, too short to tell.

**What `closed-sets-spelled-once` found, 18,** for a backlog item to clear. Four are across packages:

- `folder`, `sqlite`: `dalbo` twice and `facts`.
- `0`, `1`, `2`: `dalbo` three times, `lint` and `vitest-preset`.
- `src`, `tests`: `limits` and `lint`.
- `keepHeld`, `writeHeld`: `store-json` and `store-sqlite`.

One is across files of one package six times: `evolu`, `sqlite`, in `dalbo`. The rest are twice in one package. Some only happen to match, and want the comment.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

- **`closed-sets-spelled-once` has no moon task yet.** `DEV_CHECK_TYPES` refuses a check that no script runs. So the dailies run its command, and its task comes when it joins `pnpm check`.
- **`linkinator` and `oxc-parser` are `dependencies` of `packages/lint`, not for development:** its `bin/` and `src/` use them. `linkinator` brings `glob` 13.0.7, which npm calls deprecated.
- **bfg's `--recurse` is left out:** what it found with it and without was the same, and it would follow a link into the docs left out. Its `/imported/` skip is too: we have no such folder.
- **Refused, where bfg's didn't look:** a source that doesn't parse, or none at all; linkinator not reading every doc it was given.
- **`fixtures/` is left out of `doc-links` too,** for its own fixture.
- **Both fixtures are run by an integration test,** `packages/lint/tests/integration/`, through the real linkinator and parser, as slice-023a's is (cl-rp1/510#3).
- **`package-rules` reads the root's `package.json` for versions,** so its task names that as an input. Its three have no fixture on disk: a repo stood in, in its unit tests, is theirs, as for its other rules.
- **The broken link, `role` in the guide's README, now goes to `processes/roles.md`,** as that page links it further down. `records` has the same link, for cl-albo1.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 (UTC):** drafted by cl-albo1, put first by devalbo.
- **2026-12-24 (UTC):** `doc-links` tried on `main`; approved by devalbo.
- **2026-12-24 (UTC):** started from slice-023a's head, before it's on `main`; built and handed to cl-rv1.
- **Next:** cl-rv1's review; what cl-rp1's review changes in slice-023a, merged in; `main` once slice-023a is on it.
