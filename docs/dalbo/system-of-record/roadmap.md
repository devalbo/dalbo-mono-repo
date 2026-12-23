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
  a2a(["003a2a, the facts<br/>on main, 735e39d"]) --> b13a["013a<br/>every command recorded<br/>on main, e9bb5ea"]
  b13a --> b3["003a3<br/>the JSON store<br/>on main"]
  b3 --> brd["012b<br/>one reading of a command<br/>on main, a8d926a"]
  brd --> b12a["012a<br/>a secret never kept<br/>on main, fc30e9d"]
  b3 --> s17["017<br/>the size limits, a ratchet<br/>on main, 26de0fb"]
  b12a --> bcat["016a<br/>the command catalog, help from it<br/>on main, 969801a"]
  b12a --> s22["022a, 022b, 022c<br/>tests made stronger, jsonl-fs<br/>on main"]
  bcat --> bpage["016b<br/>the guide's commands page from it<br/>approved"]
  bcat --> b24(["024<br/>the secrets scan in pnpm check<br/>on main, 2dcb465"])
  b24 --> b12c(["012c<br/>the sliks relations, pages rendered<br/>on main, 7959d7f"])
  b12c --> b12d(["012d<br/>sliks tx, rx, poll<br/>on main, e30ac82"])
  b12d --> b12e(["012e<br/>inbox, sliks, status's messages<br/>on main, ae4deda"])
  b12e --> b12f["012f<br/>the boxes migrated, switched over<br/>on main but part 12"]
  b12f --> b31["031<br/>pnpm check faster<br/>next, not designed"]
  b31 --> b13b["013b<br/>the hook, usage across frameworks"]
  b13b --> b12h["012's hook part<br/>split out, after 013b"]
  b12h --> b2b["003a2b<br/>workflows.json, moves checked<br/>parked, its plans agreed"]
  b2b --> b4["003a4<br/>dalbo check, runs, verdict"]
  b4 --> c2["002c<br/>plan, approve, pick-up"]
  c2 --> c3b["003b<br/>handoff, review"]
  c3b --> c3c["003c<br/>candidate, land"]
  c3c --> d["002d, 002e, 002g"]
```

**Each subslice has a row of its own** (devalbo, 2026-12-14: "show subslices in roadmap as their own rows"); a slice's
`.implementation`, `.verification` and `.reconciliation` are its own work, so they aren't rows.

| #   | Slice                  | Lands                                                                                                                                                    | Needs first    | State (2026-12-22)                                                                                                                                                                                                |
| --- | ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | slice-001              | the slice commands and their two stores                                                                                                                  |                | landed on main                                                                                                                                                                                                    |
| 2   | slice-002a             | the plan template and `slice start`                                                                                                                      | 001            | on main by interim landing, `985df99`                                                                                                                                                                             |
| 3   | slice-002a1            | its validation's fixes                                                                                                                                   | 002a           | on main by interim landing, `985df99`                                                                                                                                                                             |
| 4   | slice-002a2            | the stores in parity, `DALBO_AUTHOR`                                                                                                                     | 002a           | on main by interim landing, `985df99`                                                                                                                                                                             |
| 5   | slice-002a3            | the Gherkin integration tests, the contracts as features                                                                                                 | 002a           | on main by interim landing, `985df99`                                                                                                                                                                             |
| 6   | slice-002a3a           | the features rewritten to the Gherkin style guide                                                                                                        | 002a3          | on main by interim landing, `985df99`                                                                                                                                                                             |
| 7   | slice-003a1            | each store on its own, all or none                                                                                                                       | 002a           | on main, `55890f5`                                                                                                                                                                                                |
| 8   | slice-003a2c           | `dalbo-store.json`, the store's version, `facts migrate`                                                                                                 | 002a           | on main, `55890f5`                                                                                                                                                                                                |
| 9   | slice-003a2d           | `facts export`, `facts import`                                                                                                                           | 003a2c         | on main, `d3a34db`                                                                                                                                                                                                |
| 10  | slice-003a2a           | the facts: 36 kinds, bounds, the id dalbo's own, JSON Schema, purpose ids, the one migration                                                             | 003a2d         | on main, `be25bc9`, released without 003a2b (devalbo, 2026-12-14); the shared store at version 2                                                                                                                  |
| 11  | slice-013a             | every command recorded: the wrapper, `dalbo usage`, `dalbo cmd`                                                                                          | 003a2a on main | on main, `e9bb5ea` (2026-12-14); cl-vk7; its riders are item 94                                                                                                                                                   |
| 12  | slice-003a3            | the JSON store on records, a third in parity, its renderings; the default for burn-in                                                                    | 003a2a         | on main, `e0763d2` (2026-12-15); cl-vk7                                                                                                                                                                           |
| 13  | slice-012b             | one reading of a command's words, the Optique review's fixes, item 94                                                                                    | 003a3          | on main, `a8d926a` (2026-12-15); cl-vk7                                                                                                                                                                           |
| 14  | slice-017              | the size limits written once (`packages/limits`), the lint reading them, folders held by a ratchet (item 87)                                             | nothing        | on main, `26de0fb` (2026-12-15); cl-rv1                                                                                                                                                                           |
| 15  | slice-012a             | a secret never kept in a command's record                                                                                                                | 012b           | on main, `fc30e9d` (2026-12-15); cl-vk7                                                                                                                                                                           |
| 16  | slice-016a             | the command catalog, JSON behind a zod schema: the built commands, the parser's words, `--help` and `dalbo help` from it (items 49, 10, 46)              | 012a           | on main, `969801a` (2026-12-16); cl-vk7; closed out, its retro's rules in the guide                                                                                                                               |
| 17  | slice-016b             | every command not built yet in the catalog, and the guide's commands page made from it                                                                   | 016a           | approved; not ordered after slice-016a's land                                                                                                                                                                     |
| 18  | slice-022a, 022b, 022c | tests made stronger: the rebuild test in memory, `jsonl-fs`, the secret tests and a scan before a push                                                   | 012a           | on main, `f268453`, `6ed3ba0`, `f2491d9` (2026-12-16); slice-022 set landed 2026-12-20                                                                                                                            |
| 19  | slice-024              | the secrets scan before a push, folded into `pnpm check`, its accepted lines approved (items 139, 140)                                                   | 016a           | on main, `2dcb465` (2026-12-20); cl-vk7                                                                                                                                                                           |
| 20  | slice-012c             | the sliks' relations, a receiver's response (`accepted`, `declined`, `questioned`) and `label`, every page a query function and template, `pages render` | 012a, 016a     | on main, `7959d7f` (2026-12-20); cl-vk7                                                                                                                                                                           |
| 21  | slice-012d             | `sliks tx`, `rx`, `owed`, `receipts`, `slices --changed`, `poll`; requests owed; clankers run them                                                       | 012c           | on main, `e30ac82` (2026-12-21); cl-vk7                                                                                                                                                                           |
| 22  | slice-012e             | `inbox`, `sliks` and filters; `status`'s message part, one view with item 101's                                                                          | 012d, item 101 | on main, `ae4deda` (2026-12-21); cl-vk7; `status`'s slices part a stub till item 101                                                                                                                              |
| 22a | slice-012f             | this repo's hand-written boxes migrated into rows, and the switch-over (`s8zTiHcJ`)                                                                      | 012e           | a migration; the build on main, `e6e641b` and `7b3bb61`; the switch-over done 2026-12-22 (`records` `606f2518`); landed whole 2026-12-22, `f125945f`; its retro to come                                           |
| 22c | slice-033              | One standard way to open, hold and close a store; `database is locked` and a false `STORE_PARITY` fixed                                                  | 012f           | devalbo, 2026-12-22: "we should fix these now", then "All of it in slice-033"; cl-vk7 builds, cl-rv1 checks                                                                                                       |
| 22b | slice-031              | `pnpm check` faster: the scenarios made shorter, the checks' cache inputs narrower (item 184)                                                            | 012f           | next, before anything else (devalbo, 2026-12-21: "we should do 184 right after 12"); cl-rv1 to own it; not designed                                                                                               |
| 23  | slice-023              | code and pattern smells, as bfg keeps them (item 131)                                                                                                    | 012e           | interviewed 2026-12-22, in four subslices (023a the smells and their trend, 023b oxlint's own rules, 023c knip, 023d bfg's plugins); all four approved 2026-12-22; builder and reviewer named closer to its start |
| 24  | slice-013b             | the hook, `workSpent`, `measured`, `slik take`; for any agent framework                                                                                  | 013a           | design approved                                                                                                                                                                                                   |
| 25  | slice-012's hook part  | what slice-012 does with slice-013b's hook and `slik take`                                                                                               | 012d, 013b     | split out; slice-012's Designs 9, 10 and its hook commands                                                                                                                                                        |
| 26  | slice-003a2b           | `dalbo/workflows.json`, states read from it, moves checked; the tests' git seam                                                                          | 003a2a         | parked, `backlog`; its plans agreed and amended 2026-12-15 (Design 11)                                                                                                                                            |
| 27  | slice-003a4            | `dalbo check` (`--all`), `runs`, `verdict`                                                                                                               | 003a2a         | design approved                                                                                                                                                                                                   |
| 28  | slice-002c             | `slice plan`, `slice approve`, `slice pick-up`, the workflow engine and its guards                                                                       | 003a2b, 013a   | design approved                                                                                                                                                                                                   |
| 29  | slice-003b             | `handoff`, `handoffs`, `review`; approvals carried                                                                                                       | 003a           | not designed                                                                                                                                                                                                      |
| 30  | slice-003c             | `dalbo candidate` build, show, list, retry, abandon, land                                                                                                | 003b           | not designed                                                                                                                                                                                                      |
| 31  | slice-002d             | `agent add`, roles                                                                                                                                       | 002c           | not designed                                                                                                                                                                                                      |
| 32  | slice-002e             | the cycles tested end to end                                                                                                                             | 002c           | not designed                                                                                                                                                                                                      |
| 33  | slice-002g             | the retro                                                                                                                                                | 002c           | not designed                                                                                                                                                                                                      |
| 34  | slice-003              | lands on main, through `dalbo candidate`                                                                                                                 | 003c           | computed, by Design 11: its subslices not started or not built                                                                                                                                                    |
| 35  | slice-002              | lands on main, through `dalbo candidate`                                                                                                                 | 002c to 002g   | computed, by Design 11: its subslices not started or not built                                                                                                                                                    |

**slice-003a2c and slice-003a1 landed on `main` early,** as slice-003's first interim landing, `55890f5`, once slice-003a2c was signed off (devalbo, 2026-12-13: "i'm fine with taking those changes to main now"); slice-003a2d, slice-003a2a and slice-003a2b follow it. Since then `slices` says slice-003a and slice-003a2 are merged, and gives `slice set --state landed-on-parent` for each: not to be run, as both have subslices open (backlog item 81).

**slice-013, every command recorded, comes right after slice-003a2a,** in two: 013a, the wrapper and `dalbo usage`, then 013b, the hook, `workSpent`, `measured` and `slik take` (devalbo, 2026-12-13: "we gotta get commandRan implemented and recording before we implement more commands"); placed in the order above on 2026-12-14, slice-003a3 and slice-012 between them: `slices/slice-013/notes.md`. `dalbo status` and `sliks --sent` moved to slice-012.

**slice-002b, decisions, is parked** (devalbo, 2026-12-13: "as long as we have approvals and doc versions, i
think we should see if we can get away without directly recording decisions"): `slices/slice-002b/notes.md`.
slice-002c needs slice-003a2b and slice-013a (its plan's Design 1), not the whole of slice-003a.

slice-002f is dropped, folded into 003a3 (devalbo, 2026-12-11: "i am ok with folding it in").

**The order now** (set by devalbo 2026-12-15 evening: "gotta get 12a moving on, then 17, then message tool going",
"ok, bump 17 to top"; slice-024 put first 2026-12-20: "yes, do the small slice first"). slice-017, slice-012a, slice-022,
slice-016a, slice-024 and slice-012c to 012f have landed. So:

1. **The retros,** slice-012f's and then slice-012's own, over 012a to 012f: cl-rp1's, from each peer's notes.
2. **slice-033, one standard way to open, hold and close a store** (devalbo, 2026-12-22, of its two bugs: "we should fix these now"):
   approved and started 2026-12-22, `slice-033-store-holding`. Beside slice-031. **It lands on `main` all at once, its subslices with it** (devalbo, 2026-12-22: "but we'll land 33 all at once"). Two small subslices end it, both designs approved by devalbo 2026-12-22: slice-033a, the lock's timings, then slice-033b, `records checkpoint` with the page render's lock (`slices/slice-033/subslices/`).
3. **slice-031, checks: sounder, then faster** (item 184, widened 2026-12-22 to its cluster; devalbo, 2026-12-21: "we should do 184 right after 12"): its design begun by cl-albo1. Five subslices, four in order
   (devalbo, 2026-12-22): 031a sounder, 031b packages, 031c start-up, [drafted](slices/slice-031/031c-start-up.plan-draft.md), 031d faster runs, [drafted](slices/slice-031/031d-faster-runs.plan-draft.md), to come before 031c; and 031e, the daily suite (item 201), beside 031a; [its notes](slices/slice-031/notes.md). 031a is approved (devalbo, 2026-12-22), and starts once slice-033 lands. 031b's contract is written, in review (2026-12-22); it untangles the tests first, waits for slice-033's and 031a's lands, and is built and landed with nothing else being built (devalbo, 2026-12-22: "One land, nothing else building (Recommended)").
4. **slice-023,** code and pattern smells, as bfg keeps them (`AenO_sww`; item 131; devalbo,
   2026-12-16: "draft slice to be done after sliks"): interviewed 2026-12-22, four subslices; then items 197 (layout fixed in bulk), 198 (the design rules as gates) and 199 (`#src` imports).
5. **slice-003a2b:** parked, `backlog`, its plans agreed, until devalbo picks it up again.

**What comes after, by cluster** (devalbo, 2026-12-22: "use that doc"): [backlog-clusters.md](backlog-clusters.md) groups the whole backlog by theme and by the code it
touches, and "The slices this suggests" there is the order after slice-033: checks (slice-031, widened), slices, code rules (slice-023), the backlog in dalbo, blocks,
stores; "who's who" and `poll --wait` for the gaps. The order is kept there, not copied here.

**With no slice yet, proposed after slice-012f** (cl-albo1; devalbo's to order): item 187, `poll --wait`. Item 195 is
closed: the poll hook is kept (devalbo, 2026-12-22).

**The critical path now** (2026-12-22, after slice-012f's land): slice-033, `building` since 2026-12-22: cl-vk7 builds and cl-rv1 writes its checks, apart; then cl-ops1 reconciles; slice-033 is on its own branch, signed off, at `219a76ae`; slice-033a is started, both halves at work from `cefcd60d`, then slice-033b the same way; then one land, with a `facts migrate` sitting.
**Next:** slice-033 lands: slice-033b is signed off at `2b168d3b` (cl-rv1/359); left are its merge, AGENTS.md's words, cl-rp1's rehearsal and review, and the candidate. Then slice-031, all of it designed: every subslice approved by devalbo, 2026-12-22. Its order: 031a, 031b, 031f, 031d, 031c; 031e any time after 031f.

**Blockers now** (devalbo, 2026-12-15: track "why a slice can't start" as soon as it's known; by hand until item 105), each
with how it's known cleared:

- **slice-031's start:** its design, and devalbo's interview.
- **slice-003a2b's build:** devalbo picking it up again (a trigger).
- **slice-018, slice-019:** not designed or not reviewed (to monitor: a plan approved).
- **slice-021:** needs item 101's views, which have no slice yet (to monitor: that slice added and landed).

**Not ordered yet:** whom to poll next, `dalbo view polls` (item 209, asked for 2026-12-22, no slice yet; after slice-035); slice-035, messages with entries dalbo checks (`ahZ2Mxh-`, item 208, added 2026-12-22; needs slice-033a); slice-034, a slice's life as a Petri net (`Eofuy3rp`, item 207, added 2026-12-22; **on the backlog,** devalbo, 2026-12-22: "petri net should be on backlog"), a spike of the libraries first; slice-032, spike: D2 for the graphs dalbo draws (`L_q3qhKM`, item 186, added 2026-12-21; linked with slice-020); slice-028, spike: jujutsu colocated with git, what dalbo's git use maps to (`aUorWhRE`, item 162, added 2026-12-20); slice-026, read commands and rendered pages as routes of one TanStack router, each a query function (`cBvyrpBA`, item 158, added 2026-12-20; needs slice-012c and 016b); slice-025, the secrets scan at the records' checkpoint (`K1K-pJwQ`, item 155, added 2026-12-20; rides on slice-024's approval, needs slice-024 on `main`); slice-021, a VS Code plugin showing `status` and the named views in an editor tab, for any project's setup (item 108, added 2026-12-15, `l7eP2Rnz`; needs item 101's views first); slice-020, why a slice can't start, its blockers (item 105, added 2026-12-15); slice-019, one home for each document, reached by reference (added 2026-12-15, a first plan drafted); slice-018, the dailies' sessions part as a tool (item 103, added 2026-12-15, not designed); slice-004 (the BBN notes into the principles), slice-005 (spike: Linked Data
and content addressing), slice-006 (observations), slice-007 (spike: a slice mapped to issues in other trackers, item 47), slice-009 and slice-010 (the hook's kind check, the linters as a baseline: in the backlog's "Up next", with slice-004 and slice-005, claimable in parallel), and the backlog's numbered items. They have no
"needs first" recorded; item 36 is what would record it. Three backlog items wait on `records` to be carried to `main` with the next slice's docs (`backlog-to-carry.md`): 95, a spike
on **substores**, for later; 96, **dalbo on a plain folder** with no repo; 97, **several repos or contexts**, short ids and
qualified ones.

**Landed on `main` outside the order:** slice-027 (every dependency to its latest, the checks' cache keyed on the lockfile, 2026-12-20); slice-029 (maintenance: items 157, 161, 165 and 170, 2026-12-20); slice-030 (`facts migrate`'s advice names every store, `20028ee`, 2026-12-20); slice-022 (tests made stronger and `jsonl-fs`, its three parts, 2026-12-16); slice-008 (the dalbo-work skill, `3a8c90b`) and slice-014
(tests by kind, coverage from the unit tests alone, `3c1ccbd`). slice-015 (the rules of 2026-12-14, docs only) landed at `8639a4b`.

**The Optique review's findings** (`slices/slice-012/optique-review.md`) are cut by subject: the reading of commands first, then
slice-012a for secrets, on `main` before a JSON store is added to the shared store (devalbo, 2026-12-14: "yes, 12a on main before
the json store"), since command records go to git with it.

**What the order said about open findings, and what was done:** slice-003a ships `workflows.json`
as the contract (slice-003a2b), before the workflow engine (slice-002c), so a fault in the file's moves would
ship with 003a. cl-rp1's P6 to P8 were faults in the file, and devalbo had them fixed before the
interim landing: P6 and P9 went away with the roles (formats.md 13), P7 with a definition of done
in every plan (15), P8 by devalbo recording each started slice's workflow at 003a (16).

**Waiting on devalbo,** to decide when they like:

- **A design that lists what it allows is asked, at the plan's review, what each item could destroy.** A proposal, not a rule
  (cl-rp1's, `slices/slice-013a/retro.md`; cl-ops1 msg 87; devalbo, 2026-12-14: "i'll visit it eventually"). cl-albo1, as the
  guide's keeper: yes. It's one question, asked when an answer is cheapest, and slice-013a's git forms are what it costs to
  ask it at the landing. It would go in planning.md 1.3, with what the plan reviewer does.
