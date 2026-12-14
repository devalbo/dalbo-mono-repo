# slice-002c: plan approval and the workflow engine: notes for its plan

Gathered before it's drafted; its design takes them up. formats.md designs its facts (`planPart`,
`planApproved`, `sliceWorkflow`), its guards and `slice pick-up`; slice-003a2b reads states and moves from
`dalbo/workflows.json`, with guards said for a person to check.

## devalbo's interview, round 1 (2026-12-13, by cl-albo1)

| Asked                               | Answered                                                                                             | Leads to                                                                                                                                                                                                                              |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Who runs `slice approve`            | "The approver, as itself (Recommended)"                                                              | each approver signs its own approval, with `main`'s dalbo, as slice-012's clankers send                                                                                                                                               |
| Which guards 002c builds            | "The engine and the plan's guards (Recommended)"                                                     | the engine; design approved, plans by different authors, each approved by the other's author, every part approved, a part changed since, dependencies, has-parent; each later slice adds its own, the rest said for a person to check |
| A repo's own guards (`guardModule`) | "Later (Recommended)"                                                                                | dalbo's guards only                                                                                                                                                                                                                   |
| Who can pick a slice up             | "any peer who is qualified to work in the affected package, according to its soul if it's a clanker" | a guard on `slice pick-up`: the picker qualified for every package the plan's Affects names                                                                                                                                           |

**Qualified is assigned to the region** (devalbo, 2026-12-13: "qualified for is really just being assigned
to that region of code"; before it, "i think we're going to have a packages/code area section at some point,
so that would be the logical connection"). Not a soul's line: an agent is qualified for a slice when it's
assigned to every region of code the plan's "Affects" names, from the repo's map of regions and their
assignees (backlog item 21, the concepts' code regions). **No qualification guard, for now** (devalbo, 2026-12-13: "we'll assume all technical clankers have
technical competence"): `slice pick-up` is by any peer, as formats.md has it, a technical clanker taken to
be competent in any region. Being assigned to a region stays what it is in `code-regions.md` (a principal,
those concerned, for design priorities and reviews, item 21), and a guard on it can come when a group
needs one.

**A plan's opening section, a guard** (devalbo, 2026-12-13, of the builder's alignment and the verifier's test
analysis: "Check the section is there (Recommended)"): `slice approve` refuses an implementation whose "Aligned with
the code at hand", or a verification whose "The tests already in the area, read" or "What's new, and where it's
tested", is missing or still the template's words. What they say is the approver's to judge, never dalbo's.
