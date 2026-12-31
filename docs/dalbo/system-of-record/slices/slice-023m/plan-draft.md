# slice-023m: two lint rules put right, the word null in a comment and branching at 10

Branch `slice-023m-two-lint-rules`. Decided by devalbo.

Affects: `packages/lint`, its rules, options, tests and README; `lint-counts.approved.json`

**State: approved by devalbo,** 2026-12-30T22:37:44.061Z, "yes". By cl-albo1, read on `main` at `11f02974`. slice-023m, `oG-2r5rf`, a subslice of slice-023. For the candidate after the open one. Backlog item 446.

## Why this slice

One lint rule counts the wrong thing, and one limit is tighter than devalbo wants.

## Interview

- devalbo, 2026-12-30T19:15:08.010Z, to cl-rv1: "did you want to use the word null in a comment? if so, that shouldn't trip a smell check".
- devalbo, 22:33:29.146Z, of bfg's style rule 3, taken without its lint rule: "3 - ok".
- devalbo, 22:35:37.678Z, asked whether to add this slice: "yes... and i'm ok with branching of 10 for dalbo code".

## Goal

What the lint counts is worth mending.

## Done when

- [ ] **A comment may say `null` or `undefined`,** and nothing counts it. `comments/nullable-said-in-docblock` is gone, with its tests and its three rows, which allow 32.
- [ ] **A function may have 10 ways through it,** in every package, and one with 11 is counted.
- [ ] **No other rule's count has changed,** and no row has risen.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### What it rests on

Nothing outside our own code.

### The design

1. **The rule goes whole,** and isn't switched off. `comments/time-as-plain-number` and the plugin's other rule stay.
2. **Branching is held at 10.** Today `eslint/complexity` counts past 8, in the source alone, and bfg's `complexity/complexity` past 10, there and in tests, both ways that it counts. **The builder sees whether the first still finds anything that the second doesn't, once both are at 10,** and takes it out if it doesn't.
3. **A list says less was measured when a rule goes,** which `lint-counts` refuses by itself. How slice-023l did that for its rule is the way here.

### What it changes, and what that reaches

- **Adds:** nothing. **Reworks:** one limit. **Takes out:** a rule, its tests and its rows; the rows of functions with 9 or 10 ways; and perhaps `eslint/complexity`.
- **Crosses:** slice-057o, in `packages/lint` and `lint-counts.approved.json`, so it starts once that's on `main`.
- **The guide's pages, and their words:** the style guide's section 2, "`complexity` 10", and its rule 101, "10 ways through a function".

## Implementation steps

1. The rule taken out. 2. The limit, and the lists lowered by `pnpm lists:today`.

## Validation

- A function with 10 ways passes, and one with 11 is found. A comment that says `null` over a type that holds it isn't.
- `lint-counts.approved.json` before and after: only these rules' rows differ.
- The hand-off's checks, by the guide's merging 1.

## Timings

None asked.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-30 (UTC):** added by devalbo's word, and planned.
- **2026-12-30T22:37:44.061Z:** approved by devalbo, and given to cl-ops1's build queue.
- **Next:** its build, once slice-057o is on `main`.
