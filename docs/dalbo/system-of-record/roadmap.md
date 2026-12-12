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

```mermaid
flowchart LR
  s1(["slice-001<br/>landed"]) --> a1
  a1["002a1<br/>validation fixes<br/>landed on 002a"] --> a2["002a2<br/>stores in parity"]
  a1 --> a3["002a3<br/>gherkin tests"]
  a3a["002a3a<br/>features to the<br/>gherkin style guide"] --> a3
  a3 -. "its validation as scenarios<br/>(decision 4), before its closeout" .-> a2
  s1 --> i2(["slice-002 interim<br/>landed on main, ca1f06b"])
  a3 --> la(["002a lands on 002"])
  a2 --> c3a["003a<br/>format release, the JSON store,<br/>workflows.json shipped"]
  c3a --> c3b["003b<br/>handoff, review"]
  c3b --> c3c["003c<br/>candidate, land"]
  c3a --> b["002b<br/>decisions"]
  b --> c["002c<br/>approval,<br/>workflow engine"]
  c --> d["002d<br/>agents"]
  d --> e["002e<br/>end to end"]
  c3c --> l3(["slice-003 lands"])
  la --> l2
  e --> g["002g<br/>retro"]
  g --> l2(["slice-002 lands,<br/>through dalbo candidate"])
  l3 --> l2
```

| #   | Slice                     | Lands                                                                                                                                                                                                                                                                                                                                                                                    | Needs first                                                                       | State, owner              |
| --- | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ------------------------- |
| 1   | slice-001                 | the slice commands and their two stores                                                                                                                                                                                                                                                                                                                                                  |                                                                                   | landed on main            |
| 2   | slice-002a1               | validation fixes                                                                                                                                                                                                                                                                                                                                                                         |                                                                                   | landed on 002a, cl-vk7    |
| 3   | slice-002a2               | stores in parity, `dalbo_author`                                                                                                                                                                                                                                                                                                                                                         | 002a1; 002a3, for its scenarios (decision 4: devalbo, 2026-12-11, "wait for 2a3") | building, cl-vk7          |
| 4   | slice-002, interim        | slice-002's docs and data: formats.md (designed, not approved), workflows.json and branches.json (not read by code), the backlog, the rules                                                                                                                                                                                                                                              | its reviews, both approved                                                        | landed on main, `ca1f06b` |
| 5   | slice-002a3               | Gherkin integration tests, the contracts as features                                                                                                                                                                                                                                                                                                                                     | 002a1 (its plan, decision 4)                                                      | building, cl-vk7          |
| 6   | slice-003a                | the format release **with the JSON store** (slice-002f folded in: devalbo, 2026-12-11, "i am ok with folding it in"): field kinds, closed sets, **states read from `workflows.json`**, every fact's schema, the store change (one migration, or a new version: P10, in 003a's plan); the JSON store on records, in parity, its renderings and link check; `dalbo all`, `runs`, `verdict` | 002a2                                                                             | not started               |
| 7   | slice-003b                | `handoff`, `handoffs`, `review`; approvals carried (P17's narrowed rule)                                                                                                                                                                                                                                                                                                                 | 003a                                                                              | not started               |
| 8   | slice-003c                | `dalbo candidate` build, show, list, retry, abandon, land                                                                                                                                                                                                                                                                                                                                | 003b                                                                              | not started               |
| 9   | slice-002b                | `decide`, `decisions`                                                                                                                                                                                                                                                                                                                                                                    | 003a                                                                              | not started               |
| 10  | slice-002c                | `slice approve`, `slice pick-up`, plan parts, the workflow engine and its guards                                                                                                                                                                                                                                                                                                         | 002b                                                                              | not started               |
| 11  | slice-002d                | `agent add`: who's a person, who's a clanker (no roles)                                                                                                                                                                                                                                                                                                                                  | 002c                                                                              | not started               |
| 12  | slice-002e                | the end-to-end tier                                                                                                                                                                                                                                                                                                                                                                      | 002d                                                                              | not started               |
| 13  | slice-003, then slice-002 | land on main, through `dalbo candidate`                                                                                                                                                                                                                                                                                                                                                  | 003c; 002a to 002e                                                                |                           |

**Not ordered yet:** slice-004 (the BBN notes into the principles), slice-005 (spike: Linked Data
and content addressing), slice-006 (observations), slice-007 (spike: a slice mapped to issues in other trackers, item 47), slice-008 to slice-010 (the dalbo-work skill, the hook's kind check, the linters as a baseline: in the backlog's "Up next", with slice-004 and slice-005, claimable in parallel), and the backlog's numbered items. They have no
"needs first" recorded; item 36 is what would record it.

**What the order said about open findings, and what was done:** slice-003a ships `workflows.json`
as the contract (row 6), before the workflow engine (row 10), so a fault in the file's moves would
ship with 003a. cl-rp1's P6 to P8 were faults in the file, and devalbo had them fixed before the
interim landing: P6 and P9 went away with the roles (formats.md 13), P7 with a definition of done
in every plan (15), P8 by devalbo recording each started slice's workflow at 003a (16).
