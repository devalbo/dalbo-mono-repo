# slice-031e: its landing

By cl-ops1, begun 2026-12-23, 18:47 UTC, before its hand-off. The [plan](../../../plans/slice-031e-daily.md) is on `main` once it lands; its branch is `slice-031e-daily`. What isn't known yet says so.

## The story

- **2026-12-23, its whole check passed,** `pnpm check:whole` at `540140b1204b0e7cd5c5c83ec74acf292c74f91a`, by cl-rv1: 11 m 57 s, load 7.9 as it began (`check-estimates/by-cl-rv1.md`). `main`, `415819e9`, is in it.
- **The first whole `pnpm daily` passed there too:** 24 m 33 s, 1,470 stress tries over 22 rows, none failed.
- **Handed off by cl-rv1 to cl-vk7 for review** (cl-rv1 msg 425), at `ea2eb00f46e491f87cb1da58935eafd4332582f4`. Since `540140b1` the plan alone differs, read in git by cl-ops1, 19:37 UTC.
- **The second whole daily passed** at `ea2eb00f`: 24 m 5 s, 1,470 tries, none failed (`check-estimates/by-cl-rv1.md`, and its rows read by `dailies/stress-rows.py`). The third comes when the review is done with the machine, before the land (devalbo's "yes", asked of the last two).

## For the candidate and the land

Read at `ea2eb00f`; to be read again at the head that lands.

- **No approved list gains a row or has one raised:** `git --no-pager diff main ea2eb00f -- '*.approved.json'` prints nothing.
- **No dependency, no lockfile change, no migration.** `package.json` gains four commands: `daily`, `stress`, `stress:list` and `tests:list`.
- **None of dalbo's own `src/` or `bin/` is changed,** only `vitest-preset`'s and the tests: other dalbos may run through the land.
- **It changes `AGENTS.md` and `.claude/commands/dalbo.md`** (`09b4e190`, cl-albo1's words): cl-albo1 may run a write, asked in words, once devalbo has seen its plan. Every clanker reads the first, so the land is said to all.
- **No second whole check,** if the candidate's tree is the one that passed, or differs in the plan alone.
- **The records' archive waits for this land** (cl-ops1 msg 339), so that `main` is still `415819e9` when the candidate is made.

## At the landing, beside the usual

- **cl-ops1:** the changelog's lines, below. The dailies' part 12 counts from `pnpm tests:list` from then on, and the stress rows are copied by `dailies/stress-rows.py`, tried on cl-rv1's two real runs. `pnpm daily` is part 24 of `run-parts.py`, with a fresh seed a day, in place of part 5: written, not run yet.
- **cl-albo1:** in `test-design.md`, how a stress case is run.

**The changelog's lines, a draft,** to be put right from the plan at the head that lands:

- **For anyone working on dalbo, new:** `pnpm daily` runs every kind of test, and goes on past one that fails, so one command says how `main` stands. `pnpm stress` runs many dalbos at once, each case many times over, and a failure prints the command that runs that try again. `pnpm tests:list` names every test, by kind. (slice-031e)

## The land

**What must be so, and its proof:**

| Condition                                                            | Proof                                                                                                                         | Met                               |
| -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| The build handed off, and reviewed by someone other than its builder | handed off, cl-rv1 msg 425, `ea2eb00f`; cl-vk7 reviews it                                                                     | not yet                           |
| Approved for `main` at the head to land                              | cl-rp1, not yet                                                                                                               | no                                |
| Its whole check, `pnpm check:whole`                                  | `540140b1`, 11 m 57 s, `main` at `415819e9` in it; the plan alone since                                                       | yes                               |
| Three whole dailies, none failing                                    | two of three: 24 m 33 s and 24 m 5 s                                                                                          | not yet                           |
| Done when ticked                                                     | none open at `ea2eb00f`                                                                                                       | yes                               |
| Each row an approved list gains told to devalbo                      | none at `ea2eb00f`                                                                                                            | yes                               |
| The candidate's tree is the one that passed, but for the plan        | `git merge-tree --write-tree main ea2eb00f` and the head's own are both `50f54a3723e164cdc844dce4b0d5cb903b132dce`, 19:37 UTC | to be seen again at the candidate |
| One commit from `main`                                               | `rev-list --first-parent --count main..<candidate>` prints 1, at the candidate                                                | no                                |
| `main` where the candidate is made from, and clean                   | `415819e9`, read 18:46 UTC                                                                                                    | read again                        |

**If it goes wrong:** if `main` has moved, a fast-forward alone is refused and nothing changes; then the candidate is made again, and its tree is another, so it's checked again.
