# slice-057j: dalbo's stress tests are cleaned of all but what a script clears

Branch `slice-057j-stress-clean`. Decided by devalbo.

Affects: `packages/dalbo/tests/stress/`; `code-smells.approved.json`, `lint-counts.approved.json`, `naked-types.approved.json`

**State: approved by devalbo, "yes", 2026-12-28 (UTC); by cl-albo1,** counted on `main` at `98f885d4` by its own checks. slice-057j, `qlvhURn7`. It can be built now, between reviews, ahead of slice-057g, which is put off. Its branch is cut from `main` when its build starts.

## Why this slice

187 finds in 20 files. They run many real dalbos at once, and say when a store loses something, so what they judge by should be easy to read.

## Interview

- devalbo, 2026-12-28: "can we get some slices ready for rp1 to reduce smell counts?".
- devalbo, 2026-12-27: "now that we ratchet down smells, etc, rp1 can do those chunks piecemeal while waiting for stuff to review"; and "yes", that what has to be read is cleaned by section, everything in it.

## Goal

Whoever opens one of these files finds nothing in it that somebody has to think about to clean. What's left, a script does.

## Done when

- [x] **None of these is left,** but one named at the hand-off with why it stays: `require-hook`, 23, under "What went differently":

  | What                              | Here now                                                                                                                                                 |
  | --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | code smells                       | 52: `unknown` 27, `let` 11, `untyped-argument` 4, `as-const` 3, `hand-narrowing` 3, `loose-shape` 3                                                      |
  | what the lint's design rules flag | 70: `dot-notation` 28, `require-hook` 11, `no-plain-schema-leaf` 5, `no-untyped-literal-collection` 3, `max-dependencies` 3, `no-unnamed-return-shape` 3 |
  | plain types                       | 65                                                                                                                                                       |

- [x] **Each case tries and judges what it did:** `pnpm stress:list` names the same cases, and no number of tries, dalbos or seconds is changed. Proof: `pnpm stress:list` in `main` and here is the same to the letter, 8 cases; no feature is changed; and each number is where it was, or moved with its function. The stress runs before and after are still to come, below.
- [x] No count of any list has risen, and none is loosened. Proof: against `main` at `aad5fc58`, no row of `code-smells` or `lint-counts` is up or new, 691 smells to 640 and 8,193 finds to 8,133; and the files' rows of plain types are off that list.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### The design

1. **What judges first, then what runs and what kills, each in commits of its own.**
2. **A find that needs a design is left and named,** with what it would take: another way to say that something failed, in place of a `throw`; a name that files outside this slice import and that would have to change. A file or a function past its length is split, without asking.
3. **A shape that's wide on purpose is made narrow where it's read:** an `unknown` from a file, a row or a program goes through a schema at the door, once, and is typed from there.
4. **Left, as slices 057h and 057i do them by command:** `prefer-strict-equal`, `await-stands-alone`, `prefer-expect-resolves`, `no-await-expression-member` and `no-defaults`; and `entry-exported-in-tests`, which is only counted for now. A line changed for another reason has them put right where it's changed.
5. **The counts are taken again as it's begun,** on the day's `main`.

### What it rests on

Nothing outside our own code.

### What it changes, and what that reaches

- **Adds:** nothing. **Reworks:** the inside of these files. **Takes out:** its rows of plain types; rows of the other two lists are lowered, by `--today`.
- **Crosses:** slice-057i, which runs the codemods over them later. No build under way.
- **Files a build is changing:** None: no build under way changes any of them.
- **The guide's pages, and their words:** none; `style-guide.md` says it already.

## Implementation steps

1. `judging`.
2. `running` and `killing`.
3. The steps, and what's beside them.

## Validation

- **`pnpm stress` passes, before and after,** with the times of both: `pnpm check` runs none of it.
- **A fault planted in what each case judges** is still caught: for each thing a case says is wrong, one made-up result that has it.
- `pnpm check`.

## Timings

By slices 055c to 057d a section took minutes to clean and longer to check. Said again at the hand-off.

## Verification record

| Step                            | Commit                                     | Verified by                                                                                       | Came back  |
| ------------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------- | ---------- |
| the source and steps cleaned    | `4ff6b274d8864d5b06684e7b8dd47df0275fbfdc` | the builder: 37 faults planted in what judges a try, in a copy                                    | two got by |
| the two gaps closed             | `43fbe4c24b932dcf547a3682fa8151af60a664de` | the builder: both caught, and the 165 unit tests of it pass                                       |            |
| `main` merged in                | `b2e7f9834d8f04024f1daebefbb0d8208c685ece` | the builder: `pnpm check`, whole: static passed, tests passed                                     |            |
| `pnpm stress`, before and after | `98f885d4`, then this branch               | the builder: the first is going, the second follows it, and what they say is sent to the reviewer |            |

## What went differently from the plan, and why

- **Five files imported more than ten others, so they're split:** what makes and judges one try is in `trying/`, and `steps/` keeps the steps and the case.
- **`require-hook` stays, 23 of 26:** calls at the top of step files and scripts, which are no tests, so there's no hook to put them in. The plan counted 11.
- **A message, address, label or seen mark that lacks a field stops the case with an error.** Before, it was said to be lost, or not sent. dalbo writes none like that.
- **Two gaps in the tests, there before, are closed:** one command among several that said no timings, and a later try that fails before an earlier one.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** asked for by devalbo, counted and drafted.
- **2026-12-28:** approved and added, "yes".
- **2026-12-28:** built by cl-rp1. 37 faults planted in what judges a try, in a copy made from `4ff6b274d`: 35 caught, and the other two once the tests for them were written. The step counter gives the same steps as before for one write, 24 on SQLite and 283 on Evolu.
- **Next:** `pnpm stress` before and after, and `pnpm check`, once the check of slices 062a and 057e has ended; then cl-rv1.
- **2026-12-28:** `main` with slices 062a and 057e merged in, and the whole check passed there. Handed over with the stress runs still going, since they're one after the other and a review needn't wait for them.
