# slice-038b: plain strings and numbers, refused

Branch `slice-038b-naked-types`. Decided by devalbo.

Affects: `packages/limits`: a new check; `pnpm check`; a new approved list at the root; the style guide, the README and `AGENTS.md`'s rule

**State: approved** (devalbo, 2026-12-23: "slice 38 looks good"), the design and the contract, at blob `4912f4d92850abe8f226f327d056cb0166a6dffe`. Drafted the same day by cl-albo1, from cl-vk7's trial (cl-vk7/349 and 351). **slice-038b** (`S28wmw6B`), part of [slice-038](plan-draft.md) since the same day, approved as slice-038 itself; backlog item 235. **Starts now, before slice-031e lands** (devalbo, 2026-12-23, asked "Do you want cl-vk7 to start slice-038 now, before slice-031e lands?": "yes"; till then, after 031d and 031e). **Its list is made last, once slice-038a is on its branch,** so a check's name is never listed as naked and then taken off; the rule and the judging wait for nothing.

## Why this slice

"Every string is branded" is in AGENTS.md, and nothing holds it. A plain `string` lets any text by: `banana` passes today for a message's name.

By cl-vk7's trial at slice-031e's `883b7840`: `string` or `number` is written as a type 968 times in 203 files of `packages/*/src`, and 1,934 times in tests and `shared-test/`.

## Interview

| When       | Asked                                                                | Answered, in their words                                                                   | Leads to |
| ---------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | -------- |
| 2026-12-23 | said to cl-vk7                                                       | "yeah, we need a check for naked strings and numbers (i think we have on in bfg monorepo)" | Goal     |
| 2026-12-23 | the same                                                             | "and let's get that branding/naked types check in"                                         | Goal     |
| 2026-12-23 | after slices 031d and 031e land, before 031c, 031g and 020? (ask 80) | "1 - yes"                                                                                  | State    |
| 2026-12-23 | are tests held from the start, by the same list? (ask 80)            | "2- yes"                                                                                   | Design 2 |

## Goal

```text
$ pnpm check
✗ packages/dalbo/src/poll/poll.ts:41:18: a naked string: give it a brand (the style guide's "Every string is branded")
✗ packages/dalbo/src/sliks/label.ts: 6 naked types, grown from the 5 naked-types.approved.json lists: a listed file may only go down. They're at 12:9, 30:14, …
✗ packages/facts/src/factId.ts: 3 naked types, below the 4 naked-types.approved.json lists: lower its row to 3, so it's kept
```

## Done when

- [x] A `string` or `number` written as a type in a file not listed fails `pnpm check`, by file, line and column (NAKED-01).
- [x] A listed file may only go down: more fails, fewer fails till its row is lowered, none fails till its row is off (NAKED-02).
- [x] The files that have to have them say why, and only go down as well (NAKED-03).
- [x] Nothing hides one: a comment that turns the lint off, a file not read or not parsed, each fails (NAKED-04).
- [x] Every file there on the day is listed at its count, and nothing else in the code has changed.
- [x] Its time is given, alone and in `pnpm check`.
- [ ] The style guide, `packages/limits`' README and `AGENTS.md`'s rule name it.

## Design and contracts

1. **What's refused:** the words `string` and `number` as a type, anywhere one can be: a parameter, a field, a result, `string[]`, `Record<string, …>`, `as string`. **Let by: `number` as a list's index alone, `X[number]`,** which says "one of this list's items": no value is a plain number there, and no brand could take its place (cl-vk7/376, 2026-12-23, by cl-albo1; 41 of the 2,807 on `main`). `{ [b: number]: C }`, a tuple's `[number]` and `Map<number, B>` stay refused. Not `typeof x === "string"`, a value; nor `z.string()`, which is a call (8).
2. **Where:** each package's TypeScript, its config files too, and the scripts at the root. Not `archive/`, nor what's generated.
3. **How it's found:** by cl-vk7's rule, a lint plugin of our own in the oxlint we have, by `jsPlugins`. Nothing to install. **A run of its own,** with a config of its own, `src/nakedTypes/oxlint.json`, and `--format json`: in `pnpm check`'s own lint, every listed file would fail. The rule's kept in `slices/slice-031d/checks/naked-types/`.
4. **How it's judged:** by `packages/limits`, beside `folder-sizes`: the finding is a port, and the judging is pure, over files, counts and rows. So the lint finds, and never decides. **It can't go quiet** (cl-vk7/352, cl-rp1/349, cl-rv1/406):
   - **A comment that turns the lint off is refused,** by file and line, in any file held: `oxlint-disable` or `eslint-disable`, each form, with or without a rule's name. There's none in `packages/` today. A text that holds one, as in the check's own tests, isn't one.
   - **Anything in the output that isn't this rule's fails the check,** as a file that doesn't parse.
   - **The files the lint says it read are as many as git lists,** or it fails, giving both numbers.
   - **The exit code decides nothing:** it's 1 for a naked type and for no files found alike. The output does.
5. **`naked-types.approved.json`, one list** (cl-rp1/349#2, #4): `files`, each path and its count on a line, sorted, `"packages/…/poll.ts": 3`, so 582 files are 582 lines; and `forGood`, the paths among them that have to have naked types, each with why. **Every count only goes down, those too;** one that has to grow is raised with devalbo's word, as a folder's size is. A path twice in `files` is looked for in the text, since JSON keeps the last and says nothing. `approval` says who approved the list, and when.
6. **A file that's moved** is a row whose path is changed in the same commit, its count the same. A file split in two can't be more, together, than it was: said in review, and not worked out by the check.
7. **What it doesn't see,** said in the README too: a type nobody wrote, as a function giving `` `${writer}/${n}` `` with no result written, which is a plain string (`label.ts:81` is one); `typeof Number` alone, a function's type and no number's; a plain type under another name, which is found where it's named and not where it's used; and, in a listed file, one taken out and another put in. Finding the first needs the types worked out, a slower check. **bfg's `rawTypeRule`** (`tooling/scripts/src/ratchets/codeSmells/typeSmells.ts`, at `7ce6e0de0`) was read by cl-vk7 (354): what it saw and ours didn't, `ReturnType<typeof String>`, ours now sees, and `String` and `Number` with a capital, in the rule at blob `fb428281b005a521d019f5b78b633a831ca4f5c3`; ours sees more besides. **This check takes the place of slice-023a's `raw-type` smell** (cl-rp1/355).
8. **Not here:** clearing them, a refactor of its own for each package; and plain zod strings and numbers, bfg's other half. That half is a second rule in the same check once it's tried: if it needs a package, that's asked first.

**The contract in types** is cl-rv1's `checks/naked.contract.ts`: `nakedIn`, `nakedListIn` and `nakedReport`.

### The cases

| Case     | How  | Shows                                                                                                                                                                         |
| -------- | ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| NAKED-01 | unit | each place a type can be written, refused by line and column; a value, a comment, a string's own text and `z.string()` let by                                                 |
| NAKED-02 | unit | a file unlisted, at its count, grown, shrunk, cleared, and gone; a file listed twice: the list refused whole                                                                  |
| NAKED-03 | unit | a file in `forGood` grown is refused as any is; one in `forGood` and not in `files`, or with no why: the list refused whole                                                   |
| NAKED-04 | unit | each comment that turns the lint off, by line, and a text that holds one let by; a file that doesn't parse; fewer files read than git lists; no files found; the lint not run |

**It's a new check, so whoever isn't its builder writes these first,** from this, before it's built (slice-031b's retro, proposal 1). cl-vk7 builds; **cl-rv1 has written them,** `checks/`, 72 tests, 26 planted faults caught.

## Implementation steps

1. The rule, the judging and the list, with their cases; the list made by a script once slices 031e and 038a are in.
2. In `pnpm check` and `pnpm check:whole`, both, and `naked-types` in slice-038a's `DEV_CHECK_TYPES`; the docs, the times, the hand-off.

### Risks

- **Two branches that each lower a row** meet at a merge, in the same file. Settled by running the check, which says the right number.
- **Oxlint's `jsPlugins`** may change with a new oxlint. NAKED-04 is what would say so.

## Validation

`pnpm check`, whole. One naked type planted in each package's `src/` and tests, each named, then taken out.

## Timings

The check alone, and `pnpm check` before and after. cl-vk7's trial: 0.8 s over `packages/dalbo/src`.

**Built, 2026-12-23,** over all 917 files: 0.4 s by itself, 2.4 s in a whole check with everything else beside it, and from the cache
where nothing it reads has changed. It runs beside the rest, so a check is no longer for it: `pnpm check:all` was 10 m 45 s with it, and
10 m 59 s to 11 m 35 s in slice-038a's three without.

## Verification record

| Step | Commit     | Verified by         | Came back                                                                                                                                                                                                                                                                          |
| ---- | ---------- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | `63062b45` | cl-vk7, its builder | cl-rv1's cases pass, 195 tests in `limits`, coverage 100%                                                                                                                                                                                                                          |
| 2    | `11be036b` | cl-vk7              | `pnpm check:all` passed, 46 tasks in 10 m 45 s; a naked type planted in each package's `src/` and tests and at the root, a comment that turns the lint off, a file that doesn't parse, the rule off, the plugin or the lint not there, a row too high and a row twice: each caught |

## What went differently from the plan, and why

- **`forGood` is empty.** No file is known yet to need its naked types. Both kinds of row only go down, so a file is put there when somebody
  clears it and can't take the last ones out.
- **The list was made after the build,** from `main` with slice-038a in it, so it's right the day it's approved. A land on `main` before
  this one may change a count, and the check says which.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-23:** drafted by cl-albo1, from cl-vk7's trial, the day devalbo asked for it.
- **2026-12-23:** devalbo answered ask 80, both as recommended.
- **2026-12-23:** read by all three (cl-vk7/352, cl-rp1/349, cl-rv1/406). In: the lint can't be turned off or go unread unseen, one list, what isn't seen.
- **2026-12-23:** agreed by cl-vk7 (353), cl-rp1 (352) and cl-rv1 (407); each package's config files, and slice-023a's smell, in since.
- **2026-12-23:** approved (devalbo: "slice 38 looks good").
- **2026-12-23, since approved:** a test that `check` and `check:whole` hold the same tasks, from slice-031d's review.
- **2026-12-23:** `/ask-dalbo` taken out, to go by itself (devalbo: "i don't know that we need the ask-dalbo implementation with it"); its draft is with backlog item 243.
- **2026-12-23:** `DevCheckType` and NAKED-05 taken out to backlog item 245, and `AGENTS.md`'s line on git writes to 246, being other jobs (devalbo: "how simple is it to verify"? ... unrelated tasks in a slice complicate verification").
- **2026-12-23:** a subslice, slice-038b, after 038a: "having devchecktype replacement ready to go makes sense from only having to look at the lines of code one time each" (devalbo).
- **When what's listed is cleared, later:** every type a file needs is there first, and then the file is gone through once.
- **2026-12-23:** what of step 2 needs nothing of slice-038a's: the task `naked-types` in the root's `moon.yml`, and `AGENTS.md`'s rule. Tried with a list made for it and not kept: 2,979 in 601 of 908 files, 0.4 s alone, cached the second time; one planted in every package's `src/` and tests and at the root, each named.
- **2026-12-23:** `main` with slice-038a merged in. `naked-types` in `check`, `check:all` and `DEV_CHECK_TYPES`; the list made by a script, 2,992 naked types in 605 of 917 files, `forGood` empty, and marked not approved. Next: the whole check, and devalbo's word on the list.
- **2026-12-23:** the whole check passed, and handed off to cl-rp1 and cl-rv1. The list waits for devalbo's word (cl-vk7's ask 15).
- **2026-12-24:** signed by cl-rp1 (457) and cl-rv1 (450) at `937d9199`. `main` with slice-031c merged in, and the list made again: three rows moved with their files, `bin/dalbo.ts` 2, `bin/pollHook.ts` 1 and `bin/scrubCheck.ts` 3, now in `bin/run/`; and `tests/helpers/realDalbo.ts` 22 to 25, by slice-031c's `dalboAt`. So 2,995 in 605 of 925 files. cl-rv1's two that rode are in the README.
- **2026-12-24:** the whole check passed at `25cd0e44c998623fb3749d4cc15440da7a5171d1`, 12 m 20 s. **Then devalbo changed the rule, shown the list:** "i'd like that if a file with a plain string or number in it is edited at all, it has to go down to zero naked types". So a listed file is as it was, or has none. Proposed to cl-rv1, cl-rp1 and cl-albo1: each row has the file's fingerprint beside its count, and a listed file whose text differs fails while it has any. The list isn't approved yet, and is made again with the fingerprints.
- **2026-12-24:** and 20 files a day cleared, once this lands: "i'd also like a daily todo to remove naked types from 20 files for that day" (devalbo). Asked of cl-ops1 and cl-albo1 as a part of the dailies; not this slice's work.
- **2026-12-24:** the rule isn't enforced: "let's not enforce that rule other than clankers "doing the right thing" about how to handle those files, and calling it on reviews", then "the reconciler should really watch for it" (devalbo). So the fingerprints aren't built, the check stays as it was checked at `25cd0e44`, and the rule is in `AGENTS.md`; the guide's words for it are cl-albo1's.
- **2026-12-24:** devalbo approved the list, 2,995 in 605 files: "yes". Its words are in `approval`. The first 20 files are cleared in slice-038c, by code area, `packages/limits` first (devalbo: "it might be better to go by code area").
- **Next:** both sign, then the candidate and the land, cl-ops1's. The style guide's words go in with the land, cl-albo1's.
