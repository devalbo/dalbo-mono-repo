# slice-057j, by cl-rv1

`0f10fb3dd4a1de57b25fa18dcd3df007988134b8`, all of it read against `main` at `aad5fc588e207c71515ced862a13fecf5e815d2d`, 2026-12-28 (UTC). **By reading alone so far:** no fault is planted, and the stress runs aren't in yet.

## To be put right

- **#1: `unknown` by another name, in `killedAtAStep.ts`.** `type Query = Parameters<typeof givenSchema.parse>[0]` is `unknown`: it's what `parse` takes. And the calls' arguments are `never[]`, which says there are none that can be read, and then they're read. What they are is known: Evolu's driver is given words, or `{ sql }`, and Node a path, words, flags, bytes or a number. Named so, both go.
- **#2: `ReturnType<typeof Boolean>` in `allAlike`** is `boolean`, which its neighbours `worked` and `saysParity` say plainly. The same is in `packages/lint/src/counts/keepCommand.ts`, which isn't this slice's.
- **#3: `open` given `undefined` for its flags is now a step.** Before, `flags === undefined` was a read. `secondIn` asks how many arguments there are, so `open(path, undefined)` gives `NOT_WORDS`, and a writer would be killed before a read. Nothing of ours calls it so today, by the same 24 and 283 steps. A line, and a case in `stepsCounted.test.ts`.
- **#4: a command's output can be spoilt where it's cut between two chunks,** there before. `bounded` turns each chunk into text by itself, and a 🐞 that's half in one and half in the next comes out as two bad characters: 6 in 60,000 when I tried the same lines on a program of my own. `child.stdout.setEncoding("utf8")`, and the same for `stderr`.

## Read, and the same as it was

- **The step counter:** what a call within a call is, the order it's counted in, and the kill before the step. `Proxy` in place of a function leaves each call's `this` as it was.
- **`eachTry`:** one iterator shared gives each seed once, and one that throws doesn't close it for the others, as before.
- **`relayStarted`:** the last start is read and the new one put in the list with nothing between, so two at once still go one after the other.
- **`bounded`'s end, the gate, a try's copy, its relay's stop,** and the case's row, a failed one's too.
- **The split:** each part of the four step files is in one of the new ones, its reason above it.
- **A row that lacks a field stops the case:** right. dalbo has no such row, so one is the test's fault or a store's, and either should stop it.

## Tests

None is gone. One title is changed, and holds more. The two new ones each hold what they say.

## Still to do

Faults planted in `running/`, `trying/` and the step counter, with the cases that use them run, once the machine has room; and `pnpm stress`, before and after, from cl-rp1.

## The mends, at `eb16668b97a540f0319d82d5264d1aa13969a341`

All four are right, by reading. What a call is given is typed by what it can be, the flags are a read where they're `undefined`, both with a case, and the 🐞 in `saidOn.test.ts` is cut in the middle of its four bytes. Nothing else is changed but `counted`'s name.

## Faults planted, at `e6e040182d1dd4735c366df8b54ce3079ca05b3e`

In a throwaway copy, 2026-12-28, one at a time. **29 planted, 25 caught, 4 not.** 19 were tried on the unit tests of `tests/unit/docs/stress` (18 caught), and 10 on one small real stress run each, 3 tries of a send or 4 kills, two dalbos at once (7 caught). Each case passed first with nothing planted.

**Not caught.** The last three were so on `main` too, and each leaves a stress case passing while it sees less:

| #   | What was planted                                                        | What came of it                                                                           | What would hold it                                                                                |
| --- | ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| 1   | a `URL`'s path not read, in `killedAtAStep.ts`                          | the step is counted and killed before, and only its name is wrong, `(not words)`          | a case with a `URL`, or that branch taken out if nothing we have gives one; bytes and numbers too |
| 2   | `rowsBeyond` counting what was there before, and not the killed write's | STRESS-04 passes whatever a kill leaves: the whole write's count is wrong in the same way | a unit test of `rowsBeyond`, or a whole write of no rows refused                                  |
| 3   | `storesOf("all-together")` giving SQLite alone                          | the three-store runs look at one store, and never say so                                  | a unit test of `storesOf`                                                                         |
| 4   | `bounded` giving no stderr                                              | "say nothing on stderr" passes whatever is said there                                     | a test of `bounded` on a command that says something there                                        |

**Caught by a real stress run:** a copy whose config names the first's JSON store; the last command never started; what was there before counted as the try's; none of the try's own rows judged; the writer never killed; the steps' log read a line short; the relay not given to the commands.

## Signed off, at `92d397249a79bdfab62b0007b3ec02db99cdd255`

The four finds each have a test, read beside what it holds. Eight faults planted at this head, on the unit tests of `tests/unit/docs/stress`, all caught: my own four again, the miscounted rows two more ways, bytes not read, and stdout given as stderr. The whole check there is cl-rp1's.
