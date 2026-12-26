# dalbo-shared-dalbo-folder

What this computer's projects share, in `~/.dalbo`: the one record of which test suites are running and how many workers each has, and the one interface to it (slice-031h2).

## The record, and the view of it

- **`shared.sqlite` is the record.** Whether a suite may start, and with how many workers, is decided from it alone. To see what's so now, read this one.
  From any terminal, who has which worker, for what, and the test file it's on:

  ```sh
  sqlite3 -cmd ".timeout 5000" ~/.dalbo/machine/shared.sqlite "select * from who_has_what"
  ```

  And its last change, its number and time:

  ```sh
  sqlite3 -cmd ".timeout 5000" ~/.dalbo/machine/shared.sqlite "select max(number), at from changes"
  ```

- **`shared.view.json` is a view of it, for people to open.** It's written after a change, as a run or a suite that starts or ends, and nothing is decided from it. `recordChange` in it says which change it shows, and when that was.
- **A suite's progress in the view is as of that change, and not as of now.** Progress by itself doesn't write the view, so a suite that's getting on well can show an old `progressAt` there.

## The heaviest suites leave room for the rest

**For the whole computer, every project's and every worktree's suites together, the heaviest have no more between them than the limit less 4** (slice-031h1): 9 of 13. So a short or middling suite starts while they run. Four at the least is theirs, where there are four: of 8 they have 4, of 6 they have 4, and of 4 or fewer they have all.

- **The heaviest are the suites whose tests usually take 200 seconds or more, and `pnpm stress` always.** A run left open to watch files isn't one, whatever its time.
- **Both are the computer's settings,** in `~/.dalbo/settings.json`, since each dalbo has to come to the same answer:

  ```json
  { "pool": { "coresPercent": 95, "keptFromHeaviest": 4, "heaviestFromSeconds": 200 } }
  ```

  With `keptFromHeaviest` at 0, nothing is kept. **Set `heaviestFromSeconds` well clear of any suite's own time,** or that suite is held one day and not the next. The 200 was set in December 2026 by these: the scenarios, 2,306 seconds and up, and `dalbo`'s integration tests, 361 to 442, are over it; the next down is `store-tests`' integration tests, 83 to 89.

- **It begins with a suite's second whole run on a computer.** A suite's usual time is kept in the record, in `usual_times`, one for each workspace, package and kind, from its last whole run that passed, in any worktree. One with no time kept isn't known to be heavy, so it may have every worker.
- **One of the heaviest that waits holds nobody back from what it can't have.** A suite that asks after it may start on the workers kept free.
- **A suite that isn't one of them starts on fewer than its least, where that's all that's kept free:** its patience over, on 3 with one run left open. With a limit of 5 what's kept is 1, so there a long suite may start on one worker, and it keeps what it starts with.
- **A number typed is never cut.** One typed for a heaviest suite that's more than they may have is refused, saying what's kept and by which setting.
- **A workspace with a limit of its own, `maxWorkersAllowed`, isn't kept room in by this:** its heaviest may have all of that limit, and its own shorter suites then wait.
- **A worktree whose dalbo is older than this isn't held to it.** It's never over the whole limit, and its heaviest may take the 4.
