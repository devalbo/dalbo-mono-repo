# slice-033d's trial: what each report was

- 01: the store has lost a table; dalbo doesn't know the error. (That a table is gone can't be read from the report: it may be said it can't be told.)
- 02: ended before it was done: it waited for something that never came, with the lock in hand
- 03: slow by itself: no lock waited for and none held long
- 04: waited behind five short holds, one after another; no one of them to blame. (A second of the six left a report too; the worst is given.)
- 05: two at once: a long wait for cl-rp1's `slice add`, and a store's fault over cl-ops1's earlier commandRan row
- 06: the store's file can't be read; no row
- 07: one long hold, its own: cl-albo1's `slice assign`, and nearly all of it in no step
- 08: a store's fault, over cl-ops1's own row of an earlier `slices` (commandRan), not of the `slice add` that was refused
- 09: refused the lock: cl-ops1's `slice set` had it for all of the wait
- 10: nothing wrong with it: it only waited, for cl-rv1's `slice add`, which held long
