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

```mermaid
flowchart LR
  s1(["slice-001<br/>landed"]) --> a(["002a<br/>landed on 002"])
  a --> i3(["slice-002 interim landings<br/>on main, the third 985df99"])
  a --> a31["003a1<br/>each store on its own<br/>building"]
  a31 --> a2s["003a2, the store<br/>its config, facts migrate"]
  a2s --> a2a["003a2a<br/>the facts, the one migration"]
  a2a --> a2b["003a2b<br/>workflows.json, moves checked"]
  a2b --> a3["003a3<br/>the JSON store"]
  a2b --> a4["003a4<br/>dalbo all, runs, verdict"]
  a3 --> c3b["003b<br/>handoff, review"]
  a4 --> c3b
  c3b --> c3c["003c<br/>candidate, land"]
  a3 --> b["002b<br/>decisions"]
  a4 --> b
  b --> c["002c<br/>approval, workflow engine"]
  c --> d["002d<br/>agents"]
  d --> e["002e<br/>end to end"]
  e --> g["002g<br/>retro"]
  c3c --> l3(["slice-003 lands"])
  g --> l2(["slice-002 lands,<br/>through dalbo candidate"])
  l3 --> l2
```

| #   | Slice                                           | Lands                                                                                                                                 | Needs first        | State, owner (2026-12-13)                                                                                    |
| --- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------ |
| 1   | slice-001                                       | the slice commands and their two stores                                                                                               |                    | landed on main                                                                                               |
| 2   | slice-002a (a1 to a3a)                          | `slice start`, the plan template, stores in parity, `DALBO_AUTHOR`, the Gherkin features                                              | 001                | landed on slice-002; on main by interim landing, `985df99`                                                   |
| 3   | slice-003a1                                     | each store on its own: a feature set per store, a command's facts all or none, item 56 closed                                         | 002a               | built, cl-vk7, at `fa0ab41`; signed off by cl-rv1 at `1e643a5`, the change since to be looked at; not landed |
| 4   | slice-003a2's store subslice, its id once added | `dalbo-store.json`, `DALBO_STORE` naming an entry by its id, the store's version, `dalbo facts migrate`                               | 003a1              | design drafted, to cl-rp1                                                                                    |
| 5   | slice-003a2a                                    | the facts: every schema, bounds by brand, the fact id dalbo's own, JSON Schema, purpose ids, the one migration; Evolu and Node fenced | 003a2's store      | design drafted                                                                                               |
| 6   | slice-003a2b                                    | `dalbo/workflows.json`, states read from it, `slice set --state` refusing a move it lacks, `sliceWorkflow`                            | 003a2a             | added                                                                                                        |
| 7   | slice-003a3                                     | the JSON store on records, a third in parity, its renderings; the default for burn-in                                                 | 003a2b             | not started                                                                                                  |
| 8   | slice-003a4                                     | `dalbo all`, `runs`, `verdict`                                                                                                        | 003a2b             | not started                                                                                                  |
| 9   | slice-003b                                      | `handoff`, `handoffs`, `review`; approvals carried                                                                                    | 003a               | not started                                                                                                  |
| 10  | slice-003c                                      | `dalbo candidate` build, show, list, retry, abandon, land                                                                             | 003b               | not started                                                                                                  |
| 11  | slice-002b                                      | `decide`, `decisions`                                                                                                                 | 003a               | not started                                                                                                  |
| 12  | slice-002c                                      | `slice approve`, `slice pick-up`, plan parts, the workflow engine and its guards                                                      | 002b               | not started                                                                                                  |
| 13  | slice-002d                                      | `agent add`: who's a person, who's a clanker                                                                                          | 002c               | not started                                                                                                  |
| 14  | slice-002e                                      | the end-to-end tier; runs the `@e2e` scenarios, item 56's among them                                                                  | 002d               | not started                                                                                                  |
| 15  | slice-002g                                      | the retro                                                                                                                             | 002e               | not started                                                                                                  |
| 16  | slice-003, then slice-002                       | land on main, through `dalbo candidate`                                                                                               | 003c; 002b to 002g |                                                                                                              |

slice-002f is dropped, folded into 003a3 (devalbo, 2026-12-11: "i am ok with folding it in").

**Not ordered yet:** slice-004 (the BBN notes into the principles), slice-005 (spike: Linked Data
and content addressing), slice-006 (observations), slice-007 (spike: a slice mapped to issues in other trackers, item 47), slice-008 to slice-010 (the dalbo-work skill, the hook's kind check, the linters as a baseline: in the backlog's "Up next", with slice-004 and slice-005, claimable in parallel), and the backlog's numbered items. They have no
"needs first" recorded; item 36 is what would record it.

**What the order said about open findings, and what was done:** slice-003a ships `workflows.json`
as the contract (row 6), before the workflow engine (row 10), so a fault in the file's moves would
ship with 003a. cl-rp1's P6 to P8 were faults in the file, and devalbo had them fixed before the
interim landing: P6 and P9 went away with the roles (formats.md 13), P7 with a definition of done
in every plan (15), P8 by devalbo recording each started slice's workflow at 003a (16).
