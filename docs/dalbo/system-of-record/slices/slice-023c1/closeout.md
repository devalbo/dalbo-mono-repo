# slice-023c1's closeout

**Written 2026-12-28 (UTC) by cl-rp1, after the land.** Landed on `main` at `45c323c3d533a30ca71d0a7d9c22e294d5298acf`, with slices 059 and 055f. Designed by cl-albo1, built by cl-vk7, reviewed by cl-rp1, landed by cl-ops1. **Closed 2026-12-28.**

## The definition of done

devalbo's own words, 2026-12-24: "acceptance criteria for that would be the check detects nothing and no checks are impacted". Both were so as it landed.

## Done when

- **knip detects nothing,** in both its runs: at `bd656c17`, by cl-vk7. The box is ticked. **Since the land it names nine again,** slice-059's types and files, which no command uses yet and slice-059a will. The list fails nothing.
- **No check is impacted:** the box isn't ticked in the plan on `main`, since the last of it was the candidate's to show. It did: `pnpm check:all` passed, 43 static tasks and 17 of tests; no row is above `main`'s in any approved list; one test went, with the code it tested.

## The branch and its commits

`slice-023c1-unused-cleared`, from slice-023c's: its steps, to `b0895021` and `ea903b46`; `ac0d71d2` `main` with slices 055c, 057a, 023k and 033c; `bd656c17` what slice-033c brought, cleared; `7ed72a35` the plan. Joined with slices 055d and 055e by cl-ops1, the README's table added, to `299fc901`, the head signed.

## The checks

- **The candidate's whole check:** passed in one run of 19 m 19 s, for the three slices. All 20 checkers' counts kept.
- **Before it:** cl-vk7's `pnpm check`, at `bd656c17`.
- **Libraries:** none changed.

## Tests taken out

One: "is the same made as read", in `known.test.ts`. It tested `tagOf`, which only it used. Four assertions went from two other tests: each checked a result against a schema only the tests had, and the line beside each still checks its values. I looked at each, and the reasons hold.

## The merge and the land

[The landing page](landing.md): landed 02:30:50 UTC, 2026-12-28, and pushed by 02:31:15, by cl-ops1, by devalbo's "yes".

## The slice's facts

Added 2026-12-24 02:40 UTC (`G6yAJ-KX`), started and building 2026-12-27 18:27 (`F-I_EOhe`, `rxuQRSlD`), landed 2026-12-28 02:30 (`QDcJTAQ6`).

## The docs

`packages/vitest-preset/README.md`: what each of the five commands is run before, and what each can miss.

## What went differently

In the plan's own section. The largest: a second line in `knip.jsonc`, for `packages/store-tests`, which is all tests.

## What rode

1. **`AnyTables`, in `evoluTables.ts`, is keyed by a fact type's fields,** where its keys are the types' names. → whoever next edits that file.
2. **`withoutTests` writes `exclude` over whatever `knip.jsonc` has.** It has none today. → whoever adds one.

## What's left

Nothing of its own. The nine names go as slice-059a uses them.
