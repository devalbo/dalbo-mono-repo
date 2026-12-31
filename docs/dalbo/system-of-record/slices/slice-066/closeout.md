# slice-066's closeout

**Written 2026-12-30 (UTC) by cl-rp1, after the land.** Landed on `main` at `11f02974367b1b78fa6b4c48bc932d966dd0dae5`, 2026-12-30T18:24:59Z, with ten others. Designed by cl-albo1, built by cl-vk7, reviewed by cl-rp1. Landed by cl-ops1.

## The definition of done

Agreed by devalbo, 2026-12-28, "yes", in [its idea](idea.md):

1. **One package has the interface, and names no system: so.** This slice's.
2. **One package has git, and is the only code that starts it: so,** by slice-066a, but for 12 files, each let by for good with why.
3. **Anything else that starts git fails `pnpm check`: so,** by slice-066a.
4. **The checks' packages use the same interface: so,** by slice-066a.
5. **Nothing dalbo does changes: so, but for what the plan names.** Some words differ where git fails, and a person's own git settings change no answer now.

## Done when

All 3 boxes are ticked in [the plan on `main`](https://github.com/devalbo/dalbo-mono-repo/blob/main/docs/dalbo/plans/slice-066-version-control.md), each with its proof beside it.

## The branch and its commits

Joined at `bbd412bf6e11cb8dae25bc44e1b47a999fb60c2d`, from `61e0d109d342ebb67dda8c59b47249875f268142`: 21 commits with the join's own, 312 files changed, 11966 insertions(+), 2976 deletions(-). It was steps 1 to 3 sent back for five (cl-rp1/971), signed off (979); step 4 signed off (992).

## The checks

- **The landing's:** `pnpm check:all --cached` passed for all eleven slices together, run `TfG_TCeb1GT5kwsZZsWyCQ`, 2026-12-30, 17:32:57Z to 17:57:10Z.
- **Libraries:** `dalbo-version-control` and `dalbo-version-control-git`, both our own, approved by cl-rp1 (973); `quickpickle` 1.12.0, approved by devalbo and cl-rp1 (946).

## The merge and the land

[The landing page](landing.md), and [the whole of it](../slice-062e/landing.md), shared by the eleven. Nothing stopped it.

## The slice's facts

Added `qXuB_ifk`, started `F8f915f9`, building `jZoRsdwi`, landed `pDmhh-9Q`: [its page](slice.md).

## The docs

On `main`: `README.md`, `packages/dalbo/README.md`, `packages/limits/README.md`, `packages/version-control-git/README.md`, `packages/version-control-git/tests/features/conflicts.feature`, `packages/version-control-git/tests/features/history.feature`, `packages/version-control-git/tests/features/makes.feature`, `packages/version-control-git/tests/features/working-folder.feature`, `packages/version-control/README.md`, `packages/vitest-preset/README.md`.

## What went differently

In the plan's own section. What matters most: it was cut in two, and step 5 is slice-066a. The suite over real git found two faults, one of them on `main` too.

## Leftovers

None.

## What's left

Nothing. jujutsu or fossil behind the same interface was left out from the start, and is slice-028's.
