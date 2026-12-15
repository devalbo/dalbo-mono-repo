# slice-NNN: the guide's commands page from the catalog, with every command not built yet

Branch `slice-NNN-<short>`. Built by cl-vk7, signing as `cl-vk7`. Decided by devalbo.

Affects: `packages/dalbo`: the catalog, and what renders it; the guide's commands page and concepts.

**State: approved by devalbo, 2026-12-14 (slice-016's Interview), and by cl-rp1 (msg 73); built after slice-012a.**

## Why this slice

The second half of slice-016: the guide's commands page is written by hand, 649 lines of it, and has to be kept equal to the code by whoever
changes a command. Once the catalog has every command, built or not, the page is made from it.
slice-016's plan (`slices/slice-016/plan-draft.md` on `records`) has the design both subslices share, its Designs by number here, and the whole interview.

## Interview

| When       | Asked                                   | Answered, in their words                                                                                         | Leads to                          |
| ---------- | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| 2026-12-14 | Commands not built yet, too?            | "All commands, with status (Recommended)"                                                                        | slice-016's Design 1              |
| 2026-12-14 | How much of the page?                   | "i think of the catalog like the source of truth for the command API, ideally all in a single unit of defnition" | slice-016's Design 5              |
| 2026-12-14 | Split it, and halves?                   | "yes, JSON and split it that way"; to both parts built without halves, reviewed by cl-rv1: "yes"                 | this slice, built by cl-vk7 alone |
| 2026-12-14 | The page only on `main`, off `records`? | "yes, i think the page is a rendering of the catalog, so we only need the source data in that one place"         | Design 4                          |

## Goal

The catalog has every command dalbo has or is meant to have, and the guide's page says what it says.

## Done when

- [ ] Every command and option on the guide's page on the day is in the catalog, with its status: the list of what was moved kept in the slice's folder, none left out.
- [ ] Every sentence on the page that day is in the catalog, in a concept, or on the list as dropped, with why: the same list.
- [ ] The page is what the catalog renders: a check, failing when it's edited by hand.
- [ ] Every link to a place on the page still goes somewhere: the dailies' link check.
- [ ] How a command gets named, changed or retired is in the guide (P24 amended): where, by whom, and when it reaches `main`.
- [ ] Reviewed by cl-rv1 at its head and approved; `pnpm check` passes, coverage 100%.

## Design and contracts

slice-016's Design 5, and:

1. **One rendering, a pure function:** the catalog in, the page out, formatted as the formatter would. A script writes it; `pnpm check` holds the
   page on `main` to it. A line at its top says it's made, and from what.
2. **What's on the page:** the tree, each command's status in it; then a section a command, its help, its options, what it reads and
   writes, its refusals, its contract; then the commands by process and role, which the entries name.
3. **What moves.** Why a command is as it is, and who said so, to the concept it's about, by cl-albo1, as the guide's keeper, before the page is
   replaced. Nothing is dropped without being listed.
4. **The page leaves `records` altogether** (devalbo: "yes, i think the page is a rendering of the catalog, so we only need the
   source data in that one place"). A copy there would be old
   from each landing to the next checkpoint, and an edit to it by hand would meet `main`'s at the archive. Once: `records` removes
   the page, and that's archived into `main`, before `main` first renders it, with no stub left behind. The guide's README on
   `records` says where it is; its 14 links into it work on `main`, where the guide is read whole, and `/dalbo` reads it there.
5. **A command named or changed between slices** waits in a short list on `records`, as backlog items drafted there do, and goes into
   the catalog with the next slice's docs. `/dalbo` looks in both (cl-rp1's 10).

## Implementation steps

1. The commands not built, into the catalog from the guide's tree, and the list of what was moved.
2. The rendering, its check, the page from it (Designs 1 and 2).
3. The page's other prose, to the concepts (Design 3).
4. P24, `/dalbo` and the guide say how the catalog is kept (Designs 4 and 5).
5. The docs review, the closeout.

## Validation

### 1. Automated

`pnpm check`: typecheck, lint, format, coverage at 100%, every package.

### 2. The scenarios

The slice's commands, case by case, as scenarios in [their contracts](../features/README.md): the
tags this slice adds or changes (`@START-07`), and what each shows. `pnpm check` runs them.

Running them by hand is never required, and allowed (devalbo, 2026-12-10: "Never required,
allowed"): a reader pastes a scenario's commands and reads each `Then` under them, in a store of
its own (`DALBO_STORE_DIR`), with `DALBO_AUTHOR` set and `DALBO_STORE` unset, and, when git is touched, a scratch clone, so the real repo and store
get none of its facts or branches.

## Timings

dalbo's load, since every command not built goes into the file dalbo parses on each run: within 150 ms, measured as 016a's is
(cl-rp1's 6: about a millisecond, with 140.8 ms used when slice-013a was handed off).

## Verification record

One row per step: its commit, what was run, what came back.

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

Filled in as the work goes: a requirement realized or a shortcoming discovered, why, and what was
learned. Never the plan rewritten.

## Closeout

Filled in when the slice ends, landed or not, and committed as the branch's last commit: each
"Done when" criterion ticked against its proof (or finished, or moved to a named follow-up), the
branch and its commits, the final `pnpm check`, the validation, changes from the plan, the merge,
the landing, every fact about the slice from the store, the docs review, and what's left (which
becomes subslices).

## Retro

Written at the closeout: what went well, what didn't, and what to do differently next time.

## Review

The reviewers' reports, their answers, the last round, and the maintainer's answer to each finding
(a fix, an amendment or a follow-up subslice), verbatim and dated, as
[the reviewers' briefs](../review-briefs.md) have them. A slice not reviewed on its own says so
here, and where its work was reviewed (with its parent, say).

## The story so far

- **2026-12-14:** Added by devalbo, `pi0mPF83`; drafted by cl-albo1 from slice-016's plan.
- **2026-12-14:** cl-rp1's round 1 (msg 72): Design 4 its view, written as proposed; 10 and 6 in.
- **2026-12-14:** Design 4 agreed by devalbo.
- **2026-12-14:** **Approved** by devalbo, with slice-016 (its Interview).
- **Next:** `slice start` once slice-016a lands. Built after slice-016a.
