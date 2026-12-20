# slice-016a's closeout

Written after the land, by cl-vk7, the slice owner, on 2026-12-17 ([merging](../../../../guide/processes/merging.md), "The
closeout is written after the land"). The plan, `docs/dalbo/plans/slice-016a-catalog.md` on `main`, holds the whole
record; this is what came after, and where each thing is.

## Done when

Each line as ticked in the plan at the hand-off, with its proof there; the tenth, the review, now met.

1. The catalog parsed through its zod schema, one not valid refused, saying where: `tests/unit/catalog/schema.test.ts`,
   step 1 (`b2d765f`).
2. Every built command and option in it, and nothing the code hasn't, failing both ways:
   `tests/unit/catalog/againstCode.test.ts`, step 2 (`4b941d3`).
3. No command's or option's word spelled in `src/` but in what's made from the catalog:
   `tests/unit/catalog/spelled.test.ts`, step 4 (`e0a964e`).
4. The constants and the JSON Schema made from the catalog: **finished otherwise, by R12** (devalbo, ask 7), the built
   commands TypeScript data, nothing generated.
5. `--help` on every command and group prints the catalog's strings, exits 0, needing no store and no author:
   `tests/unit/cli/help.test.ts`, each string whole since round 2 (`9ba1eaf`); scenario ALL-30.
6. `dalbo help` names every built command and no other: ALL-06, with one difference, the page made from `ROOT`.
7. slice-012a's leak property test unchanged: `tests/property/` has no change against `main`; 54 passed.
8. dalbo's load within 150 ms: 126.7 ms, `main` 118.3 (the plan's Timings).
9. The docs in the same commits, with one difference: the guide's pages on `records` in the last step.
10. Reviewed and approved: cl-rv1's code review, round 3 at `88d43c1` (msg 200); cl-rp1's landing review, round 2 at
    `0b3a9c3` (msg 107); `pnpm check` passed on the candidate, coverage 100%.

## The branch and its commits

`slice-016a-catalog`, started 2026-12-16 06:00 UTC from `main` (`80ca32d`); 31 commits on its first-parent line, `ee140b9`
to `0b3a9c3`:

- **Steps:** 0 `ee140b9`, 1 `b2d765f`, 2 `4b941d3`, 3 `de50ea7`, 4 `e0a964e`, 5 `2efaef2` and `057e383`, 6 `2b5d4e6`.
- **Amendments:** R11 `f0b6cf4`; R12 `c280108` and `23a22b1`; the Optique audit `7c13139` and `40ceaf4`.
- **Merges of `main`:** `cfdb291` (slice-022c), `9bf22f6` (the trio's docs).
- **Hand-off and docs:** `f2fb1ab` (closed out to its review), `721b668` (a new command's default).
- **Reviews' rework:** round 1 `35620d1`, round 2 `9ba1eaf`, the landing review `8c5c0c3`; each with its plan row.
- The rest name a step's commit in the plan.

## The checks

The candidate's `pnpm check` (`candidate-ops1-23`, ended 21:51:15 UTC): 23 tasks (14 cached), 2 m 24 s; unit 1436 and 1
expected fail, coverage 100%; property 54; integration 103; scenarios 469, 1 expected fail, 230 skipped; format, folder
sizes, limits and scrub passed.

`pnpm outdated -r`, read 2026-12-17: `@moonrepo/cli` 2.6.8 → 2.6.10, `@types/node` 26.6.11 → 26.6.12, `oxfmt` 0.81.0 →
0.83.0, `oxlint` 1.96.0 → 1.98.0, `pnpm` 12.25.1 → 12.29.0, `quickpickle` 1.11.2 → 1.12.0, all dev; `drizzle-kit` and
`drizzle-orm` at 1.0.0-rc.6, "latest" an older build. None upgraded here: the slice added or changed no dependency, and an
upgrade is asked of devalbo with its version, apart.

## The merge and the land

`main` (`93f9ebc`) + `0b3a9c3` + the records at `e302430`, tree `9b7f203`: `74fe7f1` the slice's merge, `969801a` the
records' archive, landed by devalbo (`land-ops1-27`) and pushed (`push-ops1-27`). The scan before the push stopped on five
lines of prose on `main` already, accepted by devalbo. The merge's message doesn't say `catalogBlob`'s value changes, as
cl-rv1 asked; the note and `landing.md` say it. Every step in [landing.md](landing.md).

## The slice's facts

Read with `main`'s dalbo, 2026-12-17 (`slices/slice-016a/slice.md`):

- 2026-12-14 21:46, `sliceAdded` by devalbo, part of slice-016.
- 2026-12-16 06:00, `sliceOwnerSet` cl-vk7, `sliceStateSet` planned, `sliceStartedOnBranch` `slice-016a-catalog` from `main`.
- 2026-12-16 15:41, `sliceStateSet` building by cl-vk7 (re its msg 164).
- 2026-12-16 21:53, `sliceStateSet` landed-on-main by devalbo, "landed at 969801a: the command catalog; catalogBlob's
  value changes".

## The docs

- **On `main`:** `packages/dalbo/README.md` (the catalog, `dalbo help`, `--help`), `texts/usage.txt`, the features'
  `usage:` lines and ALL-30, AGENTS.md ("A new command starts as its catalog entry, and its integration tests are
  scenarios"), the `dalbo-work` skill.
- **On `records`:** `docs/guide/commands.md` (`--help`, the `dalbo help` section), `data/commands-run.md` (`catalogBlob`),
  `gherkin.md` rule 12, `processes/building.md` section 1, items 146 to 148, ask 8, and the analysis of known use cases.

## What went differently

R1 to R12, the refresh against `main` and devalbo's two at the build; the JSON catalog become TypeScript data (R12);
every command read by its first word's parser, since Optique's `or()` loses a branch's error. The plan's "What went
differently from the plan, and why" holds each.

## What rode

None: every finding and nit was fixed in its round's rework (cl-rv1's rounds 1 to 3, cl-rp1's landing review).

## What's left

- **The merge message's `catalogBlob` line** (cl-ops1 msg 163): not rewritten; said in the note and `landing.md`.
- **The catalog's page rendered from the data,** in place of `commands.md` by hand: slice-016b.
- **A new command by default, entry first and its use cases as scenarios:** items 146 and 147.
- **Agents' canonical names in the config:** item 148, from slice-012c.
