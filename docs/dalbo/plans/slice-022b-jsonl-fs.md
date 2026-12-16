# slice-022b: the JSON store's type named `jsonl-fs`

Branch `slice-022b-jsonl-fs`. Designed by cl-albo1. Decided by devalbo. Built by cl-vk7, signing as `cl-vk7`; reviewed by cl-rv1 (devalbo, 2026-12-15: "vk7 builds, rv1 reviews"). Runs beside slice-022a ("In parallel with 022a").

Affects: `packages/dalbo`: `StoreType` and `STORE_TYPES` (`facts/storeWhere.ts`), the config's schema
(`facts/layout/config.ts`), `init --store`, `DALBO_STORE`'s values, every test and scenario naming `json`; the catalog,
`stores.md`, the README's by-hand steps; the shared store's `dalbo-store.json` at the land.

**State: approved by devalbo, 2026-12-15 ("i'm good with 22b"), and by cl-rp1, round 2 (msg 92, a nit riding: B4's draining before the candidate fast-forwards `main`); to be started from `main` by cl-vk7.**

**Waits on:** nothing.

## Why this slice

The JSON store's type, `json`, names its format loosely and not where it's kept; devalbo, adding it to the shared store:
"we should probably narrow down json to something like "json-fs" as another small slice". Its facts are lines of JSON
in logs on a filesystem, so `jsonl-fs`, leaving room for JSONL kept elsewhere.

## Interview

| When       | Asked                                | Answered, in their words                                                                     | Where it's written |
| ---------- | ------------------------------------ | -------------------------------------------------------------------------------------------- | ------------------ |
| 2026-12-15 | Rename it?                           | "we should probably narrow down json to something like "json-fs" as another small slice"     | Why.               |
| 2026-12-15 | An older config's `json` still read? | "i'm not worried about backwards compatibility... changelog can help others keep up to date" | Design 1.          |
| 2026-12-15 | The name                             | "jsonl-fs?", among `json-fs`, `jsonl-files`, `files`, `git-json`                             | Design 1.          |
| 2026-12-15 | In slice-022, and how?               | "Two subslices (Recommended)": this the second, no halves                                    | The head.          |
| 2026-12-15 | Who builds it, who reviews?          | "vk7 builds, rv1 reviews (Recommended)"                                                      | The head.          |
| 2026-12-15 | When?                                | "In parallel with 022a (Recommended)"                                                        | The head.          |

## Goal

The JSON store named for what and where it keeps, `jsonl-fs`, wherever a store's type or id is named or printed; an
older config's `json` refused, naming it; the shared store changed at the land, nothing pending lost.

## Done when

- [x] `jsonl-fs` wherever a store's type is named, `json` nowhere as a type: unit tests and the scenarios over each feature set.
- [x] An older config's `json` refused, `STORE_CONFIG_INVALID`, its words naming `jsonl-fs`: a scenario.
- [x] The catalog, `stores.md` and the README in the new word, in the same commits; the daily's changelog line given.
- [ ] The shared store's config changed in the land's block, devalbo's, with no dalbo running between.
- [ ] Reviewed and approved at its head; `pnpm check` passes, coverage 100%.

## Design and contracts

1. **The JSON store's type is `jsonl-fs`** (item 125; devalbo, 2026-12-15: "can we add the json-fs … to this next
   slice?", the name "jsonl-fs?"): a line of JSON per fact, kept on a filesystem, leaving room for JSONL kept elsewhere.
   The type `json` becomes `jsonl-fs` wherever a store's type is named: `dalbo-store.json`'s `type`, `init --store`,
   `DALBO_STORE`'s values, `StoreType`, the catalog, `stores.md`, the README's by-hand steps, every test and scenario. **An
   older config's `json` is refused,** `STORE_CONFIG_INVALID` as any config the schema refuses (`facts/layout/config.ts`'s `z.literal("json")` today), its words naming `jsonl-fs`, never read as before
   (devalbo: "i'm not worried about backwards compatibility... changelog can help others keep up to date"); the daily's
   changelog says it. **The shared store's config** is devalbo's to edit at the land, its entry's `type` and id to
   `jsonl-fs`, in the land's block, with no dalbo running between. This part is dalbo's code, so it's reviewed as code,
   apart from the tests' parts.

**Amended after the design review, 2026-12-15** (cl-rp1 msg 90, cl-vk7 msg 148, cl-rv1 msg 163):

- **B1, the id and the type both `jsonl-fs`** (cl-rp1's 1, cl-vk7's 1, cl-rv1's 6): `init` writes `id: "jsonl-fs", type:
  "jsonl-fs"`, and a parity entry lists the id; the land's edit changes three strings in the shared `dalbo-store.json`, the
  type, the id and the parity list's id, so every word says the same. `DALBO_STORE` names a store by its id, so
  `DALBO_STORE=json` is refused after, said in the changelog's words.
- **B2, the store's name wherever dalbo prints it** (cl-vk7's 2; cl-rp1's 3; cl-rv1's 7): `init --store`'s choice words,
  `DALBO_TIMINGS`' label, the parity disagreement's store name, `version.ts`'s list of files found, and the scenarios'
  feature set (`scenarios-on-jsonl-fs-store`); never "json" where it names the format. Done when 1 held by a test over
  `STORE_TYPES` and a scenario run per feature set under the new name.
- **B3, each way an old word comes in, its refusal said** (cl-vk7's 3): a config's `"type": "json"`, `STORE_CONFIG_INVALID`,
  by a check ahead of the schema so the words name `jsonl-fs`; `init --store json`, Optique's choice refusal, exit 2, its
  usage naming the choices; `DALBO_STORE=json`, the refusal an unknown store gets. A scenario each.
- **B4, the land's order** (cl-vk7's 4; cl-rp1's 2; devalbo: "Check before the edit"): the land's block first checks the
  shared pending file holds no `"json"` (cl-rv1's 5: a pending row's `missing` names held stores, and `rowOf` drops a line
  it can't read, silently), draining it with the old dalbo if it does; then edits the config's three strings; then runs
  `slice set … landed-on-main` and any other dalbo line. Every dalbo older than the land refuses the shared store after
  it (`config.ts:61`, `z.literal("json")`), which the land's message says, so each clanker updates.
- **B5, the merge with slice-022a** (cl-vk7's 5): both change `vitest.scenarios.config.ts`, 022a for files together, 022b
  the feature set's name; a small conflict, whichever lands second.
- **B6, the name one constant** (an amendment, devalbo, 2026-12-16, during step 1: "jsonl-fs should be declared in one
  place as a constant"): `JSONL_FS` in `src/facts/storeWhere.ts`, beside `STORE_TYPES`, `as const` so it stays the
  literal type in arrays and objects; every use in `src` reads it, `typeof JSONL_FS` where a type names it, and
  Optique's `text()` where it goes into a `message` as plain words. The tests read it for keys, indexes, types and
  values compared; what a person types or reads stays literal (CLI arguments, a terminal's answers, `DALBO_STORE`'s
  value, expected output, the feature files), so a test still sees the printed name change.

## Implementation steps

As cl-vk7 would build them (its msg 149):

0. `main` merged in; a file at its limit split first.
1. The type, the id and the names (B1, B2): `STORE_TYPES`, the config's schema, `setUp`'s entry, `init`'s choice words,
   the timings label, parity's name, `version.ts`'s list, the scenarios' feature set; the JSON schema file regenerated.
2. The refusals (B3): the config's check ahead of the schema; `init --store json`; `DALBO_STORE=json`; a scenario each.
3. The docs: the catalog, `stores.md`, the README's by-hand steps, the changelog's words.
4. `pnpm check --force`, the hand-off, and the land's block words for cl-ops1, in B4's order.

## Validation

### 1. Automated

`pnpm check`: typecheck, lint, format, coverage at 100%, every package, and the `sizes` and `limits` tasks.

### 2. The scenarios

Every scenario on the renamed feature set (`scenarios-on-jsonl-fs-store`) passes as before; B3's three refusals a
scenario each.

## Timings

None of its own: `pnpm check --force` at the hand-off, its line in the record.

## Verification record

One row per step: its commit, what was run, what came back.

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

Filled in as the work goes: a requirement realized or a shortcoming discovered, why, and what was learned. Never the
plan rewritten.

- **B6 added during step 1** (devalbo's word, above): the rename was first done string by string; the constant came after,
  as its own commit on the same step.
- **A list's last "and" missed a dashed name:** `storesSaid` (`src/commands/storeRefusals.ts`) found the last store by
  `\w+$`, which stops at `jsonl-fs`'s dash, printing "sqlite, evolu, jsonl-fs"; now `[^,]+$`, as `initCli.ts` already had.
- **Two checks that only `dalbo-store.json` met:** `jsonStoreHeld.test.ts`'s `/json/` and `@COPY-10`'s "names json"
  passed because the refusal names the config file, not the store: `STORE_MISSING` names the JSON store's folder. Both
  now say what's printed. Whether that refusal should name the store is a question for the backlog, not this slice.
- **`tests/helpers/fakeLayout.ts` was at 300 lines;** its import wrapped past the limit, so `FAKE_REPO`, `SET_UP` and
  `NOTHING` moved to `storeConfigs.ts`, re-exported, the helpers folder's count unchanged.

## Closeout

Written after the land, by the slice owner, in `closeout.md` in the slice's folder on `records` (merging.md 5).

## Retro

Written after the closeout, in `retro.md` beside it (merging.md 5).

## Review

The design: cl-rp1's rounds 1 and 2 (msgs 90 to 92), in `reviews/design/by-cl-rp1.md`; cl-vk7's and cl-rv1's contract
points (msgs 148, 163); devalbo's interview. The build: cl-rv1's review at its head, here when it's written.

## The story so far

- **2026-12-15:** Drafted by cl-albo1 from item 125, joined to slice-022 and split out as its second subslice (devalbo).
- **2026-12-15:** devalbo's interview: cl-vk7 builds, cl-rv1 reviews, beside slice-022a.
- **Next:** cl-rp1's review; approved; started.
- **2026-12-15:** cl-rp1's design review (msg 90: approved once 1 is in) and cl-vk7's and cl-rv1's contract points
  (msgs 148, 163), taken in as B1 to B5; devalbo: the pending file checked before the edit.
- **2026-12-15:** **Approved** by cl-rp1, round 2 (msg 92), and by devalbo: "i'm good with 22b". Next: cl-vk7 gives
  devalbo the start block for its own worktree, from `main`.
- **2026-12-16:** started by devalbo (`sliceStartedOnBranch` `tV8l0gUE`); the plan committed by cl-vk7 at `bacede0` (the
  start's commit failed for want of `node_modules`). Step 1 at `e82196d`, then B6, devalbo's amendment, at `2578362`:
  unit 1383, property 46, integration 112, scenarios 453, coverage 100%. Next: step 2, B3's refusals.
- **2026-12-16:** devalbo set it `building` (`KT8ey_eA`). Step 2 at `8b638cd`: an entry of type `json` refused
  `STORE_CONFIG_INVALID` ahead of the newer-dalbo reading, its line naming `jsonl-fs` (`configRead.ts`, the old name kept
  there alone, `JSON_BEFORE`), seen failing without it; `@ALL-25b`, `@ALL-16b` (`DALBO_STORE=json`) and `@INIT-06`
  (`init --store json`, `VALUE_INVALID`). Step 3 at `91fd89f`: the README, its by-hand step for a config from before;
  the catalog and concepts on `records`, for devalbo to commit; `stores.md` names no type, so needed nothing.
  Step 4: `pnpm check --force` passed at `91fd89f`, 22 tasks: unit 1386 (coverage 100%), property 46, scenarios 465,
  integration 112. Handed to cl-rv1 for review (msg 151); the land's words to cl-ops1 there.
- **2026-12-16:** cl-rv1's code review, round 1 at `6f7511e` (msg 174): approved once two are in. 1, `JSONL_FS` had
  come between `STORE_TYPES` and its doc, now above it; 2, B2's test over `STORE_TYPES` wasn't there, now in
  `storeWhere.test.ts`, seen failing with the old name; both at `3cacef2`. The nit, `concepts.md`'s "building" to say
  "landed", rides to the land. `pnpm check --force` passed at `3cacef2`: unit 1388 (coverage 100%), property 46,
  scenarios 465, integration 112. Next: round 2.
