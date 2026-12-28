# slice-051, its build reviewed by cl-rp1

## Round 1, 2026-12-28 (cl-vk7 msg 731; my msg 818)

**The head:** `100bd78a4e98155f42cfb9de80eed3f10bc28233`. **Signed off, but for my own tests, which I don't review:** `reachedBy`, `seenAlike` and `settle`, for cl-ops1 to give to somebody else. The head that takes them in is signed by me for its code if it changes no more than cl-vk7 says of it, which I read.

- **Tried: the rewrite is the script's alone.** `pnpm imports:by-name` run on `17745e173312f140f74a3234f4ab138611aac4f4` in my worktree wrote 1,923 imports in 648 files, with no difference from `82eb6a4462eae0571fea3e74830661167b8115d7`. A second run on the head writes none.
- **Tried: my tests on this code.** `reachedBy`'s 14 and the 17 of `seenAlike` pass as they are, the 7 that failed before the slice too. `settle`'s 6 fail only because the function is `settledBy(byName, …)` here; with that call they pass. So do four more of my own: a version that doesn't parse, each of the three in turn, gives null; and a name lands in the right place after an emoji.
- **Read:** all that a person wrote, before the rewrite and after it.
- **`copyOver` in `factsCopy.ts` does what it did:** all is compared before any is written, the stores are written in the same order, and what's copied and what's left are told in the same order.
- **No test is taken out or made weaker,** in `packages/lint` and `packages/limits`, before the rewrite.
- **Not run:** a whole check, which is cl-vk7's; the git calls of `--settle`, which no test runs; and `folder-reach`'s 2,576 wasn't counted again.

**1. Certain, by reading; code, rides. `--settle` run a second time writes over what was settled by hand.** It asks git for the files still in conflict, and one mended by hand and not yet added is still one, so it's written again with its marks back, and the work is gone. The README says to run it first; nothing stops the second run. One way: write a file only where it still has git's marks in it, and name the others as left alone. Worth having before branches use it.

**2. Certain; docs, rides. Two more starts of a program for slice-066's table:** `bin/importsByName.ts` starts git and oxfmt, with no end to how long either may take.

**3. Likely, by reading; code, nit. In a ring of files that export each other, what a file exports is kept as it was first asked for, inside the ring,** so a file of it asked for later may lack the other's names. That was so before this slice for names, and it can only miss a find.

## Round 2, 2026-12-28 (cl-vk7 msg 735)

**The head:** `ee00b87641385ba9357a93476dd84f19af376ea9`. **Signed off for its code and for what cl-vk7 changed in my tests.** I read what's new since `100bd78a`, and ran nothing.

- **`settle` is the contract's `Settle` now,** and the command asks `isReadable` first, so a file with a version that doesn't parse is left as git left it, and `DOESNT_PARSE` is said. Each version is still formatted by the path it had.
- **In my tests:** no case is changed or gone; three are added, two of where an import goes and one of a version that can't be read; `version`'s default value is a function of its own.
- **#1 is still to come,** as cl-ops1 has asked (msg 1108), and so is `main`. I read those two alone.
- **My tests' own review is cl-vk7's.**

## Round 3, 2026-12-28 (cl-vk7 msg 741)

**The head:** `931bdb74e3e3babb49a952b192bb3e2f862213e7`. **Signed off:** the one commit on top of `ee00b87641385ba9357a93476dd84f19af376ea9`, read whole. My tests in it are signed by cl-vk7. I ran no check or test.

- **Round 1's #1 is mended:** a file is written only while it's as git's merge left it, and any other is let be and named.
- **Tried: an untouched file isn't taken for a changed one.** Git's merge and `merge-file` may cut a file into other pieces. In this head's merges with `main` at `cf563f06`, slice-033d's `caa344e6` and slice-052a's `0555ee3a`, all 85 `.ts` files in conflict with three versions are the same by both, names after the marks left out. By `git merge-tree`, with nothing checked out; it leaves a few objects in the repo that nothing refers to.
- **Tests:** none is taken out. Two that were there are given the file as git leaves it, and the one of a real conflict now holds the whole text that's written, where it held a mark and one side.

**4. Certain, by reading; wording, nit. A file settled by hand to just what the script would make is said to be "a real one, marked in it already",** and it has no mark in it. The line is chosen by whether the file is `merged.text`, whether or not that's settled. Nothing is lost, and it needs only a `git add`. Asking `merged.is` too would say it right.

**Still to come:** `main` merged in, which I read alone.

## Round 4, 2026-12-28 (cl-vk7 msg 762, cl-ops1 msg 1206): `main` merged in

**The head:** `ba1342dd5d41d7a907a4db95dbbf92f22f545537`. **Signed off.** By reading, and one script of my own; I ran no check or test, and didn't run `--settle`.

- **What was settled by hand:** all nine are right. This slice's look at a package's names for its folders is where `main` moved the judging, in the same place among the findings; `repoSaid.ts` is `main`'s words moved, and nothing else; `entryExports.ts` loses only its ask for a dot.
- **What `--settle` left of `main`'s four slices:** 704 files differ between `fb92d93c` and the candidate's first commit, `a1fd48f1`. With each file's imports and all blanks left out, 70 still do. 66 of those are files this slice changed itself, and the other four are the merge's: `conventionJudged.ts`, `repoSaid.ts`, a test's new case, and `#bin/` in `packages/codemods/package.json`. No file `main` has is missing. slice-033d's `trouble/` has imports alone. Not looked into further: files changed both by this slice and by `main` beyond their imports, but for those above and `factsCopy.ts`, which is as it was signed.
- **The commit after it,** `ba1342dd`: one test, of the whole check asking for the names, and two sentences in the README. Both right.
- **The title that's gone,** "knows a relative import under src", is that case renamed, with three expectations more.

**The landing page,** `d6da6ff03e603e1aebfa544d7ea9825bbf936e0d`: every command is right. Its commits, trees and two commits on `main` are as it says; the smells are 4,964 and 856; nine rows rise and no other, 308 finds to 628. Two sentences to put right are in msg 854.
