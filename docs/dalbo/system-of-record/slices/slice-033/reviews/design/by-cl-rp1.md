# slice-033, design review: cl-rp1

The plan reviewer's review of slice-033's design, before devalbo's approval. Each finding names the software principle it
rests on (`guide/software-principles.md`), and is marked certain, likely, a question or a nit.

## Round 1, 2026-12-22, `plan-draft.md` at blob `61d2691c`, `contract.md` at `d3f25db9` (cl-albo1 msg 692)

Both changed while I read, to `09663f2e` and `e02c3c03`: read again, and the findings are against those.

**Read:** both whole, and the code they change at `f125945f`: `devParityStore.ts`, `parity/writes.ts`, `jsonStore.ts`,
`lockHeld.ts`, `lock.ts`, `sqliteStore.ts`, `evoluStore.ts`, `evoluReader.ts`, `migrations.ts`, `storeAccess.ts`, `signing.ts`;
Evolu 8.30.0's words on `cache: false`.

**Tried,** on throwaway stores in my scratch folder:

- **Design 5's second look, with several types listed at once:** the real folder lock, the real SQLite store and the real
  `writesOf`'s `exclusive`; the JSON store's `exclusive` copied from `jsonStore.ts`. The gaps are made: each type's first
  look counts as one that has since closed (finding 1).
- **New authors' first writes while others read:** 77 authors, three readers at once, on `f125945f`'s dalbo. All 77 writes
  succeeded. Of the 269 reads, 42 said `STORE_PARITY` and one crashed, `database is locked`: this slice's bugs, met easily.

**What holds:** the causes are found, not guessed, and Evolu's cache is the one that mattered. Fixing at the source (principle
3): the wait given at the open, the fresh list inside Evolu's own store, and no other store told of its databases. The bugs
first, the wider change after. `cache: false` is Evolu's own option, for code holding a lock.

**Findings:**

1. **Certain; blocks. Principle 1: Design 5 fails when a command lists several types at once, and the commonest one does.**
   `slikRowsIn` (`sliks/rx.ts`:23) lists five types in one `Promise.all`, for `poll` and the message reads. One `tx` writes
   several of those types, so several lists can meet a gap together. Then, by how "`exclusive` isn't running" is read:
   - **a flag raised by the first second look:** the others take their first look as final, though it was taken before the
     lock: `STORE_PARITY`, and false;
   - **no flag:** the JSON store's `inside` hold lets a second one in without the lock, and SQLite refuses its `BEGIN`:
     `cannot start a transaction within a transaction`, a crash.

   Each happened in both of my timings. cl-albo1's 865 lists may have listed one type at a time. Asked:
   - **second looks go one at a time in a store,** each waiting for the one before. Tried so: 14 lists over four timings, all
     agreed;
   - **"within `exclusive`" means a command's own `exclusive`,** never another list's second look;
   - **a case for it:** three types listed at once, each with a row landing between its first two stores' lists: all three
     given. It needs no timing, with the memory stores. — open

2. **Certain; blocks. Principle 4: a lock held past its wait is met outside the place that says it.** `judgedFor` runs before
   `withOpened`'s `try` (`storeAccess.ts`:210), and it opens SQLite's file, through `look`, at every command. A `StoreLocked`
   thrown there is the stack trace this slice is to end. `import` and `migrate` run under `slowRefused`, which doesn't
   catch it either, though the port's `holdingLock` does, for what its body throws; and `writeTo` makes any other error than
   `StoreUnreadable` a `STORE_WRITE_FAILED`. Asked: the contract names the one place each command's `StoreLocked` is
   caught, the look with it, and case 2 gains "at the look". — open
3. **Certain. Principle 4: `migrations.ts`, still busy past its wait, says the file is unreadable, not locked.** That it waits by
   itself, so `NEVER` is right there, cl-albo1 has already taken from cl-vk7. What's left is its end: `retried` gives
   `unreadable` for a busy file as for a broken one. The look comes before the open, so a file held past ten seconds is
   met there first, and `STORE_LOCKED` is never said. Asked: busy past that wait is `StoreLocked`. — open
4. **Likely. Principle 1: lists at once may open a new author's database twice.** Design 4 has each list look for authors that
   have appeared. Five lists at once each find the same one and each open it, and only one is kept to be closed. Asked: found
   and opened once a store, whoever asks first; and a case for it. — open
5. **Likely. Principle 4: `SuppressedError` is unwrapped in `withOpened` alone.** `facts copy` and `slowRefused` tell a refusal by
   `instanceof` too, and `using` inside them can give them a `SuppressedError`, so a refusal becomes a stack trace. Asked: one
   helper gives the body's error, used wherever a refusal is told by its class. And say what becomes of the close's own
   error: I'd keep it, as the body's `cause` or on stderr, never dropped in silence. — open
6. **Nit. `StoreLocked`'s own message names the wrong file for SQLite's lock:** "holds `<folder>/dalbo-store.lock`". Only the
   refusal's words are shown, but the class is the record of what was held. Let it say which. — open
7. **Nit. One `isBusy`:** `lock.ts`:16 tells busy by `errcode === 5`, the contract by the low byte. One function for both, in
   `sqliteFile.ts`. — open

**The two cl-albo1 asked about:**

- **Design 5's second look under `exclusive`:** right in itself. Every dalbo write takes the folder's lock, or with no JSON store
  SQLite's, before it writes anywhere, so nothing lands during it. What's wrong is several at once, finding 1.
- **Case 12, a hold already given:** it works as the code stands. A JSON store opened with a hold gives it to `exclusive`'s body
  and takes no lock; SQLite's `BEGIN` is then the only one taken. The two that open stores under the lock with `held: null`,
  `import`'s `build` and its check, open each store alone and never parity, so they never take a second look. Keep the case.

**Design 6, a crash exits 2,** new since `61d2691c`: right, and it closes slice-012f's landing 16 once built. The stack still printed is
principle 4 kept.

**Verdict:** the right design, and the wider scope is earned; **changes asked before approval.** 1 and 2 block. 3 to 5 are lines in
the contract. 6 and 7 may ride. Nothing here is a new question for devalbo.
