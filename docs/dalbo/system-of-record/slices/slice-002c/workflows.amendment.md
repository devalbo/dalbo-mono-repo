# Workflows from a file: an amendment to slices 035, 002c and 003b

By cl-albo1, 2026-12-23, for devalbo. **State: the shape agreed by devalbo, 2026-12-23** ("yes, right shape"), read by the four, and written into [the contract](../slice-035/contract/contract.md), which is what's built to. Where this page and that differ, that one's right. It changes the one contract the three share, before any of it is built.

## Why

devalbo, 2026-12-23, asked whether the three designs and their contract are approved: "this is tracking well... i want this to be able to accommodate custom workflows via config, but making it work with a single custom config we use for now will be fine (i think we have 2 sizes that should both be handled by this)".

The contract as it is has one workflow written in code: `STEPS`, `TAKES_DOWN` and the table of where a slice is. **The names of a slice's parts are a closed list in the rows too,** so a repo with another step would need a migration of its store.

## The change

1. **dalbo ships the default, and each repo has its own copy.** devalbo, 2026-12-23: "we've reviewed/discussed accommodating in the past with dalbo shipping default implementations... that's what i've got in mind". As decided for slice-003a2b on 2026-12-13:
   - **The default is `packages/dalbo/defaults/workflows.json`,** beside the labels' that dalbo ships now.
   - **A repo's is `dalbo/workflows.json`,** copied from the default by `dalbo init` and never written over; then the repo's to change, by a slice, like code. "Always its own file": with none on `main`, a command that reads it is refused, naming `dalbo init`.
   - **Here the two are the same,** held so by a test. The slice commits ours, in place of the one at `format` 1 that's been on `main` since 2026-12-09 and is read by nothing.
   - It holds the parts a slice can have, and each workflow's stages in order.
2. **Two workflows in it, the two we use:**
   - **`three-part`:** design and contract; two halves, each a plan and its work; joined; landing.
   - **`small`:** design, and a contract where there is one; built whole and handed off as `joined`; landing. A verification too, where it has one. slice-031b and slice-036 were this.
3. **A slice says which, at `slice start --workflow small`,** required, as devalbo decided on 2026-12-13, kept by `sliceWorkflowSet`, a row dalbo has and has never written. It keeps the file's blob, so **a slice under way stays on the workflow it began with** when the file changes. A slice from before has the one its halves show: `three-part` if it has any, else `small`.
4. **A part's name in the rows is a word, no longer one of eight,** checked against the slice's workflow as it's written and never again after. This is the one thing that would cost a migration later, so it's done now.
5. **What a repo can change:** its parts, which acts each takes, what kind of finding puts each back, the stages and their order, and which part needs the full check.
6. **What stays dalbo's,** the same everywhere: the three acts, `handed-off`, `signed-off` and `approved`; what a finding's answers do; what a sign-off carries over; and that nobody approves their own part.
7. **Where a slice is, is worked out from its workflow's stages,** by one rule in place of the fixed table. For our two it has to give exactly what the table gives: that's its test.
8. **A file that's wrong stops a write that needs it, and no read** (cl-vk7/334#6), naming the place: a part no stage has, a stage naming no such part, a workflow with no end.

**Not here:** guards of a repo's own, who must review what, and a repo's own third workflow, tested. **`dalbo init` writing the default into a repo is here now,** since the test of a fresh install needs it. slice-034's net can be drawn from this file, a stage a place and an act a transition.

[The file](../slice-035/contract/workflows.default.json), and [its form](../slice-035/contract/workflows.contract.ts).

## What it costs

`slice start` takes an option, and is in slice-002c with the rest. slice-035's rows change in one field. The contract is read again by the four, for this alone.

## From slice-003a2b

It was to read `dalbo/workflows.json`, on `main` since 2026-12-09: 13 states and the moves between them, each with its guards. This one is shorter, since a slice's place is worked out from what was handed off and signed, and nobody moves it. Taken from it: the default shipped, the repo's own copy, the two names, `--workflow` required, a slice keeping its version, and the rules for a file that's wrong. **It was dropped the same day (ask 60),** the net of slice-034 to take its file's place. This brings back the file, and not the engine that moved a slice by it; the net would then be drawn from the file.

## The story so far

- **2026-12-23:** drafted, after devalbo's answer to ask 64.
- **2026-12-23:** put right to devalbo's "dalbo shipping default implementations" and to what was decided on 2026-12-13, which the first draft had missed.
- **2026-12-23:** devalbo (ask 66): "yes, right shape". Read by all four the same day: 27 findings, each in the contract. Three of them found, apart, that `small` had two ways to hand its work off.
- **Next:** the contract read again, for this alone; then devalbo approves it with the three designs (ask 64).
