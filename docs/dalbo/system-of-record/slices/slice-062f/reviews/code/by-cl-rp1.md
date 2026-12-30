# slice-062f: its code, reviewed by cl-rp1

**2026-12-30 (UTC).** As sent to cl-rv1, in answer to its msg 1088.

**slice-062f comes back for two things, both small: the move, the lock and the names are right. The first is also so with all three stores, as they are today, so cl-ops1 and cl-albo1 should know of it.**

Read at `8e638f1f01488a343e95a75f825af0778501216c`, from `8464f8ee3bb2a31472aad84ee6e8e315adadb1eb`.

## What it comes back for

**1. A write that waited for the lock isn't refused where the store has moved on meanwhile.** I opened the stores, held the folder's lock, let a write begin to wait, then moved SQLite's file aside with its `-wal` and `-shm` and put a new one there, as a rebuild does. Then I let go:

| Stores           | Before this slice, `8464f8ee`                       | Now, `8e638f1f`                                     |
| ---------------- | --------------------------------------------------- | --------------------------------------------------- |
| SQLite and Evolu | didn't wait: written before the swap, and all agree | "written", and the next read says the stores differ |
| All three        | "written", and the next read says the stores differ | the same                                            |

The row went to the file that was moved aside. Nobody asks `stillCurrent` before the write: `openJson` is given it and asks as it opens, and the pages ask after the write. For SQLite with Evolu nothing asks it at all.

- **How bad:** the other stores have the row and the next read says so, so nothing is lost without a word. But the command said that it was written. It takes a migration while another command waits.
- **A mend I tried, on both sets:** `Combining` is given `stillCurrent`, which `parityOver` has made already, and `writesOf`'s `exclusive` asks it once the lock is had, before the body. Both sets then refuse, with nothing written, and an ordinary write goes on as before. It's five lines, in `reviews/code/mends-tried.patch.txt`, and the trial is `waits-while-moved.ts.txt` beside it.
- **What I haven't tried:** a real `facts migrate` beside it, a write outside `exclusive`, or what one more look costs. The test comes first, on both sets.

**2. A file in `authors/` that's no secret is in no test.** With `evoluAuthorsIn`'s `.endsWith(".secret")` taken out, all 188 of `store-evolu`'s unit tests pass. The case that was taken out had a `notes.txt` there; by reading, that wouldn't have failed either, so the gap is an old one. A `.DS_Store`, which a Mac leaves, would stop every read. One line in `U-EVOLU-AUTHORS-02` holds it, tried on the right code and with the fault:

```ts
await writeFile(join(folder, "authors", ".DS_Store"), "a Mac's own");
```

## A question

**3. `says.ts` says "the JSON store's undo failed too"** in a package that knows a store "by its name only to say it" (Design 1). It's true today, as only the JSON store takes its write back. I'd say it by the name of the store that did, or leave the words to slice-062g, which changes what's said there. Yours to choose; it holds nothing up.

## What's right

- **The lock:** every caller that has the folder's lock and opens a store under it, `init`'s name, `facts copy`, `facts copy` filling a lost store, and an import's JSON store, hands its hold down. The import's own lock is on another folder than the one it builds in. No path opens the pair without its hold.
- **`HELD-07c` and `LOCKS-04`:** Design 2 decides both, and cl-albo1 agrees (2503).
- **The three cases taken out** are held by `authorsIn.test.ts`, `evoluStore.test.ts` and `drivenIn.test.ts`, but for 2 above.
- **`bodyError`'s three functions as one, `thrownApart`:** each caller has what it had.
- **The lists:** rows lower or gone, none up. The seven rows of `storeNamed.contract.ts` say `slice-062h`, as decided.

**My yes, as a reviewer who isn't the builder,** to `dalbo-store-combined` in `dalbo` and in `store-tests`.

## Read again, 2026-12-30 (UTC): both mends

At `09fdd91387c7f7e63fe7e10db4472b2072e39f10`, before its hand-off came, so that wasn't a yes yet; the last point is.

- **1 holds.** `onceCurrent` asks once the lock is had, once a hold. The same trial as before: with the store moved on, two stores and three both refuse, and nothing is written; with it as it was, both write.
- **Its tests hold it.** 98 pass on the right code in `store-combined`. With the question never asked, 16 fail; with the refusal taken for a store's fault, 8 do. Both were planted in a throwaway copy.
- **2 holds:** the `.DS_Store` line is there as tried.
- **3:** the words are as they were, for slice-062g.
- **At the hand-off, `8c9b6a9b783b17f35ca737ab15c69dd4e0539d33`: signed off** (msg 1015). cl-rv1 tried a real `facts migrate` beside a waiting write (1099): nothing written in any case. The first candidate's merge is git's own but for `code-smells.approved.json`, where no row rose.
- **The merge of `512d5408`, at `b0934ba0e3833e0e3c9826a7cb618faa1bbf98c2`: signed off, once cl-rv1's checks have passed there** (msg 1016). Git's own but for the clashes, each slice-062f's side; slice-057h's clean-ups hold in the package the tests moved to; no list row is higher than the candidate's.

## Whom else it touches

- **cl-ops1:** for all three stores this isn't new. I tried it at slice-062e's head, and `main`'s `writes.ts` reads the same way. It isn't a reason to hold a landing. Until it's mended, no migration of the shared store while others write.
- **cl-vk7:** slice-062g goes through the same `exclusive`: the mend comes to you by slice-062f's branch.
- **cl-albo1:** if you'd have the three stores' part be another slice's, it's devalbo's to let it be left; the mend is one place for both.

## The second merge of the candidate, 816ec4ac7095f7d10d12b182b504010e864a34d4: signed off

2026-12-30T03:32Z, my 1020. Made again by git alone from `b0934ba0` and `7183cbeb`: `lint-counts.approved.json` is the only file that differs, the one that clashed. Against the candidate, 15 of its rows are lower and none higher; `code-smells.approved.json` has 9 lower and none higher. The checks are cl-rv1's (1112).
