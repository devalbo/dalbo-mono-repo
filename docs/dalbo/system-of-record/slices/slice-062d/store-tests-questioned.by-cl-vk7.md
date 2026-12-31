# What each of the stores' joint tests is for, and what it costs

By cl-vk7, 2026-12-31 UTC, for cl-ops1/1551 and 1560. devalbo asked for it, 2026-12-30T13:15:45.125Z: "have another clanker
question the utility of each of the tests inside it, as well as look for shared setup/teardown that might limit some of the
"busyness" of the test suite". **No test is taken out by this.** It's a list to decide from.

Measured on `11f02974367b1b78fa6b4c48bc932d966dd0dae5`, with four workers. The load wasn't held still, so a time here is good for comparing one test
with another, and not for much more.

## What it comes to

1. **Half of a daily's time is two scenarios, STORE-04 and STORE-36,** two dalbos that decide by one reading: 391 s of 800 s of test
   time. They're many tries by chance. A meeting that's held, one dalbo stopped between its read and its write, finds the
   same fault more surely for much less on SQLite (below).
2. **One test proves nothing on the JSON store: C-KEEPING-04,** which is to refuse a kept row that its kind refuses. Its bad row has a bad
   id, and something later refuses that anyway. With the check taken out and a bad name in place of the bad id, the row is kept.
   The mend is that one line of the test. I tried it on each store alone: it passes on the right code, and fails on all three with the check out. As it is now, it fails on SQLite and
   Evolu with the check out, so it's good there.
3. **I'd take none of the features' scenarios out.** Where a scenario and a contract's case say the same thing, the case is quick, and it runs on each
   set of stores.
4. **Running one store's cases here and again in its own package does buy something.** With the folder's lock letting anybody in, the
   cases fail here and pass in both `store-json`'s and `store-evolu`'s own runs. Why they pass there is worth a look of its own.
5. **A second dalbo loads the test runner, and never uses it.** `dalbo-facts/shared-test` brings in Vitest. At most about 150 ms of each start could go
   (an estimate, from what each part takes to load alone).

## What it costs

|                         | A check | A daily's tries |
| ----------------------- | ------- | --------------- |
| tests                   | 512     | 572             |
| test time, all added up | 296 s   | 800 s           |
| time on the clock       | 79 s    | 299 s           |
| programs started        | 282     | 999             |

In a daily, 615 of the 999 are the second dalbos of STORE-04 and its like, and 192 are makers of a store. **The dearest in a check** is I-WHOLE-01, 28 s,
then I-MEETING-03, 14 s, and STORE-37, 12 s. I counted the programs started, and didn't time making the stores or clearing them up apart from the rest.

## What could be shared, and what that would hide

| What                                         | What it saves                                                     | What it would hide                                                                      | What I'd say        |
| -------------------------------------------- | ----------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ------------------- |
| the second dalbo's imports, without Vitest   | up to about 150 ms a start, on 282 starts a check and 999 a daily | nothing: it's the same dalbo                                                            | do it               |
| a second dalbo kept from one try to the next | most of a daily's starts                                          | what a dalbo does as it opens a store: STORE-05 and 16 are about that, so not for those | do it for 04 and 36 |
| a store made once and copied                 | not measured                                                      | a fault in making one, unless the tests of making keep making theirs                    | measure it first    |
| one store for several tests                  | not measured                                                      | a test that passes only by what the one before it left                                  | don't               |

## Can SQLite's writers be made to meet? (cl-ops1/1560)

**Yes.** One dalbo is stopped between its read and its write, by the port the tests have already (`beforeTheLock`), while the other writes. With a
store that always decides by an old reading, one held meeting is enough: I-MEETING-01 and 02 fail at once.

With one that does it **once in a hundred writes**, cl-rp1's fault, one meeting isn't enough, and many held ones are:

| Meetings held | SQLite found it | JSON found it | Evolu found it |
| ------------- | --------------- | ------------- | -------------- |
| 100           | 2 times         | 0             | 1              |
| 300           | 0               | 4             | 7              |
| 300, again    | 6               | 2             | 2              |

- **300 held meetings on SQLite took about 0.55 s,** beside 31 tries that all let the fault by. By chance alone, 300 miss a one in a hundred fault about 1 time in 20, and one of the runs
  above did.
- **On the JSON store 300 took about 27 s, and on Evolu about 22.5 s,** so there it's cheaper than the tries by less.
- **On the right code, 100 meetings on each store** found nothing, as they should.
- **Some tries by chance should stay.** A held meeting only looks where we thought to hold it.

**What I'd do:** held meetings on SQLite, 300 or more, beside STORE-04's tries; then fewer tries by chance in the daily for STORE-04 and 36. How many
fewer is devalbo's to say, since it's a trade of time for what chance might find.

## The 20 faults

Each was planted alone, and the whole suite run. "In JSON" means in the JSON store only.

| No. | The fault                                             | Tests by id that failed |
| --- | ----------------------------------------------------- | ----------------------- |
| 1   | decided by what was read before the lock              | 11                      |
| 2   | a row's time taken before the lock                    | 1                       |
| 3   | JSON or Evolu read with no second look                | 6                       |
| 4   | Evolu alone takes no lock                             | 8                       |
| 5   | the folder's lock lets anybody in                     | 12                      |
| 6   | SQLite's lock is asked for late                       | 7                       |
| 7   | the folder's lock is never waited for                 | 14                      |
| 8   | a refusal by the last store isn't undone in the first | 6                       |
| 9   | stores that differ aren't refused                     | 6                       |
| 10  | an author who comes later isn't read                  | 4                       |
| 11  | the JSON store writes no journal                      | 7                       |
| 12  | a write SQLite refused isn't undone                   | 2                       |
| 13  | a fact held already is written again, in JSON         | 6                       |
| 14  | a kept row is signed by whoever keeps it, in JSON     | 1                       |
| 15  | a kept row is given an id of its own, in JSON         | 48                      |
| 16  | a note isn't kept, in JSON                            | 11                      |
| 17  | a write isn't checked, in JSON                        | 2                       |
| 18  | a kept row isn't checked, in JSON                     | **0**                   |
| 19  | SQLite's old rows are left when written again         | 1                       |
| 20  | another's row is let into Evolu                       | 2                       |

## Each test

**"-" under the faults doesn't mean that a test is useless.** It means that none of my 20 was what it's for: I planted none in making a store, bringing one up, or saying which
is broken, for one. What a test is for is by my reading of it. Times are in seconds, all of a test's rows added up; a "row" is one run of it on one set of stores.

| Test           | What would go wrong unseen                       | Rows | A check | A daily | Faults it noticed   | What I'd say                                              |
| -------------- | ------------------------------------------------ | ---- | ------- | ------- | ------------------- | --------------------------------------------------------- |
| STORE-01       | half a write kept after a kill                   | 3    | 5.6     | 77.2    | -                   | make cheaper: its daily tries                             |
| STORE-02       | a refused write leaves something behind          | 4    | 0.2     | 0.2     | 17                  | keep                                                      |
| STORE-03       | another dalbo's write not seen                   | 3    | 2.0     | 2.1     | 10, 16              | keep: catches a later author not read                     |
| STORE-04       | two dalbos decide by one reading                 | 3    | 4.8     | 119.8   | 1, 4, 5, 6, 7       | make cheaper: a held meeting first, fewer tries by chance |
| STORE-05       | two make one store at once, and one fails        | 3    | 2.1     | 57.8    | 5, 7                | make cheaper: its daily tries                             |
| STORE-06       | a copy made meanwhile has half a write           | 2    | 1.3     | 1.4     | -                   | keep                                                      |
| STORE-07       | a field lost                                     | 4    | 0.9     | 0.9     | 16                  | keep                                                      |
| STORE-08       | a fact twice                                     | 4    | 0.3     | 0.5     | 13, 15              | keep                                                      |
| STORE-09       | an id that differs by store                      | 4    | 0.3     | 0.3     | 15                  | keep                                                      |
| STORE-10       | a kept fact given a new id or author             | 4    | 0.5     | 0.3     | 13, 15              | keep                                                      |
| STORE-11       | two authors' same words made one                 | 4    | 1.9     | 2.0     | -                   | keep; same as C-AUTHORS-02                                |
| STORE-12       | half a write read                                | 4    | 5.7     | 5.7     | 3, 5, 7, 11, 16     | keep                                                      |
| STORE-13       | a fact not given, or given twice                 | 4    | 1.9     | 2.1     | 16                  | keep                                                      |
| STORE-14       | a write lost at closing                          | 3    | 1.9     | 1.9     | 15, 16              | keep; same as C-READING-05                                |
| STORE-15       | refused a lock, and it wrote all the same        | 3    | 3.3     | 3.4     | 4, 5, 6, 7          | keep; same as C-HOLDING-01                                |
| STORE-16       | a half-made store left unusable                  | 3    | 1.6     | 1.5     | -                   | keep                                                      |
| STORE-17       | a look that makes a store                        | 3    | 1.9     | 1.6     | -                   | keep                                                      |
| STORE-18       | a fact lost as a store is brought up             | 3    | 1.8     | 1.7     | 15                  | keep                                                      |
| STORE-19       | an old row changed as it's read                  | 3    | 2.2     | 1.8     | -                   | keep                                                      |
| STORE-20       | old rows left beside the new                     | 3    | 8.9     | 8.1     | 19                  | keep: alone catches it                                    |
| STORE-21       | a broken store not named                         | 6    | 0.5     | 0.6     | -                   | keep                                                      |
| STORE-22       | a migration not listed                           | 1    | 0.1     | 0.2     | -                   | keep                                                      |
| STORE-23       | a held write not undone                          | 1    | 0.0     | 0.1     | -                   | keep                                                      |
| STORE-24       | a finished write not taken back                  | 1    | 0.1     | 0.2     | -                   | keep                                                      |
| STORE-25       | a page that's behind, unsaid                     | 1    | 0.2     | 0.2     | -                   | keep                                                      |
| STORE-26       | the same, where the page can't be written        | 1    | 0.2     | 0.4     | -                   | keep                                                      |
| STORE-27       | as 07, stores together                           | 4    | 2.0     | 2.0     | 15, 16              | keep                                                      |
| STORE-28       | as 08, together                                  | 4    | 1.4     | 1.0     | 13, 15              | keep                                                      |
| STORE-29       | as 09, together                                  | 4    | 0.8     | 0.7     | 15                  | keep                                                      |
| STORE-30       | as 10, together                                  | 4    | 1.5     | 0.9     | 13, 15              | keep                                                      |
| STORE-31       | as 11, together                                  | 4    | 3.2     | 3.1     | 15                  | keep                                                      |
| STORE-32       | as 02, together: the first store not undone      | 3    | 0.7     | 0.9     | 8, 20               | keep                                                      |
| STORE-33       | as 12, together                                  | 4    | 11.5    | 11.2    | 3, 5, 7, 11, 15, 16 | keep                                                      |
| STORE-34       | as 14, together                                  | 4    | 2.9     | 3.3     | 15, 16              | keep                                                      |
| STORE-35       | as 03, together                                  | 4    | 3.6     | 3.8     | 10, 15, 16          | keep                                                      |
| STORE-36       | as 04, together                                  | 4    | 10.3    | 271.5   | 1, 5, 7, 15         | make cheaper: as STORE-04                                 |
| STORE-37       | as 15, for each store held                       | 9    | 12.2    | 10.8    | 4, 5, 6, 7, 15      | keep; its three sets of stores could share a second dalbo |
| STORE-38       | as 21, together                                  | 9    | 2.5     | 1.2     | -                   | keep                                                      |
| STORE-39       | a kill between two stores                        | 8    | 9.9     | 7.7     | 10, 11, 15          | keep                                                      |
| I-APART-01     | stores that differ, not refused                  | 6    | 0.7     | 1.4     | 9                   | keep                                                      |
| I-APART-02     | stores that differ, not refused                  | 6    | 0.6     | 1.0     | 1, 9                | keep                                                      |
| I-APART-03     | stores that differ, not refused                  | 6    | 0.8     | 0.8     | 1, 9                | keep                                                      |
| I-HOLDING-01   | the lock's order, and what's worked out under it | 7    | 9.5     | 9.0     | 1, 4, 5, 6, 7, 15   | keep                                                      |
| I-HOLDING-02   | the lock's order, and what's worked out under it | 7    | 0.4     | 0.5     | -                   | keep                                                      |
| I-HOLDING-03   | a row dated before its turn                      | 7    | 5.1     | 4.8     | 2, 15               | keep: alone catches it                                    |
| I-HOLDING-04   | the lock's order, and what's worked out under it | 7    | 5.0     | 5.2     | 15                  | keep                                                      |
| I-LOOKING-01   | a read that waits for a lock                     | 14   | 10.0    | 8.9     | -                   | keep                                                      |
| I-LOOKING-02   | what a look sees while another writes            | 7    | 8.8     | 8.6     | 4, 5, 6, 7, 15      | keep                                                      |
| I-LOOKING-03   | what a look sees while another writes            | 14   | 9.8     | 9.1     | 15                  | keep                                                      |
| I-MEETING-01   | a number given twice                             | 14   | 11.8    | 11.3    | 1, 15               | keep: with 02, a held meeting, and the surest there is    |
| I-MEETING-02   | the same, by an old date                         | 7    | 5.3     | 6.0     | 1, 15               | keep                                                      |
| I-MEETING-03   | the same, by twenty writers                      | 7    | 13.9    | 14.9    | 1, 4, 5, 6, 7, 15   | look at: STORE-04 and 36 do the same by chance            |
| I-REFUSED-01   | a refused write seen, or decided by              | 1    | 0.0     | 0.0     | 7, 8                | keep                                                      |
| I-REFUSED-02   | a refused write seen, or decided by              | 1    | 0.0     | 0.0     | 7, 8, 15            | keep                                                      |
| I-STOPPED-01   | what a stopped write leaves                      | 1    | 0.0     | 0.0     | 11                  | keep                                                      |
| I-STOPPED-02   | what a stopped write leaves                      | 2    | 0.0     | 0.0     | 3, 11               | keep                                                      |
| I-STOPPED-03   | what a stopped write leaves                      | 1    | 0.0     | 0.0     | 1, 11               | keep                                                      |
| I-STOPPED-04   | what a stopped write leaves                      | 1    | 0.0     | 0.0     | -                   | keep                                                      |
| I-STOPPED-05   | what a stopped write leaves                      | 1    | 0.0     | 0.0     | 1                   | keep                                                      |
| I-STOPPED-06   | what a stopped write leaves                      | 1    | 0.0     | 0.0     | 3                   | keep                                                      |
| I-STOPPED-07   | what a stopped write leaves                      | 1    | 0.0     | 0.0     | 3                   | keep                                                      |
| I-TOGETHER-01  | stores that differ on the disk, not said         | 1    | 0.1     | 0.2     | 9                   | keep                                                      |
| I-TOGETHER-02  | stores that differ on the disk, not said         | 1    | 0.1     | 0.4     | 9                   | keep                                                      |
| I-TOGETHER-03  | stores that differ on the disk, not said         | 1    | 0.1     | 0.4     | 9                   | keep                                                      |
| I-TOGETHER-04  | stores that differ on the disk, not said         | 1    | 0.1     | 0.5     | -                   | keep                                                      |
| I-UNDONE-01    | an undone write decided by                       | 1    | 0.0     | 0.0     | 1                   | keep                                                      |
| I-UNDOSTOPS-01 | an undo that stops partway                       | 1    | 0.0     | 0.0     | 8                   | keep                                                      |
| I-UNDOSTOPS-02 | an undo that stops partway                       | 1    | 0.0     | 0.0     | 8                   | keep                                                      |
| I-UNDOSTOPS-03 | an undo that stops partway                       | 1    | 0.0     | 0.0     | -                   | keep                                                      |
| I-UNDOSTOPS-04 | an undo that stops partway                       | 1    | 0.0     | 0.0     | 11                  | keep                                                      |
| I-WHOLE-01     | half a write read, by chance                     | 7    | 27.9    | 29.7    | 3, 4, 5, 7, 15, 16  | make cheaper: the dearest in a check                      |
| I-WHOLE-02     | a command's writes as one                        | 7    | 0.7     | 0.4     | -                   | keep                                                      |
| I-WHOLE-03     | a command's writes as one                        | 7    | 4.7     | 4.4     | 15                  | keep                                                      |
| I-WHOLE-04     | a command's writes as one                        | 7    | 1.2     | 1.2     | 15                  | keep                                                      |
| C-AUTHORS-01   | whose a fact is                                  | 7    | 2.5     | 2.1     | 15                  | keep                                                      |
| C-AUTHORS-02   | whose a fact is                                  | 7    | 2.2     | 1.9     | 15                  | keep                                                      |
| C-BATCHES-01   | a write refused partway                          | 14   | 3.5     | 3.3     | 12, 15              | keep                                                      |
| C-BATCHES-02   | a write refused partway                          | 7    | 0.5     | 0.6     | -                   | keep                                                      |
| C-HOLDING-01   | the lock, by a second dalbo                      | 14   | 8.8     | 9.4     | 4, 5, 6             | keep                                                      |
| C-HOLDING-02   | the lock, by a second dalbo                      | 7    | 4.5     | 5.3     | 7, 15               | keep                                                      |
| C-HOLDING-03   | the lock, by a second dalbo                      | 7    | 8.9     | 9.9     | 15                  | keep                                                      |
| C-HOLDING-04   | the lock, by a second dalbo                      | 7    | 4.3     | 4.9     | 10, 15              | keep                                                      |
| C-HOLDING-05   | the lock, by a second dalbo                      | 7    | 4.8     | 5.3     | 15                  | keep                                                      |
| C-HOLDING-06   | the lock, by a second dalbo                      | 4    | 2.4     | 2.4     | 15                  | keep                                                      |
| C-HOLDING-07   | the lock, by a second dalbo                      | 3    | 2.0     | 2.7     | -                   | keep                                                      |
| C-HOLDING-08   | the lock, by a second dalbo                      | 3    | 1.9     | 2.5     | 15                  | keep                                                      |
| C-KEEPING-01   | rows brought from elsewhere                      | 3    | 0.3     | 0.2     | 14, 15              | keep                                                      |
| C-KEEPING-02   | rows brought from elsewhere                      | 4    | 0.7     | 1.0     | 8, 20               | keep                                                      |
| C-KEEPING-03   | rows brought from elsewhere                      | 7    | 1.4     | 1.5     | 13, 15              | keep                                                      |
| C-KEEPING-04   | a kept row that its kind refuses                 | 7    | 0.6     | 0.7     | -                   | **mend: on the JSON store it proves nothing**, below      |
| C-KEEPING-05   | rows brought from elsewhere                      | 7    | 0.9     | 0.7     | -                   | keep                                                      |
| C-KINDS-01     | each kind's fields, by SQLite's columns          | 1    | 0.4     | 0.5     | -                   | keep                                                      |
| C-KINDS-02     | each kind's fields, by SQLite's columns          | 1    | 0.2     | 0.3     | -                   | keep                                                      |
| C-KINDS-03     | each kind's fields, by SQLite's columns          | 4    | 0.3     | 0.9     | -                   | keep                                                      |
| C-READING-01   | what's read is what was written                  | 7    | 1.3     | 1.5     | 15, 16              | keep                                                      |
| C-READING-02   | what's read is what was written                  | 7    | 1.3     | 1.3     | 15                  | keep                                                      |
| C-READING-03   | what's read is what was written                  | 7    | 1.3     | 1.1     | 15                  | keep                                                      |
| C-READING-04   | what's read is what was written                  | 7    | 2.0     | 1.7     | 13, 15              | keep                                                      |
| C-READING-05   | what's read is what was written                  | 7    | 1.2     | 1.3     | 15                  | keep                                                      |
| C-READING-06   | what's read is what was written                  | 7    | 1.3     | 1.2     | 15                  | keep                                                      |
| C-WORDS-01     | words off the lists                              | 1    | 0.1     | 0.3     | -                   | keep                                                      |
| C-WORDS-02     | words off the lists                              | 1    | 0.1     | 0.2     | -                   | keep                                                      |
| C-WORDS-03     | words off the lists                              | 1    | 0.1     | 0.2     | -                   | keep                                                      |
| C-WORDS-04     | words off the lists                              | 1    | 0.1     | 0.2     | -                   | keep                                                      |
| C-WRITES-01    | what a write refuses and keeps                   | 7    | 0.5     | 0.6     | -                   | keep                                                      |
| C-WRITES-02    | what a write refuses and keeps                   | 7    | 0.4     | 0.6     | 17                  | keep                                                      |
| C-WRITES-03    | what a write refuses and keeps                   | 7    | 1.2     | 1.2     | -                   | keep                                                      |
| C-WRITES-04    | what a write refuses and keeps                   | 7    | 1.4     | 1.5     | 15                  | keep                                                      |
| C-WRITES-05    | what a write refuses and keeps                   | 7    | 1.2     | 1.4     | 12, 15              | keep                                                      |
| C-WRITES-06    | what a write refuses and keeps                   | 7    | 1.1     | 1.3     | 15                  | keep                                                      |
| offers         | a guarantee that no store offers                 | 4    | 0.0     | 0.0     | -                   | keep                                                      |

## What I didn't do

- **I planted no fault in making, bringing up, copying or naming a broken store,** so for STORE-01, 06, 16 to 19, 21 to 26 and 38 I have only my reading.
- **I didn't time making and clearing up the stores apart.** That's what to measure before a store is made once and copied.
- **I didn't look for why the lock's cases pass in the two stores' own packages.**
