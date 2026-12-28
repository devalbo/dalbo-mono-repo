# slice-069: 21 known gaps, to measure the trial by

By cl-rv1, 2026-12-28. In `packages/shared-dalbo-folder` at `4beec8252c860eb8c8c70a0bd3c63f07f62e0a6b`, slice-057d as it was first handed to me: each of these was planted by hand, and no test of any kind failed. The cases that catch them came after, and are in `0ff50be1f8974c418d2aedc0a6e6beb6828fdc34`.

Which half each is in is by reading [Stryker's list of what it plants](https://stryker-mutator.io/docs/mutation-testing-elements/supported-mutators/), not by running it.

## Ten that Stryker should make, or one much like it in the same place

| The fault                                   | File, in `src/`         | Was                                            | Became                                                            |
| ------------------------------------------- | ----------------------- | ---------------------------------------------- | ----------------------------------------------------------------- |
| the queue is last first                     | `open/suiteStarting.ts` | `one.asked - other.asked`                      | `other.asked - one.asked`                                         |
| a dead one's file cleared though held       | `node/life.ts`          | `!isProcess(each.pid) && !isHeld(each.file)`   | `!isProcess(each.pid)`                                            |
| one that isn't ours to signal is no process | `node/life.ts`          | `return !NO_PROCESS.safeParse(error).success;` | `return false;`                                                   |
| what the watch ended is said though busy    | `open/changed.ts`       | `if (done.is === "done") watch.said();`        | `watch.said();`                                                   |
| a look doesn't keep it alive                | `open/watching.ts`      | `if (me !== null) life.keep(me);`              | nothing                                                           |
| seconds asked for twice                     | `open/openShared.ts`    | `if (set.has("seconds")) return;`              | nothing                                                           |
| a run has everybody's suites                | `node/rows.ts`          | `.filter((suite) => suite.run === run.id)`     | nothing                                                           |
| endedOf has other runs'                     | `node/rows.ts`          | `}).filter((suite) => suite.run === run);`     | `});`                                                             |
| when a file began is moved each time        | `open/progress.ts`      | `if (doing === undefined) return each;`        | `if (doing === undefined) return { ...each, doingSince: since };` |
| a worker with nothing has a time            | `open/progress.ts`      | `doingSince: doing === null ? null : since`    | `doingSince: since`                                               |

## Eleven that it doesn't make

It takes no single line out, changes no number, and makes a string empty where these change part of one.

| The fault                            | File, in `src/`         | Was                                                  | Became                            |
| ------------------------------------ | ----------------------- | ---------------------------------------------------- | --------------------------------- |
| the dead aren't cleared as it starts | `open/suiteStarting.ts` | `needs.life.clearDead();`                            | nothing                           |
| a suite of an ended run stays        | `node/changing.ts`      | `(select id from check_runs where endedAt is null)`  | `(select id from check_runs)`     |
| a newer format is written to         | `node/record.ts`        | `allowed(changing, places);`                         | nothing                           |
| endedOf last first                   | `node/rows.ts`          | `is not null order by asked`                         | `is not null order by asked desc` |
| a change's limit is one              | `node/onNode.ts`        | `workersInAllOf(settings(), availableParallelism())` | `1`                               |
| the seconds are ten                  | `node/thisProcess.ts`   | `A_SECOND_MS: Wait = 1000`                           | `A_SECOND_MS: Wait = 10_000`      |
| lines without whose they are         | `node/thisProcess.ts`   | `` `dalbo workers: ${words}\n` ``                    | `` `${words}\n` ``                |
| a worker's file isn't written        | `node/changing.ts`      | `on, doingSince, worker,`                            | `null, doingSince, worker,`       |
| the suite's own end keeps no how     | `node/changing.ts`      | `now, how, id,`                                      | `now, GONE, id,`                  |
| when it started isn't said rightly   | `open/suiteStarting.ts` | `startedAt: needs.now(), had`                        | `startedAt: suite.askedAt, had`   |
| asks as one that asked before        | `open/suiteStarting.ts` | `asked: change + 1`                                  | `asked: change`                   |
