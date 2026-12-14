# The roadmap: slices in the order they're meant to land

By hand until `dalbo roadmap` and `dalbo next` are back from the archive, over slice links (backlog
item 36). devalbo, 2026-12-10: "do we have a singular roadmap in terms of idealized feature
landings, slicewise? because having that available would be super helpful to refer to when
considering these kinds of questions". The ideal order, each slice with what it lands and what it
needs first. Its sources: slice-002's
[formats.md](https://github.com/devalbo/dalbo-mono-repo/blob/slice-002-slice-start/docs/dalbo/system-of-record/slices/slice-002/formats.md)
("The sub-slices' contracts", the order chart), `pnpm dalbo slices` for state and owner, and the
backlog. Where they disagree, the sources win and this page is fixed. A theory, like any design:
the order is borne out, or not, as slices land.

**Why slice-003 is worked before slice-002 is done** (devalbo asked, 2026-12-12: "we're working on
slice 3 when 2 isn't completed yet"): slice-002's remaining parts (002b to 002e) record facts that
only 003a's format release makes (formats.md moved the release from 002b to 003a, "built first"),
so 003a comes first, and slice-002 lands last, whole, through `dalbo candidate` once 003c builds
it. What of 002 is done reached `main` meanwhile as interim landings (devalbo, 2026-12-12: "if 002
has to go to main first for 3 to go, and it's going to take 2 a while, it's OK to branch from a
subset", P20).

**The build order, set by devalbo 2026-12-14,** one builder (cl-vk7) building one slice at a time, so the
order is a queue: after slice-013a, "yes, after 13a for slice 12"; asked to move slice-012 ahead of
the JSON store, "JSON store first"; slice-012's part that needs slice-013b's hook "Split it out"; the
rest, "003a3, 013b, 003a2b, 003a4". Plans go ahead of the builds, when the builder and verifier are free
([planning](../../guide/processes/planning.md) 2, "Ahead, when free").

```mermaid
flowchart LR
  a2a(["003a2a, the facts<br/>on main, 735e39d"]) --> b13a["013a<br/>every command recorded<br/>plans reconciled"]
  b13a --> b3["003a3<br/>the JSON store"]
  b3 --> b12["012<br/>the message tool"]
  b12 --> b13b["013b<br/>the hook, usage across frameworks"]
  b13b --> b12h["012's hook part<br/>split out, after 013b"]
  b12h --> b2b["003a2b<br/>workflows.json, moves checked<br/>plans being reconciled"]
  b2b --> b4["003a4<br/>dalbo check, runs, verdict"]
  b4 --> c2["002c<br/>plan, approve, pick-up"]
  c2 --> c3b["003b<br/>handoff, review"]
  c3b --> c3c["003c<br/>candidate, land"]
  c3c --> d["002d, 002e, 002g"]
```

| #   | Slice                        | Lands                                                                                        | Needs first        | State (2026-12-14)                                                                                              |
| --- | ---------------------------- | -------------------------------------------------------------------------------------------- | ------------------ | --------------------------------------------------------------------------------------------------------------- |
| 1   | slice-001                    | the slice commands and their two stores                                                      |                    | landed on main                                                                                                  |
| 2   | slice-002a (a1 to a3a)       | `slice start`, the plan template, stores in parity, `DALBO_AUTHOR`, the Gherkin features     | 001                | on main by interim landing, `985df99`                                                                           |
| 3   | slice-003a1, slice-003a2c    | each store on its own; `dalbo-store.json`, the store's version, `facts migrate`              | 002a               | on main, `55890f5`                                                                                              |
| 4   | slice-003a2d                 | `facts export`, `facts import`                                                               | 003a2c             | on main, `d3a34db`                                                                                              |
| 5   | slice-003a2a                 | the facts: 36 kinds, bounds, the id dalbo's own, JSON Schema, purpose ids, the one migration | 003a2d             | on main, `be25bc9`, released without 003a2b (devalbo, 2026-12-14); the shared store at version 2                |
| 6   | slice-013a                   | every command recorded: the wrapper, `dalbo usage`, `dalbo cmd`                              | 003a2a on main     | building, every part in, part 6 (`dalbo cmd`) at `357be04` and its docs at `de608ad`; review whole next; cl-vk7 |
| 7   | slice-003a3                  | the JSON store on records, a third in parity, its renderings; the default for burn-in        | 003a2a             | plans approved, `1dc73e3`; build after 013a                                                                     |
| 8   | slice-012                    | the message tool: sliks, `poll`, `sliks rx`, sending; not the hook's part                    | 003a3, 013a        | design approved; to be split                                                                                    |
| 9   | slice-013b                   | the hook, `workSpent`, `measured`, `slik take`; for any agent framework                      | 013a               | design approved                                                                                                 |
| 10  | slice-012's hook part        | what slice-012 does with slice-013b's hook and `slik take`                                   | 012, 013b          | to be split out of slice-012                                                                                    |
| 11  | slice-003a2b                 | `dalbo/workflows.json`, states read from it, moves checked; the tests' git seam              | 003a2a             | plans being reconciled; cl-vk7; lands on main later, as 003a2's own, no migration                               |
| 12  | slice-003a4                  | `dalbo check` (`--all`), `runs`, `verdict`                                                   | 003a2a             | design approved                                                                                                 |
| 13  | slice-002c                   | `slice plan`, `slice approve`, `slice pick-up`, the workflow engine and its guards           | 003a2b, 013a       | design approved                                                                                                 |
| 14  | slice-003b                   | `handoff`, `handoffs`, `review`; approvals carried                                           | 003a               | not designed                                                                                                    |
| 15  | slice-003c                   | `dalbo candidate` build, show, list, retry, abandon, land                                    | 003b               | not designed                                                                                                    |
| 16  | slice-002d, slice-002e, 002g | `agent add`; the end-to-end tier; the retro                                                  | 002c               | not designed                                                                                                    |
| 17  | slice-003, then slice-002    | land on main, through `dalbo candidate`                                                      | 003c; 002c to 002g |                                                                                                                 |

**slice-003a2c and slice-003a1 landed on `main` early,** as slice-003's first interim landing, `55890f5`, once slice-003a2c was signed off (devalbo, 2026-12-13: "i'm fine with taking those changes to main now"); slice-003a2d, slice-003a2a and slice-003a2b follow it. Since then `slices` says slice-003a and slice-003a2 are merged, and gives `slice set --state landed-on-parent` for each: not to be run, as both have subslices open (backlog item 81).

**slice-013, every command recorded, comes right after slice-003a2a,** in two: 013a, the wrapper and `dalbo usage`, then 013b, the hook, `workSpent`, `measured` and `slik take` (devalbo, 2026-12-13: "we gotta get commandRan implemented and recording before we implement more commands"); placed in the order above on 2026-12-14, slice-003a3 and slice-012 between them: `slices/slice-013/notes.md`. `dalbo status` and `sliks --sent` moved to slice-012.

**slice-002b, decisions, is parked** (devalbo, 2026-12-13: "as long as we have approvals and doc versions, i
think we should see if we can get away without directly recording decisions"): `slices/slice-002b/notes.md`.
slice-002c needs slice-003a2b and slice-013a (its plan's Design 1), not the whole of slice-003a.

slice-002f is dropped, folded into 003a3 (devalbo, 2026-12-11: "i am ok with folding it in").

**Not ordered yet:** slice-004 (the BBN notes into the principles), slice-005 (spike: Linked Data
and content addressing), slice-006 (observations), slice-007 (spike: a slice mapped to issues in other trackers, item 47), slice-009 and slice-010 (the hook's kind check, the linters as a baseline: in the backlog's "Up next", with slice-004 and slice-005, claimable in parallel), and the backlog's numbered items. They have no
"needs first" recorded; item 36 is what would record it.

**Landed on `main` outside the order:** slice-008 (the dalbo-work skill, `3a8c90b`) and slice-014
(tests by kind, coverage from the unit tests alone, `3c1ccbd`).

**What the order said about open findings, and what was done:** slice-003a ships `workflows.json`
as the contract (row 7), before the workflow engine (row 12), so a fault in the file's moves would
ship with 003a. cl-rp1's P6 to P8 were faults in the file, and devalbo had them fixed before the
interim landing: P6 and P9 went away with the roles (formats.md 13), P7 with a definition of done
in every plan (15), P8 by devalbo recording each started slice's workflow at 003a (16).
