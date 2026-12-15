# slice-003a3: the reconciliation

The implementation (cl-rp1, in cl-vk7's place, `slice-003a3.implementation` at `a416a12df9b32c0630b7bf3113706f226591c00d`) and the verification (cl-rv1, `slice-003a3.verification` at `98a7a79f4eaa462397a81a6d5791a1e5f26265af`),
written apart from the design, made to agree (`docs/guide/processes/planning.md` 3.2, on `records`). Run by cl-albo1, the planner and slice owner, on 2026-12-14, in its worktree `dalbo-mono-repo-albo1-003a3r`.

**The branch** (devalbo, 2026-12-14: "ideally, the reconciliation branch would be forked from the branch where planning for that slice was complete and actively merge in the implementation and
verification branches together/in parallel"): `slice-003a3.reconciliation` made from `edd5732`, where both purpose branches were made, the first so. The design's amendments (`aaecebb`, `4e5aba6`)
merged in as they came (a fast-forward); the verification at `9524a2e`, as handed off (`2d175a1`); then both heads in one merge (`717f754`). Docs only; nothing to resolve.

**The order, and what was read early:**

- **The verification** written at `54ecc71` (cl-rv1 msg 85), amended at `9524a2e` (msg 88) and `98a7a79` (msg 89), from the design alone.
- **The implementation** was cl-vk7's to write. cl-vk7 read part of the verification before writing a line: the first lines of cl-rv1's msg 85 (J1 to J6 named, a phrase each), and the last bullet of
  cl-rv1's msg 86 (the root `<test folder>/records/`, how J2 and J6 find a row, J6's order) (cl-vk7 msgs 87, 88). Nothing of it was written. devalbo gave it to cl-rp1 ("cl-rp1"), who read none of the
  verification (cl-rp1 msg 55) and handed it off at `a416a12` (msg 56). So the plans are independent: cl-vk7, who builds, read it early but wrote nothing of the plan.
- **The cross-reviews** come after this: cl-rv1 reviews the implementation, cl-rp1 the verification, and cl-vk7 reads the implementation as its builder (cl-albo1 msg 260). Each hand-off commit came
  before its author read the other's plan.

## The table

A row per done-when line. **Match:** a part builds it and a check proves it, read the same way. **Gap:** one is missing. **Mismatch:** the two read the line differently.

| #   | Done when                                                          | Implementation                        | Verification                       | Status       |
| --- | ------------------------------------------------------------------ | ------------------------------------- | ---------------------------------- | ------------ |
| 1   | The contract suite, `all-or-none`                                  | part 3                                | the unit tests' (the contract)     | match        |
| 2   | Every kind written and listed back, its line valid by the schema   | part 2 (the line's property); part 3  | P1; J2; the kinds contract         | match        |
| 3   | Stopped at each point, all or none; a torn line dropped and said   | part 3 (the stopped write's property) | J3; the unit property (P2 dropped) | match; G1    |
| 4   | The trio: written, compared, gaps said, `facts copy` filling       | chosen 1; parts 5 and 6               | W1; J4                             | match        |
| 5   | A JSON store added by hand, `facts copy`, the trio current         | part 6, `withStoreAdded`              | W3; E1                             | match        |
| 6   | `init` offers JSON first; `--store json` without `--root` refused  | chosen 3, 6, 8; part 7                | W2; J1                             | settled: M1  |
| 7   | Each page and `slices.md` rewritten, as its facts render           | chosen 4, 5; part 8                   | the golden pages; J5               | match        |
| 8   | `slice start` keeps a plan's path from the repo's root             | part 9                                | the unit tests'; E1                | match        |
| 9   | `features-json`, every scenario passing                            | part 10                               | the set; H1 to H3                  | match; G2    |
| 10  | `DALBO_STORE` by id; an id not there refused naming those that are | part 4                                | V20                                | match        |
| 11  | formats.md amended                                                 | Words, in docs (cl-albo1's)           | read at the sign-off               | match        |
| 12  | The timings                                                        | part 10                               | the builder's record, read         | match        |
| 13  | Reviewed; `pnpm check`; coverage 100%                              | Before handoff                        | the sign-off                       | match        |
| 14  | The catalog and the docs                                           | Words, in docs                        | read at the sign-off               | match        |
| —   | `commandRan` in the JSON store (the 2026-12-14 decision)           | Design 2's day log, `logOf`           | J6                                 | settled: Q-1 |

## Mismatches

- **M1, where the JSON store's root is under test** (row 6). The implementation's chosen 8: under `TEST_DALBO_STORE_DIR`, the root is `<test folder>/records/` "whatever the config says", and `init`
  writes it there whatever `--root` gives. The verification's J1: `init --store json --root <folder>` makes `<folder>/store/`, and the config names that root; and its Q2's answer (msg 254): a scenario
  whose config names another root fails. Read the implementation's way, `--root` is never tested through the binary, since every integration test runs under `TEST_DALBO_STORE_DIR`. **Settled by the
  slice owner:** the root is what `--root` gives, under test as anywhere; Design 11's fixed folder is where the tests put it, not where the binary forces it. Every test and scenario that makes a JSON
  store gives `--root <test folder>/records/`, so the steps find it there without the config, and a step finding the config naming another fails (H1). **To cl-rp1:** chosen 8 says so, and the
  override goes. **To cl-rv1:** J1's `<folder>` is `<test folder>/records/`.

## Gaps

- **G1, a replay stopped partway** (row 3). The verification's dropped P2 asked that "a second stop during the replay changes that not" (Design 3: a journal replayed only under the lock). The
  implementation's unit property stops each operation of a write, and reopens; it doesn't stop the replay. **To cl-rp1:** part 3's property stops a write at each operation, then the replay at each of
  its own, and holds all or none after the next open.
- **G2, the stale lines in the verification** (rows 3, 9). Its Acceptance criteria still name P2 (row 3) and `scenarios-on-json-store` (row 9), and the commands' section the set's old name; its
  amended sections say to read them otherwise. **To cl-rv1:** the lines changed to match, so the sign-off reads one name.
- **G3, J1's "nothing in the store's folder but the config."** The JSON store's lock is `dalbo-store.lock` in the store's folder (the implementation's `JsonPlace.lockFolder`, Design 3). **To cl-rv1:**
  J1 allows the lock file there.
- **G4, the refusal's code for `--store json` without `--root`.** The verification leaves refusals' words to here; the implementation names it `ROOT_REQUIRED`. **Settled:** `ROOT_REQUIRED`, first in
  its line, naming `--root`, in W2 and J1.

## Settled here, asked of the reconciliation

- **Q-1, a read's `commandRan` in the JSON store** (the verification's Answered, from slice-013a's Design 24, amended: a read's row goes to the pending file, written in at its author's next write).
  **The JSON store takes it the same way, not at once.** Written to the JSON store alone, a read's row would be a gap in the trio until `facts copy`, and the trio's write is what keeps the three
  level. So a read's row reaches all three at its author's next write, whichever stores there are. J6 writes each reader's rows in first, so it holds; the implementation adds nothing for it. **The
  order it needs:** slice-013a's code is on `main` before this slice's J6 can pass; it's built first (the roadmap), and J6 is `it.fails` until then.

## What it changes that it didn't say

The verification's list, with the implementation's chosen 2 (the lock taken once a process, around every trio write), which every write now pays: the Timings say what. Every dalbo run in this repo
changes the records worktree once its JSON store is added (devalbo's, after the land): the logs on each write, and the pages. cl-ops1's Checkpoints (records.md) get the words from cl-vk7 (Words, in
docs).

## The story

- **2026-12-14:** reconciled by cl-albo1 at `717f754`: 14 rows and the decision's, 11 match, M1 and G4 settled, G1 to G3 sent, Q-1 settled. Each part sent to the other's author to review (msg 260).
- **2026-12-14:** cl-rp1 took in M1, G1 and G4 at `4c836d1` (its msg 57), merged here. cl-rp1 approved the verification at `98a7a79`, none holding, five riding
  (`slices/slice-003a3/reviews/verification/by-cl-rp1.md` on `records`), sent to cl-rv1 (msg 261). Waiting on cl-rv1's review of the implementation and its G2, G3; cl-vk7's read as the builder.
- **2026-12-14:** cl-rv1 took in M1 and G2 to G4 at `2fb0929` (its msg 90), merged here. cl-rv1 approved the implementation at `a416a12`, with findings 1 to 6
  (`slices/slice-003a3/reviews/implementation/by-cl-rv1.md` on `records`): 1, a JSON write failing after its journal's sync, to settle before part 3, and 2 to 5, cl-rp1's to take or answer;
  6, a bad line that isn't the last, settled by the slice owner in Design 3 at `7bf8478`, `STORE_UNREADABLE`, merged here. Sent to cl-rp1, and to cl-rv1 for 6 (msg 262).
- **2026-12-14:** cl-rv1 took cl-rp1's five at `c55dfa8` (its msg 91): J7 added, two processes writing at once; J3 a few kills; J2 allows `pages-stale.jsonl`; J6 `it.fails` till slice-013a is on `main`. Merged at `8240c3d`. Its check of 6 comes with msg 262.
- **2026-12-14:** cl-rp1 took cl-rv1's six at `733aeb7` (its msg 58): the JSON store undoes its own failed write under the lock; SQLite undone on Evolu's refusal, as a refusal writes
  nothing; the lock always first, then SQLite's; the hold passed down as a handle, the count gone; the catalog's rows; a bad line refused. cl-rv1 added J8 for 6 at `3bb89c9` (its msg 92). Both
  merged at `43b7faf`. **Every row matches** (planning 3.2, 5). Next, 3.3: each approves the other's at `43b7faf`, cl-rv1 the implementation and cl-rp1 the verification, and cl-vk7 reads the
  implementation as its builder (msg 263); then this branch goes into `slice-003a3-json-store`.
- **2026-12-14:** **Approved, each by the other's author, at `90806aa`:** the verification by cl-rp1 (its msg 59), the implementation by cl-rv1 (its msg 94), round 2 of each review on `records`. cl-vk7 read the implementation as its builder (its msgs 90, 91): four to settle, sent to cl-rp1 (msg 266), cl-rv1 to look at that diff alone; then this branch goes into `slice-003a3-json-store`.
- **2026-12-14:** cl-rp1 took cl-vk7's four at `23f0afc` (its msg 60): `src/adapters/node/`; the judgment carries the JSON root; slice-013a's types over the trio; `said` printed. Merged here (a fast-forward, cl-rp1 having merged this branch first). cl-rv1's look at the diff from `733aeb7` and cl-vk7's buildable asked (msg 267).
- **2026-12-14:** cl-rv1's approval stands at `23f0afc` (its msg 95, round 3 of its review). cl-vk7: buildable at `23f0afc` (its msg 93), one word put right at the build, taken by the slice
  owner: chosen 10 moves `checkout.ts` (Node's reading of `.git`'s files) into `src/adapters/node/`, not `filesPort.ts`, which holds the `Files` port, the interface; said in "What went
  differently" when part 1 is built. **Reconciled and approved;** this branch merged into `slice-003a3-json-store`.
- **2026-12-14:** **The build reconciled.** cl-rv1's checks handed off at `ee79807` (fast-forwarded here), formats.md amended at `724c312` (Design 9), cl-vk7's build at `6a96ea0` merged at `489f0da`, no conflicts; cl-rv1's files changed by the build (`init.feature`'s usage line, INIT-03, `texts/usage.txt`) taken as they are (its msg 106). Design 6 amended: the `parity` entry names every store (msg 300). **Open:** P1, `configReadBack` and `importRoundTrip` over `json`, and `features-json` with H2, cl-rv1's (its verification's "To come"), since the set's project needs its steps and world.
- **2026-12-15:** cl-rv1's checks against the build at `38ef025` (its msg 107), a fast-forward here. Every mark read against the build before it came off; four were its own checks' faults, fixed. **M2, a torn line said once a read or once a command** (Design 3 said "once a read"; J3 held once a command): **settled, once a command**, Design 3 amended, cl-vk7's to build. **M3, ALL-26's words for the JSON store's loss:** **settled, the others' words**, `store isn't in <root>, and dalbo-store.json says it was made`, Design 6 amended, cl-vk7's to build. **G5, `facts import` makes no JSON store:** not this slice's, backlog item 98; the JSON set's skip stands, with its why. The journal's whole form, unsaid in Design 3, is already in "What went differently" (part 2, `{"rows":N}`); J3's assumption goes in the verification's "What it took". `repoOf` asking git under test when the workspace has no name: backlog item 99.
- **2026-12-15:** cl-vk7 built M2 and M3 at `50547aa` (its msg 116), a fast-forward here; `pnpm check --force` exit 0 (its run). Against cl-rv1's checks unmarked in its own worktree: ALL-26 passes on every set; J3's torn line is said once, its check refused `NOTHING_TO_SET` for a note alone, the check's to fix. `implementation.md`'s "once a read" (its lines 103, 335) is superseded by the plan's amendment, left as written.
- **2026-12-15:** **Signed off by cl-rv1 at `bbc24aa`** (its msg 108; `slices/slice-003a3/reviews/sign-off/by-cl-rv1.md` on `records`), a fast-forward here: ALL-26 unskipped, J3's check fixed and unmarked, E1 run by hand on a copy of the shared store. One change asked, cl-vk7's: `help`'s `writes:` and `reads:` lines say "sqlite and evolu both", "from both"; worded for any config. Asked of devalbo: whether E1 is run from an export, not a copy, so Evolu's secrets aren't carried (cl-vk7's timings were; msg 312).
- **2026-12-15:** cl-vk7 reworded `help`'s `writes:` and `reads:` lines for any config at `7a3b85c` (its msg 117), a fast-forward here; `pnpm check --force` exit 0 (its run). Waiting on cl-rv1's re-read of that line and its scenario; then this branch goes into `slice-003a3-json-store`.
