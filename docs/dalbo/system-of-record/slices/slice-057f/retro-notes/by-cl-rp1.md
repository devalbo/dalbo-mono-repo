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

- **Went well:** the stores' faults that only planted ones showed have tests, and nothing a person is told changed.
- **Didn't:** I named the computer as the cause of time-outs from its load alone, and held the hand-off for a stress run with no reason written.
- **Differently:** the same suite, turn about on both codes, before I name a cause; and a plan's check with no reason is asked about when I first read it.

Done: 2026-12-31.

- **2026-12-30T16:35Z, step 2, `store-evolu`:** 195 tests with full coverage passed with an old "synced" taken for the relay's answer, with no sync asked for at all, and with none as a store closes. Only planted faults showed it. Each has a test now. Coverage says a line ran, and nothing of whether anyone would notice it gone.
- I missed `writerOver`'s one caller outside its package, as my search wanted a bracket right after the name. The types of `dalbo` found it. From here on I search for the bare name.
- **2026-12-30T16:47Z, step 3, `store-sqlite`:** three of twelve planted faults got by its 237 tests. The CHECKs that the schema gives a table were never held to those the migrations made, so a kind could be changed with no migration for its CHECK and nothing would say so. And nothing held that a write after an `exclusive` body has a lock of its own again. Each has a test now, and the first is worth having for good: it's one test for all 36 kinds.
- **The static checks, run whole only after the last step,** found two sets of names written twice, one of them since step 2. I'd judged each step by my own script, which leaves that check out. I had a long run going, and stopped it. `slices/slice-057f`'s next steps, if there are any, run `static-checks.sh` before each commit: 20 s where most is cached.
- **`same-tests.mjs` doesn't suit a slice that adds tests:** it stops at a new file, and says "not the same" of each call I renamed. The plan named it. What I needed was what each test says: `expected.mjs` compares every title and every value held to, 2,664 of them, and four differ, all names changed on purpose.
- **Step 5's 78 calls were rewritten by a program** in a minute, and the types found the one it got wrong, a call inside a call. My first go at it broke on a method called `toString`, as I'd asked for a name with `in`.
- A shell line of mine began with a `cat` with nothing to read, and sat there two minutes till it was moved to the background.
- **2026-12-30, stopped at `d198bc3d936d1c57b65fea1eb048022371f25e67`** by devalbo's word (cl-ops1/1613), everything committed. **Still to do:** a test that a lock is let go before its hold is told, as that order turned round got by `facts`' tests in `tests/unit/stores` (dalbo's and the stores' weren't asked); dalbo's integration tests, which I ended partway; the plan's record, drafted in `plan-record.py.txt` here; whatever slice-062h's review changes, merged in; `pnpm quick`, `pnpm dead-code` and `handoff.py` on the last head; `pnpm stress` once.
- **2026-12-30T18:52Z, StrykerJS on the three stores planted nothing:** its first run of the tests stopped at `The tag "test-id:C-READING-01" is not defined`. A package's tags are read from its own tests and from `../*/shared-test/`, and its copy in `packages-planted/` has no packages beside it. `facts` ran, 237 faults in 171 s, as its tests use no tag of another package's. **The way round it, in a throwaway clone:** a copy of each package's `shared-test/` put in `packages-planted/<package>/`. Links don't do, as `globSync` doesn't go through them. The trial's three packages didn't meet it. Told to cl-vk7 (1068).
- **2026-12-30T19:25Z, my stress run failed, and it was my own doing:** I started it beside StrykerJS and then ran other suites as well, the load past 50. STRESS-03 failed on two sets of stores, and the run was ended after 15 minutes for two minutes with nothing done, before it said why anything failed. By itself STRESS-03 passed on both, in 3 and 5 minutes. **A stress run wants the computer to itself**, as the estimates' page has "by itself" for the daily's.
- **A run that's ended for no progress loses the reasons of what had failed already:** Vitest prints them at the end only. I had two failures and no words for either.
- I ran one stress case by Vitest straight away, and it failed in 4 seconds with no number of dalbos to run. `pnpm stress` takes Vitest's own filters after it: `--project <one> --tagsFilter 'test-id:STRESS-03'`.
- **StrykerJS on two stores left 59 changes that no test caught.** I judged most to be harmless, a schema's name or an error's cause blanked, and wrote 18 tests for the rest. Most of what they hold is older than this slice. The runs took 25 and 20 minutes.
- **2026-12-30T20:25Z, whose the time-outs were:** `store-tests`' integration tests failed twice at `a3cb62f9b`, by 9 and 4 time-outs. In the second, seven files stopped together for about a minute. I'd called it the computer from the load alone. What settled more was running the same suite on `main`'s stores, turn about: mine passed 3 of 3, and `main`'s 2 of 3. Running the two turn about is what to do first, before a cause is named.
- **A flake of `main`'s came out of that,** `STORE-20a`, which I'd have taken for one more time-out by its count. Each failure's own words are read, however many there are.
- **2026-12-30T20:24Z, my own scenario broke four tests of `store-tests`:** each guarantee there has one outline, and further cases are rows of its table. I ran only the scenario I'd written before I committed it. The package's `offers.test.ts` would have said so in seconds.
- **The stress run in this plan's Validation gave no reason,** as `test-design.md` asks. cl-ops1 caught it (1658), and devalbo dropped it. I'd held the hand-off for it since the afternoon, and might have asked why it was there.
