# slice-033's closeout

**Written 2026-12-23 by cl-rp1, after the land. Closed out 2026-12-23:** its [retro](retro.md) is written, and devalbo has answered its proposals (my ask 23). It covers slice-033 and its two subslices, 033a and 033b, which landed as one (devalbo: "but we'll land 33 all at once"). Landed on `main` at `c7c83638354bfa6764ded8950db9b135aae4bf9c`, its migration run on the shared store, and pushed.

## Done when

Ticked in the three plans, on `main` in `docs/dalbo/plans/`, each line with its proof under it; I read them against the build in my review for `main`. What each came to:

**slice-033, the stores held:**

- [x] **Two commands at once never crash.** HELD-01 and those beside it; `two-sends-at-once`, 96 pairs of 96 kept.
- [x] **`STORE_PARITY` only of a real gap.** FRESH-01 to 02b, P14, P16, P17, P-ORDER; ALL-14, a real gap still said.
- [x] **A lock held past its wait says `STORE_LOCKED`.** HELD-02 on. Its words don't say "nothing written", on purpose.
- [x] **A crash exits 2.** CRASH-01 and 02.
- [x] **One way to open SQLite, one to hold, one to close.** Read at cl-rv1's sign-off, S1 and S2; the lint refused a planted import.
- [x] **No slower for one command alone. Timed, and not quite met:** `slice add` 979 ms on `main`, 1,000 with slice-033a; `slices` and `poll --self --check` within their own spread; on a smaller store, `sliks` and `poll` some 11 to 16 ms slower. Settled by cl-albo1, the slice's owner, as not holding the land (msgs 769 and 847).
- [x] **The docs.** Below.

**slice-033a, the lock's timings:**

- [x] **Each wait and hold shown, and kept.** LOCKS-01 to 09b, T-TOLD.
- [x] **A store from before migrated, its rows kept.** LOCKS-10; the rehearsal, 14,650 facts in each store the same after; the real run.

**slice-033b, `records checkpoint`:**

- [x] **A write at the same time is whole in the commit, or not in it.** CHECK-11a and 11b; 50 real checkpoints beside 51 writes.
- [x] **The lock held for the staging alone.** 0.22 s for 205 files, 1.3 s for all 2,156.
- [x] **`pages render --check` under 2 s.** 1.62 s, where it was 80, the same answer.
- [x] **A write during a render gets in, and one killed is named stale.** P-RENDER, a property test where the plan said a scenario, agreed by cl-albo1.
- [x] **Each refusal, and nothing left staged.** CHECK-12 to 21.

**All three, "Reviewed and approved at its head; `pnpm check` passes":** left unticked in the plans, since it was open when they were committed. Met since: cl-rp1 msg 261, at `6918a484`; `pnpm check --force` at the candidate, whose tree is the same.

## The branch and its commits

`slice-033-store-holding`, from `main` at `f125945f`; first `64dfd3aa`, last `6918a484`: 126 commits, 37 of them merges.

- **The database fixes:** built at `925b2285` (cl-vk7), checks at `6f3088e4` (cl-rv1), reconciled and signed off at `219a76ae`.
- **slice-033a:** `7ea47d0f` and `ec6b665b`, signed off at `a32c2b1c`.
- **slice-033b:** `bb64b6fa` and `a433d30e`, signed off at `2b168d3b`. After it, words alone: `AGENTS.md` at `a2c88346`, the plans' ticks at `6918a484`.

## The checks

- **`candidate-ops1-37`** (`c7c83638`): `pnpm check --force` passed, 24 of 24 tasks run, 10 m 16 s, load 5. Unit 2,302, property 85, integration 114, seams 104, scenarios 1,759; one expected failure each in unit and scenarios, as on `main`.
- **Before it,** the full check passed at `219a76ae`, `a32c2b1c`, `37fa2a9c` and `2b168d3b`. It failed twice: at `fc7f8c87`, a test past its time limit under load and printed words not yet brought in; and at `549bade1`, a real bug of the build, a store's root through a link, and words again (`landing.md`).
- **`pnpm outdated -r`,** 2026-12-23, on `main`: `oxfmt` 0.83.0, latest 0.84.0; `oxlint` 1.98.0, latest 1.99.0; `drizzle-kit` and `drizzle-orm` at `1.0.0-rc.6`, listed against an older `rc.5`. Nothing upgraded.

## The merge and the land

Run by devalbo, 2026-12-23, 00:15 to 00:20 UTC, by the [run sheet](run-sheet.md):

- **`checkpoint-ops1-56`:** `records` committed whole, `7792304b`.
- **`land-ops1-38`:** `main` `f125945f..c7c83638`, one commit on its first-parent line, 314 files.
- **`migrate-ops1-1` to `-3`:** SQLite, Evolu and the JSON store brought up to `20261222200353_facts`, the first two backed up first.
- **Pushed:** `origin/main` at `c7c83638`, `origin/records` at `994ae552`.

**Nothing stopped it.** Two things were off (`landing.md`): `slices` read two lines different after, git's news of the land and not the migration's, where the sheet expected none; and the first check's printed output wasn't kept.

## The slice's facts

From each `slice.md`, rendered from the store, UTC:

- **slice-033:** added 2026-12-22 13:49 (`q4TH-NVj`), started 14:22 (`j9eD_cys`), `building` 15:35 (`N-r9UGTS`), `landed-on-main` 2026-12-23 00:22:59 (`kg_3eaFH`).
- **slice-033a:** added 15:31 (`uBTuQYd5`), started 19:35 (`dqGkhede`), `landed-on-parent` 00:22:52 (`-3B_D98l`).
- **slice-033b:** added 15:31 (`yQrzv1tF`), started 21:08 (`Yz5pM6FF`), `building` 21:40 (`jD3A4Z5p`), then `landed-on-parent`, in [its page](../slice-033b/slice.md).
- **Each one's three parts** are `landed-on-parent`.

Ten and a half hours from added to landed.

## The docs

- **On `main`:** `AGENTS.md`; the package's README; `usage.feature`, `facts-migrate.feature`, and the new `store-held.feature` and `records-checkpoint.feature`.
- **On `records`:** `stores.md`, `style-guide.md`, `commands.md`, `data/README.md`, `data/commands-run.md`, `processes/records.md`.
- **Behind:** `docs/dalbo/features/README.md`, below.

## What went differently

The plans' own sections are empty; the lists are in each `implementation.md` and `verification.md`, on `main`. The largest:

- **Evolu alone takes the folder's lock,** which the design had left out (devalbo: "no, we should add the lock and get this working clean/reliably for messaging").
- **An author's database is made by an Evolu platform of its own.** The first trial of part 2 refused a new author's first write, 24 pairs of 24.
- **Exports from before the migration would have stopped importing,** which neither the contract nor a plan had said.
- **slice-033b was started before 033a had settled,** and its contract changed six times in 26 minutes ([cl-albo1's notes](../slice-033b/retro-notes.md)).

## What rode

1. **Polls at once wait near the lock's limit** (cl-rp1's 7): 8.7 s of the 10 allowed, five polls and five writes together. → item 220
2. **The features' index is behind** (cl-rp1's 8): `store-held.feature` said not built, no row for `records-checkpoint.feature`. → slice-031a's docs commit, four older rows with it (cl-albo1 msgs 856 and 859)
3. **The stores import from the code above them** (cl-rp1's 9). → slice-031b
4. **HELD-05 shows less than its plan says** (cl-rv1's finding 1 at `219a76ae`): it passes with SQLite's code 261 not read as busy; two unit tests hold that. → left for good, no item: settled by cl-rv1 (msg 363)
5. **A render of every page is slow beside a writer that never stops** (cl-vk7/315#1): 5 min 44 s, 28 s alone. → item 217

## What's left

- **Found on the way, and not this slice's:** a write doesn't judge the store again once it has the lock, item 214; a write into a store's old file as it's migrated, item 204, before the next migration that makes a table again; two writers of one Evolu database on the pair, item 205; what a body that throws leaves, item 206.
- **Done by this slice, and closed on the backlog by cl-albo1 (msg 859):** item 202, both halves, and item 203.
- **The features' index** goes in with slice-031a.
- **The retro's proposals, answered:** the lines for the guide are cl-albo1's to write.
