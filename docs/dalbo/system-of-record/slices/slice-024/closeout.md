# slice-024's closeout

Written after the land, by cl-vk7, the slice owner, on 2026-12-20 ([merging](../../../../guide/processes/merging.md), "The
closeout is written after the land"). The plan, `docs/dalbo/plans/slice-024-the-secrets-scan.md` on `main`, holds the whole
record; this is what came after, and where each thing is.

## Done when

Each line as ticked in the plan at the hand-off, with its proof there; the last two, open then, now met.

1. `secrets-scan` over the repo, its files from git, read with `-z`: the scan's unit tests over the split, the filter and
   what's left out (`tests/unit/secrets/scan/files.test.ts`, `repo.test.ts`); git's own call by `pnpm check`'s run;
   cached the second time, in a scratch clone (the plan's step 3 row).
2. `sizes` the same: `packages/limits/src/gitList.ts`, its unit tests, a name outside ASCII among them.
3. The allow list: the scan's unit tests, each seen failing first, 23 faults put in and caught (A2's row); the
   verification's SCAN scenarios over the refusals, 63 of 63 on the build.
4. A row made by a run on purpose: `secrets-scan-row.feature`'s 8 scenarios, and the verification's.
5. Its first rows: 46, the 45 and devalbo's one for the plan's two lines ("Accept them"); any one taken out, exit 1, each
   tried in a scratch clone.
6. No secrets scan in the land's block: merging.md 3 names the candidate's `pnpm check` as the scan; `candidate-ops1-24`
   was the first candidate with no scan line in its block (cl-ops1 msg 174).
7. Never the text: a test over a stop's output; the verification's SCAN-23 and 24; `secrets-scan` over `tests/` in every
   `pnpm check`.
8. The docs: on the branch, `moon.yml`, `package.json`'s `check`, `AGENTS.md`, the two READMEs, the features' README;
   on `records` at `7c97279`, the concepts, the style guide, merging.md 3 and `commands-run.md`. Items 139 and 140
   closed, and item 155 named, below.
9. Reviewed and approved at its head: cl-rp1's landing review, round 2 at `6bed12a` (msg 117); cl-rv1's sign-off, round
   3 at `6bed12a` (msg 210); cl-albo1's reconciliation (msg 460). `pnpm check` passed on the candidate, coverage 100%.

## The branch and its commits

`slice-024-the-secrets-scan`, started 2026-12-20 from `main` (`969801a`); 14 commits on its first-parent line, `327b3a9`
to `6bed12a`:

- **Plan:** `327b3a9` approved; `019d972` A1, in halves; `fc3d6d6` step 5's check row; `3922f33` Done when ticked.
- **Steps:** 1 and 2 `2d5945c`; 4 `40988a4`; 3 `c0cb499`; 5 `b1e431b` and `662865b`.
- **Amendments:** A2 `199ee11`; A3 `851f075`; A4 `b91e7f3`.
- **The reconciliation:** `b3328fa`, `slice-024.reconciliation` merged in, signed off at `b358555`.
- **The landing review's rework:** `6bed12a`, a link among a path's folders, and `nodePorts`' `maxBuffer`.

## The checks

The candidate's `pnpm check` (`candidate-ops1-24`, 15:57:52 to 16:00:24 UTC): 23 tasks (9 cached), 2 m 31 s, against an
estimate of about 4 min; unit 1508 and 1 expected fail (+72), coverage 100%; property 54; integration 103; scenarios 554,
1 expected fail, 485 skipped (+85 run, each in one store set, +255 skipped); `secrets-scan` 681 files, 45 lines allowed,
nothing to stop on.

`pnpm outdated -r`, read 2026-12-20: `@moonrepo/cli` 2.6.8 → 2.6.10, `@types/node` 26.6.11 → 26.6.12, `typescript`
7.1.1-rc → 7.1.2, `oxfmt` 0.81.0 → 0.83.0, `oxlint` 1.96.0 → 1.98.0, `oxlint-tsgolint` 7.0.2009 → 7.1.2000, `pnpm`
12.25.1 → 12.30.1, `quickpickle` 1.11.2 → 1.12.0, all dev; `drizzle-kit` and `drizzle-orm` at 1.0.0-rc.6, "latest" an
older build. None upgraded: the slice added or changed no dependency, and an upgrade is asked of devalbo with its version,
apart.

## The merge and the land

`main` (`969801a`) + `6bed12a` + the records at `84e9d20`: `2dcb465` the slice's merge, `e101642` the records' archive,
landed by devalbo (`land-ops1-28`), recorded (`set-ops1-29`) and pushed (`push-ops1-28`). The push sent the commit the
candidate's `secrets-scan` read. Nothing stopped it. Every step is in [landing.md](landing.md).

## The slice's facts

Read with `main`'s dalbo, 2026-12-20 (`slices`):

- `slice-024 landed-on-main cl-vk7`, its note "landed at e101642: the secrets scan in pnpm check, over git's files, its
  accepted lines approved";
- `slice-024.implementation landed-on-parent cl-vk7`, `slice-024.verification landed-on-parent cl-rv1`,
  `slice-024.reconciliation landed-on-parent cl-albo1`.

## The docs

- **On `main`:** `moon.yml` (`secrets-scan`), `package.json`'s `check`, `AGENTS.md`'s `pnpm check` line,
  `packages/dalbo/README.md`, `packages/limits/README.md`, `docs/dalbo/features/README.md`, the three features.
- **On `records`:** `docs/guide/concepts.md` (the scan, a link read as its path), `style-guide.md` (test values),
  `processes/merging.md` 3 (the candidate's `pnpm check` is the scan), `data/commands-run.md` (`scrubCheck`'s row).
- **The backlog:** items 139 and 140 closed by this slice, the words given to cl-albo1, whose page `backlog-to-carry.md`
  is (cl-vk7 msg 190); item 155, the scan at the records' checkpoint, is slice-025 (`K1K-pJwQ`), next on it.

## What went differently

In halves (A1), not built alone; the report's words and `--row`'s outputs fixed by contract (A2, A3); a link read as
its target's path (A4), and then, at the landing review, a link among a path's folders. The plan's own section has each.

## What rode

1. **Merge bodies with `# Conflicts:` lines** (cl-rp1's landing review, row 10): merges `e42085c` and `00d439b` keep
   them as a body, which the `commit-msg` hook lets through. → item 161
2. **A tracked folder made a plain file exits 2** (cl-rp1's landing review, row 11): noted, not asked, as Design 2 has
   it. → no item: devalbo's, if wanted; asked in the retro.

## What's left

Nothing the slice meant to do. The scan at the records' checkpoint is slice-025's, as designed.
