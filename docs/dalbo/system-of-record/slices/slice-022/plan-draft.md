# slice-NNN: tests made stronger: the rebuild test split and measured, secrets generated, property tests a pattern

Branch `slice-NNN-<short>`. Built by cl-rv1, signing as `cl-rv1`; reviewed by cl-vk7 (devalbo, 2026-12-15: "i'm fine with
rv1/vk7 pairing"). Designed by cl-albo1. Decided by devalbo.

Affects: `packages/dalbo`'s tests (`tests/integration/storeRebuildHeld.test.ts`, `tests/helpers/olderStores.ts`,
`tests/helpers/seeded.ts`, `tests/property/secrets.ts` and the secret property tests), and new unit tests of the rebuild;
`packages/vitest-preset` (the seeded helper); `.moon/tasks/checks.yml` and `packages/dalbo/moon.yml` (the `property`
task); the dailies' `run-parts.py` (cl-ops1's, part 5); the guide's concepts, "The kinds of test, and coverage". Nothing
dalbo does or prints changes.

**State: drafted by cl-albo1, 2026-12-15, from backlog items 120 to 124; for devalbo's interview and cl-rp1's review.**

**Waits on:** slice-012a on `main` (a slice), since this touches the tests slice-012a moved (`tests/integration/steps/`)
and its secret tests.

## Why this slice

Three things the day's work turned up about the tests, each devalbo's to want:

- **One integration file is over a third of the run.** `storeRebuildHeld.test.ts`, slice-003a2c's `facts migrate` rebuild,
  took 96 s of the integration run's 260 at slice-012a's reconciliation (14 tests, about 7 s each, the slowest 9.1 s), with
  the files run one at a time (`fileParallelism: false`, the preset's). Its data is a small fixture in a temp folder, so the
  time isn't data; it's spawns, migrations, and kills after a time (`killedAfter(ms)`, 300 ms to 2,500 ms), which the
  style guide's "a test kills at a point it can reach, never after a time" is against, and item 88's flakes come from.
  devalbo: "can we make an in-memory store for that test with a virtual file system?"; then "can we do it right after 12a?".
- **The secret tests generate where a secret sits, not what it is.** slice-012a's property tests place cl-rv1's twenty
  hand-written secrets anywhere (V2, 400 seeded cases) and at every option (`scrubPlaces`), but a shape's edge (a token's
  length, its characters, another key type) is found by a reviewer, as cl-rv1's short OpenAI key was (item 121; devalbo:
  "join it with the one we just created").
- **Property tests aren't a pattern yet.** The folder is the preset's (`tests/property/`), but the `property` task is in
  dalbo's `moon.yml`, the seeded helper is dalbo's own, and the dailies' part 5 runs dalbo alone (item 122; devalbo: "it'd be
  good to have a folder pattern for property tests and then we can be in the habit of running them as part of dailies").

And through all three, **timings taken inside the tests, kept for the trend, never asserted on** (devalbo: "it's good to
get timing measurements as part of these tests, not for accuracy, but to help monitor trends and identify rough regions of
time"; item 118).

## Interview

| When       | Asked                                                             | Answered, in their words                                                   | Where it's written   |
| ---------- | ----------------------------------------------------------------- | -------------------------------------------------------------------------- | -------------------- |
| 2026-12-15 | An in-memory store for the rebuild test?                          | "can we make an in-memory store for that test with a virtual file system?" | Design 2.            |
| 2026-12-15 | When?                                                             | "can we do it right after 12a?"                                            | The roadmap's order. |
| 2026-12-15 | Timings in the tests?                                             | "not for accuracy, but to help monitor trends and identify rough regions"  | Design 1.            |
| 2026-12-15 | The generated secrets with it?                                    | "join it with the one we just created, maybe?"                             | Design 3.            |
| 2026-12-15 | Property tests a pattern, in the dailies, a fresh seed a day?     | "it'd be good to have a folder pattern for property tests…"                | Design 4.            |
| 2026-12-15 | Who builds it?                                                    | "i'm fine with rv1/vk7 pairing"                                            | The head.            |
| to ask     | Halves?                                                           | recommended: none, maintenance the tests cover (planning, Exceptions)      |                      |
| to ask     | The integration files run together, if nothing shared stops them? | recommended: yes, once the reasons for `fileParallelism: false` are read   | Design 2.            |
| to ask     | A RAM disk as `tmpdir`, for one measuring run, made by devalbo?   | recommended: yes, once, to see whether disk counts; nothing kept of it     | Design 1.            |

## Goal

The rebuild test proves what it proves now in a fraction of the time, every stopping point held deterministically; the
secret tests find a shape's edge themselves; every package's property tests run in `pnpm check` and in each daily with a
fresh seed; and the tests keep their own timings, so what grows shows.

## Done when

- [ ] **Measured first:** a run of `storeRebuildHeld.test.ts` with its timings kept, step by step (a spawn, a store made, a
      migration's moves, a kill), and once with `tmpdir` on a RAM disk; what the time is spent on said in the plan's record
      before Design 2 is built. _Why:_ Design 2's split rests on an inference to test.
- [ ] **The rebuild's logic in process:** every step of a rebuild stopped after, in memory, through the ports, each held: the
      old store or the new, never half; a read right or refused; the next run finishing. Unit tests, coverage 100%. _Why:_
      every stopping point, not the few a timer happens to hit.
- [ ] **Its power cuts on the real binary and disk:** a few kills, each at a point the test reaches (a file appearing),
      never after a time; `killedAfter(ms)` gone. _Why:_ the real disk's behaviour held, without item 88's timing flake.
- [ ] **The integration run's time:** `storeRebuildHeld` and the run as a whole, before and after, in the plan's record;
      and the files run together if Design 2's reading finds nothing shared, or `fileParallelism: false` said why.
- [ ] **Secrets generated** (item 121): each kind from its shape's grammar, at and around its thresholds; near-misses for V4;
      two or three secrets in a line, and one against a quote; each shown failing with its shape weakened. Property tests.
- [ ] **Property tests a pattern** (item 122): the `property` task shared, run in any package with `tests/property/`; the
      seeded helper in `dalbo-vitest-preset`; the dailies' part 5 running `moon run :property` with the day's fresh seed
      (cl-ops1's change to `run-parts.py`).
- [ ] **Timings kept inside the tests,** never asserted on, written beside each run's report so the trend shows (item 118).
- [ ] **The docs:** the concepts' "The kinds of test, and coverage" and the style guide where they change; the plan's record.
- [ ] Reviewed by cl-vk7 at its head and approved; `pnpm check` passes, coverage 100%.

## Design and contracts

1. **Measured first, then built.** A timing a step, taken inside the test as it runs: each spawn of the binary, the
   version-1 store made, `facts migrate`'s run and each of its moves (from `DALBO_TIMINGS=1`'s lines), each kill. Written to
   a file beside the run's report (`.check/numbers/`, as vitest's JSON is), never asserted on. One run on the disk as it is,
   one with `TMPDIR` on a RAM disk devalbo makes and removes after; nothing kept of the second but its numbers. What the 96 s
   is spent on goes in the plan's record, and Design 2 is built from it: if it's disk, the RAM disk's lesson is said and the
   split is still built for the stops; if it's spawns and kills, as inferred, the split is the cure.
2. **The rebuild in two layers** (devalbo: "an in-memory store … with a virtual file system"), what it proves unchanged: a
   stop leaves the old store or the new, never half, and the next run finishes.
   - **In process, in memory:** the rebuild's steps (`facts/layout/rebuild.ts`, `facts/migrating/steps.ts`, through
     `FolderPorts` and `Files`) driven against the fakes (`tests/helpers/fakeFiles.ts`, `memoryStore.ts`), a stop injected
     after each step in turn, by a wrapper that throws at its N-th call, for every N the rebuild makes. After each: what's
     there is the old store or the new; a read is right or refused (`STORE_OLDER`, `STORE_PARTWAY`); the next run finishes.
     The moment between the two moves is held already by a unit test (a move made to fail); this holds every other one.
     Unit tests, so coverage counts them. No code changes for it: the ports are the seam.
   - **On the real binary and disk, a few:** a stop as the aside folder appears (between the moves), as the new store's
     first file appears, and as SQLite's `-wal` appears, each by watching the folder and killing then, as the style guide
     asks ("a hook, a file appearing"). For the real disk's renames and partial writes, which no fake has. `killedAfter(ms)`
     and its seven timed stops go.
   - **Every kind's files run together** (item 123, devalbo through cl-ops1 msg 139: "machine load is low... we should
     maybe step it up"), integration, property and scenarios each with `maxWorkers`, once what stops them is mended
     (`judged.test.ts`'s fixed port to port 0); a kind that can't yet listed and approved. The first of them: `fileParallelism: false` came over from bfg's preset; its reasons are read
     (ports, the pending file's path, `TEST_DALBO_NOW`, anything shared under `tmpdir`) and said. If nothing shared stops
     it, integration files run together; if something does, it's said, and the item for it named.
3. **Secrets generated, not only placed** (item 121). For each kind of Design 1's table in slice-012a, a generator from its
   shape: a token's prefix and a body of its charset, at, below and above its length threshold (`sk-` at 31, 32, 33); a key's
   `BEGIN` and `END` lines for `RSA`, `EC`, `OPENSSH`, its body across words; a login with a URL-encoded password; a named
   secret with and without quotes, glued (A6) or separated. **Near-misses for V4:** prose with `password` or `token:`, a URL
   with no login, `git@github.com:o/r`, an email address, generated among ordinary words: each comes through unchanged. **No secret-shaped value written whole in a test** (item 124, after GitHub refused slice-012a's push for
   `secrets.ts`'s made-up Slack token): every one, the generated and the hand-written, the unit tests' too, built from
   parts as it runs, so the scrubber sees it whole and a host's scanner doesn't.
   **Several at once:** two or three secrets in a line, and one against a closing quote or backtick (cl-rv1's nit 2). **Each
   shown failing with its shape weakened,** once, by hand in the scratch worktree, said in the record, as V2's was. A
   generated secret below a threshold that the shape rightly doesn't take is a near-miss, not a leak: the generator says
   which it made.
4. **Property tests a pattern** (item 122): the `property` task in `.moon/tasks/checks.yml`, run in any package with a
   `tests/property/` folder, `packages/dalbo/moon.yml`'s own removed; the seeded helper (`generated`, `Random`) moved to
   `dalbo-vitest-preset`, every package's property tests taking one seed from `DALBO_SEED` and naming a failing seed alike;
   `pnpm check`'s line unchanged. The dailies' part 5 runs `moon run :property` with its fresh seed (random, kept in
   `runs.json`): `run-parts.py` is cl-ops1's, so the change is given to cl-ops1 as words, at the landing.
5. **Timings inside the tests** (item 118): Design 1's measuring helper kept, used by the rebuild's real-disk cases and
   available to any integration test; each a step's name and its milliseconds, written beside the report, never asserted.
   The view of them is item 118's, later.
6. **Not here:** a performance test against a store the size of the shared one (item 104's, from an export); item 118's
   facts and view; slice-012a's design.

## Implementation steps

0. `main` merged in, slice-012a with it; a file at its limit split first.
1. Design 1: the measuring helper; the run on disk and on the RAM disk; the record.
2. Design 2, in process: the stop-injecting wrapper and every stop's unit test.
3. Design 2, on the disk: the file-appearing kills; `killedAfter` gone; the integration time before and after.
4. Design 2, the files together, or why not.
5. Design 3: the generators, near-misses, several at once; each seen failing with its shape weakened.
6. Design 4: the shared task, the helper in the preset; cl-ops1's words for part 5.
7. The docs and the record; `pnpm check --force`; the hand-off.

## Timings

Design 1's are the slice's own. `pnpm check --force` at each hand-off, the integration run's time and `storeRebuildHeld`'s
beside it, in the record.

## Verification record

| Check | Commit | Run | Came back |
| ----- | ------ | --- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## The story so far

- **2026-12-15:** Added by devalbo, slice-022 (`Beru0KT9`), from item 120, "right after 12a"; items 121 and 122 joined to
  it the same day. Assigned to cl-rv1, cl-vk7 reviewing (`IDGSQEK4`). Drafted by cl-albo1 from the three items.
- **Next:** devalbo's interview (halves, the files together, the RAM disk); cl-rp1's design review, with cl-rv1 and cl-vk7
  on its contracts; approved; started once slice-012a is on `main`.
