# slice-049c: messages is a package of its own

Branch `slice-049c-messages-package`. Decided by devalbo.

Affects: `packages/messages`, new; `packages/dalbo`: messages' folder and its unit tests go, and what used them takes the package; `packages/limits` and `oxlint.config.ts`: the rules that went by the folder; `knip.jsonc`, `dev-checks.json`, the lockfile

**State: the second draft, by cl-albo1, 2026-12-30 (UTC), from slice-049b's approved contracts, and `8e638f1f01488a343e95a75f825af0778501216c`, slice-062f's branch, for the rest.** The first was read by cl-vk7 (973), cl-rv1 (1098), cl-rp1 (1013) and cl-ops1 (1516), and all they found is in, here or in slice-049b's plan. slice-049b isn't built, so nothing here has been tried on the folder it makes. It isn't added yet, and `slice-049c` is what it's expected to be called. It's read again against `main` once slices 049b and 064b are there. The third of slice-049's steps ([all of them](../steps.md)).

## Why this slice

slice-049 takes `dalbo` apart. After slice-049b, messages is a folder that uses nothing of `dalbo`'s; this makes it the first part out.

## Interview

- devalbo, 2026-12-30, of slice-049: "we probably need to make progress on 49's design/planning".
- devalbo, 2026-12-30T02:48:39.040Z: "doesn't step 3 need store access?" It needs what's in the store, and never opens it. So the first point below says so.
- 2026-12-30T02:49:13.671Z, asked whether the five points under "Done when" are what done means (ask 302): "yes".

## Goal

Messages can be read, tested and changed by itself, and the rest of dalbo can't reach inside it.

## Done when

- [ ] **Messages' code and unit tests are in a package of their own,** which uses only our brands and facts packages and zod. It never opens a store: it's given rows, and hands back writes for dalbo to run.
- [ ] **It's a move and nothing else,** done by slice-064b's command, with only the package's setting up done by hand.
- [ ] **Everything dalbo prints is the same,** and so is every exit code.
- [ ] **Every rule that covers those files still does,** and no approved list goes up.
- [ ] **Every test that ran before still runs,** counted before and after.

## Design and contracts

No contract of its own: the package's public shapes are slice-049b's, moved. Two of our contracts change, `PART_TABLE` and `PACKAGE_RULES`, by the rows in 4.

### The subslices

One slice, whole: a builder, another who compares the two dalbos, and a reviewer.

### The design

1. **Four commits, and the third is the move alone.** The second and third don't pass by themselves, which is right on a branch: it joins `main` as one.
   - **Two rules made to go by the package and not the folder,** before anything moves: `store-named`, and the lint's on Evolu's own times (4).
   - **The package set up by hand,** with no source: `package.json`, `moon.yml`, `tsconfig.json`, `vitest.config.ts` and a README, as `packages/store-combined` has them.
   - **The move, by command,** its report kept in this folder: `src/sliks/messages/` to `packages/messages/src/`, and `tests/unit/sliks/messages/` to `packages/messages/tests/unit/`, and `shared-test/messages/` to `packages/messages/shared-test/`, in one run. In conflict it's run again, and never merged by hand.
   - **The rules and lists of 4, by hand,** and the docs. From here every check passes.
2. **It's named `dalbo-messages`, and has three entries:**

   | Entry           | What it gives                                             | Who may use it                                                                               |
   | --------------- | --------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
   | `.`             | the shapes, and the three schemas                         | the parts with it in their row of `PART_TABLE`                                               |
   | `./made`        | `messageReads` and `messagesOf`, by slice-049b's contract | `src/sliks/messagesMade.ts` alone, from which the pages, `poll` and the views take the reads |
   | `./shared-test` | made-up rows of messages                                  | tests                                                                                        |

   **`part-rules` takes `./made` for the package,** so whoever has the row could use it: the lint's fence alone holds that one (cl-vk7/973#2).

3. **It has what it uses and no more:** `dalbo-brands`, `dalbo-facts` and zod; for its tests, `dalbo-vitest-preset`. **No store, and not `store-interface` either:** a write is a `HandedWrite`, which is in `facts`, and `dalbo` runs it. No `node:*`, so it can run in a browser as it is.
4. **Each rule that goes by a folder, and what becomes of it.** Found by searching `packages/limits`, `packages/lint`, the root's configs and `packages/dalbo/src` for `sliks` and for `store-combined`, the last package made; the move's own report is held against this list.

   | Rule                                                                       | Now                                                        | Then                                                                                                                                                              |
   | -------------------------------------------------------------------------- | ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | `PACKAGE_RULES`                                                            | no row                                                     | a row: brands and facts, no Node. And `dalbo`'s has `dalbo-messages`                                                                                              |
   | `PART_TABLE`                                                               | slice-049b's row for `src/sliks/messages/`                 | the row is `packages/messages/src`'s, the same. `dalbo-messages` is given to the parts that use it, `sliks`, `pages` and `poll` by today's count, and to no other |
   | `store-named`, no store named outside the stores                           | holds `dalbo`'s source                                     | looks in every package but the stores' own, before the move and in a commit of its own                                                                            |
   | the lint's on `createdAt` and `updatedAt`, Evolu's own times (cl-rp1/1013) | `packages/dalbo/src/**`, `facts` and `store-json`, by path | every package but `store-evolu`, before the move. No other names either word today, by cl-rp1's search                                                            |
   | slice-049b's fence on what the folder imports                              | `oxlint.config.ts`                                         | goes: the two rows above hold it                                                                                                                                  |
   | `PARAMETERS_TO_CLEAR`, let off a lint rule                                 | has `packages/dalbo/src/sliks`                             | the package isn't added, so it's held from the start. The folder is at none by slice-049b                                                                         |
   | `OWN_FOLDERS`, what counts as dalbo's own code                             | every package `dalbo` is made of                           | has `packages/messages`. Without it a change there not committed would pass as released; a test holds this list to `package.json`                                 |
   | the fences' test, `knip.jsonc`, `dev-checks.json`                          | name each package                                          | have it; the last by `pnpm dev-checks:write`                                                                                                                      |

5. **The approved lists:** slice-049b leaves the folder and its tests at none in all three. `naked-types` goes by file; `code-smells` and `lint-counts` go by package, so a new one with no row is held to none, tests too (cl-rp1/1013). Should the move's report show one, it's brought to none first and not carried.
6. **What `pnpm tests:kept` will say** (cl-ops1/1516#1): it goes by a test's whole title, in whatever package, so each is "moved": as many as there are in the folders that move, none gone and none weaker. The number falls in `dalbo` and rises by the same in `messages`. **A test that drives a whole command stays in `dalbo`,** and isn't among them (cl-rv1/1098).
7. **The cache:** the scenarios, `integration` and the unit tests of `dalbo` are kept by the source of every package it depends on, by `{ project: "^" }` in their inputs, so a change in messages runs them still. Tried once on the branch: a comment changed in `packages/messages/src`, and the scenarios aren't taken from the cache.
8. **The built dalbo has it:** `pnpm dalbo:build` into a folder of its own, and the comparison of Validation run by that build as well as by the source: a package left out of it, or in it twice, shows only there (cl-rv1/1098).
9. **It lands with others, and joins last** (cl-ops1/1516#3), with nothing in review that changes messages' files. **Everybody runs `pnpm install` after they merge it,** as the lockfile changes: a line for the landing's page and the changelog.

**Not here:** messages' scenarios as a suite of their own, which is step 4, later and with every part's; its command-line files, which stay at the top; any name or any code changed.

### What it rests on

Nothing outside our own code.

### What it changes, and what that reaches

- **Adds:** `packages/messages`. **Reworks:** the rows of 4, and the imports of whoever used the folder. **Takes out:** the folder, and slice-049b's fence on it.
- **Dependencies:** `dalbo` on `dalbo-messages`, and that on brands and facts, each approved by a reviewer who isn't the builder. None from outside.
- **Waits for:** slice-049b, whole, and slice-064b, with a package's second entry in it ([noted there](../../slice-064b/for-the-next-version.md)).
- **Crosses:** whatever changes messages' files while it's built. It's short, and joins last, never in one candidate with another that does (cl-ops1/1531#2).
- **The guide's pages, and their words:** `docs/guide/packages.md`: messages in the picture, between `dalbo` and `facts`, and its row: "What a message is, what's said of one, and what sending, reading and labelling make. It's given rows, and hands back writes; it opens no store and prints nothing." The style guide's lines from slice-049b stay as they are. The root's README: its row. `packages/dalbo/README.md`: what it says of `src/sliks/messages/` goes to the package's own README. AGENTS.md: nothing.

## Implementation steps

1. `store-named` looks in every package but the stores' own, and the lint's rule on Evolu's times in every one but `store-evolu`.
2. The package set up, then the move.
3. The rules and the lists; the docs.

## Validation

- **The two dalbos compared, by slice-049b's comparison, run again:** every refusal and every command of messages that isn't refused, by `main`'s dalbo and the branch's; what's printed, the exit code, and what's written. By the source, and by the build. Its script that gives each store each error names files by path, none of them messages': it's tried first.
- **The move's commit is made again from its command** by the reviewer, on the commit before it, and there's no difference.
- **Faults planted, each caught:** in `packages/messages/src`, an import of `dalbo-store-interface`, of `node:fs` and of Optique, `createdAt` read from a row, and a store's name in a string; in `dalbo`, `dalbo-messages/made` imported in `src/pages`, which has the row, so that the fence is what's tried, and `dalbo-messages` by a part with no row for it.
- **The tests' titles,** before and after: the same, and the same number.
- **7 and 8, tried.**
- **Before the hand-off:** every static check, `pnpm quick`, `pnpm dead-code`, all of `messages`', `dalbo`'s and `limits`' tests, and the scenarios of every command of messages.

## Timings

No limit is set.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-30 (UTC):** its done agreed by devalbo, and this draft, from slice-049b's contracts.
- **2026-12-30 (UTC), the second draft:** three entries, as slice-049b's contract has them; a rule that would have been left, on Evolu's times; what `tests:kept` says; and it needs no candidate of its own. The first is `reviews/plan.first.md`.
- **Next:** read again once slices 049b and 064b are on `main`, then devalbo's approval.
