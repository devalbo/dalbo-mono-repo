# slice-003a2c: the reconciliation

The implementation (cl-vk7, `slice-003a2c.implementation` at `8fdc1ad`, "plan: dalbo init sets a
store up, its own step, brought into the implementation") and the verification (cl-rv1,
`slice-003a2c.verification` at `6611bbbd7fcafe7e47d87618ebbe5643b5be71a6`, "verification: dalbo init
sets a store up, a folder with no config refused, v46, s14 to s17"), written apart from the design as
it stands at `2ee9847`, made to agree ([planning](../../../../guide/processes/planning.md), 3.2). Run
by cl-albo1, the planner. Begun before the merges, both being handed off (3.1).

**The order:** each part handed off six times as the design changed under it, each time against the
design's head then, neither having read the other. The last hand-offs: the verification at 06:47:55 UTC
(cl-rv1 msg 30), the implementation at 06:48:43 UTC (cl-vk7 msg 38).

## The table

A row per done-when line. **Match:** a step builds it and a check proves it, read the same way.
**Gap:** one is missing. **Mismatch:** the two read the line differently.

| #   | Done when                                                         | Implementation                        | Verification                        | Status               |
| --- | ----------------------------------------------------------------- | ------------------------------------- | ----------------------------------- | -------------------- |
| 1   | The version's cases, opened or refused, the folder unchanged      | choices 1, 4, 6; steps 1, 2, 4        | V1 to V8; S1 to S4                  | match, but M3        |
| 2   | Two processes setting up a store                                  | choice 3; step 3                      | V9 to V11                           | match, but G2        |
| 3   | No store opened unjudged, once a command                          | choice 5; step 4                      | V12, V13                            | match                |
| 4   | The config names every store, and stores are opened from it       | choices 3, 10; steps 3, 4             | V14, V15                            | match, but M3        |
| 5   | Parsed by its schema at each open                                 | choice 6; step 1                      | V16 to V18; S5                      | match                |
| 6   | `STORE_NOT_SET_UP` and `dalbo init`; then `DALBO_STORE` an id     | choices 3, 11; steps 3, 4             | V19, V20, V43, V46; S11, S14 to S17 | **mismatch M1, M2**  |
| 7   | `dalbo facts migrate`                                             | choices 8, 9; step 6                  | V21 to V34; S6 to S10, S12, S13; H1 | match, but M4 and G1 |
| 8   | Each refusal's words                                              | "Judged once a command"; steps 4 to 7 | V11, V30, V36, V41, V42, V45        | match                |
| 9   | One of the pair not stopped by the other's trouble                | choice 4; steps 1, 4                  | V44                                 | match                |
| 10  | An unreleased dalbo and the shared store                          | choice 7; step 7                      | V35, V36; H2                        | match                |
| 11  | The main checkout's rule, and how a slice is started, in the docs | step 7                                | V37                                 | match                |
| 12  | A store for another repo refused                                  | choice 6; step 1                      | V38, V39                            | match                |
| 13  | The config's JSON Schema file                                     | step 1                                | V40                                 | match                |
| 14  | The timings                                                       | Timings; step 8                       | the builder's record, read          | match                |
| 15  | Reviewed, `pnpm check`, coverage 100%                             | step 8                                | the sign-off                        | match                |

## Gaps

- **G1, "nothing was written" counts facts by opening the stores** (row 7; cl-rv1's, raised for this).
  `storeCounts.ts` opens a store to count, and opening an older or diverged one changes it, the thing
  under test. The verification's scenarios need it to compare the folder instead, as V7 does, counting
  only a current store. No step of the implementation mends it. **To cl-vk7:** a line in step 4, where
  the scenarios' folder check changes.
- **G2, the implementation says two things of a second first open** (row 2). Choice 3.1 and its last
  table: the second `init` finds the first's config, says it, changes nothing, exit 0, which V9 checks.
  But "Chosen here where the design is silent, approved by cl-albo1" still says the second is refused
  `VALUE_INVALID`, from before `init`. **To cl-vk7:** mark that row replaced by choice 3.1.

## Mismatches

- **M1, what `init` offers on a folder with nothing in it** (row 6). The verification (V46): `sqlite`
  and `evolu`, neither picked, and the pair, said to be for developing dalbo. The implementation
  (choice 11): `sqlite` and `evolu`. **The design meant** the pair offered too: "It asks which, in a
  terminal: one store, or the pair, for developing dalbo, said so"; a new folder set up as the pair is
  this repo's case and the parity set's. "With stores there, … the pair only when both are" limits the
  pair when stores are found, not when none are. **To cl-vk7:** offer it, said so.
- **M2, `DALBO_STORE` naming an id the config doesn't have, on an older store** (row 6). The
  verification (V20): `STORE_OLDER`, "as the config is read first". The implementation ("Judged once a
  command"): `VALUE_INVALID`, the id checked before any store's version. **The design meant** the
  implementation's: a command judges only the stores it opens (Design 1), and an id the config doesn't
  have opens none, so there's no store's version to say; "the config is read first" was an earlier
  draft's and isn't in the design now. **To cl-rv1:** V20's last case says `VALUE_INVALID`, naming the
  config's ids.
- **M3, a folder whose `init` stopped before the config** (rows 1, 4). The verification (V15): "the folder
  reads as older; the next run finishes it". The implementation (choice 3) and V6: refused as not set up,
  and `init` run again finishes it. **The design meant** not set up: a folder with no config is judged no
  further (Design 1, since `2ee9847`). **To cl-rv1:** V15's "older" to "not set up", "the next run" to
  `init`.
- **M4, when the fourth backup is said** (row 7). The verification (V33): the fourth of a repo's, all four
  listed. The implementation (choice 8): counted a store at a time, a fourth of that store's. **The design
  meant** "Over 3 of a repo's", written when a run backed up the whole folder; since `facts migrate` takes
  one store (`a71f84e`), a pair's run is two backups, and a repo's count would warn at the second
  migration. A store at a time is what devalbo's "too many backups" asks of a pair. **To cl-rv1:** V33
  counts a store's, its list that store's. The design gets a clarification at its line.

**Run:** nothing. Each of the four is about what the design means, read from its text; none is about
how something behaves.

## Rounds

- **Round 1, 2026-12-13, from 06:50 UTC:** G1 and G2 and M1 to cl-vk7; M2 to M4 to cl-rv1 (msgs 126 and
  127). Each part told only what's its own, and of the other's part only what the design meant.
- **Round 1 answered, 2026-12-13:** cl-rv1 msg 31 at `4ed9e8d` (06:52:56 UTC), M2 to M4 settled; cl-vk7
  msg 39 at `ae1875d` (06:53:07 UTC), G1, G2 and M1 settled. Every row matches.

## What it took

- **Rows:** 15; matched first time 11; gaps 2 (G1, G2), mismatches 4 (M1 to M4), all four of meaning,
  none of behaviour, so nothing run.
- **Rounds:** 1, answered by both in 3 minutes.
- **Design amendments:** none; one clarification, M4's, at its line (`b387f1a`).
- **The time,** from the second hand-off (06:48:43 UTC) to the last row matched (06:53:07): 4 minutes.
- **Before it:** six hand-offs of each part as the design changed under them, which this table didn't
  have to absorb: settled with devalbo as they came, each part brought to the design's head before
  reconciling. The cost was there, not here.

**Done.** The two parts merged into `slice-003a2c.reconciliation` by devalbo from cl-ops1's blocks
(its msg 28), the verification first, head `d32e626`; this file committed there (written on `records`
first). Next: approval crossed at this branch's head (3.3); then it alone merged into
`slice-003a2c-store-config`.

# After the build

The code and the checks brought together by cl-albo1, 2026-12-13, once both had said done (cl-vk7's msg 47,
cl-rv1's msg 41): the verification at `7a42f42`, then the build at `4f97632`, no conflict, at `5712038`.

**First run there:** `pnpm check` exit 0: 823 passed, 5 expected to fail, coverage 100%. One is ALL-09c, item 54, from
before this slice; the other four are where the code and the design differ:

| What differs                                                                              | Settled                                                                                |
| ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `STORE_WRONG_REPO` gives this repo's id, not its name too (V38)                           | wording: dalbo's words, the check's changed                                            |
| `STORE_UNREADABLE` adds SQLite's reason (ALL-28)                                          | wording: dalbo's words, the check's changed                                            |
| `DALBO_STORE` takes only `sqlite`, `evolu` and `parity`, not an id the config gives (V20) | moved to slice-003a3 by devalbo ("yes"); the check waits there, still expected to fail |
| `facts migrate` keeps the repo's old name in the config (V38)                             | a nit, by devalbo ("yes"); the check waits for the next touch                          |

**From cl-rv1's two smaller things:** the list of over 3 backups says "facts", not "secrets", and dalbo's words stand. A
backup put back by hand, then migrated, is called a stopped run's: a nit, for item 78.

**For cl-rv1 at the sign-off:** what changed here is those two checks' words.
