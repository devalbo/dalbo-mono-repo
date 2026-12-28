# What every store owes, as one scenario outline

By cl-albo1, 2026-12-28 (UTC). **slice-062d,** `jknvnaEO`, under slice-062; backlog item 366. After slice-062c and before slice-049's build (devalbo, the same day: "yes"). devalbo: "once we have all the stores behind the single interface, we should be able to create a scenario outline that exercises all the stores to the same basic expectations which we require from our different command/storage/read requirements".

## What's there

- **One set of cases is run on every store already,** `dalbo-facts/shared-test`, on each of the seven sets dalbo can have, in `packages/store-tests`; and `read-then-write/`, on each too. They're written in TypeScript, and cover reading and writing.
- **What they leave out is what `StoreKeeping` adds:** a store made, brought up from an older dalbo's, copied, its old rows read and written again, and what it says when it can't be read. Today each store's own tests hold those, each in its own way.
- **None says which need it's for,** so nobody can see that a command needs what no store is held to.

## What it would be

```gherkin
Scenario Outline: what one dalbo writes, another reads
  Given a <store> store that two dalbos have open
  When one writes a slice
  Then the other reads that slice

  Examples:
    | store  |
    | sqlite |
    | evolu  |
    | json   |
```

- **A store that's added is a row,** and is held to all of it from its first day.
- **What only some offer has an outline of its own,** with those stores' rows alone: a list of migrations, a write held open. So a store that lacks one isn't an exception in the first.
- **Each scenario names the need it's for,** by the commands that have it.
- **It asks the interface, and starts no program,** so it's quick: the commands' scenarios go on running the real one.

## What the other tests could then leave to it

devalbo, 2026-12-28: "we might be able to reorganize some test responsibilities if we can take stressed store behavior as a given".

| Tests                 | Today                                                                                                                             | With the stores a given                                                                            |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| what every store owes | reading and writing, on each                                                                                                      | all of the interface, on each, with two at once and one killed partway among it                    |
| stress                | eight scenarios of real dalbos at once, on each set they're for                                                                   | the interface under many tries, on each store; and a few of real dalbos, for what's between them   |
| a command's scenarios | in an ordinary check once, on all together; **in a whole one and a daily, most on four sets:** each store alone, and all together | what the command does, once; on every store only what's about a store, as a refusal that names one |
| a command's own units | a store in memory                                                                                                                 | the same, **and that store is held to the outline too,** so it can be trusted to be like the rest  |

**What makes it a given, and not a hope:**

1. **What a command leans on is in the outline.** A command that leans on something it hasn't adds it there first. So a fault found in a command that turns out to be a store's gives the outline a new scenario.
2. **It's run whenever a store, the interface or what stores are made of changes,** before a landing. Stress is in the daily alone now, so a change could land on a promise not yet tried: a short one of each would have to be in the check before `main`.
3. **The stores together stay tested as they are.** Each keeping its promise doesn't say that two or three written together agree.

**What it doesn't give:** many tries that pass make a fault unlikely, and don't show there's none.

**What it would save isn't known.** slice-031i's times say what the four sets cost in a whole run. Nothing is taken out before the outline has it.

## What it changes of what's agreed

The guide's test design says: "What every store owes is one shared test, run on each store, below any command. A scenario is for a command's behaviour, not for finding a store that differs" (slices 031a and 031d). The first half stays. The second would change: these scenarios are for exactly that. Their being Gherkin goes with devalbo's of 2026-12-16: "i'd rather avoid typescript based integration tests".

**To settle:** by that map, which of the TypeScript cases a scenario can say, and which can't be said plainly, as what comes between a read and a lock; the needs, listed from the commands; and whether the sets of stores together are rows too, or only each alone.

## What done means, for slice-062d

Agreed by devalbo, 2026-12-28: "yes".

- [ ] **Each guarantee of a store is listed, with its words in full and what it comes from,** a principle or what a tool promises.
- [ ] **Each has a scenario,** run on each store by itself; what only some offer, on those.
- [ ] **Two at once, and one killed partway, are among them.**
- [ ] **Each scenario names the commands that need it,** and each command's needs of a store are there.
- [ ] **The store in memory passes it too,** for all it offers.
- [ ] **It's run before a landing whenever a store or the interface has changed,** a short stress among it.
- [ ] **The TypeScript cases there are now are mapped to the scenarios first:** each to the one that says the same, or to none. Some may say a thing twice, and stay (devalbo, 2026-12-28: "i'm not overly worried about having some duplication. - it'd be good first to map potential overlap to an existing scenario").

**Not here:** taking the commands' scenarios off the four sets. It's a slice after this one, planned with slice-031i's times.

## The map, by tags

devalbo, 2026-12-28: "do we have some tags we can use to help with 6?" Read at `98f885d4`:

- **`test-id:`** names a test, a scenario's as `TX-02` and a case several packages run as `C-…`. The stores' TypeScript tests have none written, so they're given one first.
- **`command:`** says which command a scenario is of, and one may have several: so it's the third line's too, the commands that need it.
- **`store-setup:`** says which stores it's run on.
- **None says that two tests say the same.** One more group would: `also-in:<test-id>`, on the TypeScript case, naming the scenario; several allowed. `test-tags` would refuse one that names no test there is. Then `pnpm tests:list` could give the map, and those with none, and it's never written by hand or out of date.

To add a group is a change to `TAG_GROUPS`, in this slice, for its design.

## Guarantees: what tests share, by name

**A guarantee is a behaviour that something promises to whoever uses it, so that they needn't check it themselves.** devalbo, 2026-12-28, asked first "would it help to have some "overlap" or "related" tags for disjoint scenarios for this?", then of cl-albo1's "promise": "ok, so we need some kind of expansion for these shortened terms, too... i think the "promise" concept might go beyond stores... it's basically a guarantee of some type of behavior".

- **A tag, `guarantee:<whose>/<which>`,** as `guarantee:store/kept-whole`, on each test that tries it, scenario or TypeScript. Tests of one guarantee are related and needn't overlap; `also-in:` stays for two that say the same.
- **Each has its words in full, and can't be without:** a list as code, beside the interface or contract that gives the guarantee.

  ```ts
  "kept-whole": {
    inFull: "A write is kept whole or not at all, even if dalbo is killed partway.",
    leftOut: "It doesn't say that a write that was refused is tried again.",
  },
  ```

- **The words are shown wherever the short name is:** by a test that fails, in the list of tests, and in a page made from the list. `test-tags` refuses a name that isn't in it.
- **Each says what it comes from,** one or more (devalbo: "and ideally, that behavior would be kept/maintained from a principle or "expectations from tool""):
  - **a principle,** by its number in the guide's software principles, or devalbo's words and their date;
  - **what a tool promises,** as a row of "What it rests on": the tool and its version, its own words quoted, and where. "Only tried" may stand there too, and shows which guarantees rest on nothing written.

  **So it's known when to look again:** a principle that's changed, or a tool that's upgraded, names the guarantees that come from it. An upgrade's plan lists them, and their tests are what's run.

- **One with no test is found by a check,** which is the first line of what done means.
- **The form is for any owner, and the first list is the stores' alone.** Others that are guarantees already, said in prose or nowhere: no two suites are given the same worker; a public read changes nothing; a failed install leaves the build from before. Each gets its list when somebody works there, and none is written for its own sake.

**For the design:** the name against `joins:`, which says which two must agree; whether a command says which guarantees it leans on in its catalog entry, in place of on its tests; and its line in the guide's concepts.
