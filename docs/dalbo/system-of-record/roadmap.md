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
  b3 --> brd["012b<br/>one reading of a command<br/>building"]
  brd --> b12a["012a<br/>a secret never kept<br/>started, plans"]
  b3 --> s17["017<br/>the size limits, a ratchet<br/>building"]
  b12a --> bcat["016a<br/>the command catalog, help from it<br/>drafted"]
  bcat --> bpage["016b<br/>the guide's commands page from it<br/>drafted"]
  bpage --> b12c["012c<br/>sliks import, the boxes rendered"]
  b12c --> b12d["012d<br/>sliks tx, rx, poll"]
  b12d --> b12e["012e<br/>inbox, sliks, status's messages"]
  b12e --> b13b["013b<br/>the hook, usage across frameworks"]
  b13b --> b12h["012's hook part<br/>split out, after 013b"]
  b12h --> b2b["003a2b<br/>workflows.json, moves checked<br/>plans agreed; amended"]
  b2b --> b4["003a4<br/>dalbo check, runs, verdict"]
  b4 --> c2["002c<br/>plan, approve, pick-up"]
  c2 --> c3b["003b<br/>handoff, review"]
  c3b --> c3c["003c<br/>candidate, land"]
  c3c --> d["002d, 002e, 002g"]
```

**Each subslice has a row of its own** (devalbo, 2026-12-14: "show subslices in roadmap as their own rows"); a slice's
`.implementation`, `.verification` and `.reconciliation` are its own work, so they aren't rows.

| #   | Slice                 | Lands                                                                                                                                       | Needs first    | State (2026-12-15)                                                                                                                                                                       |
| --- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | slice-001             | the slice commands and their two stores                                                                                                     |                | landed on main                                                                                                                                                                           |
| 2   | slice-002a            | the plan template and `slice start`                                                                                                         | 001            | on main by interim landing, `985df99`                                                                                                                                                    |
| 3   | slice-002a1           | its validation's fixes                                                                                                                      | 002a           | on main by interim landing, `985df99`                                                                                                                                                    |
| 4   | slice-002a2           | the stores in parity, `DALBO_AUTHOR`                                                                                                        | 002a           | on main by interim landing, `985df99`                                                                                                                                                    |
| 5   | slice-002a3           | the Gherkin integration tests, the contracts as features                                                                                    | 002a           | on main by interim landing, `985df99`                                                                                                                                                    |
| 6   | slice-002a3a          | the features rewritten to the Gherkin style guide                                                                                           | 002a3          | on main by interim landing, `985df99`                                                                                                                                                    |
| 7   | slice-003a1           | each store on its own, all or none                                                                                                          | 002a           | on main, `55890f5`                                                                                                                                                                       |
| 8   | slice-003a2c          | `dalbo-store.json`, the store's version, `facts migrate`                                                                                    | 002a           | on main, `55890f5`                                                                                                                                                                       |
| 9   | slice-003a2d          | `facts export`, `facts import`                                                                                                              | 003a2c         | on main, `d3a34db`                                                                                                                                                                       |
| 10  | slice-003a2a          | the facts: 36 kinds, bounds, the id dalbo's own, JSON Schema, purpose ids, the one migration                                                | 003a2d         | on main, `be25bc9`, released without 003a2b (devalbo, 2026-12-14); the shared store at version 2                                                                                         |
| 11  | slice-013a            | every command recorded: the wrapper, `dalbo usage`, `dalbo cmd`                                                                             | 003a2a on main | on main, `e9bb5ea` (2026-12-14); cl-vk7; its riders are item 94                                                                                                                          |
| 12  | slice-003a3           | the JSON store on records, a third in parity, its renderings; the default for burn-in                                                       | 003a2a         | on main, `e0763d2` (2026-12-15); cl-vk7                                                                                                                                                  |
| 13  | slice-012b            | one reading of a command's words, the Optique review's fixes, item 94                                                                       | 003a3          | **building**, cl-vk7, from `e0763d2`                                                                                                                                                     |
| 14  | slice-017             | the size limits written once (`packages/limits`), the lint reading them, folders held by a ratchet (item 87)                                | nothing        | **building**, cl-rv1, `slice-017-size-limits` from `e2e4fbd`; cl-vk7 verifies at its landing; lands after 012b, its folders counted again                                                |
| 15  | slice-012a            | a secret never kept in a command's record                                                                                                   | 012b           | **started**, `b2b9a27`; the verification plan written (cl-rv1, `cf7b705`), the implementation plan cl-vk7's after 012b; built after 012b; on `main` before the shared store's JSON store |
| 16  | slice-016a            | the command catalog, JSON behind a zod schema: the built commands, the parser's words, `--help` and `dalbo help` from it (items 49, 10, 46) | 012a           | **approved**; before slice-012 adds commands (devalbo, 2026-12-14: "i am fine with catalog taking priority")                                                                             |
| 17  | slice-016b            | every command not built yet in the catalog, and the guide's commands page made from it                                                      | 016a           | **approved**                                                                                                                                                                             |
| 18  | slice-012c            | `sliks import`: the hand-written boxes into rows; the boxes and inboxes rendered                                                            | 012a, 016a     | split out 2026-12-15 (devalbo); design approved, as slice-012's Designs 7, 8                                                                                                             |
| 19  | slice-012d            | `sliks tx`, `sliks rx`, `poll` and `ping`; requests owed; clankers run them                                                                 | 012c           | split out 2026-12-15; Designs 2, 3, 4, 11                                                                                                                                                |
| 20  | slice-012e            | `inbox`, `sliks` and filters; `status`'s message part, one view with item 101's                                                             | 012d, item 101 | split out 2026-12-15; Designs 5, 6                                                                                                                                                       |
| 21  | slice-013b            | the hook, `workSpent`, `measured`, `slik take`; for any agent framework                                                                     | 013a           | design approved                                                                                                                                                                          |
| 22  | slice-012's hook part | what slice-012 does with slice-013b's hook and `slik take`                                                                                  | 012d, 013b     | split out; slice-012's Designs 9, 10 and its hook commands                                                                                                                               |
| 23  | slice-003a2b          | `dalbo/workflows.json`, states read from it, moves checked; the tests' git seam                                                             | 003a2a         | plans agreed; amended 2026-12-15 (Design 11, a parent's state computed; `slice start` says its move), both plans to take it in; cl-vk7                                                   |
| 24  | slice-003a4           | `dalbo check` (`--all`), `runs`, `verdict`                                                                                                  | 003a2a         | design approved                                                                                                                                                                          |
| 25  | slice-002c            | `slice plan`, `slice approve`, `slice pick-up`, the workflow engine and its guards                                                          | 003a2b, 013a   | design approved                                                                                                                                                                          |
| 26  | slice-003b            | `handoff`, `handoffs`, `review`; approvals carried                                                                                          | 003a           | not designed                                                                                                                                                                             |
| 27  | slice-003c            | `dalbo candidate` build, show, list, retry, abandon, land                                                                                   | 003b           | not designed                                                                                                                                                                             |
| 28  | slice-002d            | `agent add`, roles                                                                                                                          | 002c           | not designed                                                                                                                                                                             |
| 29  | slice-002e            | the cycles tested end to end                                                                                                                | 002c           | not designed                                                                                                                                                                             |
| 30  | slice-002g            | the retro                                                                                                                                   | 002c           | not designed                                                                                                                                                                             |
| 31  | slice-003             | lands on main, through `dalbo candidate`                                                                                                    | 003c           | computed, by Design 11: its subslices not started or not built                                                                                                                           |
| 32  | slice-002             | lands on main, through `dalbo candidate`                                                                                                    | 002c to 002g   | computed, by Design 11: its subslices not started or not built                                                                                                                           |

**slice-003a2c and slice-003a1 landed on `main` early,** as slice-003's first interim landing, `55890f5`, once slice-003a2c was signed off (devalbo, 2026-12-13: "i'm fine with taking those changes to main now"); slice-003a2d, slice-003a2a and slice-003a2b follow it. Since then `slices` says slice-003a and slice-003a2 are merged, and gives `slice set --state landed-on-parent` for each: not to be run, as both have subslices open (backlog item 81).

**slice-013, every command recorded, comes right after slice-003a2a,** in two: 013a, the wrapper and `dalbo usage`, then 013b, the hook, `workSpent`, `measured` and `slik take` (devalbo, 2026-12-13: "we gotta get commandRan implemented and recording before we implement more commands"); placed in the order above on 2026-12-14, slice-003a3 and slice-012 between them: `slices/slice-013/notes.md`. `dalbo status` and `sliks --sent` moved to slice-012.

**slice-002b, decisions, is parked** (devalbo, 2026-12-13: "as long as we have approvals and doc versions, i
think we should see if we can get away without directly recording decisions"): `slices/slice-002b/notes.md`.
slice-002c needs slice-003a2b and slice-013a (its plan's Design 1), not the whole of slice-003a.

slice-002f is dropped, folded into 003a3 (devalbo, 2026-12-11: "i am ok with folding it in").

**The order now, set by devalbo 2026-12-15 evening:** "i'm ok with planning 3a2b, but will want to park it after that;
gotta get 12a moving on, then 17, then message tool going"; then "ok, bump 17 to top". So:

1. **slice-017,** the size limits: **landed on `main` at `26de0fb`,** 2026-12-15 20:20 UTC.
2. **slice-012a,** the secret scrubber: **landed on `main` at `fc30e9d`,** 2026-12-15, pushed.
3. **slice-022, tests made stronger and the JSON store named `jsonl-fs`** (`Beru0KT9`; items 120 to 125; **022a**, the rebuild's test by `node:vfs` and files run together, first, cl-rv1 builds, cl-vk7 reviews, `WELs2FHR`; then **022c**, the secret tests, `MrbdIpbS`, cl-rv1; **022b**, `jsonl-fs`, in parallel, cl-vk7 builds, cl-rv1 reviews, `stmcw1bR`, approved; devalbo, 2026-12-15: "can we do it right after 12a?"): measured,
   then its logic in memory and its power cuts on the real disk.
4. **The message tool,** slice-016a first (the command catalog, **landed on `main` at `969801a`,** 2026-12-16), then
   **slice-024, the secrets scan before a push, folded into `pnpm check`** (items 139 and 140, a small slice, `rp6rPpL6`; devalbo, 2026-12-20: "yes, do the small
   slice first"; drafted by cl-albo1, its interview to come), then slice-012c, 012d and 012e: the hand-kept boxes,
   `poll` and `inbox` built. slice-012c may start beside the small slice, if a builder is free (cl-vk7 msg 177).
5. **slice-023,** every bfg-mono-repo code check here, run with the dailies (`AenO_sww`; item 131; devalbo,
   2026-12-16: "ok, i would like them all in to run with the dailies", then "draft slice to be done after sliks"):
   drafted, its interview to come.
6. **slice-003a2b:** its planning finished (both plans taking in Design 11, reconciled and approved), then parked, set
   `backlog` with a note, until devalbo picks it up again.

**The critical path now** (2026-12-16 05:50 UTC): slice-022a and 022b landed (`f268453`, `6ed3ba0`); slice-022c
building (cl-rv1). Next in the order is slice-016a, which slice-012c waits on: its plan refreshed against all that's
landed since its approval (2026-12-14), then started by cl-vk7, who is free. **On it:** cl-albo1 (the refresh).
**Beside it:** devalbo's ask 11, slice-012's refresh, before slice-012c.

**Blockers now** (devalbo, 2026-12-15: track "why a slice can't start" as soon as it's known; by hand until item 105), each
with how it's known cleared:

- **slice-012a's hand-off:** its build (cl-vk7, under way since slice-012b landed at `a8d926a`, 2026-12-15) taking A4 and
  C9 (a trigger: cl-vk7 says it's in); then the reconciliation's second part, cl-rv1's checks merged (a trigger: every
  row matches).
- **The JSON store in the shared store:** **cleared 2026-12-15,** after slice-012a landed (`fc30e9d`) and its gate found 5 rows A2 withholds, no secret; devalbo: "Accept, add JSON store" (cl-ops1 msg 143).
  trigger, exit 0); devalbo's go (a trigger).
- **slice-017's landing:** its second amendment at the landing, a folder listed twice refused (devalbo: "Fix in 017 first"), built by cl-rv1 and handed off again (a trigger); both landing reviews read again; then the records' checkpoint, the candidate and devalbo's land.
- **slice-012c:** no longer waits on slice-016a (2026-12-16: its import a migration script of this repo's, not a command); its
  schema review with devalbo, cl-rp1's design review, devalbo's approval, its builder and verifier named.
- **slice-012e:** item 101's `status` view built (a slice, not yet added).
- **slice-003a2b's build:** its two plans taking in Design 11 (a trigger: both handed off again, reconciled).
- **slice-018, slice-019:** not designed or not reviewed (to monitor: a plan approved).
- **slice-021:** needs item 101's views, which have no slice yet (to monitor: that slice added and landed).

**Not ordered yet:** slice-021, a VS Code plugin showing `status` and the named views in an editor tab, for any project's setup (item 108, added 2026-12-15, `l7eP2Rnz`; needs item 101's views first); slice-020, why a slice can't start, its blockers (item 105, added 2026-12-15); slice-019, one home for each document, reached by reference (added 2026-12-15, a first plan drafted); slice-018, the dailies' sessions part as a tool (item 103, added 2026-12-15, not designed); slice-004 (the BBN notes into the principles), slice-005 (spike: Linked Data
and content addressing), slice-006 (observations), slice-007 (spike: a slice mapped to issues in other trackers, item 47), slice-009 and slice-010 (the hook's kind check, the linters as a baseline: in the backlog's "Up next", with slice-004 and slice-005, claimable in parallel), and the backlog's numbered items. They have no
"needs first" recorded; item 36 is what would record it. Three backlog items wait on `records` to be carried to `main` with the next slice's docs (`backlog-to-carry.md`): 95, a spike
on **substores**, for later; 96, **dalbo on a plain folder** with no repo; 97, **several repos or contexts**, short ids and
qualified ones.

**Landed on `main` outside the order:** slice-008 (the dalbo-work skill, `3a8c90b`) and slice-014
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
