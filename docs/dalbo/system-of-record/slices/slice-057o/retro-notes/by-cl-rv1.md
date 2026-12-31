# slice-057o: cl-rv1's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z. My part: its builder.

## Not as I expected or hoped

- **2026-12-31, 01:40 UTC, the plan's leads for `store-tests`:** they name the finds of dalbo's steps, which are counted for later, and none of the eight that have a row. Reading the count by file took a minute, and put it right.
- **2026-12-31, 01:50 UTC, `fails loudly: <why>`:** the plan and the lint's README both say it lets a throw pass. It passes one rule, and fails another, `throw-fails-loudly`, which has been held at none since 2026-12-22. So of `lint`'s three throws no comment could clear any. The README said "a count and never an offence"; mended.
- **2026-12-31, 01:55 UTC, C-KEEPING-04, "a bad name in place of the bad id":** my first bad name was an empty one, and the hole only moved: SQLite refuses an empty name by itself, so there the test proved nothing. Planting the fault on each store showed it. The write-up doesn't say which bad name was tried; it would have saved a run.
- **2026-12-31, 02:00 UTC, the shared tests' calls:** I changed 16 test files to a form I liked, then found another rule refuses it, and put them all back. One file tried first would have told me.
- **Names let by for later took the place of a rule's own,** where slice-023k says they're beside them. Nobody had met it, as no rule had both till ask 11's two names.
- **The `catch` that `TaskRunner`'s one caller had held more than the throw I asked about:** an answer from moon that can't be read, too. Taking it out by the ask's words alone would have ended the check on one. I saw it by reading what else could throw there.
- **My loop over the packages' types ran nothing and said "done",** in slice-057n: `xargs` refused its line. Count what ran, and not only what failed.
- smell: a poll in the middle of the third part (git's failures as answers), done as an interrupt. My place: git's package and the five checks' packages are over and their units pass; in dalbo, `adapters/git/values.ts` is written and the callers' types aren't checked yet, nor its tests.
- 2026-12-31: the approved contract, copied in, raised two counts in `code-smells` (`unknown`, twice in `version-control`'s source), which the contract check hadn't said. Written with `infer`, it gives the same types and raises none. A wish: the contract check runs `lists:today` over the patched copy.
- 2026-12-31: turning throws into values raised eleven lint counts in five packages (functions a statement or a branch longer, calls nested deeper, an import more). `pnpm lists:today` named only the package and the rule; finding each place took a second run by the dailies' config. A wish: it names the file and line of each that rose.
- 2026-12-31: my unit runs and cl-ops1's candidate check met on a computer with 0.5 GB of swap left: 24 of the codemods' tests failed, 16 of them plainly on time limits. I gave way to the candidate. I looked at the load only after the runs were slow; I should look before I start one.
- smell: a poll while my checks waited for the candidate's to end, done as an interrupt. My place: the third part is built and committed; what's left is its tests, its planted faults and the hand-off.
- 2026-12-31: running each kind of program over a git that always fails, in the folder before the change and in the one after, and comparing what's printed, showed in a minute the changes devalbo was shown, and one more they weren't (`--settle` names the other of two failures). Worth doing for any change to how failures are said.
- 2026-12-31: coverage from the unit tests alone found 30 of dalbo's questions to git that no unit test asked; one table of them all now does.
- 2026-12-31: I gave dalbo's integration tests an empty home folder, and the eight that build dalbo failed: pnpm had no libraries there to build from offline. They pass with the real one.
- 2026-12-31: a codemods test, "two runs begun together", failed once under load with nothing planted. It never made the two overlap. Running the unplanted case first is what showed it.
- 2026-12-31: I wrote "can't happen" over a throw because git had just listed the file. cl-vk7 took one object out of a repo, and it happened. A "can't happen" that rests on another program's word is worth one try at making it happen.
- 2026-12-31: my git that fails, in the tests and in my 17 commands, failed at the first question. Every later question was out of its reach, and six faults hid there. A stand-in that fails at whichever question it's told to is what was needed.
- 2026-12-31: slice-057o came back from review while my StrykerJS run on `codemods` was going, and I began its checks beside it. devalbo asked why I was doing two things at once. When a slice comes back to me, I end my own background run first, and then begin its checks.

## Joining the candidate

It joined once signed off, with nothing asked. It was ready last but one, so it was in the candidate for under an hour before the check.

## My own mistakes

Two things run at once, and a run begun before looking at the load. Both are above.

## Once it's landed

Landed on `main` at `d7c4090ebf060a411f3b00ddad870cf367920db8`, 2026-12-31T07:48:17Z.

- **Went well:** comparing what each program prints over a git that always fails, before and after, found what no test did.
- **Didn't:** it took three parts and a second review: my git that fails did so only at the first question, and hid six faults.
- **Differently:** a stand-in that fails takes the question it's to fail at; and I look at who has the computer before each run.

Done: 2026-12-31.
