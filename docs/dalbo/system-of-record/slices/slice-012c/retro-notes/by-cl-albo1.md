# slice-012c: cl-albo1's retro notes

As planner, the plan's owner and the reconciler. Dated lines as things happen (merging.md 5, 1); finished when cl-rp1
asks, after the land.

- **2026-12-20:** moved here from the plan's Retro section (devalbo: "but it should go into retro as well", then the
  notes' place: "Replace the message").
- **2026-12-20, rule 7 against "apart"** (cl-vk7, msg 200): the builder couldn't use the verifier's steps without reading its
  branch; settled by passing the step sentences as contract (msg 485, planning.md 2).
- **2026-12-20, where the contract lives** (devalbo: "Slice branch = design + contract"): this slice's contract reached the halves
  by messages and by the builder copying it into its plan, and the builder built on the slice's branch; from the next
  slice the slice's branch holds the design and `contract.md` alone, both halves on purpose branches. And a read of the
  other half's branch to be flagged (devalbo: "Yes, a backlog item"; item 167).
- **2026-12-20, Design 7 decided by the plan's owner alone** until devalbo reviewed it (cl-albo1, asked "who/how did contract get
  defined for 12c"): its A and 9 became R8 and R9; contract answers that change a command's behaviour go to devalbo
  as amendments, not as answers.
- **2026-12-20, the tests' words in the contract** (devalbo, of whether scenarios can be written at design: "Steps,
  data, cases"): this slice's step sentences were drawn from cl-rv1's branch mid-build (msgs 485, 491); from the next
  slice, `contract.md` holds the step sentences, the shared fixtures and words, and the cases by name and kind at
  design, the verifier writing the scenarios from them (planning.md 2).
- **2026-12-20, R10 to R12 sent to the builder before the plan reviewer read them** (planning 1.3, medium risk): my miss;
  cl-rp1's read (msg 138) then found M1, answered as `re` alone, which the build had as three relations. A design
  amended at the build goes to the plan reviewer first, even when the build is waiting.
- **2026-12-20, the reconciliation's first runs found more in the checks than in the code:** 46 failures once the
  `@fails` marks came off, then 11, then 1; of the faults, nine were the checks' (G1 to G9: a step's `\n` against an
  export's `\r\n`, a null id counted, a trio run without its store named, two expectations short of the code's words)
  and five the build's (M1 to M5). The verification ran on no build until the reconciliation; cl-vk7, running cl-rv1's
  scenarios on its own build in a scratch copy, found the same five check faults and three of its own bugs before I'd
  sent them. **A half's hand-off could be its own run of the other half's checks,** each finding placed before the
  merge (a proposal).
- **2026-12-20, doubled step definitions:** the builder defined eight of the verifier's sentences in its own files until
  it had the verifier's code; at the merge, fifteen step lines matched two definitions, found only by a scratch script.
  Quickpickle didn't refuse them. **An ambiguous-step check in `pnpm check`** would have caught them at the first run
  (a proposal, for the verifier's tooling).
- **2026-12-20, the reconciler fixing the checks, devalbo agreeing** ("yes", with both halves busy): G1 to G9 made on
  the reconciliation branch, the verifier reviewing (msgs 235, 236), each "as I'd have fixed it". Quicker than nine
  rounds through two busy clankers; building 2.3's "final, minor" stretched to nine changes, all to steps and
  expectations, none to behaviour. Worth saying in building 2.3 that a check's fault whose fix keeps its meaning is the
  reconciler's however many there are (a proposal).
- **2026-12-20, messages crossing:** cl-rv1 merged the build into its own branch (msg 234) before reading msgs 524 and
  526, settling the conflicts the other way; nothing lost, `cf1e98c1` superseded. And msgs 526 and 527 overtaken by
  cl-vk7's own rework before devalbo sent them; devalbo asked the superseded ones replaced before the next poll. A
  message's being sent isn't visible to its writer until `sliks tx` (slice-012d).
- **2026-12-20, two hashes made up in `reconciliation.md`** (`e0c6c0c0`, `2fa9b1c4`), each caught on a reread and put
  right; a hash is copied from git's output, never written from memory.
- **2026-12-20, the slice's branch left checked out in the builder's worktree** at its hand-off (building 1 says to
  free it); found at the merge, freed by cl-vk7 at msg 538. `dalbo handoff` (slice-003b) could check it.
- **2026-12-20, a commit hook refusing `--no-edit`** on a conflicted merge (its message carries `# Conflicts:` lines):
  committed with `-m`. A note for the guide's git rules: a merge is committed `-m "<subject>"` always.
