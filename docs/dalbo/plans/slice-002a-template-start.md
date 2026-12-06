# slice-002a: plan template and slice start

Branch `slice-002a-template-start`, from `slice-002-slice-start`, merged back into it when it
lands (`landed-on-parent`). Built by clanker-d-albo-vk7, signing as `cl-vk7`. Coordinated by
clanker-d-albo1 (`cl-albo1`). Decided by devalbo.

This plan was generated from its parent's (devalbo, 2026-12-06: "i am ok if subslice plans get
"auto-generated" after initial planning and subslices get auto prepped as well"). It holds no
design of its own: the design is the parent's, approved there, and this file is the part's record
and story.

**State: generated 2026-12-06 from slice-002's approved plan. Changes to the design are amendments
to slice-002's plan, agreed with devalbo through cl-albo1, never made here.**

## Why this part

The first of slice-002's three parts: every slice after it begins with one command (slice-002's
plan, Interview 1).

## Goal, design and contracts

In slice-002's plan, on this branch: `docs/dalbo/plans/slice-002-slice-start.md`, "Goal" and
"Design and contracts (slice-002a)" §1–§5. In short:

- `dalbo slice start <slice> --plan-from <file> [--short <name>] --author <agent>`, run once by
  the maintainer: checks, the plan filled in and hashed, `sliceStarted` recorded, and the git
  commands printed by `Code`'s by-hand implementer.
- `sliceStarted { repo, slice, branch, plan, planBlob, from, at }`, to both stores. The commit is
  inferred from git when asked, never stored.
- The `Code` interface: intents only; the git adapter resolves them; the `Git` port's reads move
  into it.
- `slices` says when a started slice's branch isn't made, or holds another plan.

## Implementation steps

slice-002's "Implementation steps (slice-002a)", 1–6, in order, each committed on this branch once
`pnpm check` passes, with a row in the verification record below.

## Validation

slice-002's "Validation". The commands for devalbo are written at step 6, from its outline, and
given to devalbo through cl-albo1.

## Timings

The store engines (a write to both, a list) and `slice start`'s git reads, end to end, as
slice-001's were timed.

## Verification record

| Step | Commit                                       | Verified by                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Came back                                                                                                                                                                                                                                                                                             |
| ---- | -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | `44c62ea`                                    | `planFile.test.ts` on the real `TEMPLATE.md`: its headings; the template refused as it is (title unfilled); a plan before its id and one `slice start` filled in; CRLF, `###` and fenced `##` lines; each section missing, renamed, moved, added; a bad title line, branch line, short name; the two lines naming different slices; a template with no headings throws. `pnpm check` on Node 26.14.0; the unbranded search over the new files                                                                          | 152 tests, coverage 100% (710/710 statements, 270/270 branches, 217/217 functions, 677/677 lines); `pnpm check` passed. Unbranded search: brand definitions only (`PlanText`, `PlanLine`, `PlanHeading`, `PlanTitle`, `ShortName`, `PlanMatched`) and the tests' raw text, parsed into brands at once |
| 1b   | this commit (its hash filled in with step 2) | The amendment (slice-002's plan, Interview 3, `1ce160e`, merged in at `21f7768`): a heading with one note in brackets at its end read as the template's (`## Interview (devalbo's answers, 2026-12-06)`, `## Closeout (filled in when …)`); refused: a note mid-heading, two notes, an empty note, a nested one, a renamed heading with a note, a note with no space before it; step 1's "renamed" case made a real rename (`## Questions`). `pnpm check` on Node 26.14.0; the unbranded search over the changed files | 154 tests, coverage 100%; `pnpm check` passed. Unbranded search: as step 1's                                                                                                                                                                                                                          |

## What went differently from the plan, and why

Filled in as the work goes: a requirement realized or a shortcoming discovered, why, and what was
learned. Never the plan rewritten.

- **Step 1: `ShortName` came in step 1, not step 2.** Reading a plan's branch line needs it, so it
  was defined with the reader (`src/commands/planFile.ts`), with `PlanTitle`. cl-albo1 agreed it as
  a difference here (2026-12-06: "ShortName moving into step 1 is fine as a difference in your
  plan"). Step 2 brings `BranchName` and the hashes.
- **Step 1: the template's headings are bare, and an interview is a table.** Settled with
  cl-albo1 before the template was written (2026-12-06): "Every section still there, in order, none
  added or renamed"; "The template's headings are bare names; what a heading explained goes in the
  section's first lines"; "The Interview section is one table, a row per answer: When | Asked |
  Answered, in their words | Leads to. Several interviews are rows with different dates." So
  slice-002's "Decided before this plan" isn't a section of the template: answers carried from
  earlier plans are rows of the Interview table, with their dates. The message I had began partway
  ("Every section still there…"); if what came before it said otherwise, it's an amendment to
  bring back here.
- **Step 1: generated subslice plans.** 002a's own plan isn't the template ("Why this part",
  "Goal, design and contracts"); it stays as it is, as it was started by hand. 002b's and 002c's
  plans are to be generated from `TEMPLATE.md` once 002a has landed on slice-002's branch
  (cl-albo1, 2026-12-06).

## Closeout (filled in when the part ends, landed or not)

As slice-001's: the branch and its commits, the final `pnpm check`, the validation, changes from
the plan, the merge into slice-002's branch, the landing (`landed-on-parent`), every fact about
the part from the store, the docs review, and what's left (which becomes subslices).

## The story so far (dated; resume from the last entry)

- **2026-12-06:** Generated by cl-albo1 from slice-002's approved plan, for clanker-d-albo-vk7.
- **2026-12-06:** clanker-d-albo-vk7 began: read AGENTS.md, the conduct doc, the lifecycle,
  slice-002's plan and this one. devalbo assigned 002a to cl-vk7 and set it `building`. Told
  devalbo and cl-albo1 what step 1 would produce; cl-albo1 answered with how headings and the
  interview read (What went differently).
- **2026-12-06:** Step 1: `docs/dalbo/plans/TEMPLATE.md`, and `src/commands/planFile.ts`, which reads
  a plan against it (headings from the template itself, exactly and in order, outside fenced
  blocks; the title filled in; the slice and short name the title and branch lines name, agreeing),
  refusing with `PLAN_INVALID`. moon reruns coverage when the template changes.
- **2026-12-06:** cl-albo1: the amendment's first rule hadn't reached me. A heading matches
  when it's the template's, or that heading followed by one note in brackets at its end
  (slice-002's plan, Interview 3, amended at `1ce160e`; devalbo merged it into this branch,
  `21f7768`). Step 1 checked exactly, so step 1b fixes it: `headingMatches` in `planFile.ts`, the
  template's usage note, and tests for notes that count and ones that don't. "Decided before this
  plan" as dated Interview rows: held as it is until cl-albo1 says (asked of devalbo). `Commit`
  moving into `sliceSchema.ts` for step 2: agreed.
- **Next:** step 2, the brands (`BranchName`, `Commit` moved, `Blob`) and the `sliceStarted` fact.
