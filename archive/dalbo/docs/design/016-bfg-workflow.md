# 016: bfg's workflow, from inception to `main`, in dalbo's store

**Status:** Phase 1 built (hand-offs); phases 2 to 4 planned (phase 2's plan stands as written, not yet built) · **Date:** 2026-12-03 · **Source:** bfg-mono-repo
`docs/work-items.md`, "From inception to `main`" (b6a6d743f) · **Builds on:** 005, 011, 012, 013,
014, 015

The reviewer, 2026-12-03: "we worked on this doc in bfg monorepo about how to do workflow... dalbo
with its db needs to be able to support it". bfg's doc defines ten steps from a slice's inception to
landing, a clanker's states, **a hand-off** (fixed fields; its head stays put) and **a review**
(findings, blocking or not, that may become new slices). This page maps each onto dalbo's facts, and
proposes what's missing. As everywhere in dalbo, what can be inferred isn't stored, and dalbo gives
evidence rather than verdicts.

## Step by step

| bfg's step | dalbo now | Missing |
| ---------- | -------- | ------- |
| 1. Inception: ID, the user's words quoted and dated, Affects, owner, Backlog or Planned | `slice add` (next id), `slice link --affects <area>`, `slice assign`, states `backlog`/`planned` | **The words behind it** (quoted, dated, whose); **where it came from** ("Found in review of slice-NNN") |
| 2. Its turn | The roadmap's order, `dalbo next` | — |
| 3. Starting: acknowledged, with its branch (and an estimate) | `agent set --state building --slice --branch` | **A slice's own branch and worktree** (Phase 11's proposal). No estimate: decided in 013 |
| 4. A plan, when there are choices | `slice add --plan <path>` | The plan's own branch (`-plan`) is just a branch; nothing more needed |
| 5. Building | Agent state `building`; every `dalbo all` is a run | Quick mode (roadmap Phase 4) |
| 6. Before handing off: the committed `--quick` on the exact head; risk from the diff | Runs record their commit | **The passing run at the head**, found and named |
| 7. The hand-off | `handoff`: branch, head, risk, slice, note | Most of its fixed fields (below) |
| 8. The reviews | `review`: approved, changes-requested, rejected | **Reviews asked** of owners; **approved with findings**; **findings** as facts |
| 9. The candidate | `candidate`: attempts, stages, numbering, only handed-off tips (011, 012) | A second attempt that reruns only what failed (roadmap Phase 7) |
| 10. Landing: recorded, Completed, senders told | `land` records the landing | **A slice completed when its last part lands**, inferred |

The clanker's states (`idle building quick-running handed-off in-review paused`) are already
dalbo's `AGENT_STATES`, word for word. The transitions aren't checked; dalbo could show a transition
the diagram doesn't have as evidence, never refuse it.

## A hand-off, as bfg defines it

| Field | dalbo now | Proposed |
| ----- | -------- | -------- |
| The slice, the branch, the head **by its full hash** | slice, branch; head as `git rev-parse --short` | Record the full hash |
| Its check: the `--quick` summary **on that head** | — | Found: the newest passing run whose commit is the head; refused (or noted "docs-only") without one |
| What it does; what differs from its plan | `note` | Kept as `note` |
| The user's words behind each choice | — | `words`: quoted text, each with its date |
| Risk, with the diff stat behind it | `risk` | Also the diff stat, read from git between `main` and the head |
| Affects, and what it reaches beyond its line | — | Inferred: the areas of the files changed (015 phase 2), set against the slice's `affects` |
| New dependencies | — | Inferred from the lockfile diff, or listed by the sender |
| Tests searched; what ran beyond `--quick` | — | `tests`: text |
| Reviews asked: of whom, at which commit | — | **A `reviewAsked` fact** per reviewer; the area principals of what it changes suggested |
| For the merge: conflicts expected, what lands first | — | `waits-on` links to other slices, and a `merge` note |
| Findings it leaves open | — | **`finding` facts**, below |

**The head stays put.** Once a hand-off is sent, nothing is committed on its branch until it lands
or comes back. dalbo can show it: a branch whose head isn't its open hand-off's head is evidence that
it moved.

**A hand-off's state is inferred**, as bfg's diagram draws it:

```mermaid
stateDiagram-v2
  [*] --> HandedOff: handOff
  HandedOff --> InReview: a reviewAsked or a verdict
  InReview --> Building: sent back (a new head comes as a new hand-off)
  InReview --> InCandidate: every review asked approves; a merge attempt names its head
  InCandidate --> Building: the attempt failed on its code, or a conflict
  InCandidate --> Landed: a landing of that attempt
  Landed --> [*]
```

## A review, as bfg defines it

- **The verdicts are bfg's**: approved, approved with findings, sent back (dalbo's
  `changes-requested`), and rejected kept for what's turned down outright.
- **A review is on an exact head** (dalbo's verdict already names its commit) and **says what was
  read** (by path, against what): a `read` field.
- **A finding is a fact** of its own: the hand-off it was found in (so its slice), its words,
  blocking or not. Its state moves as bfg's diagram draws it:

```mermaid
stateDiagram-v2
  [*] --> Open: finding
  Open --> FixedOnSlice: findingFixed (in the slice's new head)
  Open --> Decided: not blocking, and longer work
  Decided --> NewSlice: slice add --from <finding>, "Found in review of slice-NNN"
  Decided --> Dropped: decided against
```

- **A finding that becomes a slice points to its ancestor**: the new slice records the finding, so
  the roadmap shows "Found in review of slice-NNN".
- **A blocking finding still open keeps its hand-off from the candidate**: `candidate` refuses it,
  as it refuses a branch with no hand-off (012).

## The proposed order

1. **Hand-offs as bfg defines them**: the full hash, the run at the head (or docs-only), words,
   tests, the diff stat, areas changed (015 phase 2), and the inferred hand-off state, with the
   head-stays-put evidence.
2. **Reviews and findings**: `reviewAsked`, bfg's verdicts and `read`, `finding` facts and their
   states, `slice add --from <finding>`, and the candidate refusing an open blocking finding.
3. **Inception and completion**: a slice's words and origin, its own branch and worktree (with
   Phase 11's pausing and switching), and a slice completed when its last part lands.
4. **Evidence on clankers' states**: transitions the diagram doesn't draw, shown in the agents
   report.

## The review's answers

| Question | Answer |
| -------- | ------ |
| This order, hand-offs first? | Yes. |
| Rename `changes-requested` to `sent-back`, add `approved-with-findings`? | **Keep `changes-requested`.** "Approved with findings" is inferred: approved, with findings still open. |
| Refuse a hand-off with no passing run at its head? | **Yes, let's try it**, unless it's docs-only. |
| Should `candidate` refuse a hand-off with an open blocking finding? | **Yes, and more: "anything open needs to be resolved somehow, with attribution."** Every finding must be resolved (fixed, a new slice, or dropped), each resolution signed, before the candidate takes the hand-off. |

## Phase 1, as built (2026-12-03)

- **`dalbo handoff` records the head by its full hash** (`git rev-parse` on the head, or the one
  given), and **its check**: the newest `dalbo all` run in this repo that passed at that commit, by
  id, or `docs-only` with `--docs-only`. Without either it's refused (`NOT_CHECKED`). A run on an
  uncommitted tree records the commit it sat on, so "committed" is the sender's part.
- **`--words`, `--tests`, `--merge-note`** keep bfg's fields: the user's words behind its choices,
  the tests searched and run, and what the merge should know.
- **Its state is inferred** from what followed it: `superseded` (a newer hand-off on its branch),
  `landed`, `in-candidate` (a merge attempt names its branch at its head), or its latest verdict;
  else `handed-off`. `dalbo handoffs` shows it.
- **`dalbo handoff show <id>`** reads git and moon, changing neither: the files changed against
  `main` with lines added and removed (`git diff --numstat`), the areas of code they fall in
  (015's phase 2), and **whether its branch moved since** (its head should stay put).
- **The store was copied across** for the hand-off's new columns (`facts.sqlite.pre-handoffs` kept).
- **Integration tests** spawn the real binary with a 30-second timeout: under a full `pnpm check`,
  several spawns can take longer than vitest's default five.

## Next: phase 2, reviews and findings

`reviewAsked` facts (of whom, at which commit; area principals suggested), a review's `read`, and
`finding` facts with bfg's states, each resolution signed; `candidate` refuses a hand-off with any
finding left open; `slice add --from <finding>` for "Found in review of slice-NNN".
