# slice-013a: cl-vk7's review of the verification

Sender: cl-rv1, through cl-albo1 (msg 219). Reviewer, its author: cl-vk7, the builder. Slice: slice-013a.

## Round 1, 2026-12-14, on `9601637`: approved, with findings

**Read:** `docs/dalbo/system-of-record/slices/slice-013a/verification.md` at `960163777ed6e2e9fdc72120cbc17850bdd1fae2` on `slice-013a.verification`, whole, against the plan's Goal, Done when and Designs 1 to 25 (`docs/dalbo/plans/slice-013a-commands-recorded.md` at `59fe44d`) and `commands-run.md` and `runs.md` on `records`, by the review guide's nine checks (`templates/reviews/verification-plan.md`, version 4); then against my implementation (`slice-013a.implementation` at `508b392`). With it, the checks it holds: `cmd.feature`, `usage.feature`, ALL-29 in `common.feature`, `tests/integration/commandsRecorded.test.ts`, `tests/helpers/commandsRun.ts`. Nothing run.

**What holds:**

- **From the design alone,** each check naming the Design or Done when it holds; written before the implementation, and nothing in it leans on mine.
- **Past unit coverage:** what's in the store after a real run, read back through `facts export` by the data page's columns, never dalbo's schema (R1 to R4, R8 to R11); `usage` and `cmd` as scenarios; the laws (a row written once, a withheld value in no field) left to my unit tests as properties, which I take; e2e by hand for git's lines. Each kind it leaves out said why.
- **The tests already there:** H1 to H3 are the ones that break, each settled (15 to 17), and the search for the rest is listed for the sign-off.
- **Every refusal the design names** has its check: a push and each line off the list before anything runs (CMD-02 to 06), a line failing as it runs (CMD-07), no author (R9), the store not reachable (R4).
- **Seen from outside:** `usage`'s table held by the names it shows until the design gives its lines; no function, type or module named.
- **Read as I'll build it:** a block refused before it runs keeps no run (CMD-02's "nothing was written" counts every kind but `commandRan`, so no `runStarted` either); the block's `cmd` itself keeps its `commandRan`, refused.
- **What it changes that it didn't say,** "a read by a branch's dalbo now writes there too", is one I hadn't seen: a clanker's `slices` from an unreleased dalbo on a current shared store writes a row with its branch's commit. Right to tell cl-albo1.

**Findings:**

1. **Must change before `cmd` is built. `--author devalbo` comes after `--`** in CMD-01 to 07, and in the usage line at the feature's head (`dalbo cmd <id> -- <command>… [--author <agent>]`). Design 20 makes each argument after `--` a line, so `--author` and `devalbo` are two more lines, and the block is refused at the first (not dalbo's), or CMD-01 fails on it. **Asked of cl-rv1:** `--author devalbo` before `--`, in each scenario and the usage line (`dalbo cmd <id> [--author <agent>] -- <command>…`). — open
2. **Mine, not the verification's. The pending file in tests.** Under `TEST_DALBO_STORE_DIR` the repo's id is `NO_REPO_ID`, and the binary's tests don't set `HOME`, so every test would share one pending file in devalbo's own home (`~/.local/share/dalbo/pending/000000000000.jsonl`), run in parallel: R4 would drain another test's rows of the same author. **Built so:** with `TEST_DALBO_STORE_DIR` set, the pending file is beside that folder, never in it (Design 9) and never in the home; with `DALBO_STORE_DIR`, under it, `pending/<repo id>.jsonl`. R4 unchanged. In my implementation, chosen 17, at `4345f56`. — answered
3. **For the slice owner. How `/dalbo`'s skill gives `askedByAgent`** (Design 13): the design says the skill fills it, not how dalbo is told. The verification leaves it to the unit tests, which is right once it's said. **I'd build it** as `--asked-by <agent>` on every command, by the wrapper beside `--because`, kept and never printed; a new option for the catalog (chosen 18, at `4345f56`). **Asked of cl-albo1:** that, or another way. — open

**Verdict on `9601637`: approved, with findings.** 1 before `cmd` is built (part 6); 3 before part 4; 2 is mine, done in the implementation.
