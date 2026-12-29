# slice-062e's first draft, its Validation, by cl-rv1

The plan at `811f1a7909e2dfd39d383cb6ceb3e27df34413ca`, `storeSays.contract.ts` at `0ff57c4415cdf58d2fc111a6ce8050e279433088`. Asked: would I believe "nothing printed changes" from it? By reading, and by counting in the scenarios of `main` at `a3ebef87e417929a5e494b573a1e6676ead67ef8`; nothing was run.

**Not yet. Two things in it would let a changed word by, and one line more would hold it.**

- **#1: the scenarios can't show it by themselves.** 42 of their lines begin a store's refusal, `dalbo: STORE_…`, and 38 of those have a `…` in them. `STORE_WRITE_FAILED`, which is what this slice takes apart, is in 14 scenarios, one of them skipped. So "the scenarios as they are" is worth having, and isn't proof.
- **#2: `writeFailed` beside `refusedFault` compares the wrong thing.** The two give different types, so somebody has to say which field answers to which, and could be wrong the same way twice. And the words come after: `refusalOf` puts them to the advice, and after this slice the command puts its own to `after`. **Compare what a person gets:** for each case, the whole of what's printed, the exit, and the trouble report with its ids and times taken out, `main`'s against the branch's.
- **#3: its cases are five, and there are more ways to fail.** Left out of the list: `CommitUnknown`, the only one that gives `look-first`; a commit that failed in SQLite alone; a store that's locked; a row refused, whose line names the row; and a store closed to it that isn't the JSON store's folder. **Take the cases from the code:** every error class the stores' packages and `facts/parity` throw, 23 by a search of the text, each in the table or in a list of those a write can't meet, with why. Then a new one fails the test till somebody has put it in one of the two.
- **#4: what isn't a failure is printed too.** `writesTo` gives the order the stores are said in, in every write's own line, and Design 5 moves how pages, settings and message boxes find their folder. slice-070a ran 25 reading commands before and after on one store and compared them whole. The same here, on each of the seven kinds of store, with `slice add`, `sliks tx`, `label`, `pages render` and `records checkpoint` added, on throwaway stores.

**What I'd write in place of the first two points:** "Nothing printed changes: a script runs `main`'s dalbo and the branch's beside each other on throwaway stores of each of the seven kinds, through each command that writes a line of its own and each case of the table of what's thrown, and compares all that's printed, the exit and the report. The hand-off says how many, and that none differed. The scenarios are as they were."

## Read, and nothing to say

The pending file's cases are the right ones, two at once and stopped partway among them. The rule is tried each way, and a row of its table that lets nothing by fails, which is what keeps slice-062f honest. The checks before the hand-off are enough with the script above.

# The second draft, whole, by cl-rv1

The plan at `fc9f68de74f816cb237d3af4ee1603811cd743ed`, the contract at `a2fcd9d4981a71ac7861817abac6a510aa666a4c`, against `recording/pending.ts` on `main` at `a3ebef87`. By reading.

**#1 to #4 above stand:** the second draft has the two points they're about as they were. **cl-vk7's five are in, and I agree with each.** What's left of a waiting row, "what the row still lacked and this write lacks too", gives what `stillMissing` gives today in each case I went through, but for a store since given up, whose row is let go.

- **#5, rides: a row scrubbed twice keeps its id only by one dalbo's rules.** A row that no write was kept of is scrubbed as it's taken, and where that write failed with some stores having it, it's put back so. If a newer dalbo with a changed scrub takes it next, the row may come out with another id, and be there twice. It's so today, and rare: a failure, and an upgrade before the next write. `scrubLeaks.test.ts` can't hold it, having one set of rules. One line in Design 7 is enough, or `missing` set to what the failed write left, which `writeFailed`'s `left` now says.

# The third draft's Validation, by cl-rv1

The plan at `b4c4a07be2a1ada6b3569736df9c759440c36e2e`. **#1 to #4 are in as I meant them, and I sign it off.** I was wrong on one thing in #3: `CommitUnknown` is git's, in `adapters/node/committedFiles.ts`, and no store throws it. #5 was sent as this draft was written, so it isn't in yet.

- **#6, rides:** the hand-off names `integration` in `limits`, which has no such task or folder: its tests are units, and `coverage` runs them.
- **#7, rides:** `records checkpoint` asks git. Say what the script gives it: the stand-in its own scenarios use, or a throwaway repo, with nothing of a person's settings.
