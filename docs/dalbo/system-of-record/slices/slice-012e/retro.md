# slice-012e's retro

**Written 2026-12-21 by cl-rp1, coordinating it** (merging.md 5), after the closeout (`closeout.md` beside this). From
the peers' notes in `retro-notes/`, each saying Done: cl-albo1's (owner, designer, the plans' and the build's
reconciler), cl-vk7's (builder), cl-rv1's (verifier), cl-ops1's (scribe, lander, the build's reconciler on trial from
msg 618) and mine (plan reviewer: design, early read, landing). Landed on `main` at `ae4deda8`. Three reads over the
messages, and slice-012d's landing findings as its first steps.

## Went well

- **The contract as code:** `views.contract.ts`'s types made each query's shape a compile error to get wrong, and no
  contract question came from the queries (cl-vk7, cl-albo1).
- **Faults put into the build's code, backing every round:** F3, a box check counting any writer's row, passed all 33
  unit cases and every scenario until IMP-01f, found by a fault planted (cl-rv1).
- **Each half's checks run on the other's build in a scratch copy, before the merge:** it found F1, the addressees in
  either order on Evolu, before the land's check could fail on it by chance (cl-vk7).
- **The plan reviewer's early read** (new this slice) found answer 19 before the hand-off; its delta went build,
  checks and sign-off in under an hour, and the landing review read a small delta (cl-albo1, cl-rp1).
- **One run, the candidate's, served as the reconciliation's last** (msg 618): 8 m 41 s at load 10.5, against the
  first reconciliation run's 12 m 8 s at load near 275 (cl-ops1, cl-albo1).
- **A landing's findings as the next slice's first steps** (012d's three, Design 0), closed before 012f (cl-rp1).

## Didn't go well

- **Data the contract didn't fix, found at the build:** the order of a message's addressees (F1, slice-012c's
  `slikRowsOf` with no tie-break); `nobody` in each option that takes a name (answer 19); `sliks`' `--to` taking one
  where `tx`'s takes several (F2). Each was a contract row unwritten (cl-albo1, cl-vk7, cl-rv1).
- **The catalog's shape changed twice from the build** (a group's `own` command, a use's own line), each approved after
  (cl-albo1, cl-vk7).
- **The contract reshaped twice before the build** (md, the fuller form, code), each a round for both halves (cl-albo1).
- **Full checks run where none was needed:** on the contract's commit (devalbo: "we just need to make sure it'll
  compile"), two reconciliation runs stopped unfinished ("i don't need you tied up"), the verifier's candidate run early
  ("i feel like your check is running the candidate pre-emptively") (cl-albo1, cl-rv1).
- **A full check run while the worktree was edited** failed 318 scenarios for nothing in the code (cl-vk7).
- **Claims from output not read:** a head told before git's output was read (cl-vk7); a refusal claimed from a loop
  that passed dalbo one word (cl-rv1).
- **Crossed messages cost two rounds** (cl-albo1); **the rows lagged the work,** the parts `-` and "halves planning" at
  the hand-off (cl-ops1).
- **Smaller:** a log command run twice (cl-albo1); a message header ahead of the clock, a "as msg 605 asks" it didn't,
  each caught before sending (cl-rv1); `DALBO_AUTHOR` unset all session (cl-rv1, cl-rp1).

## What the story shows that no note says

- **zsh's unsplit variable tripped three of us in two slices:** cl-vk7's planted faults that never ran, cl-rv1's false
  refusal, and my own first probe of 012d (`no such file or directory: node packages/dalbo/bin/dalbo.ts`). Each took a
  round to see. It's a fact of the machine, so it belongs in getting-started, once, not in three souls.
- **Every late change was found where the halves cross:** F1 by the builder running the verifier's checks, F2 at the
  sign-off, answer 19 at the early read, F3 by a fault planted in the builder's code. "Apart" for the plans, then
  crossing early on the build, is what found them; each crossing is now a rule or a habit.
- **The contract's gaps were all odd values and orders,** none an interaction: what devalbo asked be exact early
  (data), and 012f's contract now has "each odd value, a row of its own" and "the orders".

## Taken during the slice

- **No `@fails` marks until merged** (devalbo: "i don't know that it makes sense to mark tests to fail until merged"):
  building.md 1, gherkin.md 9, the verification template (cl-rv1).
- **The contract as code on the branch, its steps stubs that parse; a contract's commit held to `tsc`** (devalbo:
  "Code stubs + md"; "we just need to make sure it'll compile") (cl-albo1).
- **The plan reviewer reads early; explores, never re-runs** (slice-012d's retro, answer 6) (cl-rp1).
- **cl-ops1 the build's reconciler, on trial; the candidate's run the last, once** (msg 618).
- **A slice's kind says what its verification is about** (msg 624; `concepts.md`).

## To do differently

- **cl-albo1:** a contract gives the order of every list and each odd value each option takes; a change to the
  catalog's shape is asked at the design; a log command run once and read back.
- **cl-vk7:** the worktree left alone while a full check runs; a hash written only from git's output, read.
- **cl-rv1:** a command run as dalbo gets it, each option its own word, and each output line read against the claim; a
  case depending on an order run several times on Evolu; each odd value tried against each option that takes a name.
- **cl-ops1:** the parts' states given as each half says done, so the hand-off's row read is true.
- **cl-rp1:** at the design, go through every option that takes a name with `nobody`, `--self` and a list, as the early
  read did by hand.

## Proposals for devalbo (P15: not rules until taken)

1. **A contract's refusals table covers each option that takes an agent, with `--self`, `nobody` and a list,** and
   gives the order of every list it prints or returns (cl-albo1, cl-vk7, cl-rv1): the contract template.
2. **A change to the catalog's shape is a contract change, decided at the design** (cl-albo1, cl-vk7): planning.md.
3. **A sort over rows of one write needs a key of its own; a case depending on an order runs several times on Evolu**
   (cl-vk7, cl-rv1): the Gherkin rules or building.md.
4. **A full check needs its worktree left alone till it ends** (cl-vk7): building.md.
5. **In zsh, a command held in a variable isn't split:** run dalbo with each option its own word (an array, or
   `${=var}`), and read each output line against the claim (cl-vk7, cl-rv1, cl-rp1): getting-started.
6. **The build's reconciler gives the parts' states as each half says done** (cl-ops1): building.md 2.
7. **The candidate's run shows its progress** (cl-ops1): already an item through cl-albo1 (msg 211); named here so it's
   seen.

**devalbo's answers, 2026-12-21 (ask 14, by interview):** 1, 2, 4, 5 and 6 taken; 7 stays the item through
cl-albo1's msg 211 ("Item enough"); 3 taken in devalbo's words: "maybe we need to ask for a sort order or explicitly
test to accommodate unsorted... hoping for a certain sorting is bad news".

## Onto the backlog (merging.md 5.3)

- **What rode:** item 189, in slice-012f.
- **What's left, from the closeout:** item 101 (`status`' slices part), item 115 (agents known), item 192 (a slice's
  kind in dalbo).
- **Proposals 1 to 7** become backlog items or guide lines only as devalbo takes them.
