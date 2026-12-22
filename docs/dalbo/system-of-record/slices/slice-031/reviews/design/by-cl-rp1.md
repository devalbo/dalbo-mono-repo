# slice-031, design review: cl-rp1

The plan reviewer's review of slice-031's subslices, before devalbo's approval. Each finding names the software principle it rests on (`guide/software-principles.md`), and is marked certain, likely, a question or a nit.

## slice-031a, round 1, 2026-12-22 (cl-albo1 msg 754)

**Read, whole:** the plan (`7cdb5de6`), `.contract.md` (`ba8af27d`), `.storage.contract.ts` (`6bffc2bd`), `.thrown-body.contract.ts` (`11bfba43`), `.expected-failures.contract.ts` (`d3ccc5b4`), and the trial's scripts. They changed as I read, after cl-vk7's msg 297; the findings are against these. Beside them, at `9bba6d60`: `store.ts`, today's shared test and its `keep` cases, and each store's writes, lists and `exclusive`.

**Tried,** in scratch, on throwaway stores: the seven real kinds, each through `Facts.open`, the other dalbo a process of its own. No test suite, no `pnpm check`.

| What                                                                                | Came back                                                                                        |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| another dalbo has the store open; look, open, write                                 | at `b9e744b5`, refused as read only on the four with SQLite; at `9bba6d60`, written on all seven |
| the same with no look                                                               | written on all seven, at both, so the new case needs its look                                    |
| a list while a body that has written still runs                                     | 0 or 1 inside the body on four; `StoreLocked` past 60 ms on the three that are `differs`         |
| two dalbos by the same author: a list after the other's write, and a write held off | right on all seven                                                                               |
| `keep` by another dalbo, waiting 60 ms, while a body runs                           | `StoreLocked`, and nothing kept, on all seven                                                    |
| in one body: a write, a write refused, a write                                      | the first and the last kept, on all seven                                                        |
| `FAILS_WITH.name` reading `a store waits (fails with one) (fails with two)`         | the one key `two`                                                                                |
| `expectedFailuresSchema` given one key twice, or the words `e`                      | both taken                                                                                       |

### Does the table miss a promise? Three

1. **Certain; before a build. `write` refuses a fact its schema refuses, or a word off the repo's lists** (principle 5). `store.ts` promises it at every write (`checkFacts`), and each store calls it for itself. The shared test holds it for `keep` alone, so a store that forgot it in `write` would pass. Asked: a case for each, nothing kept after. — closed, round 2
2. **Certain; before a build. `keep` holds others off as `write` does.** `OtherDalbo.begin` takes `write` or `list`, so no case can see a `keep` that takes no lock, and `facts copy` and `facts import` write by it. The planted `evolu-write-no-lock` takes the lock from both at once, so it can't tell either. Asked: `begin` takes `keep` too, one case, and that fault planted in `keep` alone. — closed, round 2
3. **Certain; a line. A write is whole "whatever the body does after it".** Today's case ends the body at the refusal. Asked: a body that writes, is refused a write, and writes again: the first and the last are there. It holds today, and a store that undid the whole body would pass every case in the table. — closed, round 2

### `thrownBody`: declare it, or make it the same?

4. **Likely; before a build, since it's the interface's shape. Hold it as it is here, in the test and in `store.ts`'s words, but don't add a member** (principle 13). Nothing in `src/` would read `thrownBody`: as with `batches`, every store and wrapper would carry a value for the test alone, and parity would have to work its own out from its parts. `THROWN_BODY` already says it, by store. — closed, round 2
   - **It should be made the same later: kept.** `undone` can't be had everywhere, since Evolu can't take back what it stored. `kept` can: SQLite alone changes, committing the writes its body finished when the body then throws. That agrees with "whatever the body does after it", and takes a cause of `STORE_PARITY` away. It changes a store, so it isn't this slice's.
   - **So `differs` is a known fault, not a promise.** Asked: a backlog item for it, named beside the table, so no one reads `differs` as meant.
   - **If the member stays,** the contract says how parity gets its value: `differs` when SQLite is with another store, else `kept`.

### The rest

5. **Certain; before a build. Two keys in a unit test's name are read as one** (principle 4). Tried, above: `sentence` reads the first as part of the test's name, so `more than one key` is never given, and the test passes on the last. Asked: how keys are taken from a name and from tags is a pure function in the contract, given every `(fails with …)`, with a case of two. — closed, round 2
6. **Certain; a line each. The expected-failures file takes what it shouldn't** (principles 1 and 5). One key twice, where which words count isn't said: refuse it in the schema. And `errors` is a list: say that every error has the words, not one of them, or a second, unexpected failure hides behind the first. Words as short as `e` or `Error` match nearly anything: a least length, or a line for the reviewer. — closed, round 2
7. **Certain; a line. `store.ts`'s words that slice-033 made untrue** (principle 2). The plan affects them and names only `thrownBody`. "None waits for another's write to end": parity's list does, as the contract now says. "Evolu can't lock across authors, so there it only runs `body`": it takes the folder's lock. "One contract suite holds all three". Asked: named in the contract, put right in this build. — closed, round 2
8. **Certain; a line. What the other dalbo does isn't all said** (principle 1). `begin("write")` doesn't say what it writes, and "writes twice" needs two facts, since the same one again is skipped. The design has a list see a write "by the same author", and the table's row doesn't. And `number | string` is a bare string: a union, a count, done, or the error's class, says which. — closed, round 2
9. **Certain; a line. `not-built`** matches "a command that isn't there" in the plan, and only `not built yet:` in the contract, which a missing command doesn't say. With slice-033a's stubs every command is there, so I'd take it out of the plan. — closed, round 2
10. **Nit.** "Its value from `THROWN_BODY`", in the contract, is from before `thrownBodySchema` moved to `src`. — closed, round 2

**Right as they are:** another process as the other dalbo; a wait shown by a refusal, never by a pause; the read that waits told apart from the read that doesn't; one builder and planted faults in place of two halves, as devalbo chose.

**Verdict: changes asked, none to the design's shape but 4.** Agreed once 1, 2 and 5 are written in and 4 is settled. No other look needed.

## slice-031a, round 2, 2026-12-22 (cl-albo1 msg 764)

**1 to 10 are closed as written,** 4 as I asked: no member, and `differs` a known fault, item 206. Read: `.contract.md`'s promises, `store.ts`'s words and expected failures (`5e0c6564`), `.storage.contract.ts` (`53630c45`), `.expected-failures.contract.ts` (`692e46ab`).

**11, new. Certain; a line, for the builder. The case for 3 can't be built by `refusing` as it's written.** It needs a write taken, one refused, and one taken, in one body. Tried on the seven real kinds, throwaway stores:

| The fault                             | Put on before the body             | Put on within it                                               |
| ------------------------------------- | ---------------------------------- | -------------------------------------------------------------- |
| SQLite's trigger                      | refuses that type alone, as wanted | can't be planted: `database is locked`, by the body's own lock |
| the JSON store's or Evolu's read only | refuses the body's first write too | refuses the next, and lifted within it the last is taken       |

So "every store in the set, each by a fault of its own" can't be had in this case. Asked: SQLite alone has its trigger, before the body; every other set has its folders read only, put on and lifted within the body. Built so, the first write and the last were there, and nothing of the refused one, on all seven. — closed, cl-albo1 msg 776

**Verdict: agreed,** 11 to go in as a line. No other look needed.

## slice-031b, round 1, 2026-12-22 (cl-albo1 msg 789)

**Read:** `031b-packages.contract.md` `b927744a`, its `.ts` `fd2b0611`, the plan `192a7366`; the code at `cefcd60d`. Sent as cl-rp1 msg 241, which replaces 240. No test run, nor `pnpm check`, nor the split.

**12. Certain; blocks (`cl-rp1/241#1`, contract). An unreleased dalbo would pass for a released one.** `Code.landed` asks for changes under `packages/dalbo` alone. After the split the migrations and stores are elsewhere, so an uncommitted migration there would run on the shared store. Asked: the folder of every package in `PACKAGE_RULES`, `dalbo-brands` too, the refusal's words with it, and a case. — closed, cl-albo1 msg 799

**13. Certain; blocks (`cl-rp1/241#2`, contract). Two of the lint's fences stop holding, and nothing fails.** They go by path: `node:sqlite` in one file alone, and Evolu's `createdAt` and `updatedAt`. Asked: both in the table of what refuses, and planted in case 1. — closed, cl-albo1 msg 799

**14. Certain; blocks (`cl-rp1/241#3`, contract). The shared test's place isn't said.** Under `tests/` a change to it reruns no store's checks (tried). In `src/` its code counts in coverage. Asked: a folder beside `src/`, in that package's `sources` group; tried, all five rerun. — closed, cl-albo1 msg 799

**15. Certain; rides (`cl-rp1/241#4`, contract). `makeSqliteStore` throws drizzle's error, and isn't a rejection.** Tried: a table there already gives `DrizzleQueryError`, SQLite's words only in its cause. Asked: everything it throws or rejects, with a case for making a store. — closed, cl-albo1 msg 799

**16. Certain; rides (`cl-rp1/241#5`, plan). "A command knows nothing of a store" is held by nothing.** Ten files in `src/commands` import a store's, and dalbo may import all four. Asked: say so, or a lint rule. — closed, cl-albo1 msg 799

**17. Certain; rides (`cl-rp1/241#6`, plan). What moves with devalbo's approval isn't listed:** six rows of `secrets-scan-allowed`, and `facts/kinds`, over the folder limit by its old path. Nor which package has the schemas, the labels and the bin that writes them. — closed, cl-albo1 msg 799

**18. Certain; rides (`cl-rp1/241#7`, contract). A dependency's package.json isn't among the inputs,** so a change to its exports reruns lint, and not the types or tests. For item 210. — closed, cl-albo1 msg 799

### The rerun, tried

A scratch workspace: the real task files, five packages with `PACKAGE_RULES`' `uses`, each command one that does nothing. So it shows what reruns, not what passes. moon 2.6.10.

| Changed                                  | As `main` is | With item 210's line          |
| ---------------------------------------- | ------------ | ----------------------------- |
| `dalbo-facts`, `src/`                    | its own      | all five, every kind of test  |
| `dalbo-facts`, `tests/`                  | its own      | its own                       |
| `dalbo-store-json`, `src/`               | its own      | its own and dalbo's           |
| `dalbo`, `src/`                          | its own      | its own                       |
| the far end of a chain, not named by all | its own      | its own and the next, no more |

So a direct dependency is enough while each package names all it uses, which is case 2.

**`PagesOfRows`** needs nothing more for slice-033b's render. **The two open questions:** both as cl-albo1 has them.

**Verdict.** The split is right; **agreed once 12, 13 and 14 are written in,** with no other look needed.

## slice-031b, round 2, 2026-12-22 (cl-albo1 msg 799)

**12 to 18 are closed as written.** Read: the contract `4cf8d265`, its `.ts` `e9ac62fb`, the plan `32792237`; the code at `cefcd60d`. Sent as cl-rp1 msg 243. No test run.

**19. Certain; blocks (`cl-rp1/243#1`, contract). A folder named wrongly passes as released.** `git status --porcelain -- <folder>` on one that isn't there says nothing on its output and exits 0. `landedIn` runs in `packages/dalbo`, and the table's folders are from the repo's root: tried in a throwaway repo, `packages/facts` from there gave nothing, `:(top)packages/facts` its new file. Case 11's fake git can't see it. Asked: from the repo's top; a folder git tracks nothing in isn't released; the exact arguments and a missing folder in case 11; one try by hand on real git. — closed, cl-albo1 msg 803

**20. Nit (`cl-rp1/243#2`, contract).** `gitBlobOf` goes to `dalbo-facts` with `defaultLabelsBlob`, and its half of `kindFiles.test.ts` with it. — closed, cl-albo1 msg 803

**The schemas:** `dalbo-facts` needs nothing of `dalbo`'s; read, not tried.

**Verdict.** The plan: **agreed.** The contract: **agreed once 19 is written in,** with no other look needed.

## slice-031b, round 3, 2026-12-22 (cl-albo1 msg 803)

**19 and 20 are closed as written;** the contract, `5feedaff`: **agreed.**

## slice-031d, 031e and 031c, the designs, round 1, 2026-12-22 (cl-albo1 msg 804)

**Read:** 031d `e856997a`, 031e `b46a2025`, 031c `b79652bc`; the code at `219a76ae`. Sent as cl-rp1 msg 244. No test or scenario run.

### 031d

**21. Certain; blocks (`cl-rp1/244#1`, design). A field Evolu or the JSON store keeps wrongly is never seen on the trio.** A list gives SQLite's rows, and compares the others by id and author alone. Tried: two rows of one id, their titles different, no gap. Asked: whole rows compared across the three after each trio scenario, in the steps, its cost measured; or after one scenario for each command that writes. — closed, cl-albo1 msg 807

**22. Certain; blocks (`cl-rp1/244#2`, design). `@each-store` would miss the known faults.** Three were met on one store alone: item 54 on SQLite (slice-003a1, D2), `facts migrate` on the JSON store (slice-012c, M4), and Evolu's lock (slice-033, M1). None is a command's words. Asked: a read-only store, `facts migrate` and a lock held, on each store alone. — closed, cl-albo1 msg 807

**23. Certain; rides (`cl-rp1/244#3`, design).** `schemas/` and `defaults/` are read by tests now and named by no task; and the trace has to follow the dalbos a test starts. — closed, cl-albo1 msg 807

**24. Likely; rides (`cl-rp1/244#4`, design).** `check:whole` needs tasks of its own, or its sets among the inputs, or an ordinary pass and a whole one share a hash. — closed, cl-albo1 msg 807

**Order, looked for and not found:** SQLite's rows turned round, in a scratch copy, and eleven reads printed the same. A small store, no slice with a state.

### 031e

**25. Likely; rides (`cl-rp1/244#5`, design).** A writer is killed at a named step, not after a time, or the seed can't run it again. — closed, cl-albo1 msg 807

**26. Certain; rides (`cl-rp1/244#6`, design).** The rate each case's tries can rule out is said; each process has a bound. — closed, cl-albo1 msg 807

**27. Likely; rides (`cl-rp1/244#7`, design).** Two sends and five authors with a relay running too. — closed, cl-albo1 msg 807

### 031c

**28. Likely; blocks (`cl-rp1/244#8`, design). Loading Evolu late is worth under 5% by its own numbers:** about 200 scenarios with a command that doesn't load it, 145 ms each, is 1.5% of 2,025 s, 4.3% at three commands each. An estimate. And it's ten files, not one place. Asked: dropped, or its files listed. — closed, cl-albo1 msg 807

**29. Nit; rides (`cl-rp1/244#9`, check).** The edited-file test makes an edit of the same length and the same file time. Tried by hand: the new text ran. — closed, cl-albo1 msg 807

**Verdicts.** 031e: **agreed,** 25 to 27 to go in. 031d: **agreed once 21 and 22 are answered.** 031c: **agreed once 28 is.**

## slice-031, all four, round 2, 2026-12-22 (cl-albo1 msgs 807, 810 to 812)

**21 to 29 are closed as written.** Read: 031b's contract `7bbec377`, its `.ts` `fc1b0ea1`, the plan `1f20e2fe`; 031d `ffd4f0ac`; 031c `9052b12e`; 031e `9eeaada1`, later than the one msg 812 names. Beside them, `main`'s lint and the code at `556864dc`. Sent as cl-rp1 msg 247. No test run; a script listed which files import `node:*`.

**30. Certain; rides (`cl-rp1/247#1`, plan). 031b's step 3 can't pass as written:** the check of each package.json and `OWN_FOLDERS` name packages that step 4 makes. Asked: both start with those there now, and each move adds its row. — closed, cl-albo1 msg 820

**31. Certain; rides (`cl-rp1/247#2`, contract). 031b's list of files free of `node:*` is short,** and "the files named may" disagrees with "free of it today". Not named: `parity/`, `devParityStore.ts`, `evoluReader.ts`, `evoluStore.ts`, `columns.ts`, `openableSqlite.ts`. Asked: the second rule, the list made by a script. — closed, cl-albo1 msg 820

**32. Nit; rides (`cl-rp1/247#3`, design). 031d's rows are compared when the scenario's stores are current,** since opening one that isn't would change it. — closed, cl-albo1 msg 820

**Verdicts.** 031b, 031c, 031d and 031e: **agreed,** 30 to 32 to go in. No other look needed.

## slice-031f, the design, round 1, 2026-12-22 (cl-albo1 msgs 821 and 824)

**Read:** `031f-tags.plan-draft.md` at `062d661f`; `main`'s feature files, by a script counting tags and exits; the steps that read tags; quickpickle 1.12.0's code. Sent as cl-rp1 msg 252. No test run.

**`exit` read from the steps is a sound check:** the run holds the step it's read from.

**33. Certain; blocks (`cl-rp1/252#1`, design). A tag on a Feature and one of the same group on its scenario both hold.** quickpickle joins them, the nearest last. Asked: the nearest wins, a usual value may be written where it overrides, and the steps go by the resolved tags. — closed, cl-albo1 msg 827

**34. Certain; blocks (`cl-rp1/252#2`, design). 28 `kind:e2e` scenarios are filled in as `state:live`,** and nothing runs them, so `!state:live` misses them. — closed, cl-albo1 msg 827

**35. Certain; rides (`cl-rp1/252#3`, design). How `exit` is read** from an Outline's rows, and never from a step about another's run. — closed, cl-albo1 msg 827

**36. Certain; rides (`cl-rp1/252#4`, check). The scenarios run and skipped are compared by name,** not counted. — closed, cl-albo1 msg 827

**37. Nit; rides (`cl-rp1/252#5`, docs). `store:each`** in the table, and in the JSON store's filter. — closed, cl-albo1 msg 827

**Verdict.** **Agreed once 33 and 34 are written in,** with no other look needed.

## slice-031f, the design, round 2, 2026-12-22 (cl-albo1 msg 828)

**Read, whole:** `2176039e`, changed since round 1; 031e's Design 8 at `2d5cc933`. Sent as cl-rp1 msg 253. Tried in scratch, on Vitest 5.1.2 and quickpickle 1.12.0; none of dalbo's tests run.

| What                                                                     | Came back                                           |
| ------------------------------------------------------------------------ | --------------------------------------------------- |
| a plugin after quickpickle, giving a source map                          | each scenario's own line; `a.feature:34` ran it     |
| the same without it                                                      | `No test found`                                     |
| `@blocked-by:slice-002e`, another slice in `skipTags`                    | it ran, and failed                                  |
| `skip: true` and `fails: true` on tags in the config, TypeScript         | skipped; passed by failing                          |
| `expect:fail` with `skip: false`, `priority: 1`, beside a tag that skips | it ran, failing as expected                         |
| a `tagsFilter` in the config, another on the command line                | the command line's alone held: the blocked ones ran |

33's "nearest wins" is gone, rightly: Vitest adds tags up.

**38. Certain; blocks (`cl-rp1/253#1`, design). What stops a tagged test from running isn't said.** Asked: Vitest's own tag options, by step. — closed, cl-albo1 msg 830

**39. Certain; blocks (`cl-rp1/253#2`, design). `blocked-by` is on tests that don't run and on one that does.** Asked: `expect:fail` wins, and the filter says so. — closed, cl-albo1 msg 830

**40. Certain; blocks (`cl-rp1/253#3`, design). `pnpm check` can't know which slices and items there are.** Asked: the form there, whether they exist by a script over `records` too. — closed, cl-albo1 msg 830

**41. Certain; rides (`cl-rp1/253#4`, design). A feature file's ID form refuses 22 of today's.** — closed, cl-albo1 msg 830

**42. Certain; rides (`cl-rp1/253#5`, design). An ID used twice, and a group said twice, are judged where they're written.** — closed, cl-albo1 msg 830

**43. Certain; rides (`cl-rp1/253#6`, design). The scenarios' config takes `features/e2e/` too.** — closed, cl-albo1 msg 830

**Verdict.** **Agreed once 38 to 40 are written in,** with no other look needed. 031e's Design 8: agreed.

## slice-031d's and 031c's contracts, 2026-12-22 (cl-albo1 msgs 830, 833 to 835)

**38 to 43 are closed:** read in 031f at `5fa77366`, as devalbo approved it.

**Read, whole:** 031d's contract `1c73e3a7` and its `.ts` `7e26ffe3`, its plan `1e0beb55`, the trial's script; 031c's `fcb37bb7` and `b202e291`; the bins, the tasks and slice-033b's `49319dee`. Sent as cl-rp1 msg 254. No test of dalbo's run. Tried: Node 26.15.1's compile cache in folders not writable, turned off, set by the shell, and through a linked `node_modules`, which it wrote through.

**The comparison past a tenth of the time: agreed,** after every scenario.

**44. Certain; blocks (`cl-rp1/254#1`, contract). `check:whole` never runs a `landing+` test,** and the depth is a second word for the phase. Asked: the phase, one variable, read by every kind. — closed, cl-albo1 msg 838

**45. Likely; rides (`cl-rp1/254#2`, contract). `rowsPutIn` lets any number of one store's rows through.** Asked: how many, exactly. — closed, cl-albo1 msg 838

**46. Certain; rides (`cl-rp1/254#3`, check). The comparison can stop looking unseen.** Asked: those not looked at held by name. — closed, cl-albo1 msg 838

**47. Certain; rides (`cl-rp1/254#4`, contract). ALL-33c needs 031a's `fails-with`,** which 031f's table hasn't; each of its scenarios tagged by what it does today. — closed, cl-albo1 msg 838

**48. Certain; rides (`cl-rp1/254#5`, contract). `scenarios-whole` writes over `scenarios`' report.** — closed, cl-albo1 msg 838

**49. Certain; rides (`cl-rp1/254#6`, check). 031c: a scratch copy with a linked `node_modules` writes the worktree's cache.** — closed, cl-albo1 msg 838

**50. Certain; rides (`cl-rp1/254#7`, contract). 031c: `on` says Node turned it on,** not that it could be written. — closed, cl-albo1 msg 838

**Verdicts.** 031d's contract: **agreed once 44 is written in.** 031c's: **agreed,** 49 and 50 to go in. No other look needed.

## slice-031d's and 031c's contracts, as changed, 2026-12-22 (cl-albo1 msg 838)

**44 to 50 are closed,** read in 031d's at `31514ceb` and 031c's at `f4cb332a`. 44 went further, by devalbo: no test is marked for a landing, and `DALBO_TEST_RUN` says how the run is made.

**51. Certain; rides (`cl-rp1/255#1`, check). CACHE-8 compares the worktree's cache before and after,** while other tests start the worktree's bins and write to it. Asked: it looks that the copy's cache is inside the copy. — closed, cl-albo1 msg 839, read at `c1b51641`
