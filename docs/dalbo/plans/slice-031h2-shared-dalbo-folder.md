# slice-031h2: one package and one record for what this computer's projects share

Branch `slice-031h2-shared-dalbo-folder`. Decided by devalbo.

Affects: a new `packages/shared-dalbo-folder`; `packages/vitest-preset`: `src/pool/` goes; `packages/limits`' `PACKAGE_RULES`; the root's `oxlint.config.ts`; `packages/dalbo`'s stress run; the root's `package.json` scripts; the README, `AGENTS.md`

**State: approved** by devalbo, 2026-12-24 (UTC), the seventh version with what rode with it: "yes", walked through it by an example and asked of it with the five changes that will be felt. By cl-albo1. A subslice of slice-031h. **It goes before slice-031h1,** which is built on it.

## Why this slice

The pool's code says of itself that three suites retaking a dead slot at one moment can be one worker over. That's a design that lets it happen, said in a comment. It comes from keeping who has what in 13 files, each changed in several steps.

## Interview

devalbo, 2026-12-24, all of it:

- "i'm hoping there's a single interface/implementation for all clankers/processes to use rather than ad hoc do file hacking"; "if not, we need to consolidate this shit first".
- "this is a great case for IoC for unit testing, btw"; "there should be a single package specifically for accessing this shared machine folder/structure"; "and there should only be a single interface to access its capabilities/queries".
- Of the first version: "Machine is not descriptive enough; and nor is workers...; if a rare case is mentioned in code, that's a smell... more design work should be done to avoid "rare case" exception shit!".
- "i think we need a single resource/data object to be system of record, even if performance isn't perfect... it's a lot easier to improve performance than to untangle crappy data records and relationships".
- "we can start with single JSON object file, or render the object at some interval or pacing"; "it might be like debouncing"; then, settling it, "record would be DB file, JSON version should be viewable, with knowledge it might be out of sync", and "maybe it holds DB timestamp in it"; "we need zod schemas for DB structure parts and for JSON rendering"; "make it possible to query DB easily for its last-change time for comparison between file and DB syncing".
- "i think we can make DB more queryable than JSON objects inside, right? eahc worker is a row?"; "the expectation is that all versions of dalbo on a system are accessing DB via this API"; "so this is probably most sensitive to dalbo versions".
- "database schema needs to be organized to be able to see what workers are doing and who has them for what purpose/group of checks".
- "should we add concept of suites and turns to db (along with clankers/jobs who they belong to) so that they can be wiped out/reset if they've gone dark for too long... also, keep schema/table for this type of info, too, for performance/correctness analysis later?"
- "basically, if a suite/clanker running a suite doesn't do a keepalive, that suite and its workers can be considered abandoned".
- "if we can't find a worker's suite, we should consider it abandoned".
- "this is all basic bookkeeping a clanker whose needs can't be fulfilled can run to try to remediate things".
- "a suite that doesn't make or record measurable progress needs to be broken into smaller chunks/increments... 2 minutes is the upper bound for no progress report (on a loaded system)"; "a suite is responsible for the "well behaved citizen" nature of its tests"; "think progress bars".
- "claiming/releasing the slot should be baked INTO the access implementation since it has all knowledge of what's asking for resource".

## Goal

one record says which test suites are running on this computer and how many workers each has; one package, with one interface, is the only way to it; and going over the limit isn't something the design can do.

## Done when

- [x] **One record:** a database with a row a check run, a row a suite in it and a row a worker taken; and a JSON view of it, which holds the record's own last change, its number and time. No slots, and nothing else that says who has what.
- [x] **Every version of dalbo shares the one file:** a test holds each format to having all the one before has; an older format's change on a newer file leaves what was added as it was; and a setting an older dalbo doesn't know doesn't stop it.
- [x] **The record's last change is one call, or one line in a terminal,** and so is whether the JSON shows it.
- [x] **Zod schemas for each table and for the JSON,** the JSON's made of the tables'; the real columns held to them.
- [x] **One line of SQL, or one call, shows every worker: who has it, for which command and what purpose, in which suite, and the test file it's on;** and who's waiting, for how many.
- [x] **A suite says it's starting and is told its workers.** Nothing outside the package takes or gives back.
- [x] **No run of tests goes over the limit:** short ones, watching ones, ones a test starts, ones told a number any way there is, and ones with a folder that can't be used.
- [x] **A suite that waits holds nothing, and starts in the end,** however many come after it.
- [x] **A suite with no keepalive is abandoned:** its process is ended, then its workers are free. Tried with one hung, one whose command was killed, one stopped, and one stopped inside a change, its first and a later one, where the next suite still starts; with two that wait ten minutes, neither ended; with a worker whose suite can't be found, and a suite whose run can't; and a computer that slept abandons nobody.
- [x] **A suite says how far it has got, in numbers, and never goes two minutes without:** one that does fails, naming the test it was on, whether or not anyone waits. Tried with a test that hangs while the suite's loop goes on; with a run left open and idle for ten minutes while another suite waits, which is still there after; with a test that hangs in one of its rounds, which is found; and with a computer that slept.
- [x] **Nothing there is today is over that,** on a loaded computer: each stress case tells of each try, and no test's own limit is over two minutes; a check holds the limits.
- [x] **A clanker who's stuck can run the same bookkeeping by itself,** `pnpm workers:tidy`, and is told what it did.
- [x] **What happened is kept:** who asked, waited, had how many, for how long and how it ended; and from `changes` alone a test shows the limit never passed and each had its turn.
- [x] **Only a run of tests asks:** knip and `tests:list` load the same configs, and pass with a folder that can't be used.
- [x] **Thousands of made-up orders** of suites starting, ending and being killed, typed numbers, two formats, projects with limits of their own, and watching runs never closed among them. At every step: neither limit is passed; a suite that waits holds nothing; one killed between any two steps leaves a record that can be read. In the end every suite that waited has started or was refused, saying why. A fault put into the decision by hand is caught.
- [x] **Real processes killed at random,** with a witness that knows nothing of the record: never over. The same with the transaction taken out goes over, so the witness is seen to work.
- [x] **Nothing else can reach `~/.dalbo`:** a path in it, or the home folder asked for, outside the package fails `pnpm check`; so does a Vitest config not made by the preset's own functions.
- [x] **No comment in the package excuses a case.**
- [x] The docs in the same commits: the package's README, `vitest-preset`'s, `AGENTS.md`'s "Running things", and beside its "Don't stop processes you didn't start", that `pnpm workers:tidy` is the one exception, by devalbo's word.

## Design and contracts

The contracts are [sharedRecord.contract.ts](sharedRecord.contract.ts), the record's tables and its view, and [sharedDalboFolder.contract.ts](sharedDalboFolder.contract.ts), the interface and what decides, each with its examples beside it.

1. **The record is one SQLite database, `shared.sqlite`, in real tables, each a level under the one before:**

   | Table        | A row for each                                       | It says                                                                |
   | ------------ | ---------------------------------------------------- | ---------------------------------------------------------------------- |
   | `check_runs` | command that started checks, as one `pnpm check:all` | who, the command, what for, the project, folder and branch, since when |
   | `suites`     | suite in a run                                       | its package and kind of test, how many workers it asked for            |
   | `workers`    | worker taken, its number the key                     | whose suite, the test file it's on, since when                         |

   And `changes`, a row each thing that happened, the last being the record's last change; and `record_format`, one row. `who_has_what` joins the three, so `select * from who_has_what` is the whole answer in a terminal. A suite with no workers is one that's waiting. No JSON is kept in a column. A worker given twice is refused by the database itself.
   - **Who** is `DALBO_CLANKER`. **What for** is `DALBO_CHECK_FOR`, said by whoever starts it, as cl-ops1 for a candidate. Neither said is null, and shown so, never guessed.
   - **Which commit,** and whether anything wasn't committed, is read from git once, as the command starts; its exit code is kept as it ends. So a candidate, on whichever try, is known by its commit.
   - **Which format its dalbo knows** is there too, so one line of SQL says which worktrees are behind.
   - **The group** is an id the command makes and gives its suites as `DALBO_CHECK_RUN`: tried, moon passes it on, with the clanker's name. So `check`, `check:all`, `quick`, `daily` and `stress` each start through one small command, which also reads the branch from git. A suite run by itself is a run of its own, its branch null.
   - **The test file** is what Vitest tells the suite as each starts and ends. Written at most once a second, and nothing is decided from it. **Where the record is busy it's dropped:** it never holds a suite up or fails it.
   - **Rows stay when a run or a suite ends,** marked when and how, so what's running and what ran are the one record. Only `workers` rows go, and that's what frees them.
   - **It's made whole, then put in place:** its tables and its write-ahead mode set in a file beside it, which is linked to its name. So nobody opens one half made. Write-ahead, a read never waits for a change nor is refused by one.

2. **Every change is one transaction, alone:** read the rows, drop those whose suite has ended, decide, and write only the rows that change (`RecordChanges`), so what a newer dalbo added to the others stays. Killed half way, SQLite puts it back as it was. Each try is made once. A second one waits its turn in the package's own loop, saying so each minute, the same loop that waits for workers: it keeps itself alive, and looks for what's abandoned, whichever it waits for. A row that's there is updated by its columns, never replaced. What hasn't ended has an index, since every look asks for it and ended rows stay.
   - **Suites start in turn.** One that asks has a row at once, with no workers, so everyone sees the queue. A later one starts before it only if what's free still covers the least of everyone ahead once it has its own, so it takes no more than leaves that. So a suite's claim is all or none, and nobody waits for good. **So a big claim holds others back,** and none is made lightly: `pnpm stress` asks for 6 and takes 4 (cl-ops1/602), and a typed number over what the heaviest suites leave free says, as it starts to wait, that it holds the rest back. An order in the tests: stress waiting, a heaviest suite running, a short one asking, and the short one starts. By a first model, a suite that wants 6 started after 5 short ones, where with no turns it was still waiting after 100,000.
   - **A run left open to watch files comes out of the limit first** (cl-rp1/584#1), since only a person ends it. A suite's room is what's left, by the computer's limit and by its project's own. A least nobody typed is never more than that; a typed one that is, or no room at all, is refused, naming the run that's left open. That's looked at again on each look, so one refused never holds anyone back.
   - **One held back by its own project's limit holds back only its own project** (cl-rv1/593#4).
   - **Modelled so,** 20,000 made-up orders with watching runs never closed and projects' own limits: none over, none stuck. The first try of it was stuck in 2,160: watching runs weren't counted against their project's limit.
   - **The JSON is a view, `shared.view.json`:** what it says first is that it's a view, and which of the record's changes it shows: the record's own number and time for its last change, kept in the record. So whether it's behind can be told by comparing the two. It's written after a change, once the record is let go of, so it never holds a suite up; it may be behind, and nothing in dalbo is decided from it.
   - **Debounced from the start,** since each worker's test file moves all the time: written at once where the last was over a second ago, or else as the second ends, or the process does. The record's own number counts what happened alone, not test files or keepalives, so "in sync" means something.
   - **Asking whether the view is behind is one call:** `viewBesideRecord()` gives both changes and whether they're the same; `lastChange()` gives the record's alone, from one row, waiting for nobody. From any terminal, `sqlite3 -cmd ".timeout 5000" ~/.dalbo/machine/shared.sqlite "select max(number), at from changes"`, which the package's README has.
   - **Each part has its schema:** the tables' (`SHARED_TABLES`), and the view's (`sharedViewSchema`), which is made of theirs, so the two can't say a row differently. A row is parsed written and read, the view as it's written. A test holds each table's real columns to its schema.
3. **Whether a suite is running is the system's to say.** Each holds a lock on an empty file of its own, named by an id used once. The system lets go of it when the process ends, killed or not. So there's no process number to be given again, no clock to compare and no restart to notice. The file is a sign of life and nothing more: it isn't a second record.
   - **Named by its id and its process, and held from before its first change,** so one stopped in that change, with no row yet, can still be found and ended.
   - **Its time is the keepalive,** set by its path, which needs no turn at the record and doesn't open it. **A suite that runs sets it by its progress alone** (Design 12), and one that waits at each look, since that wait holds its loop.
   - **Cleared by anyone, once nobody holds it and its process isn't there.** One just made and not locked yet still has its process.
   - **Only SQLite ever opens one.** cl-rv1 found that where its holder opens and closes it with `node:fs`, reading it even, the system drops the lock. A test tries it from a second process.
4. **Taking and giving back are inside** `suiteStarting`: it returns a number. Its workers are free as the process ends, or in the next change by anyone.
5. **The exceptions there are today go:**

   | Today                                                                                             | Then                                                      |
   | ------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
   | three suites retaking a dead slot: one worker over                                                | no slots                                                  |
   | a process number given again holds a slot for good                                                | no process number is judged                               |
   | a short suite with nothing free runs with a worker over the limit                                 | it waits for one                                          |
   | a folder that can't be used: the suite runs with as many as Vitest likes                          | it fails, naming the folder                               |
   | a number typed (`--maxWorkers`, a percentage) or in `VITEST_MAX_WORKERS` goes over what was given | it waits for that many; more than there can be is refused |
   | a watching run takes none, and uses as many as Vitest likes                                       | it takes one, till it's closed                            |
   | a Vitest a test starts has as many as the suite round it, on top of them                          | it has one: the worker that started it is waiting for it  |

   **What's typed is read to know what to ask for; what Vitest settled on is checked in one place,** a plugin's `configureVitest`, which stops the run where it's more than it was given. cl-rv1 tried it. Fewer is all right.

   All but the first two change what devalbo approved in slice-031h. **The third has a cost:** until slice-031h1 keeps room free, a quick run can wait behind a whole check. So the two land one right after the other.

6. **The decision is a function with nothing outside it,** `WorkersFor`: rows, the queue and the limits in, workers or "wait" out. It's the same in every dalbo, so it's format 1's as much as the tables are. Everything else is given (`SharedFolderNeeds`), with Node's and one in memory, and one set of cases run on both.
7. **What holds everybody to it** (cl-vk7's, since oxlint has no rule that reads text):
   - **a check over the syntax tree,** in `packages/lint/src/repo/`, as `closedSetLists.ts` is: `homedir` imported, or a string with `.dalbo/` in it, outside the package;
   - **a check over the root's `vitest.config.ts` and `packages/*/vitest*.config.*`,** each made by the preset's own functions. The root's becomes one of them, a function for a run of every package; `archive/` isn't read;
   - **the `sqlite` fence,** with the new package's one file that opens SQLite named beside `dalbo-store-sqlite`'s;
   - **`exports`,** which give the interface and its types and nothing else.
   - **A suite keeps itself alive, or it's abandoned.** One whose process has ended is found by its lock, and marked `gone` at the next change. One that's there but stopped or hung is found by its keepalive, its file's time (Design 3).
     - **Abandoned after two minutes with none,** running or waiting; or as soon as its run's command has gone, since nobody is there to read what it finds. Two minutes is devalbo's, for a loaded computer. The builder measures the longest time without progress first, each suite's, in a `check:all` with another beside it, and says it. **The coverage of `dalbo`'s unit tests first of all,** since it's one part that nobody who writes tests can cut: near two minutes, that's designed for before the build goes on (cl-rp1/590#2).
     - **It's one function, `tidyAbandoned`,** which a waiting suite runs as it waits, and a clanker who's stuck can run as `pnpm workers:tidy`. It says whose each was and what it freed, and does nothing where nothing is abandoned, so it's always safe to run.
     - **Each level needs the one above it.** A worker whose suite can't be found, or has ended, is abandoned, and the next change frees it; so is a suite whose run can't be found. The database refuses to make either, and the rule holds even where something else wrote to it. A suite's test processes go with it: within 0.1 s of its being killed, as tried.
     - **Whose run it was is told:** as its command ends, it says which of its suites were ended as abandoned, so it isn't read as a failed test.
     - **Looking and ending are done by reading alone,** never inside a change: one stopped inside a change locks everyone out of it, and is the one the tidying is most needed for (cl-rv1/593#1, cl-rp1/584#2). Tried: the next change was free 5 ms after it was ended, and nothing half written.
     - **By SIGKILL,** since one that's stopped doesn't act on a gentler one. Its test processes go with it. **What its tests had started, a real dalbo or a relay, holds no workers,** and is its test helper's to end when its parent goes: a case kills a suite with each running, and looks a minute after.
     - **Ended, then freed, in that order.** A row wiped while its process lives would give its workers out twice. The process is known for certain: it still holds the lock with that id.
     - **Only one that's waiting looks,** once a second, as it waits, and counts its looks. So nothing is ended that nobody wants the room of, and a computer that slept abandons nobody: the looks slept too. By the clock, each keepalive would look hours old as it woke.
   - **Kept for later:** `changes`, a row each thing that happened, with the workers in use and the limit then. With the suites' own times that answers how long suites wait, for whom, and how long each takes on how many workers; and it's how a run of real suites is checked after it, the limit and the turns both.
   - **It grows by a guess of under 1 MB a day,** some 25 suites a check and a few rows each. Nothing clears it yet: the dailies say its size. It isn't throwaway any more: deleted, the history is lost, and it's only to be deleted with nothing running.

8. **More goes in the same record later,** each a table and a line of the interface: slice-031h1's usual times, slice-046f's log. `settings.json` stays a file, since a person writes it. A suite's usual seconds are in the first format already, for slice-031h1, which follows straight after.
9. **A lock has to be kept hold of.** Node collects a connection nothing refers to, and its lock goes: the trial's first version lost every slot that way. `holdWhileThisProcessLives` keeps it, and a test forces a collection and looks. **It's kept on the process, and so is the answer:** Vitest loads what a config imports afresh for each project, three times in one process as cl-rv1 tried it, and each copy would take workers again. A case loads the package twice.
10. **No dependency from outside:** `node:sqlite` comes with Node. `PACKAGE_RULES` gets the package's row, on `dalbo-brands`, and `vitest-preset`'s use of it: a reviewer who isn't the builder approves both.
    - **The two use each other,** as `dalbo-brands` and the preset do, so `.moon/tasks/quick.yml` names the new package's code where it names the preset's.
    - **An edit to it runs its own tests and the preset's again,** and the other packages' pass from the cache: how many workers a suite had doesn't change what it found. `check:all` runs everything.
11. **What stays in the preset:** which kind of run it is, the usual times, what a Vitest inside a run reads, and `check-workers.json`, which is the repo's own file: it gives the package its part of it.

12. **Progress is measured, and two minutes without is a fault of the suite** (devalbo, 2026-12-24: "a suite that doesn't make or record measurable progress needs to be broken into smaller chunks/increments... 2 minutes is the upper bound for no progress report (on a loaded system)"). A keepalive on a timer says only that a process is there; a test could hang for good behind it.
    - **A part done is what counts:** a test ended, a file's tests found, the coverage written, or a counted piece of a long test. The record has how many are done, of how many, so `who_has_what` shows "12 of 60".
    - **A long test tells of its pieces as it goes,** by Vitest's own `annotate`, which reaches the suite at once. Tried: four pieces, each told of as it was done. **A test that can be cut into several is cut,** and this is for one that makes the same try many times.
    - **What's over it today:** a stress case makes up to 60 tries in one step, says nothing till the last, and is let have an hour; one alone took 8 minutes in the 2026-12-24 daily. `eachTry` tells of each try, and the hour goes. `pendingKept.test.ts` has a limit of 3 minutes: cut in smaller parts. And P3, a property test of `dalbo`'s, is one part that says nothing till it ends, 22.3 s in a whole check on 2026-12-24, and the daily gives it more tries: it tells of each (cl-rv1/602#1).
    - **Two minutes is the bound, not the aim.** A part that takes over 30 s on a quiet computer is one to cut, since a loaded one takes several times as long.
    - **It fails by itself, and says which:** "no progress in 2 minutes: STRESS-03 on evolu, 14 of 20; break it into smaller parts". One whose loop has stopped can't, and is ended by whoever waits, as abandoned, with the same words from its row.
    - **It's a progress bar** (devalbo: "think progress bars"): so many done of so many, moving, for each suite, from the record alone. A suite that waits says it each minute, of those it waits for; slice-046f draws them all:

      ```text
      cl-ops1  check:all, the candidate of slice-044
        dalbo scenarios   █████████░░░░░░░░░░░   873 of 1,916   9 workers   last moved 1 s ago
        dalbo unit        ████████████████████   done           4 workers
      cl-vk7   quick
        lint unit         waiting, 1 ahead of it
      ```

      How many there are may go up as files are read, so the numbers are always beside the bar, and it never says a time left that nobody measured.

    - **The suite answers for its tests** (devalbo: "a suite is responsible for the "well behaved citizen" nature of its tests"). To everyone else on the computer there's the suite and no other: it keeps to its workers, tells how far it has got, cuts up a test that goes quiet, and ends what its tests started, a dalbo or a relay, before it ends. So a fault of one test is said as its suite's, by name, and it's the suite that's ended.
    - **A run a person has open is held to progress only while it's testing** (cl-vk7/501#1). One left open to watch files does nothing between edits, for an hour if nobody edits, so it says `waitsForPerson` as each round ends, and a timer keeps it alive till the next round starts. A test that hangs in a round is still found; and one whose loop has stopped between rounds is too, since its timer stops with it.
    - **One started to be stepped through is the same** (cl-vk7/501#3): begun with Vitest's `--inspect` or `--inspect-brk`, it's a run a person has open, one worker, and it waits for them all the time, so nobody ends it at a breakpoint. The builder tries that the suite's own process goes on while its test is paused. A debugger put on a suite that's already running isn't seen, and the README says to start it that way.
    - **The two minutes are ticks, counted, and never a clock** (cl-ops1/647#1, cl-vk7/501#2): 120 of the suite's own, a second apart, since the last part done. A computer that sleeps stops them, so nothing fails as it wakes.
    - **What holds it:** a check that no test, hook or step is given a time limit over two minutes.

### Every version of dalbo, one file

This is the part most sensitive to versions: worktrees and projects each have their own dalbo, all at once.

- **One name for good.** A new name for a new shape would be a second limit, so there never is one.
- **It's only added to.** A table or a nullable column more raises `RECORD_FORMAT`; what's there is never renamed, removed or given another meaning. The first dalbo that knows more adds it, in a transaction; an older one goes on with its own part.
- **Each format is kept in the package as the SQL that made it,** and a test holds each to the one before, so a change that would break an older dalbo fails `pnpm check`.
- **Where it can't only be added to,** `oldestAllowed` goes up: an older dalbo is refused, told which folder's dalbo to update, and runs nothing. That's devalbo's to approve each time.
- **A value is as fixed as a column.** A later format never writes one an earlier one's schema refuses, a longer purpose say, or every older dalbo throws as it reads. The test over the formats reads each later one's examples by the schemas before it.
- **Part of a format too:** the `running` folder's name, how a lock in it is held, and that any new table naming a run or a suite has `on delete cascade`, or an older dalbo's delete is refused.
- **The keepalive is as fixed too,** how it's kept, how often, and after how many looks one is abandoned: a dalbo that kept itself alive less often would be ended by an older one.
- **What decides is as fixed as the tables:** the rule for who starts, as it stands once slice-031h1 has landed, and the limit where there's no settings file, 95% of the cores. Each dalbo has both in its own code, so another would be a second limit.
- **A setting a dalbo doesn't know is said, and passed over.** Refused, as today, the first one added would stop every older dalbo's tests.
- **So the first format is the one to get right,** and it's kept small.

### The changeover

A worktree without this slice goes on using the old slot files, so the two kinds don't see each other and together could have twice the limit. So each worktree in use merges `main` before its next test run, once this has landed; cl-ops1 says so in the landing's message. The old code goes in this slice, not later. **Its own candidate's check is the one hard moment,** the new record beside everyone's old slots: cl-ops1 asks devalbo for a quiet machine for that one.

### What was tried, 2026-12-24, on throwaway folders

| Trial                                                                      | What it showed                                                                                                                                                       |
| -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| slots as rows, the lock not kept hold of                                   | live suites lost theirs: Design 9                                                                                                                                    |
| 13 locks, no record, 30 s                                                  | 65 suites killed, 821 claims, none over; but who has what is in 13 places                                                                                            |
| one record, no transaction, 8 s                                            | 15 suites went over: the witness works                                                                                                                               |
| one record in SQLite, a row a suite, 35 s                                  | 82 suites killed, 595 claims, none over; but in SQLite's usual mode about three in ten one-line reads were refused as locked                                         |
| write-ahead, set by each suite as it opened, 28 s                          | a suite crashed as it opened, and 1 read of 2,075 failed: most likely the mode being set by many at once                                                             |
| **a row a worker, made whole and put in place, two formats at once, 40 s** | 80 killed, 740 claims, none over, 4,204 one-line reads and none refused                                                                                              |
| one JSON file as the record, 35 s                                          | 84 killed, 589 claims, none over: it would do as well, and isn't what was chosen                                                                                     |
| these tables, filled with a made-up candidate and a waiting `quick`        | one line of SQL gave all of it                                                                                                                                       |
| a suite stopped, then ended                                                | it and its 3 test processes gone in 60 ms                                                                                                                            |
| a suite stopped inside a change, its keepalive its file's time             | nobody could change the record, all could read it; found by its file, ended, and the record free 5 ms after; one that waited, setting its own by path, kept its lock |
| a suite killed, its 3 test processes looked at                             | all gone within 0.1 s, one of them in a busy loop                                                                                                                    |

The witness is 13 network ports, each of which the system gives to one live process. Six suites ran at a time, about seven in ten of them set to be killed.

### What it changes, and what that reaches

- **Changes:** how a suite gets its workers.
- **Reaches:** every package's tests, by how they start.
- **Crosses:** slice-031h1, whose usual times and kept room go in here, so its plan and contract change; slice-046f; slices 047a and 047c, by a check more.

## Implementation steps

1. The package: the decision, the needs in memory, the cases and the made-up orders.
2. Node's needs, the same cases on them, and the real processes killed.
3. The command that starts a run, and the root's scripts through it; `vitest-preset` moved onto the package, the old pool taken out, and a typed number.
4. The two checks and the fence, each seen to fail on a planted fault.
5. The docs.

The cases are written by someone other than the builder.

## Validation

`pnpm check`. The real processes killed, for a minute, in `pnpm stress`. Then `pnpm check:all` once, on its candidate.

## Timings

What `suiteStarting` takes with nothing to wait for, beside today's. **1 ms or less** from asking to starting, for the last 25 suites that had nobody to wait for, by the record's own times, to the millisecond, 2026-12-26. The old pool's wasn't timed before it went, so there's nothing to put beside it.

**A whole `pnpm check`, 2026-12-26, at `52cfbd9f`:** 11 m 34 s, 28 of its 70 tasks run and 42 from the cache, the computer's load up to 260 with other suites beside it. By its record: 18 suites, 13 workers the most in use, and the scenarios waited 2 m 41 s and ran 8 m 43 s.

## Verification record

| Step                               | Commit                                     | Verified by                                                                          | Came back                                                                       |
| ---------------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| 1 to 5, and `main` with slice-047c | `52cfbd9f7e3bc40527a0a2af614f99aeba70ad7f` | cl-rv1, the builder: `pnpm check`; then `pnpm quick`, and STRESS-04 by `pnpm stress` | passed, 70 tasks                                                                |
| the mends since `76a82c8e`         | `5a31f11abb28ec08da9ea195137bba5841f8ee8e` | cl-vk7 (cl-vk7/568, 574), the new dependency too                                     | yes                                                                             |
| the witness, on the code           | `52cfbd9f7e3bc40527a0a2af614f99aeba70ad7f` | cl-rv1: the transaction taken out by hand, and put back                              | 14 of 13 workers in use; 24 with the workers' key out too. As it is, never over |

**Where each box is shown.** Case numbers are cl-rp1's, in `slices/slice-031h/031h2/reviews/main/by-cl-rp1.md` on `records`; the tests have them in their names.

| Box                                          | Shown by                                                                                                          |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| one record; its last change; one line of SQL | 26, 30 to 32, 35 and 36                                                                                           |
| every version, one file                      | 21, 28, 29, and `formats.test.ts`: there's one format yet, so what's held is that nothing of it goes              |
| schemas for the tables and the JSON          | 32; `record.test.ts`, `view.test.ts`                                                                              |
| told its workers; never over the limit       | 13, 14, 20, 22 to 25                                                                                              |
| waits, and starts in the end                 | 2, 3, 10, 15, 16                                                                                                  |
| abandoned, or not                            | 27, 40 to 51, 56, 58                                                                                              |
| how far it has got; two minutes              | 55 to 61                                                                                                          |
| nothing there today is over that             | the check above, at that load, stopped no suite; `programLimit.ts` holds a test's limit and a config's hook limit |
| `pnpm workers:tidy`                          | 50, 51                                                                                                            |
| what happened is kept                        | 11, 33, 65                                                                                                        |
| only a run of tests asks                     | 20                                                                                                                |
| made-up orders, and faults in the decision   | 9 to 12                                                                                                           |
| killed at random, with a witness             | 25, and the row above                                                                                             |
| nothing else reaches it                      | 63, each planted (`ef21dde6`)                                                                                     |
| no comment excuses a case; the docs          | by reading                                                                                                        |

## What went differently from the plan, and why

- **The view isn't written for progress alone** (cl-albo1/1509): a change writes it, once a second at the most by all the processes there are, and progress is no change. So a suite's progress in it is as of the change it shows.
- **"More than the heaviest leaves free" is "more than any other suite there needs"** till slice-031h1's `keptFromHeaviest` takes its place: a typed number over that says, once, that it holds the rest back.
- **Shapes that were written in place have names,** `RecordNow` and `WorkerLimits`, and a change writes what's gone before what it's asked. Nothing anyone calls is changed.
- **A held file is kept open by the module, not by whoever opened it:** SQLite's connection was collected as garbage, and a running suite's lock went with it.
- **A plain `vitest` at the root had never run with more than one package's config:** each project was called `unit`, and Vitest takes a name once. It's mended with the root's config, each named for its package.
- **SQLite is fenced in every package that may use Node,** not this one alone: the base rule let `vitest-preset`, `lint` and `limits` open it.
- **A stress case's step has the longest limit a timer takes, and its test none:** quickpickle times a step out at once where it's given 0, and 60 tries can't fit two minutes. What holds it is that each try is told of, and each command's own 60 seconds.
- **The limits are held as they're used, not read from the code:** a test's as it starts, a config's hook limit as Vitest settles on it. A limit given to one hook, or to a feature's step, isn't seen, so those are for review; there's none over two minutes today but the stress step's.
- **`pendingKept.test.ts` isn't cut:** it tells of each of its 300 orders, and took 10 seconds of the two minutes it has now.
- **What a killed suite leaves is ended by a program of the preset's, not by each helper** (cl-vk7/559#1): a relay ran on for good, and so would this package's own real processes have. `endsWithSuite` is given each, and one small program for each test process, which outlives it, ends what's left.
- **A suite that can't say it ended isn't failed by it:** with the folder gone as its process ended, the last change threw, and a run whose tests had all passed failed. It's said on stderr now; its workers are free either way.
- **The made-up orders run on the rows in memory,** two formats and kills among them. That a kill at any step leaves a record that can be read is case 27's, on real files.
- **That each has its turn is read from `changes` on ten real processes** (case 11), and not in the made-up orders: nobody started on workers that one ahead of it needed. Two may start in one moment in either order.
- **The processes killed at random run in `pnpm check`,** with the package's integration tests, and not in `pnpm stress` alone: it's a minute, and it's the one test that sees the limit from outside the record.
- **Two brands have names of their own,** `CheckRunCommit`, in the contract, and `SharedFolderPath`: slice-047c's check found `main` had `CheckedCommit` and `FolderPath` already.
- **A try is told of where a stress case's copy ends** (`StressCase.inACopy`), not in `eachTry`, which has no test to tell it by.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 (UTC):** drafted by cl-albo1 as devalbo reviewed slice-031h1; turned down by devalbo for its names and for patching the third suite's race; designed again round one record, as devalbo asked, and tried.
- **2026-12-24, the third version:** seven things that blocked, from cl-rv1/586, cl-rp1/579 and cl-ops1/592, and four from cl-vk7/497, all in. The largest: suites start in turn; a change writes only its own rows; and what a run was given is checked against what Vitest uses.
- **2026-12-24, the fifth version:** a yes from cl-ops1 to the fourth; three that blocked, from cl-rp1/584, cl-vk7/500 and cl-rv1/593, and what rode with them, all in. The keepalive is the file's time and not a column, so it needs no turn at the record; and a watching run comes out of the limit first.
- **2026-12-24, the sixth version:** devalbo: a suite's progress is measured, and two minutes without is the most. Design 12; the keepalive on a timer is gone while a suite runs.
- **2026-12-24, the seventh version:** a yes from cl-ops1 to the sixth and from cl-rv1 to the fifth. In: a run left open that's idle, which blocked (cl-vk7/501#1); a suite's own two minutes in ticks; a breakpoint; and a lock a looker has for a moment (cl-rv1/597#1).
- **2026-12-24, agreed by all four,** the seventh version. What rode with it is in: a round's start said as progress (cl-rv1/603#1), P3, the coverage measured first, and one file for a suite started by itself (cl-rp1/590#1).
- **2026-12-24 (UTC): approved by devalbo,** "yes... add a subslice to include model engines as another resource to be managed down the road". The five changes said to them: a quick run can wait behind a full check till slice-031h1; a waiting suite may end another clanker's frozen one; a test silent for two minutes fails; a run left open takes a worker; its landing needs a quiet computer once.
- **2026-12-24 (UTC), before its start:** two things cl-rp1 found writing its cases (606), put in the contracts: a suite that starts before one ahead of it takes only what leaves that one its least; and a suite that's refused ends as `refused`. Nothing else changed.
- **2026-12-26:** built, and `main` merged with slices 023f and 047c in it; the whole check passes. Handed off by cl-rv1.
- **Next:** read whole by cl-vk7; then its candidate, on a quiet computer, with slice-031h1 right after it.
