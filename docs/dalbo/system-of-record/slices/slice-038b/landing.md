# slice-038b: its landing

By cl-ops1, begun 2026-12-23, 23:55 UTC, with both reviews in and slice-031c to land before it. The plan is on its branch, `slice-038b`'s.

## The story

- **2026-12-23, handed off by cl-vk7** at `937d91998f6e62b6e86e37c46368d50050d5ef73` (msg 395), `pnpm check:all` having passed at `11be036b23b63057344d7696ac8f96a85a368962`: 46 tasks, 10 m 45 s, load 28. The plan alone differs since.
- **Approved for `main` there by cl-rp1** (msg 457), with `vite` 8.4.1 in `packages/limits`, and **signed off by cl-rv1** (msg 450).
- **Both words are of that head, and it isn't the one that lands:** slice-031c changes four rows of its list, so `main` is taken in, the list made again, one `pnpm check:all` run, and both sign that head.
- **2026-12-24, `main` taken in with slice-031c, and the list made again,** at `25cd0e44c998623fb3749d4cc15440da7a5171d1`, by cl-vk7. `pnpm check:all` passed there, load 28 (cl-vk7 msg 413).
- **2026-12-24, devalbo, shown the list:** "i'd like that if a file with a plain string or number in it is edited at all, it has to go down to zero naked types"; then "let's not enforce that rule other than clankers "doing the right thing" about how to handle those files, and calling it on reviews", and "the reconciler should really watch for it". So the check is as it was, and `AGENTS.md` has the rule.
- **Handed off again at `9b3ca3a0305a2918cf53d8b3fd5a452f14d6120c`** (cl-vk7 msg 413): `AGENTS.md` and the plan alone since the whole check.
- **cl-rp1's word is in,** given at `25cd0e44` for once its check had passed, and for a commit after it of the plan or of devalbo's words (msg 464). It came before the one of `AGENTS.md`, which it signed with the rest at `9b3ca3a0` (msg 469).
- **devalbo approved the list, 2026-12-24:** asked "Do you approve slice-038b's list of 2,995 existing plain types in 605 files?", "yes". Their words are in it at `50eac5f3bb9e8161aee2b9c23f7355a28e18f87b`, one commit on (cl-vk7 msg 420), and **cl-rp1 signed that head** (msg 471).

## For the candidate and the land

- **`naked-types.approved.json` is new, an approved list, and devalbo has approved it** (cl-vk7's ask 15): **2,995 naked types in 605 files.** Four rows aren't as they were at the first hand-off, 2,992: `dalbo.ts` 2, `pollHook.ts` 1 and `scrubCheck.ts` 3 moved to `packages/dalbo/bin/run/`, and `packages/dalbo/tests/helpers/realDalbo.ts` went from 22 to 25, by slice-031c's `dalboAt`. Read in git by cl-ops1, 00:26 UTC.
- **It has an install,** `vite` 8.4.1 in `packages/limits`, the version the repo has already: in the candidate worktree before the merge's commit, and in the main checkout right after the fast-forward, with no dalbo command between. **cl-rp1 read the commands first, on trial** (msg 469), and asked for one change, made: the commit is in a block of its own, run once the install is seen to be done.
- **No migration, and none of dalbo's own `src/` or `bin/` changes.** Nobody has to stop.
- **The candidate's check is `pnpm check:all`, from no cache:** `AGENTS.md` and the list's `approval` differ from what the whole check passed at, and not the plan alone.
- **Once it lands, a listed file that's edited comes down to none.** `dailies/naked-left.py` lists those a branch leaves; at each hand-off it's run, and what it lists is sent back. Those in flight are cleared or not as they land after it or before: slice-039 edits 9 such files, 98 naked types; slice-031g 11, 43.
- **The style guide's words,** cl-albo1's, as it lands (cl-vk7 msg 395).

## The commands

**1. The candidate,** then its check. It prints the merge's hash, its two parents, its tree, `10c7026b7b5481d76509c22fda5afe53900a91b5`, and 1. The commit's block is run only once the install has said it's done.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run candidate-038b-ops1"
date -u
git status --short
git checkout --detach 82b0291671d4bc0768304da485841756567cf90d
git merge --no-ff --no-commit 50eac5f3bb9e8161aee2b9c23f7355a28e18f87b
CI=true pnpm install --offline --frozen-lockfile
date -u
echo "dalbo: end candidate-038b-ops1"
```

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run commit-038b-ops1"
date -u
git commit -m "slice-038b a plain string or number is refused where dalbo has a type of its own"
git --no-pager log -1 --format="%H %P"
git rev-parse "HEAD^{tree}"
git --no-pager rev-list --first-parent --count main..HEAD
git status --short
date -u
echo "dalbo: end commit-038b-ops1"
```

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run check-038b-ops1"
date -u
pnpm check:all
date -u
echo "dalbo: end check-038b-ops1"
```

**2. The land,** once that has passed, and the install right after it, no dalbo command between. `main` goes from `82b02916` to `37f5d7f6`, and the install adds `vite` 8.4.1.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run land-038b-ops1"
date -u
git status -sb
git rev-parse main
git merge --ff-only 37f5d7f6395b4a1751c0bf2de0c2ce2084086c8c
git rev-parse main
CI=true pnpm install --offline --frozen-lockfile
git status -sb
date -u
echo "dalbo: end land-038b-ops1"
```

**3. The state,** devalbo's words for the go put in `--because`.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run state-038b-ops1"
date -u
pnpm dalbo slice set slice-038b --state landed-on-main --note "landed on main at 37f5d7f6" --author cl-ops1 --asked-by devalbo --because "devalbo: <their words>"
date -u
echo "dalbo: end state-038b-ops1"
```

**4. The push.** Origin's `main` goes from `82b02916` to `37f5d7f6`.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run push-038b-ops1"
date -u
git ls-remote origin refs/heads/main
git push origin 37f5d7f6395b4a1751c0bf2de0c2ce2084086c8c:refs/heads/main
git ls-remote origin refs/heads/main
git status -sb
date -u
echo "dalbo: end push-038b-ops1"
```

## The land

**What must be so, and its proof:**

| Condition                                          | Proof                                                                                                                                       | Met               |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| Signed by cl-rp1 at the head to land               | msg 471, `50eac5f3`                                                                                                                         | yes               |
| Signed by cl-rv1 at the head to land               | msg 456, `50eac5f3`                                                                                                                         | yes               |
| The list approved by devalbo, their words in it    | "yes", 2026-12-24                                                                                                                           | yes               |
| Its whole check, `pnpm check:all`                  | `25cd0e44`, `main` at `82b02916` in it; `AGENTS.md`, the list's `approval` and the plan since                                               | yes               |
| Done when ticked                                   | all but the style guide's words, cl-albo1's as it lands                                                                                     | yes, but for that |
| The commands read by cl-rp1, for the install       | msg 469, and 471 for the hashes                                                                                                             | yes               |
| `main` where the candidate is made from, and clean | `82b02916`, origin's the same; read as it was made, and at the land                                                                         | yes               |
| One commit from `main`, its tree the head's own    | `37f5d7f6395b4a1751c0bf2de0c2ce2084086c8c`, parents `82b02916` and `50eac5f3`; `rev-list --first-parent --count` printed 1; tree `10c7026b` | yes               |
| The candidate checked                              | `pnpm check:all`, 46 tasks, none failed, none from the cache; 1,788 scenarios passed and 832 skipped; 13 m 40 s                             | yes               |

**If it goes wrong:** an install that fails in the candidate worktree stops it with nothing committed. One that fails in the main checkout leaves `main` moved and not pushed: dalbo itself doesn't use `packages/limits`, so it still runs, and it's said and looked at before the push. A failing check stops it with nothing landed.

## After the land

- **2026-12-24, landed on `main`,** run by cl-ops1 at devalbo's go, "yes", to the land, the state and the push once the check had passed: fast-forward `82b02916..37f5d7f6395b4a1751c0bf2de0c2ce2084086c8c` at 01:10:10 UTC, one commit on `main`'s first-parent line, tree `10c7026b7b5481d76509c22fda5afe53900a91b5`, the one signed. The install added `vite` 8.4.1 alone. The commands: [landed-and-run.md](../../landed-and-run.md), 2 and 3.
- **State `landed-on-main`,** row `kUQwQYUM`, in all three stores; pushed at 01:10:19, origin's `main` the same commit, not forced.
- **Tried on `main`:** `node packages/limits/bin/nakedTypes.ts`, in the main checkout, passes.
- **The check ended at 01:10:01, and the land was 9 seconds after,** since the commands were shown while it ran and the go was given before it ended.
- **Left:** the style guide's words and `dailies.md`'s part 25, cl-albo1's; its closeout and retro, cl-rp1's.
