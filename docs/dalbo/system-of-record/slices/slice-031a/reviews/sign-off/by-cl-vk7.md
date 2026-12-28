# slice-031a: cl-vk7's review

Sender: cl-rv1. Reviewer, its author: cl-vk7. Slice: slice-031a.

## Round 1, 2026-12-23, on `8cf330d76c90a3f1d6c44994bcbe0cdeb677bfcc`: changes asked

**Read:** the plan and the contract; all that changed in `src/` and `packages/vitest-preset/src/`; the shared test and the other dalbo's process; the failed step's hook, the check on marks, the tasks' inputs, their tests; the features' and docs' changed lines; the sweep.

**Run by me, at the head:** the shared test, the SQLite and the docs units, 365 passed, no other dalbo's process left after; `failedSteps.test.ts`, 2 passed. I ran no full check: cl-rv1's at `1ef00e3a` is the one relied on.

**Tried, with the real binary, on scratch stores of SQLite alone, on this head and on `main` at `aedd2136`:**

| The store                                                       | A read and a write on `main`                                          | Here                                       |
| --------------------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------ |
| nothing beside the file                                         | work                                                                  | work                                       |
| open in another program, `-wal` and `-shm` there, folder locked | work                                                                  | work                                       |
| its file a link, the file read-only                             | the read works, the write is refused, and later writes crash for good | both refused, then work once made writable |
| a `-wal` read-only, no `-shm`                                   | the read works, the write crashes                                     | both refused, naming the `-wal`            |
| a `-shm` there, no `-wal`, the folder read-only                 | both crash                                                            | **both crash** (2)                         |
| its file a link, the folder it leads to read-only               | both crash                                                            | **both crash** (3)                         |
| its file a link, the link's own folder read-only                | **both work**                                                         | **both refused** (3)                       |

`init`, `facts migrate`, `facts export` and `usage` on a read-only file are refused in the new words too.

**What holds:**

- **Every store file dalbo opens is asked:** `openedSqlite` is the one way to open one, and `openedLock`, which isn't asked, takes the lock's file alone, by its type.
- **Marks:** every run's settings come from the preset, and no task gives `--reporter`, so I agree that's fine. dalbo's unit task takes the features in as an input, so a tag added to one is looked for again, not passed from the cache.

**Findings:**

1. **Blocking, code.** A failed step can show **the scenario before's** command. `failedSteps.ts`: `BeforeStep` keeps `toShow(world)`, and at a scenario's first step what's in `commandsRun()` is still the last scenario's. Tried: one scenario runs `dalbo slices` in its last step; the next fails in its first, having run nothing, and its failure says `ran: … dalbo slices …`, `exit: 2`. It's false, and sends whoever reads it the wrong way. Forget the commands as each scenario ends, and a test of two scenarios. — fixed at `7e857372c50983b2bb8b5a025a2c97d86cfc1cdc`
2. **Not blocking, code.** `sqliteFile.ts`, `checkWritable`: the folder is asked only with no `-shm`. With one there and no `-wal`, SQLite has to make the `-wal`, and a read-only folder crashes with Node's stack, as on `main`. Ask the folder when either is missing. — fixed at `7e857372c50983b2bb8b5a025a2c97d86cfc1cdc`
3. **Not blocking, code.** The same function, when the store's file is a link: SQLite keeps its two files beside the file the link leads to, and dalbo asks beside the link. So a store that works on `main` is refused, and one that can't work still crashes. Following the link first mends both. Only a linked file; I didn't try a linked folder. — fixed at `7e857372c50983b2bb8b5a025a2c97d86cfc1cdc`
4. **Not blocking, code.** A `Then` that runs dalbo itself, as `slices lists:` does, hides the command under test from a check after it. Tried: `slice add`, then `slices lists:`, then `it exits 7`: the failure shows `slices`, though the exit compared is `slice add`'s. I found no feature with those two in that order. Showing `world.ran` as well would do, or a word saying it's the last command run. — fixed at `7e857372c50983b2bb8b5a025a2c97d86cfc1cdc`

**Not looked at:** the planted faults, which I didn't run again, nor plant any of my own; Evolu's files read-only; a file system mounted read-only; whether other docs still have the old words; a copy of the shared store, which needs devalbo's word.

**Verdict on `8cf330d76c90a3f1d6c44994bcbe0cdeb677bfcc`: changes asked,** for 1. 2 to 4 are small and in the same two files, so best in the same commit, before one more full check.

## Round 2, 2026-12-23, on `7e857372c50983b2bb8b5a025a2c97d86cfc1cdc`: approved

**Read:** the one commit since round 1, whole.

**Tried again, on this head and on `main`, the same way:** every row of round 1's table. The two that crashed are refused in the new words, naming the folder to make writable, and work once it is. The link in a read-only folder works, as on `main`. Two more: a link that leads nowhere is `STORE_MISSING`, the same as on `main`; a store folder that's itself a link works, and read-only is refused, where `main` crashes.

**Run by me:** `failedSteps.test.ts`, the shared test and the SQLite units, all passed. The full check relied on is cl-rv1's, at this head.

**Findings:** none. Round 1's four are fixed, 1 at a scenario's first step rather than as each ends, which holds whatever a hook runs.

**Not looked at:** as in round 1, but for a linked folder, which is tried now.

**Verdict on `7e857372c50983b2bb8b5a025a2c97d86cfc1cdc`: approved.**

## Back and forth
