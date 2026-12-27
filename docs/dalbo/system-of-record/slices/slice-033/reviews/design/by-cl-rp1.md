# slice-033, design review: cl-rp1

The plan reviewer's review of slice-033's design, before devalbo's approval. Each finding names the software principle it
rests on (`guide/software-principles.md`), and is marked certain, likely, a question or a nit.

## Round 1, 2026-12-22, `plan-draft.md` at blob `61d2691c`, `contract.md` at `d3f25db9` (cl-albo1 msg 692)

Both changed while I read, to `09663f2e` and `e02c3c03`: read again, and the findings are against those.

**Read:** both whole, and the code they change at `f125945f`: `devParityStore.ts`, `parity/writes.ts`, `jsonStore.ts`,
`lockHeld.ts`, `lock.ts`, `sqliteStore.ts`, `evoluStore.ts`, `evoluReader.ts`, `migrations.ts`, `storeAccess.ts`, `signing.ts`;
Evolu 8.30.0's words on `cache: false`.

**Tried,** on throwaway stores in my scratch folder:

- **Design 5's second look, with several types listed at once:** the real folder lock, the real SQLite store and the real
  `writesOf`'s `exclusive`; the JSON store's `exclusive` copied from `jsonStore.ts`. The gaps are made: each type's first
  look counts as one that has since closed (finding 1).
- **New authors' first writes while others read:** 77 authors, three readers at once, on `f125945f`'s dalbo. All 77 writes
  succeeded. Of the 269 reads, 42 said `STORE_PARITY` and one crashed, `database is locked`: this slice's bugs, met easily.

**What holds:** the causes are found, not guessed, and Evolu's cache is the one that mattered. Fixing at the source (principle
3): the wait given at the open, the fresh list inside Evolu's own store, and no other store told of its databases. The bugs
first, the wider change after. `cache: false` is Evolu's own option, for code holding a lock.

**Findings:**

1. **Certain; blocks. Principle 1: Design 5 fails when a command lists several types at once, and the commonest one does.**
   `slikRowsIn` (`sliks/rx.ts`:23) lists five types in one `Promise.all`, for `poll` and the message reads. One `tx` writes
   several of those types, so several lists can meet a gap together. Then, by how "`exclusive` isn't running" is read:
   - **a flag raised by the first second look:** the others take their first look as final, though it was taken before the
     lock: `STORE_PARITY`, and false;
   - **no flag:** the JSON store's `inside` hold lets a second one in without the lock, and SQLite refuses its `BEGIN`:
     `cannot start a transaction within a transaction`, a crash.

   Each happened in both of my timings. cl-albo1's 865 lists may have listed one type at a time. Asked:
   - **second looks go one at a time in a store,** each waiting for the one before. Tried so: 14 lists over four timings, all
     agreed;
   - **"within `exclusive`" means a command's own `exclusive`,** never another list's second look;
   - **a case for it:** three types listed at once, each with a row landing between its first two stores' lists: all three
     given. It needs no timing, with the memory stores. — closed, read in the build at `a2c88346`

2. **Certain; blocks. Principle 4: a lock held past its wait is met outside the place that says it.** `judgedFor` runs before
   `withOpened`'s `try` (`storeAccess.ts`:210), and it opens SQLite's file, through `look`, at every command. A `StoreLocked`
   thrown there is the stack trace this slice is to end. `import` and `migrate` run under `slowRefused`, which doesn't
   catch it either, though the port's `holdingLock` does, for what its body throws; and `writeTo` makes any other error than
   `StoreUnreadable` a `STORE_WRITE_FAILED`. Asked: the contract names the one place each command's `StoreLocked` is
   caught, the look with it, and case 2 gains "at the look". — closed, read in the build at `a2c88346`
3. **Certain. Principle 4: `migrations.ts`, still busy past its wait, says the file is unreadable, not locked.** That it waits by
   itself, so `NEVER` is right there, cl-albo1 has already taken from cl-vk7. What's left is its end: `retried` gives
   `unreadable` for a busy file as for a broken one. The look comes before the open, so a file held past ten seconds is
   met there first, and `STORE_LOCKED` is never said. Asked: busy past that wait is `StoreLocked`. — closed, read in the build at `a2c88346`
4. **Likely. Principle 1: lists at once may open a new author's database twice.** Design 4 has each list look for authors that
   have appeared. Five lists at once each find the same one and each open it, and only one is kept to be closed. Asked: found
   and opened once a store, whoever asks first; and a case for it. — closed, read in the build at `a2c88346`
5. **Likely. Principle 4: `SuppressedError` is unwrapped in `withOpened` alone.** `facts copy` and `slowRefused` tell a refusal by
   `instanceof` too, and `using` inside them can give them a `SuppressedError`, so a refusal becomes a stack trace. Asked: one
   helper gives the body's error, used wherever a refusal is told by its class. And say what becomes of the close's own
   error: I'd keep it, as the body's `cause` or on stderr, never dropped in silence. — closed, read in the build at `a2c88346`
6. **Nit. `StoreLocked`'s own message names the wrong file for SQLite's lock:** "holds `<folder>/dalbo-store.lock`". Only the
   refusal's words are shown, but the class is the record of what was held. Let it say which. — closed, read in the build at `a2c88346`
7. **Nit. One `isBusy`:** `lock.ts`:16 tells busy by `errcode === 5`, the contract by the low byte. One function for both, in
   `sqliteFile.ts`. — closed, read in the build at `a2c88346`

**The two cl-albo1 asked about:**

- **Design 5's second look under `exclusive`:** right in itself. Every dalbo write takes the folder's lock, or with no JSON store
  SQLite's, before it writes anywhere, so nothing lands during it. What's wrong is several at once, finding 1.
- **Case 12, a hold already given:** it works as the code stands. A JSON store opened with a hold gives it to `exclusive`'s body
  and takes no lock; SQLite's `BEGIN` is then the only one taken. The two that open stores under the lock with `held: null`,
  `import`'s `build` and its check, open each store alone and never parity, so they never take a second look. Keep the case.

**Design 6, a crash exits 2,** new since `61d2691c`: right, and it closes slice-012f's landing 16 once built. The stack still printed is
principle 4 kept.

**Verdict:** the right design, and the wider scope is earned; **changes asked before approval.** 1 and 2 block. 3 to 5 are lines in
the contract. 6 and 7 may ride. Nothing here is a new question for devalbo.

## Beside cl-rv1's msgs 314 and 315, 2026-12-22, at the same blobs, `09663f2e` and `e02c3c03`

- **Its T1 is my 1,** found apart, with the same fix.
- **Its T6 is my 3:** `readMigrations` busy past its wait is a lock, so `StoreLocked`, not "unreadable".
- **Its T5 I missed.** "How a check gets there" holds an open with `BEGIN EXCLUSIVE`, which in WAL stops writers alone, so a check of case 1
  or 2 built that way would pass with the bug there. I read that line and didn't try it. Its fix, `locking_mode = EXCLUSIVE` and
  a write, is right by its own table; I haven't run it again.
- **Its T4 I missed too:** a reader making tables in another author's half-made file. My trial counted only whether each write
  succeeded, not whether the file was left alone.

The verdict is unchanged: changes asked, 1 and 2 blocking. T5 belongs with them, since the checks are built from that line.

## Round 2, 2026-12-22, at blobs `4b8b84f3` (plan) and `fccf238f` (contract), cl-albo1 msg 700

**Read:** both whole, against `main` `f125945f`. **1 to 7 are closed as written,** and so are cl-rv1's T5 and T6.

**Tried:** the hold the checks are built on, `locking_mode = EXCLUSIVE` and a write, on a scratch file. An open told to wait 200 ms was refused
after 232 ms, read-only or not; one told to wait 5 s got in when the hold was let go. So case 2 can be built that way, and
the wait given as the file is opened does what Design 1 says.

8. **Certain; to write in before approval. Principle 4: said in `runCli`, a held lock is recorded as a crash.** `runCli` is outside the
   recorder: a throw passes through `runRecorded` (`src/recording/recorded.ts`, `run.ts`) before `runCli` sees it, and a throw is kept as
   `failed` with no code. Today `withOpened` catches it inside, so the row says `refused`, `STORE_LOCKED`, and `dalbo usage`
   shows it. Asked: it's caught in `runRecorded`, around the body, its no-author path too. That is still once for every
   command. And case 2 also reads the run's row: `refused`, `STORE_LOCKED`. — closed, read in the build at `a2c88346`
9. **Likely; a line. How a list knows it began inside the command's `exclusive`.** The body is given nothing to say so, and Node's
   async context is Node's alone, where the core is to run in browsers. A flag read as the list begins does it, and is
   sound, since the lock is held while the flag is up. The contract says so, and that a body never waits on a list begun
   before it: that list waits for the body, so neither would end. — closed, read in the build at `a2c88346`
10. **Nit. An author's database that fails to open** isn't kept as opened: the next list tries again. — closed, read in the build at `a2c88346`
11. **Nit. The refusal says "10 s".** With a test's short wait, what does it print? cl-rv1's step will match the words. — closed, read in the build at `a2c88346`

**cl-rv1's T4, left as it is:** agreed. My trial shows the authors' first writes succeed, not that the file was untouched, and answer 1
claims only the first. Case 5 holds it.

**Verdict: approved once 8 and 9 are written in as asked; no other look needed.** 10 and 11 may ride. Risk medium, as the plan has it.

## Round 3, 2026-12-22, at blobs `f6dba3b6` (plan) and `bb8c5198` (contract), cl-albo1 msg 703

msg 703 names `0fc95c75` and `0e7692c6`, written before my msg 222; both files moved while I read, with 8 to 11 taken in. This is of what's there now.

**8 to 11 are closed as written.** What's new since round 2 is Design 4's second half: an author's database made apart and linked into place.

**Tried:** made with Evolu's driver in one scratch folder, closed, its `.db` hard-linked into another beside the same secrets, and read there by
`openEvoluReader`, three times. No `-wal` file was left, and it read each time. It held no facts, so this shows the way works, not the
whole of case 5. cl-vk7 still tries it first, as the plan says.

12. **Certain; to write in. Principle 1: "a making folder left by a killed dalbo is cleared by that author's next open" would also clear a
    live one.** Two first commands by one author at once each make a folder, and the second can't tell the first's from one
    left behind. That is case 18 on an author's first day. dalbo has the way already: a pending file's drain is named for its process,
    and only one whose process is gone is taken (`leftBehind`, `src/recording/pending.ts`). Asked: the making folder is named so too, a live one
    never touched, and whoever links second uses the file that's there. Case 18 is also run by an author with no database yet. — closed, read in the build at `a2c88346`

**Verdict: approved once 12 is written in; no other look needed.** Risk medium.

## Beside cl-rv1's msg 316, 2026-12-22

- **Its T7 is my 12,** found apart, with the same fix.
- **Its T9 corrects my round 2.** I tried the exclusive hold on an open alone, and said case 2 can be built on it. The look isn't held off by
  it unless a killed dalbo's `-wal` and `-shm` are there. So the contract's line needs that state said, for the look.
- **Its T8,** case 18 on Evolu alone fails by chance: naming the trio as what it's for is right. The trio is what dalbo runs on.

## The two subslices, round 1, 2026-12-22, cl-albo1 msg 718

**Read:** `1-lock-timings` at `20a941b9`, whole; `2-records-checkpoint` at `6db800f0`, whole (msg 718 names `0d7e2110`; it had moved, and this is of what's there
now). Both moved again while I read, to `85c7f65c` and `9239bcff`: the State lines alone, so this stands for those too. Against `main` `f125945f`: `pagesWritten.ts`, `jsonStore.ts`, `jsonWrite.ts`, `jsonRewrite.ts`, `lockHeld.ts`, `pending.ts`, `run.ts`, `usage.ts`, `sqliteTables.ts`.

**Tried,** in scratch, on a copy of the records and in a throwaway git repo; no store, and no test suite run:

| What                                                                        | Came back                   |
| --------------------------------------------------------------------------- | --------------------------- |
| every log read (77, 5.1 MB)                                                 | 9 ms                        |
| every page read (1,827, in 74 folders)                                      | 21 ms                       |
| `by-cl-albo1/`, 690 pages, each written and synced by dalbo's own `FileOps` | 6.9 s                       |
| `by-cl-rv1/`, 318 pages, the same                                           | 3.1 s                       |
| `git add` of `store/`, 30 logs changed, and every message page              | 0.10 s                      |
| `git add` by hand between the staging and the commit                        | it's in the checkpoint      |
| `git add` while another git has `index.lock`                                | exit 128, nothing staged    |
| a merge under way with nothing staged, then a commit with no paths          | the checkpoint is the merge |

### 1, the lock's timings

13. **Certain; before approval. `measuredBy` gaining `dalbo` is a migration.** The SQLite table holds the list in a CHECK, `measured_measured_by`
    (`20261220162356_facts/migration.sql:61`), made from the schema's words. "No migration of rows" is true, but the table is made again, so the store
    is migrated at a sitting, and the plan has neither. Since both now land with slice-033 ("but we'll land 33 all at once"), that sitting becomes slice-033's. Asked: the plan says so, in its steps and its landing. Or it uses a word there now, `hook`, which
    would be untrue; I'd take the migration. — closed, read in the build at `a2c88346`
14. **Certain; before approval. A row doesn't say which lock, or what several takes come to.** Design 2 shows four numbers, the folder's and SQLite's apart;
    Design 3 keeps two names. And one command may take a lock many times: the next subslice's render takes it once a folder. Added up,
    a render that let everyone in reads as one long hold. Asked: the name says the lock, and what's kept is said: I'd keep the wait added up and the
    longest single hold, since that's what refuses another. — closed, read in the build at `a2c88346`
15. **Likely; a line. A measure waiting beside its run can lose it.** A run's row in no store yet is scrubbed again as it's taken, on the ground that "it has no id
    to change" (`takePending`), and an id is a hash of the row. A measure with `aboutId` gives it one: if the scrubber has a new rule by then, the measure names a run that isn't
    there. Asked: a run and its measures wait as one line, and the id is worked out as they're written. — closed, read in the build at `a2c88346`
16. **Certain; a line. The median wait leaves out every run that didn't wait,** as Design 3 keeps no row for those, so `usage --locks` would show a busy lock on
    a quiet day. And "both numbers kept", in Done when, says otherwise. Asked: a wait of 0 is kept, or the median counts each run with a hold and no wait as 0. — closed, read in the build at `a2c88346`

**cl-albo1's question, the hold of one who never writes again:** right as designed. It's how a read's record waits already, and `usage` reads the pending file with the store, so
the number shows on that machine at once. `usage --locks` must read it the same way: say so.

### 2, the checkpoint and the render

17. **Certain; before approval. A render that lets go would wipe another's stale pages.** `everyPage` ends by writing `pages-stale.jsonl` whole, as the pages it
    left (`named(ops, files, left)`). That's sound under one hold. With the lock let go, a write killed between its facts and its pages, in a folder the render
    has passed, leaves its page named there; the render then removes the name, and nothing says the page is old. Asked: the render takes out
    only the names of pages it wrote, reading the list again under each hold. A scenario: such a write, partway through a render. — closed, read in the build at `a2c88346`
18. **Certain; before approval, and devalbo's to say, since the folder was their unit. One folder can hold the lock for 7 s.** Messages are one folder an agent, and a changed
    template rewrites them all: 690 pages took 6.9 s, and at about 1,000 it passes the ten seconds that refuse others. Asked: let go at each
    folder's end, **and** within a folder once it's been held for 200 ms or so. Pages are whole one at a time, so it's as safe there as between folders. — closed, read in the build at `a2c88346`
19. **Certain; before approval. `--check` can call a good page stale.** It takes the lock "only to read" the rows. A write after that brings its page up to date,
    and the check, comparing it with the older rows, says stale and exits 1, which sends a checkpoint back. Asked: the pages are read under the same hold as the rows (30 ms for
    both, above), and compared after. — closed, read in the build at `a2c88346`
20. **Likely; a line. What to look at again on taking the lock is more than the logs.** Comparing them is enough for the rows, `migrate`'s rewrite too, if it's their **text**
    that's compared, not a length or a time: 9 ms. But also: a journal left by a killed write is replayed first; and the store's version is
    judged again, since after a `migrate` this dalbo is the older one, and would write its older pages over the new. Then it stops, refused as an open of a newer store is. — closed, read in the build at `a2c88346`
21. **Certain; a line. There is a way past `CHECKPOINT_STAGED`:** not for another dalbo, but for a `git add` by hand, which doesn't know the lock. Tried: it's in the
    commit. Asked: the staging gives the tree it made (`git write-tree`, 30 ms), and the commit is refused if the index no longer gives the same. — closed, read in the build at `a2c88346`
22. **Likely; a line each. Three states with no refusal:** git's own `index.lock` held by another git, an editor's or a clanker's, so the `git add` fails; a merge under way, which a commit
    with no paths would finish; and the worktree not on `records`, though the goal says "one commit on `records`". — closed, read in the build at `a2c88346`
23. **Certain; a line. `by-hand.md`.** `records.md` has every checkpoint take it whole; Design 3 takes only the store and the pages unnamed. Say which. — closed, read in the build at `a2c88346`
24. **Nit. A folder with nothing to write needs no lock,** and no pause. Most have none, and 74 pauses of 30 ms or more are over 2 s. — closed, read in the build at `a2c88346`

**cl-albo1's question, does a waiting writer always get in?** Nearly, not always. A pause longer than the 20 ms gives a lone waiter a try in each, if its timer isn't
late; of several, one gets in and the rest wait for the next. A writer is refused only if it misses every pause for ten seconds, which short holds make
unlikely: that's 18 again. "Gets the lock before the render ends" is a fair check with a stepped clock.

**The staging:** 0.10 s, so under half a second is right.

**Verdict: changes asked on both.** The timings: approved once 13 and 14 are written in; the checkpoint: once 17, 18 and 19 are, 18 with devalbo's word. The rest are lines to write in with them, and no
other look is needed unless the shape changes. Risk: the timings medium, for the migration; the checkpoint medium, since it writes pages with the lock let go.

## The two subslices' contracts, round 2, 2026-12-22, cl-albo1 msgs 729, 732 and 738

**13 to 24 are closed as written** in the drafts devalbo approved, 18 by their answer to my ask 21.

**Read, whole:** slice-033a's `.contract.md` (`b69f33f1`), `.contract.ts` (`8c1501ff`), `.words.contract.ts` (`7f574ef4`) and `.stubs.patch` (`f442539f`); slice-033b's (`c65dbe88`, `0c28e218`,
`0490fae5`, `89a3f7fa`); Design 7. Beside them, slice-033's build at `4f48af5b`: `transactions.ts`, `folderLocked.ts`, `runBlock.ts`, `storeHolding.contract.ts`.

**Tried,** in scratch: both patches on a copy of `4f48af5b`, and `words.ts` given odd values; git's staging in a throwaway repo; the rows read on a copy of the records. No test suite, no `pnpm check`.

| What                                                                                                    | Came back                              |
| ------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| both patches, one over the other; the contract files in them and beside them                            | applied clean; the same                |
| `say`, then `read`, of a path with a space, two lines of git's words, or a cell with two spaces or none | said with no error, then can't be read |
| `say`, then `read`, of `orNone(…, "-")` given the value `-`                                             | read back as no value                  |
| `say`, then `read`, of two slots with spaces, `x on y` and `z`                                          | read back as `x` and `y on z`          |
| `CheckpointPath` given `.`, `:/`, `*`, `.git/index`                                                     | all taken                              |
| `git add` given `:/`, then with `--literal-pathspecs`                                                   | the whole repo staged; then refused    |
| `git add` given a page with no file, among others                                                       | exit 128, and nothing staged           |
| the new step sentences beside the steps there now                                                       | no clash seen, by reading              |
| every row read and checked (11,916), then the sliks gathered                                            | 0.09 to 0.25 s, and 0.06 to 0.12 s     |

### slice-033a, the lock's timings

25. **Certain; before a build. SQLite's side has no signature with a clock or the times** (principles 7 and 14). `HoldLockTimed` has both. For SQLite the page says "whatever runs the statement that takes the write lock", but
    `OpenSqliteStore`, `MakeSqliteStore` and `HoldingSqlite` have neither, and `transactionsOn` takes no clock in the build. Both halves call the first three. Asked: their timed types, beside `HoldLockTimed`, once C24's are settled. — closed, round 3
26. **Certain; before a build, since it's kept for good. Which lock refused a run is guessed, and dalbo knows it.** `StoreLocked` has `held`. The guess, the lock waited longer for, is wrong when a run waits 12 s for the folder over several takes, gets it, and
    is then refused SQLite after 10 s. The rows can't be put right later. Asked: the refusal is told as it happens, and kept as a measure of its own, `folder-lock-refused` or `sqlite-lock-refused`, 1, in `count`, a unit there now. — closed, round 3
27. **Likely; a line. `usage` can miss a run that's just being written.** It reads the store, then the pending file (`readUsage`): a write that takes the line and stores it in between leaves it in neither look. That's C20's fault again, and "lists again" doesn't mend it. Asked: the pending
    files, drains among them, are read first, then the store; a run seen twice is counted once, by its id. — closed, round 3
28. **Likely; a line. A line written whole but not renamed yet.** A dalbo killed there leaves a file no one takes or clears. Case 14 promises "every run whose line was whole". Asked: that file is named for its process too, and one whose process is gone is taken if whole, and
    cleared if not. — closed, round 3

**38, added last. Likely; a line. A measure can come out below 0.** `Clock.now` is `Date.now()`, which goes back when the machine's time is set right, and `durationMsSchema` refuses a negative. That would throw as a lock is let go, over the command's own answer.
Asked: a time that comes out below 0 is told as 0. — closed, round 3

**cl-albo1's question, an order in which a row still goes:** 28 is the only one I found. A take stopped after its write, or as it puts others' lines back, leaves a line twice, never none, and its id is the same.

### slice-033b, the checkpoint and the render

29. **Certain; before a build. The render can go on for ever, or nearly.** A turn writes "until the folder's done or `holdAtMost` is past". After three empty turns the pages are made **under** the lock: reading and gathering alone took 0.15 to 0.4 s, so 200 ms may be gone before a page is
    written. Then no turn writes any. Asked: `holdAtMost` counts from the turn's first page, and each turn that has pages to write writes one at least. Case 4 has a clock on which making them takes longer than `holdAtMost`. — closed, round 3
30. **Certain; before a build. The git port can't be given its processes, or a fake** (principle 7). `gitCheckpoints` is a constant `Checkpoints`, whose functions take only `top`, though its comment says "over `Processes`"; and `checkpointCli.ts` puts that constant in itself, though
    the contract says `Context.checkpoints`. Asked: a function from `Processes` to `Checkpoints`, given by `nodeContext`. — closed, round 3
31. **Certain; before a build. A path can stage everyone's work.** `.` is taken, and git reads `:/` and `*` as patterns: tried, `:/` stages the whole repo. `records.md` has a checkpoint take what's named, so nobody's half-done file goes in. Asked: `.`, and anything under `.git`, is a
    usage error; and paths reach git with `--literal-pathspecs`. A folder named is still that folder. — closed, round 3
32. **Certain; a line. A page with no file stops the staging.** "The pages the rows make" includes the slik pages when `sliksPages` is off, and one such path makes `git add` stage nothing. Asked: the pages that are there, or that git has. And say whether a page
    kept by hand is staged: the design says "named and left". — closed, round 3
33. **Likely; a line each. The refusals have codes and no words** (principle 4). Four leave devalbo something to do: `CHECKPOINT_STAGED`, `CHECKPOINT_CHANGED`, `CHECKPOINT_MERGING`, `GIT_BUSY`. Asked: the words of those, with the command that comes next, as slice-033's
    contract has for `STORE_LOCKED`. — closed, round 3
34. **Likely; a line. What a render does next, apart from doing it** (principle 14). Go on, let go, start again, or make them under the lock: that's worked out from the turns so far and the time. As one pure function, cases 3, 4 and 29's need no lock and no pages. The builder's to place; the contract
    names it. — closed, round 3
35. **Nit.** `stagingSchema`'s `files` is still a bare number, though the page says it's a `MeasureValue` now; and "1 pages rendered again". — closed, round 3

**cl-albo1's questions.** **Three turns:** short enough, about half a second with the lock held, once 29 is in. **`COMMIT_REFUSED`:** right. **The gap of some milliseconds:** right to say and not close; what it costs is a commit with one file too many, which devalbo can see.

### Design 7, `words.ts`

36. **Certain; before a build. `say` can say what `read` can't read, or reads as something else,** and gives no sign: the three `say` rows of the table above. git's words are the likely one, since a hook often prints several lines. It exists so that the pattern, the data and the words
    can't drift apart (principle 4). Asked: `say` reads back what it said, and throws if it isn't the same data. That's one line in `sentence` and one in `row`. — closed, round 3
37. **Nit. `row`** is exported to a code base where a row is a stored fact. `tableRow` says which (principle 2). — closed, round 3

**Is it the right size?** Yes: 132 lines, five functions, each used by these two contracts, and only zod beneath it. It's right in `packages/brands`, since it works from a brand's schema alone. I'd add nothing until a third contract needs it.

**Verdict: changes asked on both.** slice-033a: agreed once 25 and 26 are written in. slice-033b: once 29, 30 and 31 are. `words.ts`: once 36 is. The rest are lines to go in with them. No other look is needed, except at 25's signatures if they
change what 033a takes. cl-vk7 and cl-rv1 needn't wait for these to start their own reading.

## The two subslices' contracts, round 3, 2026-12-22, cl-albo1 msgs 747 and 753

**25 to 38 are closed as written.** 25's signatures are what I asked for, and don't change what slice-033a takes.

**Read, whole:** slice-033a's `.contract.md` (`eb7b593c`), `.contract.ts` (`a42dcce9`) and `.words.contract.ts` (`61d513f2`); slice-033b's (`16f2f30b`, `e3626b0d`, `007b1161`). Of the stub patches (`a94e0304`, `322acdbd`), `words.ts`, `lockTimes.ts`, `checkpoint.ts` and `checkpointCli.ts`. Beside them, `9bba6d60`'s change to `src/`, and slice-033's C26 and case 21, which say what that fix does.

**Tried,** in scratch: both patches apply clean to `9bba6d60`, the contract files in them the same as beside them; `words.ts` with the odd values of round 2; the git table in a throwaway repo, git 2.50.1. No test suite, no `pnpm check`.

| What                                                                                       | Came back                                       |
| ------------------------------------------------------------------------------------------ | ----------------------------------------------- |
| `say` of each odd value of round 2                                                         | read back the same, or thrown                   |
| `stage`'s `add` with a changed, a removed and an oddly named file                          | those alone staged                              |
| `stage`'s `add` with **no file on stdin**                                                  | exit 0, and **every change in the repo staged** |
| the same without `--all`                                                                   | exit 0, nothing staged                          |
| without `--all`, a removed file, a new one and an oddly named one                          | all three staged, the removal too               |
| `write-tree`, `commit`, `reset` with `index.lock` there                                    | exit 128, naming it, as the page says           |
| `COMMITTED_LINE.say` of a subject with U+2028 in it, which `checkpointSubjectSchema` takes | thrown                                          |

**39. Certain; before a build. With no file to stage, `stage` stages everyone's work.** `add --all --pathspec-from-file=-` given an empty stdin takes the whole repo, and exits 0. That's what `stage` meets whenever nothing under `paths` has changed, the `CHECKPOINT_NOTHING` case, so a checkpoint with
nothing to do would commit every half-done file on `records`. It's 31's fault by another way. Asked: with no file picked, `stage` gives `nothing` and never runs `add`; `--all` goes from the row, since an exact name stages a removal without it, and an empty list then stages nothing; and case 25 has
the empty list, with another file changed, and looks that no `add` was run. — closed, cl-albo1 msg 757

**40. Nit. A subject with U+2028 or U+2029 in it** is taken, and `COMMITTED_LINE.say` then throws once the commit is made, so a commit that's there looks failed. Asked: the subject's schema refuses them with the other line breaks. — closed, cl-albo1 msg 757

**41. Nit. `sqliteRowsIn`,** the bring-up's read of an older store, waits for a busy file by `lockWait` and isn't in the list of what's given a `LockTiming`. "Whatever it is" covers it; naming it saves the builder finding it. — closed, cl-albo1 msg 757

**Verdict.** slice-033a and `words.ts`: **agreed.** slice-033b: **agreed once 39 is written in,** with no other look needed.

## The two subslices' contracts, round 4, 2026-12-22, cl-albo1 msgs 776 and 779

**Read,** at `95068245c5510a82a7ab5e41c68846fc359b9da0`: slice-033b's `.contract.md` (`bc231986`), the staging and case 27; slice-033a's (`654f826d`), the waiting files' names, `scrubCheck.ts --pending` and case 19. Beside them, at `219a76ae`: `pagesWritten.ts`, `pending.ts`, `secrets/check.ts` and `bin/scrubCheck.ts`. Read alone: nothing tried, no test run.

**Both changes are right in what they do.** The staging writing the stale pages first closes a real gap, and the names let one rule find every waiting file. Each needs a little more said:

**42. Certain; blocks (`cl-rp1/236#1`, contract). The staging writes pages now, and doesn't look at the store's version.** Each turn of the render does, since a `migrate` may have come while the lock was free, and an older dalbo would write its older pages over the new (22's fault). The lock is free between the render and the staging too, and until this change the staging wrote nothing. Asked: the staging judges `version` under its hold before it writes a page, `StoreMovedOn` as a turn's, nothing staged; and case 8 has it at the staging. — closed, cl-albo1 msg 783

**43. Certain; rides (`cl-rp1/236#2`, contract). A page named stale that can't be written isn't said.** A write says it, keeps the facts and goes on. For a checkpoint that's a commit with the new facts and the old page, and "in the commit whole" isn't so. Asked: say which, that it goes on and says so, or refuses. I'd go on, since the page stays named and the next write mends it. And a page kept by hand is still on the list after the render, so the staging would say it a second time: "said once" is to hold for the whole command. — closed, cl-albo1 msg 783

**44. Likely; rides (`cl-rp1/236#3`, contract). `scrubCheck` meets a file gone since it was listed.** Any command that writes takes the waiting files by renaming them, so one listed may not be there to read, and the check then says it can't be read, exit 2, with nothing wrong. Read on past it instead, a secret in it would be missed. Asked: it lists again, a set number of times, as a view does. — closed, cl-albo1 msg 783

**Verdict.** slice-033a's contract: **agreed,** 44 a line to go in. slice-033b's: **agreed once 42 is written in.** No other look needed.

## slice-033b, round 5, 2026-12-22 (cl-albo1 msgs 807 and 810, cl-rv1 msg 351)

**Read,** at `556864dca1bf4371d6d42d4189ff7bbfe869164b`: the contract as it is at `00eaeb8e` and its code, against the `d8d7574f` I agreed; cl-rv1's verification plan, whole; `journal.ts`, `jsonWrite.ts`, `judged.ts`; and cl-albo1's reconciliation. Sent as cl-rp1 msg 245, cl-rv1's copy 246. No test run.

**`stillCurrent` in place of `version` is right,** and the staging asks it before it writes a page, as 42 asked.

**45. Certain of the order, likely of the harm; blocks (`cl-rp1/245#1`, contract). A journal is replayed before `stillCurrent` is asked;** an open judges first. The first hold doesn't ask at all. Tried on `main`'s code: a journal whose last line has a field more is read as torn, and `replayJournal` removes it, so a newer dalbo's facts go from the JSON store. A row of an unknown kind is replayed as it is. Asked: `stillCurrent` first under each hold that replays, and case 8 with a journal, still there after the refusal. — closed, cl-albo1 msg 819

**46. Certain; rides (`cl-rp1/245#2`, contract). A page's `.writing` file, in a folder named, would be committed.** cl-rv1 found the journal's (its msg 351). Asked: never staged, for each log, page and list. — closed, cl-albo1 msg 815

**47. Likely; rides (`cl-rp1/245#3`, check). P-RENDER can pass having met nothing.** Asked: it counts what its seeds met, and fails when one was never met. — closed, cl-rv1 msg 354

**48. Certain; rides (`cl-rp1/245#4`, check). H1 reads each commit's logs whole,** and a commit with a fact and its old page would pass. Asked: `pages render --check` on each commit's files. — closed, cl-rv1 msg 354

**Verdict.** The verification plan: **agreed,** 47 and 48 to go in. The contract: **agreed once 45 is written in,** with no other look needed. cl-vk7's plan hasn't come yet.

## slice-033b, round 6, 2026-12-22 (cl-albo1 msgs 815 and 816, cl-vk7 msg 312)

**Read:** the contract at `891deca7ef8193e5c0bc204ac5aec536296f05ce`, against `00eaeb8e`, and its code. Sent as cl-rp1 msg 248, cl-vk7's copy 249. No test run. cl-vk7's plan at `4d571556` isn't read: cl-albo1 asks to wait for its next hash.

**46 is closed by `may`.** 45 isn't in this head, made before it was sent, and was sent again, to cl-vk7 too, since it changes that plan's parts 4 and 6.

**49. Nit; rides (`cl-rp1/248#1`, docs).** `CHECKPOINT_STAGED` says `as it was` for its second look, when pages have been rendered. — closed, cl-albo1 msg 819

**Verdict.** What changed is right; the contract is **agreed once 45 is written in.**

## slice-033b, round 7: the implementation plan, 2026-12-22 (cl-vk7 msg 313, cl-albo1 msg 819)

**Read, whole:** `implementation.md` at `48065c73b533376f32b3bbeb5c5d4e57e7fb9d3c`; the contract at `e6227c7b1c8f5ebc1498b265941b4d90736a8a4a`; and the code it changes: `jsonStore.ts`, `pagesWritten.ts`, `storeAccess.ts`, `judged.ts`, `adapters/facts.ts`, `factsCopy.ts`, `import.ts`, `export.ts`. Sent as cl-rp1 msg 250, cl-albo1's copy 251. By reading: nothing tried, no test run.

**45 and 49 are closed as written.** The contract: **agreed.**

**50. Certain; blocks (`cl-rp1/250#1`, plan). `facts copy` would be refused when a store is lost.** It opens the JSON store by `judgedToCopy`, and the plan gives `openJsonStore` a `stillCurrent` made of `judgedFor`, which refuses a lost store. `StoreMovedOn` isn't caught there either. Asked: copy's own, of `judgedToCopy`, said by `copyFacts`, with two tests. — closed, cl-vk7 msg 314

**51. Certain; rides (`cl-rp1/250#2`, plan). `nextOfTurn` lets go at a folder's end with a hold given,** where the contract says one go. — closed, cl-vk7 msg 314

**52. Nit; rides (`cl-rp1/250#3`, check). `stillCurrent`'s own time under the hold** is measured with the rest. — closed, cl-vk7 msg 314

**Verdict.** **Agreed once 50 is written in,** with no other look needed.

## slice-033b, round 8, 2026-12-22 (cl-rv1 msg 354, cl-albo1 msgs 823 and 824)

**47 and 48 are closed,** by cl-rv1's word, at `181ad67a`; that plan isn't read again. **The contract at `403b5040` has 50's line** as I asked, read. 50 to 52 stay open till cl-vk7 has them in its plan.
