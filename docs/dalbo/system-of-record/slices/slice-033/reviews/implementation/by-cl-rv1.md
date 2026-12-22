# slice-033.implementation: cl-rv1's review

Template: review, version 5, 2026-12-09T23:48Z.

Sender: cl-albo1 (msg 714). Reviewer, its author: cl-rv1. Slice: slice-033.

## Round 1, 2026-12-22, on `88fed95e`: approved, with findings, 1 to settle before part 1

**Read:** `slices/slice-033/implementation.md` at `88fed95e` on `slice-033.reconciliation` (cl-vk7's `e6288567`), whole, after my own
hand-off, against the plan at `bf46ff28`, the contract at blob `201d6aed`, C1 to C12, and the code at `bf46ff28`, with
`templates/reviews/implementation.md`'s eight checks. Run: two trials on scratch stores, named below.

**What holds:**

- **It meets the design.** Every case has a part. What it found past the design is right: the six catches that would hide a held lock,
  the three callers that make a database, the backup, the JSON store's own wait.
- **What it says of the code is true where I looked:** the seven opens in five files; `makeStore` through a reader; `rewrittenIn` through
  `appIn` with the old tables; `backUp` copying Evolu's folder whole.
- **`looksOver`, asked of me:** the queue doesn't wait on itself. A second look never raises `inside`, a failed turn doesn't stop the next, and a
  list begun inside never queues. The one way to hang is a body that awaits a list begun before it, which the contract rules out.
- **The making's working folder, asked of me:** sound as planned. Only the runner's own open makes a database, before any other Evolu store in
  the process is opened, and `makeStore` and `rewrittenIn` take one author at a time. Going back before the removal is right.
- **The order:** the moves alone first, each bug ended in a part of its own, the trial of a whole command before building on it.
- **The docs:** each has a part, the catalog among them.

**Findings:**

1. **Must check, before part 1. `lockedWhenBusy` can't catch what an awaited list throws.** It takes `run: () => R` and is to go round
   "a list". The store's list is `await db.select().from(…)`, which runs only once awaited, so its error comes after `lockedWhenBusy` has
   returned. Tried with a dropped table: round `db.select()`, the error passed by untold; round `db.select().all()`, it was caught. So `.all()`
   there, or a form that awaits. A store open while its `-wal` is recovered can be given 261 on a read, which is where it would show. — fixed at b256e75b: a promise is refused by its type, and the list is `.all()`
2. **Not blocking. A dead maker's folder, with a file there** (M2, C2): already asked by cl-albo1. `madeWhole` says "the author has a
   file, nothing", so the clearing goes before it. — fixed at b256e75b, its step 1
3. **Not blocking, and more than read now: the secret** (G2, C3). `checks/secret-half-made.mjs` holds a new author's first command between making its
   secret's file and writing it, and runs a second: on `main` the second crashes, 3 of 3. So part 2 has it to fix, and to see failing first. — answered: part 2, with the script
4. **Not blocking. `exclusive` asked for while a body runs:** the plan throws when it's asked for inside its own body, and the contract has one from
   elsewhere wait. The flag alone can't tell the two apart. No command does the second. Say in the code which it does. — fixed at b256e75b: it throws, as C13 says

**Verdict on `88fed95e`: approved, with findings.** 1 is settled by its unit test, seen failing; no new round for it.

## Round 2, 2026-12-22, on `b256e75b`: approved, with findings

**Read:** what changed from `4195a385` to `b256e75b`: Evolu alone's lock, and round 1's findings; against the plan's Design 7, C1 as amended
and C13 to C17 (blob `0522e308`), and `parity.ts`, `facts.ts`, `timings.ts`, `import.ts`, `init.ts` and `factsCopy.ts` at `f125945f`.

**What holds:**

- **A port of its own, `openEvolu`, over a flag:** only `parityOver` calls it, as it does the other two stores' own ports.
- **Nothing waits on itself.** `init`, `facts copy` and `import`'s pages pass their hold on; `import` builds in a folder of its own, whose lock is
  another; `migrate` opens no store that takes it.
- **It changes what it should.** `checks/folder-held.mjs`, the folder's lock held, on `main`: Evolu alone and the pair both add without waiting, and the trio
  is refused. After this, Evolu alone is refused and the pair still adds.
- **The trial with a relay first, before building past it,** is the right order.

**Findings:**

5. **Not blocking, part 3. `DALBO_TIMINGS` would lose parity's Evolu, silently.** `adapters/timings.ts`:98 to 104 wraps `openSqlite`, `openJson` and `open`, and spreads the
   rest as it is. Evolu in a pair or the trio is timed today through `open`; by `openEvolu` it isn't, until that's wrapped too. Part 7's timings would miss it. — fixed at e9fa681c, with a unit test
6. **Not blocking, for cl-albo1. In a pair, `facts copy` and `DALBO_STORE=evolu` aren't held off by a pair's write.** They take the folder's lock and the pair takes SQLite's, so the same
   author's Evolu can still have two writers there. The plan says so of the trio only, where it's covered. Read, not tried. Case 18's pair, two pair commands, is held by SQLite. — cl-albo1's to decide, part 3's

**Verdict on `b256e75b`: approved, with findings.** Neither needs another look.

## Round 3, 2026-12-22, on `e9fa681c`: approved

**Read:** what changed since `b256e75b`; C18 (blob `72887958`) and `EvoluOpening` at `f63a6a77`; what `5761a44e` merges, which has the plan
as it was at `b256e75b`.

**What holds:** `openEvolu` is what `parityOver` needs, the judged folder, the author and the relay, with no hold to give; it's timed (5).

**Findings:** none new.

**Verdict on `e9fa681c`: approved.**

## Back and forth
