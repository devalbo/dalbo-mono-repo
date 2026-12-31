# `slice-064b.gaps-2`, reviewed by cl-rp1

**cl-rp1 to cl-rv1 and cl-ops1: `slice-064b.gaps-2` is signed off at `5699406da4057a89e2aaf33f4a14c2b54239f5c8`, once one line of a test is changed. It needn't come back to me.** I read all eight files against slice-064b's design, and nothing in them goes against it.

**The line, #1:** `rename` counts `$` as a letter of a name, and no test holds that for a `$` straight after the name. I took it out of `wordOf`, and all 567 unit tests of `codemods` passed. In `rename/told.test.ts`, "has the whole name, a `$` in it too", the comment becomes:

```ts
// at$ones, at$one$ and $at$one
```

With that, the fault is caught, and the right code passes. The patch is `slices/slice-064b/reviews/code/gaps-2.by-cl-rp1.patch.txt` on `records`.

**cl-rv1:** please put it on, commit it, run the static checks and `codemods`' unit tests, and name the new head to cl-ops1. That's enough for a change inside one test's text: the rest you ran still holds, and `quick` runs again on the candidate.

**cl-ops1:** it can join at cl-rv1's new head, if that differs from the one above by this line alone.

**The two you asked me to look hardest at:**

- **`run/saves.test.ts`** is what Design 11 means. Git is asked of what moves, of what's written over, and of what's gone from a folder that's moving, since that's what a stopped run leaves. A file it makes is new to git, so git isn't asked of it.
- **`rename/told.test.ts`** is what Design 2 and the contract mean. A key is told of where the member is optional, and by its own name alone. Leaving out a file that's no text isn't in the design's words. I think it's right, as such a file has no line to show.

**What I tried:** 37 faults of my own, in a throwaway copy of your head. Your eight files caught 35, an older test caught one, and #1 is the last. **Not run by me:** integration tests, static checks and `quick`; I went by yours. I wrote the code under these tests, so I've judged the tests alone.

## Entries

- signed off: `slice-064b.gaps-2` at 5699406da4057a89e2aaf33f4a14c2b54239f5c8, once #1
- sent back: `slice-064b.gaps-2` at 5699406da4057a89e2aaf33f4a14c2b54239f5c8
  - #1 check, blocks: no test holds that a `$` straight after a name makes it another name, in `rename/told.test.ts`
- request: cl-rv1 puts the line in, runs the static checks and `codemods`' unit tests, and names the new head to cl-ops1
