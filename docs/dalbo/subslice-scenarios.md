# Subslice scenarios, to decide

Truth tables for how slices and their subslices go together, so each case can be answered on its
own (devalbo, 2026-12-05: "can we make truth tables for all these possible scenarios and i can
answer them that way?"). Each table is one kind of decision, with its answers lettered above it.
Fill in **Your answer** with a letter (or your own words). **Proposed** is clanker-d-albo-1's
suggestion; **Now** is what dalbo does today, where it does anything.

Once answered, the answers go into [the lifecycle](slice-lifecycle.md), what dalbo should enforce
goes into [the backlog](../requirements.md), and this page records that they did.

Words used: a subslice is **open** while it's `planned`, `backlog` or `building`, and **closed**
once it's `merged-to-parent`, `merged-to-main` or `dropped`. **Parked** is `backlog`.

## A. Which merged state a slice can take

Answers: **Y** allowed, **N** refused.

| #   | The slice              | Sets                                                      | Now | Proposed | Your answer |
| --- | ---------------------- | --------------------------------------------------------- | --- | -------- | ----------- |
| A1  | at the top (no parent) | `merged-to-main`                                          | Y   | Y        |             |
| A2  | at the top (no parent) | `merged-to-parent`                                        | N   | N        |             |
| A3  | a subslice             | `merged-to-parent`                                        | Y   | Y        |             |
| A4  | a subslice             | `merged-to-main` (its plan sends it to `main` on its own) | Y   | Y        |             |

## B. Merging a parent while its subslices are…

The parent sets `merged-to-main` (or `merged-to-parent`, if it's a subslice itself).
Answers: **Y** allowed, **F** allowed only with an "are you sure" flag, **N** refused.

| #   | Its subslices                  | Now | Proposed | Your answer |
| --- | ------------------------------ | --- | -------- | ----------- |
| B1  | none                           | Y   | Y        |             |
| B2  | all `merged-to-parent`         | Y   | Y        |             |
| B3  | all `merged-to-main`           | Y   | Y        |             |
| B4  | all closed, some `dropped`     | Y   | Y        |             |
| B5  | one or more `planned`          | Y   | F        |             |
| B6  | one or more parked (`backlog`) | Y   | F        |             |
| B7  | one or more `building`         | Y   | F        |             |

## C. Dropping a parent while its subslices are…

The parent sets `dropped`. Answers: **L** allowed, its subslices left as they are; **F** allowed
only with a flag, subslices left as they are; **D** allowed, and its open subslices dropped with it;
**N** refused until its subslices are closed.

| #   | Its subslices                                                       | Now | Proposed | Your answer |
| --- | ------------------------------------------------------------------- | --- | -------- | ----------- |
| C1  | none                                                                | L   | L        |             |
| C2  | all `merged-to-parent` (their work goes with the parent: example 4) | L   | L        |             |
| C3  | all `merged-to-main` (their work stays in `main`)                   | L   | L        |             |
| C4  | one or more open                                                    | L   | F        |             |

## D. A subslice's move while its parent is…

Answers: **Y** allowed, **W** allowed with a warning, **N** refused.

| #   | The subslice                    | Its parent is                        | Now | Proposed | Your answer |
| --- | ------------------------------- | ------------------------------------ | --- | -------- | ----------- |
| D1  | is added (`slice add --parent`) | open                                 | Y   | Y        |             |
| D2  | is added                        | merged (either)                      | Y   | N        |             |
| D3  | is added                        | `dropped`                            | Y   | N        |             |
| D4  | moves to `building`             | `planned` or `building`              | Y   | Y        |             |
| D5  | moves to `building`             | parked (`backlog`)                   | Y   | W        |             |
| D6  | moves to `building`             | merged (either) or `dropped`         | Y   | N        |             |
| D7  | sets `merged-to-parent`         | open                                 | Y   | Y        |             |
| D8  | sets `merged-to-parent`         | merged (either): its branch has gone | Y   | N        |             |
| D9  | sets `merged-to-parent`         | `dropped`                            | Y   | N        |             |
| D10 | sets `merged-to-main`           | any                                  | Y   | Y        |             |

## E. Where a subslice's branch comes from

Answers: **P** from the parent's branch, **M** from `main`, **E** either, as its plan says.
Every merge into `main` goes through a candidate run (devalbo, 2026-12-05: "i can imagine subslice
going into main as candidate run").

| #   | The subslice is planned to merge… | The parent's branch has        | Now       | Proposed                                         | Your answer |
| --- | --------------------------------- | ------------------------------ | --------- | ------------------------------------------------ | ----------- |
| E1  | into its parent                   | anything                       | (by hand) | P (answered: "from parents branch, generally")   | P           |
| E2  | into `main`                       | only its plan                  | (by hand) | M                                                |             |
| E3  | into `main`                       | work of its own, not in `main` | (by hand) | M, so it doesn't carry the parent's work with it |             |

## F. How a parent ends

Answers: **M** `merged-to-main` (its branch merged, if only its plan and closeout), **D** `dropped`,
**S** stays open, **X** a new state (name it).

| #   | Its subslices                             | The parent has work of its own | Now       | Proposed                                                   | Your answer |
| --- | ----------------------------------------- | ------------------------------ | --------- | ---------------------------------------------------------- | ----------- |
| F1  | all `merged-to-parent`                    | yes or no                      | (by hand) | M                                                          |             |
| F2  | all `merged-to-main`                      | no                             | (by hand) | M, merging its plan and closeout                           |             |
| F3  | all `merged-to-main`                      | yes                            | (by hand) | M                                                          |             |
| F4  | all `dropped`                             | no                             | (by hand) | D                                                          |             |
| F5  | some `merged-to-main`, the rest parked    | no                             | (by hand) | S, `backlog` until the parked ones are taken up or dropped |             |
| F6  | some `merged-to-main`, the rest `dropped` | no                             | (by hand) | M, as F2                                                   |             |

## G. Whether a parent's state follows its subslices

Answers: **A** dalbo sets it, **S** dalbo suggests the command, **H** by hand, dalbo says nothing.

| #   | When                                                                      | The parent's state would become                  | Now | Proposed                                       | Your answer |
| --- | ------------------------------------------------------------------------- | ------------------------------------------------ | --- | ---------------------------------------------- | ----------- |
| G1  | its last `building` subslice is parked, and the rest are closed or parked | `backlog`                                        | H   | S                                              |             |
| G2  | a subslice moves to `building` while the parent is parked                 | `building`                                       | H   | S                                              |             |
| G3  | its last open subslice closes                                             | merged or `dropped`, per table F                 | H   | S                                              |             |
| G4  | a subslice lands in `main`                                                | (no state change; its branch should take `main`) | H   | S, saying the parent's branch is behind `main` |             |

## H. Nesting

Answers: **Y** yes, **N** no (say how it differs).

| #   | Question                                                                                    | Proposed                   | Your answer |
| --- | ------------------------------------------------------------------------------------------- | -------------------------- | ----------- |
| H1  | Do the same rules hold at every level (a subslice's subslices to it, as its to its parent)? | Y                          |             |
| H2  | Can a grandchild go to `main` on its own (`merged-to-main`), skipping both levels above it? | Y, through a candidate run |             |
