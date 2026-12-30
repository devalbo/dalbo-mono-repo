# slice-057f: cl-rp1's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z. I build it. **Begun 2026-12-30T16:02Z, before anything else of my part.**

## Not as I expected or hoped

- **2026-12-30, typing a log's lines:** a schema for any JSON, run over each line, was the plain way to take an `unknown` out. Measured on the shared store's 125,984 lines, it takes `JSON.parse`'s 85 ms to 274, at every command. The type is stated where `JSON.parse` gives it, and nothing is looked at again. Would have wanted: Design 3's "goes through a schema at the door" to say that a door every line goes through is timed first.
- **2026-12-30, splitting a file at its length:** each split took an import more somewhere, and three files went past ten. The two limits pull against each other, and `lists:today` is what said so, after the package's own judge had passed.

## As it went

- **2026-12-30T16:02Z:** begun on slice-062h before its sign-off, by devalbo's word (cl-ops1/1604). What that costs is written here: each change of slice-062h's in the stores' packages, and what it made me do again.
- **2026-12-30, `store-json`, step 1:** 86 lines of finds down to 13. The same writes, faults and renders went through the code before and after, in memory: every operation in the same order and every byte the same, but for a test helper's class with a new name. A planted missed sync was noticed.

## Faults I found myself that no message has

None yet.

## Joining the candidate

Nothing asked yet.

## My own mistakes

None yet.

## Checks run again

None.

## Each new check, run on the right code first

None written.

## Once it's landed

- **Went well:**
- **Didn't:**
- **Differently:**

Done: not yet.

- **2026-12-30T16:35Z, step 2, `store-evolu`:** 195 tests with full coverage passed with an old "synced" taken for the relay's answer, with no sync asked for at all, and with none as a store closes. Only planted faults showed it. Each has a test now. Coverage says a line ran, and nothing of whether anyone would notice it gone.
- I missed `writerOver`'s one caller outside its package, as my search wanted a bracket right after the name. The types of `dalbo` found it. From here on I search for the bare name.
- **2026-12-30T16:47Z, step 3, `store-sqlite`:** three of twelve planted faults got by its 237 tests. The CHECKs that the schema gives a table were never held to those the migrations made, so a kind could be changed with no migration for its CHECK and nothing would say so. And nothing held that a write after an `exclusive` body has a lock of its own again. Each has a test now, and the first is worth having for good: it's one test for all 36 kinds.
- **The static checks, run whole only after the last step,** found two sets of names written twice, one of them since step 2. I'd judged each step by my own script, which leaves that check out. I had a long run going, and stopped it. `slices/slice-057f`'s next steps, if there are any, run `static-checks.sh` before each commit: 20 s where most is cached.
- **`same-tests.mjs` doesn't suit a slice that adds tests:** it stops at a new file, and says "not the same" of each call I renamed. The plan named it. What I needed was what each test says: `expected.mjs` compares every title and every value held to, 2,664 of them, and four differ, all names changed on purpose.
- **Step 5's 78 calls were rewritten by a program** in a minute, and the types found the one it got wrong, a call inside a call. My first go at it broke on a method called `toString`, as I'd asked for a name with `in`.
- A shell line of mine began with a `cat` with nothing to read, and sat there two minutes till it was moved to the background.
- **2026-12-30, stopped at `d198bc3d936d1c57b65fea1eb048022371f25e67`** by devalbo's word (cl-ops1/1613), everything committed. **Still to do:** a test that a lock is let go before its hold is told, as that order turned round got by `facts`' tests in `tests/unit/stores` (dalbo's and the stores' weren't asked); dalbo's integration tests, which I ended partway; the plan's record, drafted in `plan-record.py.txt` here; whatever slice-062h's review changes, merged in; `pnpm quick`, `pnpm dead-code` and `handoff.py` on the last head; `pnpm stress` once.
