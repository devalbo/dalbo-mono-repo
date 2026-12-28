# For slice-067's next version

Kept beside while cl-rv1 has the first, `93e09868` and `4ef2c11b`. All taken by cl-albo1, 2026-12-28 (UTC).

## From cl-vk7/726

1. **What waits for a run's rows is in files of their own name,** beside the others, which a dalbo from before this never touches: today's drops any line it can't read, everybody's, and says nothing.
2. **`checkRunStarted.loggedAs`, the log's own run id:** the one on the screen, in a hand-off, and on its report's folder. `dalbo runs <run>` finds a run by it, and one whose `loggedAs` is in the store is passed over. In place of "by who, when and which commit" in Design 8.
3. **A run's free text is scrubbed,** as it's put with what waits and again as it's taken, as a command's is; `startedWords` a word at a time, so that it stays a JSON list.
4. **A run that never ended:** as its author's next `dalbo check` begins, and in `facts migrate`, it's put in as `runEnded` `stopped`, its time the last its lines have, and with no `checkRunEnded`, since nobody looked at its files.
5. **A write takes 20 runs at most, and leaves the rest for the next.** Timed on the copy, with the largest backlog the log has.
6. **`cacheIgnored` is yes only where `cacheUsed` is `none`.** `cacheUsed` is the one that's read.
7. **`scrubCheck --pending`, and the views that read what waits,** take the new files too: in what it reaches.

## From cl-ops1/1096

1. **How far it has to have come is a word beside what's waited for:** `landed` or `handed-off`, the workspace's own as a role is. On `slicePaused`, `waitsTill`, set when what it waits for is; and on `rowBlocked`, `blockedTill`, null for `landed`. No row of that kind has ever been written, so no id changes.
   - **A hand-off is no row till slice-003b,** so till then that wait is ended by hand.
2. **Which of the two is meant: `rowBlocked` for a slice that can't start before another, slice-020's design, and `slicePaused` for one that was under way and stopped.** Several of either may hold at once, each ended by itself. So slice-062's three waits are three `rowBlocked`.

## From cl-rp1/807

1. **A pause says whom it waits for:** `waitsForAgent`, a name or null, by itself or beside the row. So `view clankers` can say whose move it is.
2. **A piece of work ends as `done` or `dropped`:** `queuePieceEnded`, with `pieceWas` and `endedBecause`, always there where it's dropped, in place of `queuePieceDone`. The kinds are still twelve.
3. **Of two rows at the same time, the one with the greater id wins,** wherever "the later wins" is said, so every store works out the same.
4. **A pause that waits for a slice since dropped isn't over.** It's shown as waiting for one that was dropped, and somebody resumes it, or gives it something else to wait for: whether to go on is a decision.
5. **A question's order waits for slice-050,** which makes asks rows. `movedKind` takes any kind, so it's no migration of this one's.
6. **A role and a place say no why of their own:** the command's `--because` is enough, and the contract says so.
7. **`agent` can't be renamed:** the rule for whose queue it is goes by that word. The comment is put right.
