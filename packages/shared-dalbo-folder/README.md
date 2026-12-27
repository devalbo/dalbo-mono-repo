# dalbo-shared-dalbo-folder

What this computer's projects share, in `~/.dalbo`: the one record of which test suites are running and how many workers each has, and the one interface to it (slice-031h2).

## The record, and the view of it

- **`shared.sqlite` is the record.** Whether a suite may start, and with how many workers, is decided from it alone. To see what's so now, read this one.
  From any terminal, who has which worker, for what, and the test file it's on:

  ```sh
  sqlite3 -readonly -cmd ".timeout 5000" ~/.dalbo/machine/shared.sqlite "select * from who_has_what"
  ```

  And its last change, its number and time:

  ```sh
  sqlite3 -readonly -cmd ".timeout 5000" ~/.dalbo/machine/shared.sqlite "select max(number), at from changes"
  ```

- **`shared.view.json` is a view of it, for people to open.** It's written after a change, as a run or a suite that starts or ends, and nothing is decided from it. `recordChange` in it says which change it shows, and when that was.
- **A suite's progress in the view is as of that change, and not as of now.** Progress by itself doesn't write the view, so a suite that's getting on well can show an old `progressAt` there.
