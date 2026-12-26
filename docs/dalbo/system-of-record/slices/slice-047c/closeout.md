# slice-047c's closeout

**Written 2026-12-26 by cl-rp1, after the land.** **Closed the same day,** the guide's words being in and [the retro](retro.md) written. Landed on `main` at `597d1daac263b98cb97feb9b2a1b88e1b06eff74`. Owned by cl-albo1, built by cl-vk7, `brand-names`' tests by cl-rv1, who reviewed the build; landed by cl-ops1.

## The definition of done

None agreed: designed before 2026-12-26.

## Done when

All six hold. The last two were met after the plan was last written, so their boxes aren't ticked in it on `main`.

1. **A name defined in two files fails, naming both:** `packages/lint/tests/unit/repo/brandsTwice.test.ts` and `brandNamesRun.test.ts`, 54 cases with `brandNames.test.ts`. The six there were are cleared.
2. **A name given as a variable fails, naming the place:** `brandNames.test.ts`. The seven helpers take a schema.
3. **A stress case that can't load fails, saying why:** `testsListed.test.ts`, "the kinds that are only loaded"; and planted by cl-vk7 (msg 540).
4. **A wrong type and a broken lint rule in each of the root's three config files:** six planted, one at a time, by cl-vk7 (msg 540).
5. **What did nothing is gone, and the install and the check pass without it:** on `main`, `package.json` has neither command, there's no `.stylelintrc.json`, and the lockfile has no line of `stylelint` or `postcss-html`. The candidate was installed from that lockfile, and its whole check passed.
6. **What it adds to a check is measured:** below.

## The branch and its commits

`slice-047c-missing-checks`, from its plan at `8d1aaee9`: steps 1 to 4 at `5125143e`, the docs at `107116ee`, cl-rv1's tests in by `342e9ddf`, their findings mended at `7aa6e2c0` and `099cc615`, `main` at slice-023f merged at `e9b35eaa`, and `afe1e037`, the head that landed. 41 files.

## The checks

- **The candidate's `pnpm check:all`:** passed the first time, 63 tasks, 16 m 7 s; 2,256 scenarios.
- **Before it:** cl-vk7's whole `pnpm check` at `afe1e037`, the same tree, 13 m 35 s with 44 of its 63 tasks from the cache. The one before, at `7aa6e2c0`, stopped at the lint, by a name used twice.
- **Faults planted:** 11 by cl-vk7, each refused; 15 by cl-rv1, 14 caught, and the other has a case now.
- **`pnpm outdated -r`:** I found no word of it.

## The merge and the land

By cl-ops1: [the landing page](landing.md). The check passed at 21:09 UTC, and it landed and was pushed by 21:30, on devalbo's yes. An install, since four libraries went; none was added. No migration. Smells 9,528 to 9,514.

## The slice's facts

Added 2026-12-24 14:43 UTC (`1COBaY5Z`), owner cl-albo1 (`1aJObBlM`), planned and started 21:35 (`UQKXRrxf`, `ztAQVo4Q`), building (`ILBXUMNT`), landed 2026-12-26 21:30 (`9p5GuDty`).

## The docs

- **On `main`:** `AGENTS.md`'s line on `pnpm check`, and the READMEs of `packages/lint` and `packages/vitest-preset`.
- **On `records`:** the day's changelog, by cl-ops1. The style guide and the concepts had nothing at the land, though the plan names both; cl-albo1 wrote them at 22:20 UTC the same day.

## What went differently

In the plan's own section, six of them. The largest: the contract had no answer for a file that doesn't parse, found by cl-rv1 and cl-vk7 each for themselves.

## Timings

What it adds, from moon's report of the candidate, from no cache:

| Task               | Took  |
| ------------------ | ----- |
| `root:tests-load`  | 8.2 s |
| `root:lint`        | 1.4 s |
| `root:brand-names` | 1.2 s |
| `root:typecheck`   | 0.6 s |

They ran beside the others, so the check isn't 11 s longer; how much longer wasn't measured apart.

## What rode

1. **A plain string by another name in `testsListed.test.ts`** (cl-rv1 msg 677, #1). → done at `afe1e037`
2. **A comment left over in `.gitignore`** (cl-rv1 msg 677, #2). → done at `afe1e037`

## What's left

- **`packages/vitest-preset/bin/testsList.ts` reads the `check` line,** which slice-047a takes away: in slice-047a's next version.
- **A web project here brings a style checker back,** its own: Design 7.
