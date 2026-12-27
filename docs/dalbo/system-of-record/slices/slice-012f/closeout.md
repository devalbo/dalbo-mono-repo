# slice-012f's closeout

**Closed out 2026-12-22 by cl-rp1; its retro is `retro.md` beside this.** slice-012f landed whole on `main` at `f125945f`, in three lands; its state is
`landed-on-main`. Pushed the same day. Started at devalbo's word before the last land, and finished after it.

Written by the plan reviewer, who coordinates the closeout and the retro (merging.md 5; devalbo, 2026-12-20: "let's have
plan reviewer coordinate closeouts and retros going forward"). Ticked against the plan as amended, `plan-draft.md` beside
this; the copy on `main`, `docs/dalbo/plans/slice-012f-boxes-migrated.md`, is from before devalbo's amendments on the
poll hook and the retirement.

## Done when

- [x] **The migration.** Every header and inbox line read, each guessed time and each difference listed, a second run
      writing nothing. _Proof:_ `docs/dalbo/features/migrate-boxes.feature`; `sit-ops1-3` at `63a1782e` with `main`'s
      `7b3bb61a`, all eight gate conditions held; the reports in `sliks/migration/`; cl-rp1's read of the shared store,
      every fact against its staged row (`rehearsals/by-cl-rp1.md`: 1,636 messages, 2,339 relations, 2,969 addressees,
      2,908 seens). Run by devalbo in one block, signed as each clanker (answer 79). **Its last words, "read by devalbo
      before the rendered pages replace the boxes", were met after the switch-over, not before:** the fourth line.
- [x] **The rehearsals.** _Proof:_ three stagings in place of copies (answer 68), `dalbo-012f-staging-1` to `-3`; the
      gate over `-2` and `-3` (`gate-ops1-1`, `gate-ops1-2`); cl-rp1's sets 1 to 3, seeds 20261222 to 20261224 (answer 46).
- [x] **Every rehearsal lesson closed.** _Proof:_ `rehearsals/lessons.md`, each with how, closed by cl-ops1 on 2026-12-22.
      **Six were still marked open when the sitting ran,** though the file's own head has the sitting wait for them; what
      each waited on was done by then, and only the marks were behind.
- [x] **The gate passed and the sample read.** The gate: held, above. cl-rp1's sets: pass, but for one misread found after
      (S3-1). **devalbo's word on the listed lines (answer 34), 2026-12-22: "listed lines look right, and i accept the false link",** given after the switch-over, not
      before it as planned; shown by reason, with examples, the whole list beside them. **Answer 50's read:** 25 of set 3's
      messages were compared, file against store, and shown the same day, five in full; devalbo: "messages look OK".
      Both are in `landing.md`.
- [x] **The switch-over.** _Proof:_ `sw-ops1-1` to `-4`: `sliksPages` on, the pages rendered, `records` at `606f2518`; the
      first message through dalbo, cl-ops1 msg 234. **The poll hook went on against the plan as amended** ("i'd rather
      trigger the poll hook manually and NOT have it be a hook", devalbo, 2026-12-21), at `cad2af2d`, from the sitting's
      draft; **then devalbo kept it,** 2026-12-22: "let's keep the hook, but can we have it print a line that it's firing
      whenever it fires?" (item 195, closed).
- [x] **The docs.** On `records`: `docs/guide/migrating-the-boxes.md`, `docs/guide/processes/messages.md`. On the
      slice's branch, at `a003c12b`: AGENTS.md, `dalbo.md`, the package README, on `main` with part 12, the guide's page marked
      retired. The plan's own record is empty, and points
      here when the plan is next changed.
- [x] **Reviewed and approved at its head; `pnpm check` passes.** The build at `cb510bab` (cl-rp1, approved), `pnpm check`
      passing at both candidates. Part 12 at `f125945f`:
      `pnpm check` passing, cl-rp1 approved, cl-rv1 signed off (`reviews/sign-off/by-cl-rv1.md`). **The first two lands,
      `e6e641b7` and `7b3bb61a`, had no sign-off of cl-rv1's:** nobody asked for one (its D2), for the retro.
- [x] **`sliks tx` refuses `nobody` with another addressee** (item 189). _Proof:_ `sliks-tx.feature`'s "nobody with
      another, a usage error"; `tests/unit/sliks/reads/nobody.test.ts`; built at `71bb87fc`.
- [x] **The migration code retired** (answers 51 and 72; item 194). _Proof:_ part 12, landed at `f125945f`; nothing outside the
      records and plans names the script (cl-rp1's and cl-rv1's reviews).
- [ ] **Then slice-012's own retro,** over 012a to 012f, in `slices/slice-012/retro.md`: after this slice's last land.

## The branch and its commits

`slice-012f-boxes-migrated`, from `main`, first `fd7c0211`; now at `a003c12b`; part 12 was reconciled and landed at `f125945f`.

- **The plans:** the contract compiled at `159e404d`; reconciled at `ee43ad1a`.
- **The implementation** (cl-vk7), `863dcf6f` to `ac11b372`; then answer 78 at `772d34a1`; part 12, the script
  retired at `7574e5b9` and the poll hook's line at `82b49d08`.
- **The verification** (cl-rv1), `2b765691` to `973fd1cb`; then answer 78's C1f at `e3ddb2d9`; part 12, the
  hook's cases, `d4d09f7b` and `0d690d64`.
- **The reconciliation** (cl-ops1), `2bdc98bc` to `cb510bab`; then `af6e78b4` and `b5f1d53d`; part 12, `b920e1ef`
  to `f125945f`.

Each commit by its step or answer is in `landing.md`.

## The checks

- **`candidate-ops1-33`** (`656ff6f3`): failed, `dalbo:lint`, four type-aware errors only the merged types show.
- **`candidate-ops1-34`** (`f486c28a`): passed in 20 m 57 s, not landed, since answer 74 came meanwhile.
- **`candidate-ops1-35`** (`e6e641b7`, the build's land): passed, 24 tasks, 14 cached, 12 m 16 s. Unit 2,203, property 80,
  integration 103, seams 24, scenarios 1,721, the secrets scan 916 files.
- **`candidate-ops1-36`** (`7b3bb61a`, answer 78's): passed, 24 tasks, 14 cached, 12 m 47 s. Unit 2,207, property 80,
  integration 103, seams 24, scenarios 1,723, the secrets scan 917 files.
- **Part 12's, at `f125945f`:** passed, 24 tasks, 20 cached, 8 m 56 s. Unit 2,105, property 76, integration 103, seams 19,
  scenarios 1,615; fewer than before by the retired script's tests. An earlier run, at `2199d081`, failed once on TX-05,
  which led to two bugs of `main`'s own, now slice-033 (`landing.md`).

`pnpm outdated -r`, 2026-12-22, on `main` at `cad2af2d`: `drizzle-kit` and `drizzle-orm`, at `1.0.0-rc.6`, listed against
a `latest` of `1.0.0-rc.5-5935859`, by its number an older one. Nothing upgraded.

## The merge and the land

- **1, the build:** `land-ops1-35`, `main` `a276e910..e6e641b7`. Risk high, as the design said.
- **Between, answer 78's fix:** `land-ops1-36`, `e6e641b7..7b3bb61a`, 7 files. cl-rp1 read it after the land, with
  cl-ops1's leave: no finding.
- **The switch-over's commit on `main`:** `cad2af2d`, the poll hook alone, kept by devalbo after (Done when).
- **Last, the retirement:** `land-ops1-37`, `cad2af2d..f125945f`, 98 files. **It came as five commits on `main`'s first-parent line, which wasn't meant (cl-ops1 msg 239),**
  where each land before it was one: the reconciliation's own, not squashed. One of them, `2199d081`, had failed `pnpm check`.

Pushed by devalbo, 2026-12-22, `push-ops1-33`: `origin/main` at `f125945f`, `origin/records` at `697d6c1d`.

**What stopped it:** `sit-ops1-2`, every run refused `STORE_CONFIG_INVALID` with the config's required `relay` section
taken out, nothing written; `tx-ops1-1`, `BOX_NOT_IMPORTED`, cl-rp1's hand-written msgs 203 to 205 in its box, moved to
`rehearsals/by-cl-rp1-sitting/` at `01b0c5af`.

## The slice's facts

From `slice.md`, rendered from the store:

- 2026-12-20 15:38:29 UTC, `sliceAdded` by devalbo (`s8zTiHcJ`)
- 2026-12-21 16:49:31, `sliceOwnerSet` cl-albo1, by devalbo (`yme5a1o0`)
- 16:50:52, `planned` (`DIT9lgU1`) and `sliceStartedOnBranch` from `main` (`Lzso6dV8`), by devalbo
- 17:12:26, `building` by cl-albo1 (`ofjOJXVc`)
- 2026-12-22 00:08:51 and 00:08:52, the verification (`XfIQKBVX`) and the reconciliation (`e7yCgbTS`) `landed-on-parent`,
  by cl-ops1; the implementation stayed `building` till the last land
- 14:04:04 and 14:04:05, the implementation `landed-on-parent` (`nHFwUIfo`), and slice-012f `landed-on-main` (`fPI655wA`), by
  cl-ops1

## The docs

As Done when's docs line has them. The catalog's rows are checked at part 12's land.

## What went differently

The implementation's own list is in `implementation.md`, "What went differently from the plan, and why". The largest:

- the rehearsals staged rows to a folder, with no copy of the store (answer 68, devalbo's);
- the real runs were devalbo's in one block, not each clanker's at its next poll (answer 79);
- a fix landed between the build and the sitting (answer 78, from cl-rp1's set 1, S1-1);
- the poll hook turned on where the amended plan had it off, then kept by devalbo (Done when).

## What rode

By devalbo's answer 76 ("let's not over implement the leftover stuff the clankers can categorize as best effort on their
own"):

1. **The parsers' `string` parameters** (cl-rp1's 11): raw text inside the reader, not branded. → part 12, removed with
   the script
2. **`<withheld>` command lines** (cl-rp1 msg 205): the script's runs, kept through the pending file, are judged against
   dalbo's catalog and withheld. → part 12, removed with the script
3. **A crash in place of a refusal** (cl-rv1 msg 309): `stage/rows.ts`:70, a folder naming an author with no rows file. →
   part 12, removed with the script
4. **`clanker-1` kept as an addressee** (cl-rp1's set 2): three messages to bfg's clanker, named as their files have it.
   → no item: the history as written
5. **Two guide pages behind what's built** (cl-rv1's D1): `commands.md`'s `poll` row, and `messages.md`, Polling 2. → done on
   `records` by cl-albo1 (its msg 696)
6. **No sign-off at the first two lands** (cl-rv1's D2), `e6e641b7` and `7b3bb61a`: nobody asked for one. → the retro
7. **A crashed `poll` said as "something to do"** (cl-rp1's 16): it exits 1, as news does. → slice-033, its Design 6
8. **`Code.filesAt` with no caller** (cl-rp1's 17), kept by answers 51 and 81. → slice-023's knip part

## What's left

- **Two store bugs found on the way,** in `main`'s code and not this slice's: slice-033 (devalbo: "we should fix these now").
- **One false relation in the store** (`rehearsals/by-cl-rp1.md`, S3-1): cl-ops1 201 `re` cl-rp1 3, a point number read as
  a message. Accepted by devalbo, 2026-12-22: "listed lines look right, and i accept the false link".
- **A slice that lands in parts has no state saying so:** item 196.
- **Kept for now, by devalbo's word:** `dalbo-012f-staging-1` to `-3`, and the store's copy `a5e9d7879587.before-012f`. cl-ops1
  reminds devalbo once this slice is closed and slice-033 has landed.
- **The retros are written:** this slice's, `retro.md`, and slice-012's, `slices/slice-012/retro.md`. Their proposals wait on devalbo.
