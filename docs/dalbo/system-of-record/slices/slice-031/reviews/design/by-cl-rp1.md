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

So "every store in the set, each by a fault of its own" can't be had in this case. Asked: SQLite alone has its trigger, before the body; every other set has its folders read only, put on and lifted within the body. Built so, the first write and the last were there, and nothing of the refused one, on all seven. — open

**Verdict: agreed,** 11 to go in as a line. No other look needed.
