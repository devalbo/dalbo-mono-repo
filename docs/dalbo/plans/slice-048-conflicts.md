# slice-048: which branches in flight conflict with main, as it is now

Branch `slice-048-conflicts`. Decided by devalbo.

Affects: `packages/dalbo`: `src/pages/views/`, `src/commits/`, then the catalog; the README; the guide's `commands.md` and `processes/merging.md`

**State: drafted** 2026-12-24 (UTC) by cl-rp1, once, on devalbo's word; owned by cl-albo1, who has read it and taken it over. **Approved** the same day by devalbo, to be cut to `main` alone: "yes, let's just start with comparing candidate branches against main as is at command time". **cl-rp1 doesn't review it.** Needs nothing first. slice-046g shows what it finds, and slice-003c's first part uses its tried merges.

## Why this slice

A conflict is found when a candidate is built, which is the latest it can be, or when somebody tries each pair by hand. On 2026-12-24 slice-043 and slice-023e1 conflicted in eight files. Both heads were there at 14:35 UTC, and slice-023e's candidate was made at 14:54.

## Interview

- devalbo, 2026-12-24, through cl-ops1/617: "pull it out into its own slice and link to dalbo view landing slice".
- devalbo, 2026-12-24, of what's done with one: "anytime a change to main causes a merge conflict, those should be resolved quickly".
- devalbo, 2026-12-24, asked whether cl-rp1 may draft this plan, once: "yes, then send to albo1".
- devalbo, 2026-12-24, shown it with branches tried on each other: "does this mean it expects a landing order?"; then "yes, let's just start with comparing candidate branches against main as is at command time".

## Goal

```text
$ dalbo view conflicts
On main at ee0aea6f.

SLICE       HEAD      CONFLICTS
slice-023e  9f2c11d0  8 files
slice-044   789b2853  -

slice-023e:
  naked-types.approved.json
  packages/dalbo/src/adapters/folderPorts.ts
  packages/facts/src/stores/storeWhere.ts
  …

Merging with no conflict isn't working together: the candidate's check shows that. Work not committed isn't seen.
```

The rows and hashes there are made up.

## Done when

- [ ] A branch that conflicts with `main` is named, with each file, and one that doesn't says so: scenario CONF-01.
- [ ] Slices typed are tried, and no others; with none typed, every slice that's building, the first started first: CONF-02 and 03.
- [ ] A branch that isn't here, and a slice building with no start kept, each say so, and neither is shown as having no conflict: CONF-04 and 05.
- [ ] A slice dalbo doesn't have is refused, `SLICE_NOT_FOUND`: CONF-06.
- [ ] git failing is never read as a conflict, nor as none: a unit test, over each way git ends.
- [ ] On the real repo it gives slice-043's eight files, tried on slice-023e1's commit in `main`'s place, and leaves the branches, the index and every worktree as they were: by hand, in Validation.

## Design and contracts

The contract is [conflicts.contract.ts](conflicts.contract.ts), its examples beside it.

1. **It's a view, `dalbo view conflicts`.** One question, answered and nothing changed. It ends 0 with conflicts or without: they're the answer, not a failure. **The name** goes by the rule devalbo settled the same day, through cl-ops1/651: `view` and a plural noun is what's so now. It has no `log`, since nothing is kept.
2. **Each branch is tried on `main` as it is when it's asked, and on nothing else** (devalbo, 2026-12-24: "yes, let's just start with comparing candidate branches against main as is at command time"), by `git merge-tree --write-tree`. `main`'s commit is read once, so every row is of the same one.
3. **No order is asked for or worked out,** since none is needed: each branch is tried by itself. With none typed it's every slice that's `building`; a slice stays so in the rows till it lands, signed or not, so none that's waiting is missed.
4. **What that leaves out: two branches that conflict with each other.** Each is clean on `main` till the first lands, and the other shows at the next look. Tried by hand on 2026-12-24, 17:26 UTC: slices 045b and 044 are each clean, and conflict with each other in four files. Tried in pairs, or in an order typed, is for after this, once it's missed (backlog item 299).
5. **Names are made into commits first.** Tried: git ends 1 for a branch that isn't there, the same as for a conflict. So a branch's head is asked first, and `merge-tree` is only given commits. An end of 1 with nothing printed is thrown too.
6. **Files are read by `-z --name-only --no-messages`,** so one with an accent or a space comes as it is.
7. **git keeps the objects it makes in trying.** No branch, index or folder is touched, but a try's merged files go into git's own store, loose, till git clears them. 8 tries made 39. The other way, a throwaway object folder, needs a folder made and removed at each run; it isn't worth that for a few small files.
8. **git is behind a port of its own, `TriedMerges`,** in `src/commits/`, as the checkpoint's is. `Code` isn't widened, since slice-003c takes this port as it is.
9. **What finds the conflicts knows nothing of the view** (devalbo, 2026-12-24: "if we're doing this right, the logic from the merge conflict detector can be used as is in a merge order figurer outer/optimizer in future slices"). `ConflictsOf` gives data, and is in `src/commits/` with its port; `ConflictsPrinted` alone is the view's, in `src/pages/views/`. Whatever else needs the answer takes it as it is.
10. **It answers for the moment it's asked.** Every line has the commit it was tried at. Run again after each land, by cl-ops1, as is done by hand now; `--watch` (slice-046a) does the rest once it's there. Nothing is kept.

**What it can't find,** said under the table and in the guide: two changes that merge and break each other, which is the candidate's check; and work not committed.

**What it changes:** `dalbo/pages/views`, `dalbo/commits` and the catalog. **What that reaches:** `dalbo view`'s list of views, and its scenario. **What it crosses:** slices 046b and 046c, which each add a view to the same list, `viewNameSchema` and the catalog. Whichever lands second adds its line beside.

## Implementation steps

1. The catalog's entry and the scenarios, in `view-conflicts.feature`, written by someone other than the builder. git is stood in for: no test runs a real one.
2. `TriedMerges`, with a unit test for each way git ends.
3. The tries, and the words, with their unit tests.
4. The command, and `view`'s list.
5. The docs, in the same commit: `commands.md`; `merging.md` section 3, where cl-ops1 tries each by hand, names the command; the README.

## Validation

`pnpm check`, with CONF-01 to 06. Then by hand, once, since no test runs a real git:

- `merge-tree` by the port's own words on `c6472c53` and `d28d6742` gives the eight files, and on `7a08dcd5` and `d28d6742` none.
- The command on the real repo. `git status` in the main checkout, and the branches' heads, are the same before and after.

## Timings

One: the command typed at a terminal, beside `view roadmap`, about 1.3 s on 2026-12-24. A try took 0.014 s that day, and there's one a branch.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

- **An end of 1 with a tree and no file is thrown too,** and one of 0 with files (cl-rv1, building): neither says what a conflict is, so neither may read as none.
- **A slice typed twice is tried once,** and one typed that was never started says `no start kept`, as one that's building does.
- **The store is closed before git is asked,** so nobody waits for it while the branches are tried.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 (UTC):** drafted by cl-rp1, from cl-ops1/617, after the branches of the day were tried by hand.
- **2026-12-24 (UTC):** read by cl-albo1: the name and the default order settled, the contract check passed.
- **2026-12-24 (UTC):** a yes from cl-rv1 and cl-ops1 to the first version, with pairs in an order; approved by devalbo cut to `main` alone.
- **2026-12-24 (UTC):** agreed so by cl-rv1 (607) and cl-ops1 (666), and by cl-vk7 (505) before the cut; their words are in.
- **2026-12-24 (UTC):** `main` merged in at `267916e6`, the contract check passed again (cl-rv1).
- **2026-12-24 (UTC):** steps 2 to 4 built by cl-rv1. The port on this repo's own commits gave the eight files for `c6472c53` and `d28d6742`, none for `7a08dcd5` and `d28d6742`, and left every branch where it was. Ten faults planted in it, ten caught.
- **Next:** step 1's scenarios, by cl-vk7, read by cl-rp1; then step 5's pages on `records`, and the command by hand on this repo.
