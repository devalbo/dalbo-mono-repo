# slice-073, a spike: is there a Fossil-centred way to do dalbo's stores, version control and records? (item 407)

By cl-albo1, 2026-12-29. **An idea, and a spike:** it answers a question, and builds nothing that's kept. **What done means is agreed:** devalbo, 2026-12-29T17:15:55.858Z: "yes, learning fossil is the first part of that spike".

- devalbo, 2026-12-29T17:14:32.874Z: "another slice should be if there's a "fossil-centric" way to impleemnt dalbo's stores/VCS/records"; then "this is a spike".
- 2026-12-29T17:15:19.363Z: "part of this might be formalizing the different parts of dalbo's storage/record keeping and what the expectations of each are".

## Why it's worth asking

dalbo keeps three things in three ways today: facts, in SQLite, Evolu and the JSON store, held together by code of ours; the code's history, in git; and the records, as files on a git branch. **Fossil keeps all of that in one SQLite file for each repo:** the check-ins, and beside them tickets, a wiki, notes and a forum, which go with every clone, and nothing is rewritten ([cl-ops1's research](../slice-066/research/version-control-survey.md), by reading alone). cl-ops1 has it there as "the nearest thing to what dalbo is".

## The question, in three parts

| Part                | dalbo's today                                            | What Fossil might take its place with                          | What's not known                                                                                                                              |
| ------------------- | -------------------------------------------------------- | -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| **Stores**          | rows in three stores, the same in each                   | rows of its own in Fossil's file, or an artifact for each fact | whether a table of ours goes with a clone and a sync, or only Fossil's own kinds do; whether two writers at once are safe; how fast a read is |
| **Version control** | git, behind slice-066's interface                        | Fossil behind the same interface                               | how many of the 34 scenarios it passes; trying a merge with nothing changed had no answer by reading                                          |
| **Records**         | files on the `records` branch, and pages drawn from rows | its wiki, notes and tickets                                    | whether a page can be signed, diffed and reviewed as a file can; whether dalbo's rows and its pages would be written in one act               |

**The three might be answered apart:** Fossil as a store alone, beside git for the code, is a real answer too, and so is "it's a source of ideas, and no more".

## The steps, in order

1. **Learn Fossil** (devalbo, 2026-12-29T17:15:55.858Z: "yes, learning fossil is the first part of that spike"): its own pages first, on its file format, on sync, and on what a user's own tables are for; then used by hand in a throwaway folder, a check-in, a branch and merge, a ticket, a wiki page, a clone and a sync, two writers at once. What was learned goes on a page here, each thing marked read or tried.
2. **The parts of what dalbo keeps,** and what each is expected to do, below.
3. **Fossil held to each part,** tried, and the recommendation.

## The parts of what dalbo keeps, and what each is expected to do

By devalbo's word of 2026-12-29T17:15:19.363Z. **It comes before Fossil is judged, since Fossil can't be held to what isn't written down, and it's of use whatever the answer on Fossil is:** Jujutsu's spike (slice-028), the records interface (item 401) and where documents live (item 395) each need the same page. `docs/guide/stores.md` has a good deal of it: facts and documents told apart, what each store requires, and what a system of record is, "append-only, signed, in git, readable without dalbo". What it hasn't is every part in one place, each with what's expected of it in words that name no program.

**A first list, cl-albo1's, by looking at what's kept today. The spike corrects it:**

| Part                    | What it is                                  | Kept today in                                                                               | Expected of it, as a start                                                         |
| ----------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| **Facts**               | who did or decided what, a row each         | SQLite, Evolu, the JSON store                                                               | never changed; signed; the same in every store; readable with no dalbo             |
| **Pages**               | facts drawn to be read                      | beside the JSON store's logs                                                                | made again from the facts at any time; never written by hand                       |
| **Documents**           | plans, contracts, reviews, the guide, souls | files on `records` and `main`                                                               | every version kept; one can be named exactly; two people's edits can be joined     |
| **Code history**        | commits, branches, merges                   | git                                                                                         | what slice-066's interface asks                                                    |
| **Settings**            | how a workspace works                       | `config.json` on `records`, `approvers.json` on `main`, `dalbo-store.json` on each computer | changed by a reviewed edit; which are shared and which are one computer's is plain |
| **Histories of checks** | results, counts, times                      | files on `records`, logs on each computer                                                   | added to; one computer's never taken for another's                                 |
| **What's on its way**   | rows waiting, a write under way, locks      | each computer's folder                                                                      | never lost by a kill; never shared                                                 |
| **Trouble**             | what went wrong                             | each computer's folder                                                                      | kept for days; holds none of what anybody typed                                    |

**For each, the page answers the same questions:** who may write it, and two at once; whether it can change; how long it's kept; who it's shared with, and how; what puts it back if it's lost; whether a person can read it with no dalbo; and what it leans on in the others, as pages do on facts.

**Linked: [slice-076](../slice-076/idea.md), what dalbo decides by and what it only reasons over** (devalbo, 2026-12-29T21:40:46.354Z: "yes, and link it to the fossil spike"). It writes this page of the parts, and which side each is on, whatever is found of Fossil. **If it goes first, its page is step 2 here,** and Fossil is held to it; if this goes first, it starts from step 2's.

## What done means

- [ ] **Each part of what dalbo keeps is named, with what's expected of it,** on one page of the guide that names no program where it needn't, and says where today falls short of it. No part is made up for tidiness: each is something kept today.
- [ ] **Each of those parts has a yes, a no or a "partly" for Fossil, with what was tried for it on a real Fossil repo,** and not by reading alone.
- [ ] **What dalbo would gain, what it would lose, and what it would cost to move,** on one page. Among them: bfg and others are on git and GitHub, and dalbo has to go on working there.
- [ ] **A recommendation: go on, take an idea from it, or leave it,** and which slices would follow. Nothing of it goes into `main`.

## For whoever plans it

- **Steps 1 and 2 wait for no slice:** only for somebody free, and step 1's trying for Fossil to be installed. slice-049's design is read for step 2, and isn't held up by it.
- **Step 3 is after slices 066 and 049:** with slice-066's scenarios Fossil can be held to what git is; with slice-049's stores apart, a store on Fossil can be tried behind the same interface, against `store-tests`.
- **Fossil isn't installed here.** Installing it is devalbo's to approve, by its exact version. Everything is tried in a throwaway folder.
- **Browsers, too:** dalbo is to run in one some day, where Evolu does and a program can't be started.
- **slice-028 and this one** ask the same of two systems, so what Jujutsu's found is read before this begins, if it's gone first.

**Near it, 2026-12-30:** devalbo would look, down the road, at how facts are stored and whether there are better ways. Their words, and where to start from, are in [slice-076](../slice-076/idea.md), "Wider: how facts are stored at all". Fossil is one way to hold beside the others there.
