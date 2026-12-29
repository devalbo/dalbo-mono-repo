# dalbo-shared-dalbo-folder

What this computer's projects share, in `~/.dalbo`: the one record of which test suites are running and how many workers each has, and the one interface to it (slice-031h2).

## The record, and the view of it

- **`shared.sqlite` is the record.** Whether a suite may start, and with how many workers, is decided from it alone. To see what's so now, read this one.
  Who has the workers now, and who's waiting, from any folder of the repo (slice-046f1):

  ```sh
  pnpm dalbo view checks
  ```

  It's told by `lookAtChecks` (`src/look/`), which opens the record to read alone, sees which locks are held, and reads the record again: a check
  whose process has gone without a word is `gone`, whatever its row says. It makes no file but SQLite's own `-shm` and `-wal`, no suite waits for it, and
  what it can't read is an answer of its own, never "nothing is running". For another package's tests, `checksOnDisk`, of its `shared-test`, makes a
  record under a home of their own.

- **When every suite fails, saying the record can't be read** (slice-031h6), from the main checkout:

  ```sh
  pnpm workers:reset
  ```

  It makes the record again. While any suite runs it refuses, and names each: wait for it, or have whoever started it end it. The new record starts
  empty: which suites ran before, and how long each kind usually takes, are in the old one, and the times are learnt again. The old record is kept in
  `~/.dalbo/machine/put-aside/`, to find what went wrong. Nothing deletes it: do that by hand once you have.

- **`shared.view.json` is a view of it, for people to open.** It's written after a change, as a run or a suite that starts or ends, and nothing is decided from it. `recordChange` in it says which change it shows, and when that was.
- **A suite's progress in the view is as of that change, and not as of now.** Progress by itself doesn't write the view, so a suite that's getting on well can show an old `progressAt` there.
