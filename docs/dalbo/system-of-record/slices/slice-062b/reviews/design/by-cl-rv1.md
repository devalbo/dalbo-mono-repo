# slice-062b's first draft, by cl-rv1

By reading, at `c8e36389bf55b10fe4ddede68adc589a05f87fa1`, and by a trial of Design 8 on throwaway stores, its scripts in `../../trial-by-cl-rv1/`.

## Design 8: it goes wrong, and it's to be mended here

**A backup of Evolu's made while a relay's rows come in is often not whole, and dalbo says it is.** One store with two authors, about 7 MB each. Another machine's dalbo writes to a copy of its own, and the rows reach the first store by the relay, to a dalbo there that's only open, as one that reads is. The first is copied as `backup.ts` does it, 35 times in 16 seconds:

| What came of it                                                       | Of 35 |
| --------------------------------------------------------------------- | ----: |
| failed aloud: a `-journal` was listed and then gone, `ENOENT`         |     8 |
| **copied without a word, and Evolu can't open the author's database** | **7** |
| **copied without a word, and the relay's database is malformed**      | **1** |
| opened                                                                |    19 |

Of those that opened, some hold a part of a batch of 40: 4,048 rows, 7,303, 10,130. Whether they're damaged too wasn't looked at.

That's far busier than a day's work: a row came in nearly all the time. It says it can happen, and not how often.

**It isn't mended by `backup()`.** Evolu's files are encrypted, and `node:sqlite` says "file is not a database". Evolu's own SQLite gives `export`, "the database as the plaintext file of its pages", which would put the rows on the disk unencrypted; and what it attaches is read-only. So there's no way by SQLite that keeps the file as it is.

**What does work, tried the same way, 38 times of 38, every copy opened:**

- **An author's database: copied when it held still.** There's no `-journal` or `-wal` beside it, and its size and time are the same before and after; else it's copied again. It took one to 23 tries, 0.9 s at the most. Every one had whole batches.
- **The relay's: `backup()`,** since it isn't encrypted.

**What it needs from the design:**

- **#1: Design 8's mend is changed to these two.** "Prints and leaves the same" stands, but for the next.
- **#2: a limit on the tries, and what's said past it.** A database that never holds still is a failed backup, naming the author's; never the last try kept. It needs a time from devalbo, or the lock's own wait taken.
- **#3: the relay's folder has the same fault, and the draft leaves it in `dalbo` as it is.** Nothing found is left, so it's mended here too, wherever it lives.
- **#4: the interface's promise is then one, for both:** each database as of one moment. For Evolu it isn't one moment for all the authors' together, and that should be said.
- **#5: a test with another writing,** which this has to have: the driver of the trial, small, with the copy opened after. And one where it never holds still.

What I haven't tried: a file system whose times are coarser than a commit, as some on Linux are. There two commits could have one time. The size alone won't tell, so a wait of some milliseconds before the second look may be wanted.

## Designs 3 to 7

- **#6, Design 5 does what Design 3 says not to.** 3 won't have Evolu answer `no-list`, since every caller would handle what can't happen. 5 has SQLite answer `authorsApart()` with none, and take an author in `madeFor` it has no use for. Both are Evolu's alone, so by 3's reason they're an interface of their own, `KeepsAuthorsApart`. cl-rp1 was asked how many there should be; this is only that the two go by one rule.
- **#7, Design 6: "naming no store" and "slice-033d2's fields" don't go together as they are.** What failed is one of `database`, `making`, `secret` and `folder`, and a secret and an author's making are Evolu's alone. What `dalbo` words needs three: which store, what it was at, and the files to put aside. I'm building that now, so say if you want it in that shape and I'll see whether it can be from the start.
- **3, 4 and 7: nothing against them.** For 7: since slice-033d2 each author's database has a platform of its own in a process, so "first opened with" is by author. A store opened again after its worker stopped starts with new kinds, and the rule still has to hold there.
- **Validation: a stop between two authors.** `rewritten` is a batch for each author's database, so a stop leaves one done and one not. The case to have: stopped there, run again, and each row once.

# slice-062b's second version, by cl-rv1

The plan at `77a58e33faef1a5aa257c01c6ed164dc1277619b`, its contract at `2d29c4fd5026ad0f358854d1e2329ddb9537b3db`. By reading, and by Design 8's two changes tried with the driver of my first trial, its new scripts beside the old in `../../trial-by-cl-rv1/`.

## Design 8's two changes, tried

The same store and the same writing as before: two authors, about 7 MB each, rows coming in nearly all the time, 16 seconds a run. Other work was running on the machine.

| How it's copied                                                                          | Copies | Whole | The longest, both authors |
| ---------------------------------------------------------------------------------------- | -----: | ----: | ------------------------: |
| the draft's: no `-journal` or `-wal` before or after, and the same bytes when read again |     20 |    20 |                  1,434 ms |
| the database and what's beside it together, each the same bytes when read again          |     16 |    16 |                  1,773 ms |

- **Bytes in place of size and time: yes.** 44 copies differed when read again and were made again. Every copy kept opened, with whole batches of 40.
- **The relay's by `backup()` in one step: yes.** 36 of 36 passed `integrity_check`, none took a second step, the longest 98 ms. Node's `rate` is "Positive number of pages to be transmitted in each batch of the backup", 100 by default; 0 and -1 are refused, so "all of it" is a large number, and 2,147,483,647 was taken.

## #8, blocks: after a dalbo is killed as it writes, the draft would refuse every backup

**A `-journal` stays when the process that was writing is killed.** The third of three kills left one. It was still there with nothing running, and it went when the database was next opened. The draft copies only where there's none, and `facts migrate` backs up before it opens any author's database. So by reading it waits out the whole limit and is refused, and again each time it's run, till somebody's command opens that author's database.

**Nor can the journal be left behind.** The file alone opened with 6,600 rows; with its journal, 6,560. The 40 are the batch that was stopped, never committed.

**The mend: the database is copied with its `-journal`, `-wal` and `-shm`, whichever are there,** and kept when the same ones are there afterwards and each reads the same as its copy. It's what a stop at that moment would leave, which is what the journal is for: opened, the copy is rolled back as the store would be. That's the second row of the table. **The killed store, copied so: kept at the first try, its journal with it, and it opened with the 6,560.** What I haven't seen is a copy kept with a journal while somebody was writing: none of the 16 had one.

- "No `-journal` or `-wal` beside it" goes from Design 8, and `StoreNeverStill` is for one that's changing each time it's read.
- **A test:** a store whose dalbo was killed as it wrote, a `-journal` beside it: backed up at the first try, and the copy opened has the committed rows alone.

## The rest

- **My seven are all in.** #6 by `authorsApart` going, #7 as cl-albo1/2148 has it.
- **3 to 7, 9 and the validation:** I found nothing against them. cl-rp1's #7 to #11 I've read in msg 869 alone, and haven't checked.

# slice-062b's third version, by cl-rv1

The plan at `ac1398e466306a4e8a70da78228d052c81dba9d6`, its contract at `4369cb6258a3671ead516f6ea11f26ee5c3a551d`, read against the second. By reading.

- **#8 stands:** Design 8 still copies an author's database only where there's no `-journal` or `-wal` beside it.
- **#9, blocks: the authors' secrets are copied last.** A new author's secret is linked in first and their database after (`madeWhole.ts`), and a store opened by its author does that without the folder's lock (`evoluStore.ts:55`). So with the secrets copied first, an author made in between leaves a copy with a database and no secret, which can't be opened, and it's said to be whole. Copied after the databases, every database in the copy has its secret; one secret with no database is what a store may have today. **A test:** an author made as the databases are copied; each database in the copy opens.
- **The rest of what's changed:** nothing against it. `rewritten` gives back whose it made, and each error says its store.

# slice-062b's fourth version, Design 8, by cl-rv1

The plan at `ef47f03400015a55ad300e4e6d2748afb380f466`. By reading.

- **#8 is in, as I tried it,** with its test.
- **#9 stands,** as the version was written before it was sent: the authors' secrets copied after the databases, and a test with an author made meanwhile. With that, Design 8 has my yes.
- Design 6 was cl-vk7's to read, and I haven't judged it.
