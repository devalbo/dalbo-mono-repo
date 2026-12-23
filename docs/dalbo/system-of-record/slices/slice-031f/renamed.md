# slice-031f: what the script renamed

By cl-vk7, 2026-12-23, for the hand-off (the contract, "What's renamed"). Made by the script that renamed them.

## IDs

30 IDs were used twice; `LABEL-06` was on two scenarios of one file, so 31 lines. `CLANKER-03`, the 31st, comes off.

| File                        | Was          | Is                | Scenario                                                                                                    |
| --------------------------- | ------------ | ----------------- | ----------------------------------------------------------------------------------------------------------- |
| `label-build.feature`       | `LABEL-01`   | `LABEL-BUILD-01`  | Scenario: a response by an agent the message is to, with its reason                                         |
| `label-build.feature`       | `LABEL-02`   | `LABEL-BUILD-02`  | Scenario: the run's reason, --because, kept apart from the label's                                          |
| `label-build.feature`       | `LABEL-03`   | `LABEL-BUILD-03`  | Scenario: one response an agent, a second refused, the same or another (R11)                                |
| `label-build.feature`       | `LABEL-04`   | `LABEL-BUILD-04`  | Scenario: the message's page, rendered again, says the response                                             |
| `label.feature`             | `LABEL-06`   | `LABEL-06a`       | Scenario Outline: refused: <case>                                                                           |
| `label.feature`             | `LABEL-06`   | `LABEL-06b`       | Scenario Outline: refused, in words of its own: <case>                                                      |
| `pages-render.feature`      | `PAGES-01`   | `PAGES-RENDER-01` | Scenario: every page current, after the writes that made them                                               |
| `pages-render.feature`      | `PAGES-02`   | `PAGES-RENDER-02` | Scenario: a page gone, written again                                                                        |
| `pages-render.feature`      | `PAGES-03`   | `PAGES-RENDER-03` | Scenario: a page an older template wrote, written as this one writes it                                     |
| `pages-render.feature`      | `PAGES-04`   | `PAGES-RENDER-04` | Scenario: a page kept by hand, left as it is                                                                |
| `pages-render.feature`      | `PAGES-05`   | `PAGES-RENDER-05` | Scenario: the boxes kept by hand beside a store with no slik rows, left alone                               |
| `pages-render.feature`      | `PAGES-06`   | `PAGES-RENDER-06` | Scenario: one page missing and one stale, each named, exit 1                                                |
| `pages-render.feature`      | `PAGES-07`   | `PAGES-RENDER-07` | Scenario: a store with no JSON store                                                                        |
| `poll.feature`              | `CLANKER-03` | taken off         | Scenario Outline: --self with DALBO_CLANKER empty<case>: CLANKER_REQUIRED, its advice naming both variables |
| `poll.feature`              | `CLANKER-03` | taken off         | Scenario: --self with DALBO_CLANKER not an agent's name: AGENT_INVALID, the same advice (answer 10)         |
| `secrets-scan-repo.feature` | `SCAN-11`    | `SCAN-REPO-11`    | Scenario: nothing a scanner would take                                                                      |
| `secrets-scan-repo.feature` | `SCAN-12`    | `SCAN-REPO-12`    | Scenario: a match devalbo has accepted                                                                      |
| `secrets-scan-repo.feature` | `SCAN-13`    | `SCAN-REPO-13`    | Scenario: an empty file and one gone, left out and counted                                                  |
| `secrets-scan-repo.feature` | `SCAN-14`    | `SCAN-REPO-14`    | Scenario: a match in a file whose name is outside ASCII                                                     |
| `secrets-scan-repo.feature` | `SCAN-15`    | `SCAN-REPO-15`    | Scenario: the accepted match changed, its row refused and the new one stopped on                            |
| `secrets-scan-repo.feature` | `SCAN-16`    | `SCAN-REPO-16`    | Scenario: git can't list the files                                                                          |
| `secrets-scan-repo.feature` | `SCAN-17`    | `SCAN-REPO-17`    | Scenario: the list isn't there                                                                              |
| `secrets-scan-repo.feature` | `SCAN-18`    | `SCAN-REPO-18`    | Scenario: nothing to read                                                                                   |
| `secrets-scan-repo.feature` | `SCAN-19`    | `SCAN-REPO-19`    | Scenario: a link to a folder and one to a file outside the repo, each read as its path                      |
| `secrets-scan-repo.feature` | `SCAN-20`    | `SCAN-REPO-20`    | Scenario: a link whose own target path has a secret's shape                                                 |
| `secrets-scan-repo.feature` | `SCAN-21`    | `SCAN-REPO-21`    | Scenario: a file under a folder that's become a link, gone as git sees it                                   |
| `secrets-scan-row.feature`  | `SCAN-01`    | `SCAN-ROW-01`     | Scenario: one match, one row to fill in                                                                     |
| `secrets-scan-row.feature`  | `SCAN-02`    | `SCAN-ROW-02`     | Scenario: two different matches, two rows                                                                   |
| `secrets-scan-row.feature`  | `SCAN-03`    | `SCAN-ROW-03`     | Scenario: a match accepted already, said by its row                                                         |
| `secrets-scan-row.feature`  | `SCAN-04`    | `SCAN-ROW-04`     | Scenario: nothing on the line the scan would stop on                                                        |
| `secrets-scan-row.feature`  | `SCAN-05`    | `SCAN-ROW-05`     | Scenario: a private key, never allowed                                                                      |
| `secrets-scan-row.feature`  | `SCAN-07`    | `SCAN-ROW-07`     | Scenario: a file that isn't there                                                                           |
| `secrets-scan-row.feature`  | `SCAN-08`    | `SCAN-ROW-08`     | Scenario: without the list                                                                                  |

`SCAN-06` in `secrets-scan-row.feature` keeps its name, being used once: its seven neighbours are `SCAN-ROW-…`.

## `@parity`'s 66

26 are `none`, 34 `sqlite-and-evolu`, and six `all-together`, since they set up the three themselves (cl-rv1/387). COPY-10, INIT-04 and INIT-05 are nearer another value, and stay so that they stay on their set. The 26 are the three files that say they open no store.

| File                        | ID before    | `store-setup`      | Scenario                                                                               |
| --------------------------- | ------------ | ------------------ | -------------------------------------------------------------------------------------- |
| `facts-copy.feature`        | `COPY-09`    | `all-together`     | Scenario: a fact in SQLite alone, copied to the other two                              |
| `commit-msg.feature`        | `MSG-01`     | `none`             | Scenario: a merge with its subject alone                                               |
| `commit-msg.feature`        | `MSG-02`     | `none`             | Scenario: a conflicted merge committed with --no-edit, git's conflict lines kept       |
| `commit-msg.feature`        | `MSG-03`     | `none`             | Scenario: a merge with a body of words                                                 |
| `commit-msg.feature`        | `MSG-06`     | `none`             | Scenario: a conflicted cherry-pick committed with --no-edit, git's conflict lines kept |
| `commit-msg.feature`        | `MSG-07`     | `none`             | Scenario: a revert with a body of words                                                |
| `commit-msg.feature`        | `MSG-04`     | `none`             | Scenario: a commit written in the editor, git's help lines in it                       |
| `commit-msg.feature`        | `MSG-05`     | `none`             | Scenario: git can't say                                                                |
| `secrets-scan-repo.feature` | `SCAN-11`    | `none`             | Scenario: nothing a scanner would take                                                 |
| `secrets-scan-repo.feature` | `SCAN-12`    | `none`             | Scenario: a match devalbo has accepted                                                 |
| `secrets-scan-repo.feature` | `SCAN-13`    | `none`             | Scenario: an empty file and one gone, left out and counted                             |
| `secrets-scan-repo.feature` | `SCAN-14`    | `none`             | Scenario: a match in a file whose name is outside ASCII                                |
| `secrets-scan-repo.feature` | `SCAN-15`    | `none`             | Scenario: the accepted match changed, its row refused and the new one stopped on       |
| `secrets-scan-repo.feature` | `SCAN-16`    | `none`             | Scenario: git can't list the files                                                     |
| `secrets-scan-repo.feature` | `SCAN-17`    | `none`             | Scenario: the list isn't there                                                         |
| `secrets-scan-repo.feature` | `SCAN-18`    | `none`             | Scenario: nothing to read                                                              |
| `secrets-scan-repo.feature` | `SCAN-19`    | `none`             | Scenario: a link to a folder and one to a file outside the repo, each read as its path |
| `secrets-scan-repo.feature` | `SCAN-20`    | `none`             | Scenario: a link whose own target path has a secret's shape                            |
| `secrets-scan-repo.feature` | `SCAN-21`    | `none`             | Scenario: a file under a folder that's become a link, gone as git sees it              |
| `secrets-scan-row.feature`  | `SCAN-01`    | `none`             | Scenario: one match, one row to fill in                                                |
| `secrets-scan-row.feature`  | `SCAN-02`    | `none`             | Scenario: two different matches, two rows                                              |
| `secrets-scan-row.feature`  | `SCAN-03`    | `none`             | Scenario: a match accepted already, said by its row                                    |
| `secrets-scan-row.feature`  | `SCAN-04`    | `none`             | Scenario: nothing on the line the scan would stop on                                   |
| `secrets-scan-row.feature`  | `SCAN-05`    | `none`             | Scenario: a private key, never allowed                                                 |
| `secrets-scan-row.feature`  | `SCAN-06`    | `none`             | Scenario: a test value's file, never allowed                                           |
| `secrets-scan-row.feature`  | `SCAN-07`    | `none`             | Scenario: a file that isn't there                                                      |
| `secrets-scan-row.feature`  | `SCAN-08`    | `none`             | Scenario: without the list                                                             |
| `common.feature`            | `ALL-19`     | `sqlite-and-evolu` | Scenario: the pair, unless DALBO_STORE picks one                                       |
| `common.feature`            | `ALL-18`     | `sqlite-and-evolu` | Scenario: the timings, each store's apart                                              |
| `common.feature`            | `ALL-15a`    | `sqlite-and-evolu` | Scenario: SQLite alone                                                                 |
| `common.feature`            | `ALL-15b`    | `sqlite-and-evolu` | Scenario: Evolu alone                                                                  |
| `common.feature`            | `ALL-17`     | `sqlite-and-evolu` | Scenario: --store given                                                                |
| `common.feature`            | `ALL-09a`    | `sqlite-and-evolu` | Scenario: Evolu refuses a write, and SQLite's is undone                                |
| `common.feature`            | `ALL-09d`    | `sqlite-and-evolu` | Scenario: run again, as Evolu's refusal says                                           |
| `common.feature`            | `ALL-09b`    | `sqlite-and-evolu` | Scenario: SQLite refuses a write                                                       |
| `common.feature`            | `ALL-09c`    | `sqlite-and-evolu` | Scenario: run again, as SQLite's refusal says                                          |
| `common.feature`            | `ALL-14`     | `sqlite-and-evolu` | Scenario Outline: refused while the stores differ: <case>                              |
| `common.feature`            | `ALL-14e`    | `sqlite-and-evolu` | Scenario: another author's gap, theirs to copy                                         |
| `common.feature`            | `ALL-14f`    | `sqlite-and-evolu` | Scenario: one fact under two authors                                                   |
| `common.feature`            | `ALL-14g`    | `sqlite-and-evolu` | Scenario: the stores started again                                                     |
| `common.feature`            | `ALL-24`     | `sqlite-and-evolu` | Scenario: a store its config names, lost                                               |
| `common.feature`            | `ALL-27`     | `sqlite-and-evolu` | Scenario: Evolu's folder lost, with its secrets                                        |
| `common.feature`            | `ALL-28`     | `sqlite-and-evolu` | Scenario: SQLite's file, not a database                                                |
| `facts-copy.feature`        | `COPY-02`    | `sqlite-and-evolu` | Scenario: a fact in Evolu alone, copied to SQLite                                      |
| `facts-copy.feature`        | `COPY-03a`   | `sqlite-and-evolu` | Scenario: the running author's fact in SQLite alone, copied to their Evolu database    |
| `facts-copy.feature`        | `COPY-03b`   | `sqlite-and-evolu` | Scenario: another author's fact in SQLite alone, copied by them                        |
| `facts-copy.feature`        | `COPY-06`    | `sqlite-and-evolu` | Scenario Outline: after a copy, every store lists the same: <store>                    |
| `facts-copy.feature`        | `COPY-08`    | `sqlite-and-evolu` | Scenario: SQLite's file lost, filled                                                   |
| `facts-copy.feature`        | `COPY-10`    | `sqlite-and-evolu` | Scenario: the JSON store added by hand, then filled                                    |
| `facts-copy.feature`        | `COPY-01`    | `sqlite-and-evolu` | Scenario: the stores agree                                                             |
| `facts-copy.feature`        | `COPY-04`    | `sqlite-and-evolu` | Scenario: another author's fact in SQLite alone                                        |
| `facts-copy.feature`        | `COPY-05`    | `sqlite-and-evolu` | Scenario: a fact with no author in SQLite alone                                        |
| `facts-copy.feature`        | `COPY-07`    | `sqlite-and-evolu` | Scenario: no author (ALL-01)                                                           |
| `facts-migrate.feature`     | `MIGRATE-02` | `sqlite-and-evolu` | Scenario: a store from a dalbo this one doesn't know                                   |
| `facts-migrate.feature`     | `MIGRATE-13` | `all-together`     | Scenario: the trio, refused, naming a run for each of its three stores                 |
| `facts-migrate.feature`     | `MIGRATE-14` | `all-together`     | Scenario: the trio's three runs, as the advice names them, each run in turn            |
| `facts-migrate.feature`     | `MIGRATE-05` | `sqlite-and-evolu` | Scenario: a store that's current                                                       |
| `facts-migrate.feature`     | `MIGRATE-06` | `all-together`     | Scenario: a JSON store a migration behind, brought up                                  |
| `facts-migrate.feature`     | `MIGRATE-07` | `all-together`     | Scenario Outline: an old row rewritten: <case>                                         |
| `facts-migrate.feature`     | `MIGRATE-12` | `all-together`     | Scenario: a JSON store holding a row of no kind any dalbo had, refused                 |
| `init.feature`              | `INIT-04`    | `sqlite-and-evolu` | Scenario: a JSON store, made at the root given, and used                               |
| `init.feature`              | `INIT-05`    | `sqlite-and-evolu` | Scenario: a JSON store with no root given                                              |
| `store-held.feature`        | `HELD-07c`   | `sqlite-and-evolu` | Scenario: the folder's lock held, on SQLite and Evolu together: a write goes on        |
| `store-held.feature`        | `HELD-09c`   | `sqlite-and-evolu` | Scenario: SQLite's file held, facts copy between SQLite and Evolu                      |
| `usage.feature`             | `USAGE-03`   | `sqlite-and-evolu` | Scenario: one agent's, by --agent                                                      |
| `usage.feature`             | `LOCKS-04`   | `sqlite-and-evolu` | Scenario: a write on SQLite and Evolu together takes SQLite's lock alone               |

## The 23 with no `slice`

They came in at `55890f59`, whose name has two slices, slice-003a1 and slice-003a2c, so the landing doesn't say which. Nothing refuses a scenario without one.

| File                    | ID           |
| ----------------------- | ------------ |
| `common.feature`        | `ALL-19`     |
| `common.feature`        | `ALL-09d`    |
| `common.feature`        | `ALL-20`     |
| `common.feature`        | `ALL-21`     |
| `common.feature`        | `ALL-23`     |
| `common.feature`        | `ALL-24`     |
| `common.feature`        | `ALL-25`     |
| `common.feature`        | `ALL-26`     |
| `common.feature`        | `ALL-27`     |
| `common.feature`        | `ALL-28`     |
| `facts-copy.feature`    | `COPY-08`    |
| `facts-migrate.feature` | `MIGRATE-01` |
| `facts-migrate.feature` | `MIGRATE-02` |
| `facts-migrate.feature` | `MIGRATE-04` |
| `facts-migrate.feature` | `MIGRATE-05` |
| `facts-migrate.feature` | `MIGRATE-06` |
| `facts-migrate.feature` | `MIGRATE-07` |
| `init.feature`          | `INIT-01`    |
| `init.feature`          | `INIT-02`    |
| `init.feature`          | `INIT-03`    |
| `slice-start.feature`   | `START-31a`  |
| `slice-start.feature`   | `START-31b`  |
| `slice-start.feature`   | `START-32`   |
