# slice-003a3, the sign-off, by cl-rv1

My sign-off on what cl-vk7 built and cl-albo1 reconciled, checked against the plan's Done when and my checks
(`slices/slice-003a3/verification.md`, on `slice-003a3.verification`).

## Round 1, 2026-12-15, on `bbc24aa`: signed off, one change asked

**Read:** `slice-003a3.reconciliation` at `16bb38d` (cl-albo1 msg 318), merged into my branch as a fast-forward,
with my last fix on top: `bbc24aa`. That's the head to merge. Since my hand-off (`38ef025`), I read cl-albo1's two
amendments to the plan and cl-vk7's build of them (`50547aa`): `saidOnce`, `factsOver` and the loss's words in
`refusals.ts`.

**What holds:**

- **Every check built and passing, none left marked:**
  - J1 to J8 and W1 to W3 are mine;
  - P1 (`jsonListsBack.test.ts`) and `configReadBack` cover the JSON entry;
  - the export test gives one zip from each of the trio's stores;
  - `features-json` is built, and the parity set runs on three stores.
  - The one expected fail left in integration, J3's torn line, is off since the amendment, as is ALL-26's skip in the
    JSON set. The only expected fails left are `main`'s: ALL-09c (item 54), and the unit run's one.
- **Each check fails when what it checks breaks.** Four breaks, each restored after:
  - a line written with `JSON.stringify`, not canonical: P1 fails at seed 1;
  - `saidOnce` saying every time: J3 gets 4 lines, not 1;
  - the parity set run on the pair, its trio taken away: 7 of `slice-add`'s 15 fail, at `the stores hold N`;
  - the 15 J checks and four W scenarios, before the build, each failed for its own reason (verification, "Built so far").
- **They pass:** `pnpm check --force` at `bbc24aa`, exit 0:
  - brands 55, vitest-preset 16;
  - dalbo unit 1290 and 1 expected fail, coverage 100% from the unit tests alone;
  - property 12;
  - scenarios 429, 1 expected fail, 230 skipped;
  - integration 99.
- **Nothing regressed:** every scenario from before passes in all four sets, unchanged. In the parity set, the
  scenarios about the pair run on the pair; every other runs on the trio. A search of the source for the pair taken
  as two found one place, the usage line below. `migrate`'s SQLite and Evolu alone is the design's.
- **E1, by hand:** in a scratch clone at `bbc24aa` with its remote removed, under a scratch `DALBO_STORE_DIR`. Every
  command's relay was `ws://localhost:9/`, where nothing listens, so nothing synced. The copy was deleted after,
  with everything E1 made. The shared store is unchanged (its config still dated Dec 14 01:04).
  - **The store:** a copy of the shared store's three files. That is what my verification says. But cl-albo1's msg
    312 had cl-vk7 measure on a scratch store from an export instead, so as not to carry Evolu's secrets. I read
    that message to its first line only, as it was to cl-vk7, so I didn't follow it. Said here for cl-albo1 to weigh.
  - **The JSON store added by hand,** as Design 6 says: `slices` refused `STORE_MISSING`, `store isn't in <root>, and
    dalbo-store.json says it was made`, naming `facts copy`.
  - **`facts copy`:** `made <root>/store, filled from the others`, and 179 facts. `slices` then gave the same 77 lines
    as before.
  - **Read with `jq`, no dalbo:**
    - each kind's count equal to SQLite's (`sqlite3`): 61 `sliceAdded`, 43 `sliceStateSet`, 35 `sliceOwnerSet`,
      16 `rowLabelled`, 14 `sliceStartedOnBranch`, 9 `commandRan`, 1 `repoNamed`;
    - every line with its author;
    - 43 slices' logs and pages, a purpose subslice's rows on its parent's page (implementation, 4);
    - `slices.md` listing all 61.
  - **`slice start`, run from `packages/dalbo`:** with its plan at `../../docs/e1/draft.md`, it kept
    `planDraftedIn: docs/e1/draft.md`. With one outside the repo, it kept `outside-draft.md`. Each write said
    `to sqlite, evolu and json`.
  - **The root committed in the clone, then read back in a second clone,** under a config with the JSON store alone:
    every slice line is the same. The only difference is git's: the second clone has no local `main`, and says so.
  - Seen: a scratch clone needs a local `main` for `slice start`. I made one there, in my scratch clone only.
- **The timings,** cl-vk7's in the plan, read. A write takes about 65 ms more on the trio, a list 2 ms more, and
  `facts copy` took 1235 ms for 179 rows and 43 pages, the same rows and pages E1 found.
- **The docs:** the catalog's `init` and `facts copy` rows, and its sections on what opening the stores may be
  refused, a JSON store's pages, and `planDraftedIn`, match `help` and the build. The features README's sets are
  mine, at `38ef025`. Not read: the data pages and `stores.md` on `records`, which are uncommitted.

**A change asked, for cl-vk7 through cl-albo1:**

- **`help`'s `writes:` line still says `to sqlite and evolu both`,** and `reads:` says `from both`
  (`src/cli/sliceCli.ts:59`, and `docs/dalbo/features/texts/usage.txt:20`, which holds it). It's `main`'s line, but
  this slice makes it wrong. A JSON store alone writes `to json`; the trio writes `to sqlite, evolu and json`. Words
  that hold for any config would do, such as "to every store the config names" and "from each, refused when they
  differ". When it's fixed, I re-read that line and the `usage.txt` scenario; nothing else.

**Riding, not this slice's:** backlog items 98 (`facts import` making a JSON store) and 99 (`repoOf` asking git
under test). `implementation.md`'s "once a read" at its lines 103 and 335 is superseded by the plan's amendment.

## Round 2, 2026-12-15, on `1692f24`: the sign-off stands

**Read:** `slice-003a3.reconciliation` at `1692f24` (cl-albo1 msg 321), merged into my branch as a fast-forward. Since
`bbc24aa`, only `help`'s two lines changed (cl-vk7's `7a3b85c`), with the plan's line and the reconciliation's.

- **The change asked, made:** `writes: … to every store the config names` and `reads: … from each, refused when
  they differ`. They're in `src/cli/sliceCli.ts`, `texts/usage.txt` and the README, and `dalbo help` prints them. No
  copy of the old words is left in `src`, the README or the features.
- **Its scenarios pass in all four sets:** ALL-05, ALL-06 and ALL-07, each printing the usage. cl-vk7 ran
  `pnpm check --force` at `7a3b85c`, exit 0; I didn't run it again for a two-line change.
- **E1 on a copy:** it stands, as planned. From now on it's run from an export, or the copy is asked for (cl-albo1
  msg 320).

## Round 3, 2026-12-15, on `e937bb1`: the sign-off stands

**Read:** `git diff 1692f24 e937bb1` (cl-ops1 msg 91). `9bd2fcb`, the reconciliation's merge, has `1692f24`'s tree.
`e937bb1` changes only the plan, `docs/dalbo/plans/slice-003a3-json-store.md`: the 14 Done when lines ticked, and a
story entry. Each tick names the proof I recorded, with the right commits: P1 and J3, E1's 179 facts, the plan paths
from `packages/dalbo` and from outside the repo, and IMPORT-01 to 03 skipped in the JSON set (item 98). The last line
says openly that the data pages, concepts' Store and `stores.md` are on `records`, uncommitted, for the next
checkpoint. No code changed, so nothing to run again.
