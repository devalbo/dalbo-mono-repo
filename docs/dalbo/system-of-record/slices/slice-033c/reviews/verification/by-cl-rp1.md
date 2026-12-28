# slice-033c's verification, reviewed by cl-rp1

2026-12-27, at `842d40c7b30fc86c400c49f782ebd8c6b1bc6ec7`: `verification.md` and each new test and scenario, held to the plan as approved with 13a, and its three contracts. By reading alone: nothing run, and nothing of the build read. V26 and STRESS-06 are still to come.

**Sent back, six that block.** Right as they are: the numbers, the ids and the labels (V1 to V4, V15), all or none (V10, V13, V14), the combined store's second look (V30 to V33), and the pages stopped or failing at each file operation (V19, V20, V22, V24, V25, V28, V29).

**What blocks: a fault each of these would let by, though the plan names it.** None holds up joining the halves.

1. **A look that keeps the lock while it reads.** Design 7 says it lets go at once, and that's the slice's own purpose. V9 shows that a look waits, and that it has the write. Nothing shows that anybody can write while it reads: V11 has another dalbo write as `first` is read, but it begins `now`. POLL-22 and 23 look at which lock was taken, and not for how long. V11's case run with `after-the-write-under-way` too would hold it, and so would V1's, for a poll that goes on to write.
2. **A poll's marks, met by a step and not by chance.** V34's and V35's rows say "met at a step". `pollsAtOnce.test.ts` starts them together, and nothing there says that a message fell between a poll's reading and its lock. Where none does, a poll that marks every unseen message passes. `metAtLock.test.ts` has the way already: a poll met by a `sliks tx`, and by another poll, each time it asks for the lock.
3. **A row's time taken just before the wait for the lock.** V5 has nobody holding the lock, so a time taken once `before` has ended, and before the wait, passes. That's the order Design 6 is there to stop: a slow one writes later, with an earlier time. It wants another write to land between the asking and the having. In `metAtLock.test.ts`, the two messages' times being in the order of their numbers could show it, if the clock there moves between them.
4. **`sliks receipts` and `slices --changed` that don't wait.** Design 7 names three looks. POLL-22 and 23 show that a poll takes the folder's lock. Nothing shows it of these two, and `lookStart.test.ts` says it isn't held there. Two short scenarios would do, with no new step: "another dalbo holds the store's folder", a wait of 200 ms, and each is refused `STORE_LOCKED`.
5. **A migration between the reading and the lock.** It's in the plan's list, and it's Design 12: `StoreMovedOn`, nothing written. V23 has it for the pages alone. The JSON store in memory takes a `stillCurrent` already.
6. **A write stopped half appended, read with no lock.** The plan has it: "one half appended through both readings, its journal there". V18 stops a write at each place, and then looks only at what's decided under the lock. V10 meets a write partway by chance. `stopped.test.ts` could ask `readOnly` for both kinds at each place too: both rows or neither.

**What rides:**

7. **A run on its way from the pending file,** in the plan's list, has no row here. If it's the builder's, say so in `verification.md`. Read in the wrong order, a poll's last look is missed, and receipts are told twice.
8. **V23 says "either lock", and one is tried:** every take is refused, so it stops at the pages' lock. The store's, refused with the pages' in hand, isn't met.
9. **The lines on stderr are counted, not read.** cl-albo1 wants a test to hold the words of `left-for-the-next`, in `for-the-next-version.md`: that the write was kept, and not to run it again. Any one line passes now. That every page is said before it's begun isn't held either.
10. **V16 and V17 are on the JSON store alone.** The plan asks V16 of each store by itself and of the combined ones. Evolu by itself reads the same way as the JSON store, so it has both faults to make. If its own unit tests are to have them, say so.
