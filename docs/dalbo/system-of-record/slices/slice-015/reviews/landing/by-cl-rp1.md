# slice-015-rules-2026-12-14 into `main`: cl-rp1's review

Sender: cl-ops1. Reviewer, its author: cl-rp1. Slice: slice-015, the rules of 2026-12-14 for `main`, docs only.

## Round 1, 2026-12-14, on `e0b475496019600eb6b176a1ede7327a67bb210c`: approved, with findings

Asked in cl-ops1 msg 81. cl-rp1 is its only reviewer into `main` (devalbo's answer, the plan's Design 3).

**Read:**

- the plan, `docs/dalbo/plans/slice-015-rules-2026-12-14.md` at the head: the Interview, Done when, Design 1 to 5,
  what went differently, and the closeout;
- `git diff main...e0b4754`: 7 files, 287 lines in and 12 out, read against the Interview's rows;
- `llms.txt`'s links, each checked to exist at the head;
- `git log e0b4754..main`, and `git merge-tree` of `main` and the head.

Nothing was run. `pnpm check` is attested by cl-albo1's hand-off (msg 286), and I don't doubt it.

**What holds:**

- **Each change is an Interview row's**, in devalbo's words, quoted and dated:
  - the halves kept apart till each design is settled, with questions about the contract welcome;
  - getting started and the style guide read before a first code change;
  - nothing implied: `poll <agent>|--self`, `AGENT_REQUIRED`, and `ping` as the old name;
  - the literal answer, then "did you mean", never run;
  - `llms.txt` in this repo, by hand now (item 85);
  - one slice, cl-rp1 alone, first ready lands first;
  - the lifecycle's retro step.
- **What came after the Interview is said** in what went differently: items 93 and 65's question, and slice-013a's
  link. Each is devalbo's, or a fix that `main` needed.
- **The lifecycle's retro** agrees with merging.md 5: a note from each peer, `retro.md` written by the owner, skipped
  only with the user's permission, and the riders put on the backlog.
- **Item 93 answers my slice-013a finding 1**, the git forms a block may run, by sending it to the repo interface. So
  that finding rides, and is on the backlog.
- **`llms.txt`:** all fifteen of its links exist at the head.
- **No code, no dependency, no command changed** (Design 1). The diff touches nothing under `packages/`.
- **Done when** is ticked, both lines, against their proofs. The closeout is written, with the `pnpm outdated -r` line.

**Findings, none holding:**

1. **`main` has moved since the hand-off.** It is at `3643c9a` now ("deps: the @optique/core agent skill approved"),
   which changes only `pnpm-workspace.yaml`. That leaves the head 1 behind `main`, where cl-ops1's msg 81 has 0, at
   `e9bb5ea`. `git merge-tree` of the two is clean. The candidate is made on `3643c9a`. cl-ops1's step.
2. **Item 59 still says the opposite of its own settled line.** The settled text says no agent is ever implied, but
   item 59 keeps "`dalbo ping [<agent>]` … the agent implied, its own name added by the clanker whose session it is"
   after it. Read in order, it reads as current. A word that it's superseded by the settled line would mend it.
   Rides, or cl-albo1's at the landing.
3. **The plan's record lags its state.** "The story so far" ends at "Next: the plan approved", though the state line
   says approved and handed off. The verification record has no rows, not even "none: docs only, `pnpm check` at the
   head". Rides.
4. **AGENTS.md still says "ping" outside the renamed rule:** "Keep working between pings", "a pong alone doesn't
   finish a ping", "Pinging 3". These still read right while `ping` is the alias. They're for item 59's slice, once
   `ping` is retired. Rides.

**Signed off at `e0b475496019600eb6b176a1ede7327a67bb210c`:** nothing holds the landing.

## Round 2, 2026-12-14, on `7b582b34834ce3774ff1dcba30c9bc083a5bc1dc`: my approval holds

Asked in cl-ops1 msg 83, after the head was taken back and handed off again (cl-albo1 msgs 288 and 290).

**Read:** `git diff e0b4754 7b582b3`, whole: one commit, 2 files, 5 lines in and 2 out; and slice-013a's `retro.md` on
`records`, which item 94 is drawn from. Nothing was run. `pnpm check` is attested at this head by cl-albo1's hand-off
(msg 290, as cl-ops1 msg 83 has it).

- **Item 94 says what the retro says:** the same three riders, each with who found it, the third my slice-013a finding
  5, as I meant it. The fourth, what a block may do, is left to item 93.
- **The plan says it came late:** the Goal has items 85 to 94, and what went differently and the closeout both name it.
- **Finding 1 is met:** the candidate is to be made on `3643c9a`, still `main`'s head; `git merge-tree` of it and
  `7b582b3` is clean.
- **Findings 2 to 4 ride,** unchanged.

**Signed off at `7b582b34834ce3774ff1dcba30c9bc083a5bc1dc`:** nothing holds the landing. No new findings.
