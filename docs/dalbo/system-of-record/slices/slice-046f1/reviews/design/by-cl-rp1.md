# slice-046f1's first draft, by cl-rp1, who builds it

Read 2026-12-28 (UTC): the plan at blob `05d27bc0953cc5fe653d8794243b27fd07f5c5e5`, the contract at `4ec0e41897cc1a9d502450501efd3d2193b02ac7`, the scenarios at `506dfe94c1f17cc5f4ff808d317c797551584e75`; against `main` at `aad5fc588e207c71515ced862a13fecf5e815d2d` and slice-003a4 at `a0c08642e6d1f5799fa65e0b9e446b83ef4d86ed`. As its builder, so this is what I'd need settled, and no review of my own work to come.

**It answers what I asked 80 times.** The locks and not the record alone, a look of its own, and the run's own lock are right: a check's own row stays between its suites, so a script needn't look three times over, as mine did.

## To be put right

1. **Certain, scenarios: the ids are taken.** slice-003a4's features have `CHECKS-01` to `CHECKS-20`, and it lands first. Another prefix, as `CHECKS-NOW-01`.
2. **Certain, design: a check that ends well while I look can be shown as `gone`.** The record is read, the suite ends and lets go, then its lock is looked at: open in the one, not held in the other, which is what `gone` means. The other order is worse, since one that starts between the two would be gone. So: the record first, then the locks, then the record again; `gone` is only what's still open the second time. The case for it goes with "Two at once".
3. **Certain, plan: "the files of `~/.dalbo` are the same after a look" can't be kept.** The record is in WAL mode. Tried on Node 26.15.1 with a made-up file its writer had closed: a read-only connection makes `-shm` and `-wal` beside it, and leaves both when it closes. The next writer to close takes them away. Say that the record's rows and last change are the same, and that SQLite's own two files may be there. A computer with no record is still left as it was, since nothing is opened.
4. **Certain, contract: "One with no worker yet is waiting" isn't so.** A `pnpm check` has a row from its start, and no suite while its static checks run. It's running, with 0 workers, and waits for none. Waiting is by its suites, as Design 5 has it. A scenario for it: `WORKERS 0`, `WAITING -`.
5. **Certain, scenarios: `CHECKS-02` needs git.** The row of a suite by itself has no branch, so its slice comes from git, and no test runs git. How `view conflicts`' scenarios are told a branch may do; the plan should say which way.
6. **Likely, design: a lock that can't be looked at counts as gone.** `isHeld` gives false for any error but busy. For tidying that's safe, as the process is looked at too. Here it would say that nothing runs, and exit 0, and a script would go ahead. A file that isn't there any more is nobody's; any other error is unable, 2.
7. **Likely, scenarios: two refusals have no words.** A record closed by a newer dalbo, and a row that can't be read, are throws in the contract. In a command each needs its code, its exit 2, and what's printed.

## Questions

8. **Can a check with no slice be waited for?** A candidate is on `candidate/main/…`, and a reviewer's folder is on no branch. I wait for a candidate most of all. I'd let what's typed be whatever the SLICE column shows, so its folder's name does. If not, `--exit-code` alone waits for every check, which is too many.
9. **A slice typed wrong gives 0,** as one with no check does, and a script goes ahead. With no store opened dalbo can't know better, so the help should say it. I'd still refuse what's no slice's id and no folder's name.

**0 for "hasn't begun" is all right for me:** I've only ever waited for a check that I'd seen.

## For the build, and nothing to settle

- **What it adds to every command's start:** the package takes 18 to 57 ms to load, three times tried on a busy computer, beyond what dalbo loads already. I'll load it when the view asks and not before, if the lint has it so, and say the times at the hand-off.
- **SINCE** is said as `view clankers` says it: `12 min`, `3 h 5 min`.

## The second draft, 2026-12-28: signed off

Plan `3b062d74aa941cfa544add7caa78ed285a55a7f6`, contract `16b0af67299f0c2e28e641d76563675beccdd86e`, scenarios `b364eafec6d699b4bcdb5cbd20b97f5d36aa39bb`. My seven findings are in, and both questions are answered. I build this slice, so its build is cl-albo1's to review.

One thing isn't said, and doesn't hold it: a name typed where the computer has no record at all. I'd refuse it, `CHECK_NOT_KNOWN`, as any name that isn't there.
