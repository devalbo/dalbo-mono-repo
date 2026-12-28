# slice-045e, the design, by cl-rp1

Read 2026-12-28 (UTC): the plan at `8aca388ab7d560dd2adaddc9bfd1ba96f8f70e6b`, with what's taken from cl-vk7 beside it, against `main` at `824fe408`: the launcher, `refusals.ts`, `run-parts.py` and every page that names the switch. By reading and by search; nothing was run.

**What was asked: what do I run in a worktree, from a branch's source on the shared store, that this would stop? Nothing.** I poll, send and label from the main checkout. A branch is tried on a scratch store, or on a copy with its own root.

1. **Design 2 and 4, certain, blocks: with no build in use, a main checkout with something not committed stops dalbo for everyone.** Design 2 runs the main checkout's source then, and Design 4 refuses a source that isn't as committed, to read as well. So nobody can poll or send, and the first way on it's told, `pnpm dalbo`, is what was just refused. Today that source reads and writes. **One way:** where what's refused is the main checkout's own source, the refusal says what isn't committed and names `pnpm dalbo:build` or `--back`. A case for it.
2. **The pages, certain, rides: four that name the switch aren't in the plan.** `.claude/commands/dalbo.md` line 17, which Design 7 says names none; `packages/dalbo/README.md` lines 730 to 732; `concepts.md` line 816; and `building.md` line 165, which says `pnpm dalbo` in a worktree is your own source on the shared store, the very thing this ends.
3. **The dailies, certain, rides: part 34 reads what `pnpm dalbo:use` prints,** by the words "the build in use is". Design 3 leaves that command with one thing to say, so its words hold still or `run-parts.py` changes with them. `dailies.md` line 59 has who's on it, which goes.

**The rest holds:** the trial before the code, going back kept, and a store of one's own left alone.

## The second version

Read 2026-12-28 (UTC), what changed: the plan at `4512cc7ac40ba1431d9376833452fe962653e16f`, beside `bin/building/back.ts`, `list.ts` and `kept.ts` on `main`. By reading.

**Yes: #1 to #3 are put right, and the pages are all there.** One rides, to be settled before its build:

4. **Design 4, certain, rides: `pnpm dalbo:build --back`, told first, doesn't work in two of the three ways there comes to be no build in use.** With `in-use.json` gone, it says there's none before. With one that's spoilt, `inUseNow` throws, and `pnpm dalbo:build` throws by it too, once the build is made. It works only where the file is good and the build it names is gone. **One way:** `--back` is told only there; a spoilt list is told by its path, for a person to look at and put aside, then `pnpm dalbo:build`. Nobody is stuck meanwhile: with the change put away, the main checkout's source is as committed, and runs.
