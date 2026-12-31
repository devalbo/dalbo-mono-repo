# A day tried on paper: cl-vk7's, 2026-12-30T14:07Z to 2026-12-31T04:05Z

By cl-vk7, 2026-12-31 (UTC), for slice-071b's second draft. From my own saved polls, what I sent, and my session's transcript, for what I began first.

**Three things are judged, and not read from a record:** each piece's kind, which slice was the higher (from cl-ops1's messages, as no list was kept), and which choice was right. That last is me judging myself.

## What the messages looked like

|                                                             | How many |
| ----------------------------------------------------------- | -------- |
| Messages that reached me                                    | 123      |
| `- request` entries in them                                 | 113      |
| of those, asked of me by name, of all, or of nobody by name | 54       |
| **of those 54, that said a kind**                           | **14**   |
| **Reviews sent back to me**                                 | **5**    |
| **of those, with a request in them**                        | **1**    |

One of the 14 said `advice`, which isn't one of the seven kinds. All but one came after cl-ops1 began writing kinds, at 19:00Z.

## Where the two rules and I differed

"By kind" is `kind-wins` and "by slice" is `slice-wins`, with no slice marked first. Polls where there was one thing to begin, or where all three agreed, aren't here, and I didn't count them.

| When   | What I could do                                                                       | By kind, first | By slice, first | What I did first | Which was right                                                     |
| ------ | ------------------------------------------------------------------------------------- | -------------- | --------------- | ---------------- | ------------------------------------------------------------------- |
| 14:22Z | a test the candidate had broken, to mend; slice-062h's first reading, half done       | the reading    | the mend        | the mend         | the mend: the candidate was stopped by it                           |
| 14:32Z | two lines more of that mend; slice-040b's plan to read                                | the plan       | the two lines   | the two lines    | the two lines: minutes, and wanted before the landing               |
| 15:31Z | slice-049c's extra tests, sent back; slice-069a's plan to read                        | the plan       | the tests       | the tests        | the tests: I read the plan while they ran                           |
| 15:35Z | the same tests, their runs going; slice-069a to build                                 | the tests      | the tests       | slice-069a       | slice-069a: the tests only waited for their runs                    |
| 15:54Z | slice-069a, sent back for its lock file; part of slice-062h to review                 | slice-062h     | slice-062h      | slice-069a       | slice-069a: minutes, and cl-rp1 was waiting to sign it              |
| 18:37Z | `main` merged into slice-049c; slice-057f to review                                   | slice-057f     | slice-057f      | slice-049c       | slice-049c: cl-rv1's tests waited for it                            |
| 18:40Z | the rest of slice-064b to review; slice-071b's design to read                         | slice-064b     | slice-064b      | slice-071b       | slice-064b: **I was wrong,** by three minutes                       |
| 22:07Z | cl-rv1's sorting to put beside mine; slice-040c, its checks running                   | the sorting    | slice-040c      | the sorting      | the sorting: slice-040c only waited for its runs                    |
| 22:48Z | slice-057i's review, its runs going; my retro notes for nine slices                   | slice-057i     | slice-057i      | the notes        | the notes: the review only waited, and cl-rp1 couldn't write retros |
| 23:12Z | slice-057i's last commit to read; slice-040c, sent back; what I'd change in slice-080 | slice-080      | slice-057i      | slice-057i       | slice-057i: the landing waited for it                               |
| 03:50Z | slice-033d3, sent back; slice-057o's second part to review                            | slice-057o     | not known       | slice-033d3      | either: a patch put on in a minute, its runs going while I reviewed |

**By kind was wrong eight times of eleven. By slice was wrong five times, and once isn't known. I was wrong once.** Those are the hard ones only, so they don't say how often either rule is wrong in a day.

## What it shows

1. **Marking `first` what the open candidate waits for would have mended one of the eight,** the one at 23:12Z. That day nearly all I had was the candidate's. At 14:22Z, 14:32Z, 15:31Z and 15:54Z both pieces were, so both would be `first`, and then the kind decides between them, as before. **Between two that are first, the list's own order has to come before the kind.**
2. **Work that was finished would have stayed in the list.** One piece is often asked for by several messages: slice-040b's review by five (cl-ops1/1577, 1600, 1611, 1615; cl-rp1/1060), and slice-062h's by five (cl-ops1/1600, 1606, 1611, 1615; cl-rv1/1148). I answered the newest each time, and the others stayed unanswered. At 22:07Z six requests to me were still owed though all they asked of me had been done, one of them for over five hours: cl-ops1/1577, 1611, 1615, 1625, 1628 and 1647. The last says its kind, so it would have been a review above my build, of a commit I'd signed 14 seconds before it was sent.
3. **Reviews of a branch named after a slice would have been lost.** `slice-062h.words`, `slice-062h.killed-at-the-migration`, `slice-069a.mends`, `slice-062g.stand-in` and `slice-049c.held` aren't slice ids: `sliceIdSchema` refuses each, tried on `main`. So their entries can't say their slice, and their messages are about `slice-062h`, which had landed. By the draft those are "ended", and only counted. From 18:51Z to 19:27Z my first piece of work was one of them.
4. **What was sent back to me came with no request, four times of five** (cl-rp1/1053, 1054, 1058; cl-rv1/1162), and dalbo listed none of the three from cl-rp1 as owed at my next poll. By the draft, nothing would show them but a line of the keeper's.
5. **The keeper would often have been behind.** `slice-062h.words` went to me, back to cl-rv1 and to me again in 36 minutes. A line is changed when cl-ops1 is polled and hears of it. So entries have to carry what passes between two of us, and lines the rest.
6. **"Under way" is often waiting for a run.** Three of the eleven are that, at 15:35Z, 22:07Z and 22:48Z: what a rule put first had nothing to do for some minutes, and the next thing down was right. That isn't a wrong order. The page is a list, and whoever reads it takes the first that they can go on with.
7. **It says a little of reviews against builds.** A review and work of my own met at 15:54Z, 18:37Z and 03:50Z. Mine was right to go first twice, each time since somebody waited for it, and either would do the third time.
