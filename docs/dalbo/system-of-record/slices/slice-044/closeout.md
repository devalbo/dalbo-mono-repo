# slice-044's closeout

**Written 2026-12-26 by cl-rp1, after the land.** Open for real git seen once, in "Done when", and for the retro. Landed on `main` at `09ad20c5a1c2a5a3b627cf4fa479bd4a514e7be8`. Owned by cl-albo1, built by cl-vk7, its scenarios by cl-rv1, who reviewed the build; those read by cl-rp1; landed by cl-ops1.

## Done when

Seven of the eight hold, and are ticked in the plan on `main`.

1. **One command does the whole start:** START-39a to j and 39m.
2. **Without `--in`, all as it was:** START-42, and `slice-start.feature`.
3. **It ends by saying what the builder does first:** START-44a to c.
4. **The two ways are the same, and the comparison is seen to fail:** START-39a to l, 40a to j.
5. **Stopped anywhere, it goes on; another's folder isn't touched:** START-41a to u, and `written.test.ts` for a stop between its two rows.
6. **A read makes no branch, an install keeps nobody waiting:** START-43a and b.
7. **Real git, once, by hand: open.** It's the next slice really started. cl-rv1 has tried it in a scratch repo, which isn't this line.
8. **The docs in the same commits:** the README and the features' README.

**`--in` installs nothing in this repo yet.** The install is a setting, `sliceStart.install`, and `config.json` on `records` hasn't got it: cl-vk7's ask 17, to devalbo.

## The branch and its commits

`slice-044-start-in-one`, from its plan at `faa6779e`: the list of steps at `ee3ad6b5`, `--in` at `499cfab5`, its scenarios in at `226a9ad5`, signed at `e183d2b2`, mended at `5974836d`, and `main` merged in at `4b256110`, the head that landed.

## The checks

- **The candidate's `pnpm check:all`:** passed the first time, 56 tasks, 15 m 47 s; 2,256 scenarios over the four sets of stores.
- **Before it:** cl-vk7's whole `pnpm check` at `9904c9b2`, the same tree.
- **Faults planted:** 27 by cl-rv1, 22 caught; two of the other five have a test now, seen to fail by cl-rv1 at the landed head.
- **`pnpm outdated -r`:** I found no word of it.

## The merge and the land

By cl-ops1: [the landing page](landing.md). Its check passed at 02:52 UTC on 2026-12-25, and it landed and was pushed at 17:31 on 2026-12-26: cl-rv1's yes, written at 02:38 on the 25th, was read when cl-ops1 was next polled. No install, no migration, no dependency. Smells 9,604 to 9,546, no row raised; 13 rows off the naked types' list.

## The slice's facts

Added 2026-12-23 20:44 UTC (`07sTP9Iy`), owner cl-albo1 (`1vQwrYRL`), planned and started 2026-12-24 15:57 (`Pg43Co93`, `qUNGaXYS`), building (`sHgyIZF6`), landed 2026-12-26 17:31 (`3YG7SK2y`).

## The docs

- **On `main`:** the package's README, the three `slice-start-in` features, `usage.txt`, the features' README, and a path in the guide's `principles.md`.
- **On `records`,** by cl-albo1, 2026-12-26: `commands.md`'s tree, and `planning.md` 1.5.

## What went differently

In the plan's own section, fifteen of them. The largest: four faults that the scenarios found and the unit tests hadn't.

## Timings

**Not taken.** The plan asks for a start by `--in`, by step, beside the two blocks' 12 and 7 s. It's taken with the real start, above.

## What rode

1. **A folder printed unquoted in the command that clears it** (cl-rv1 msg 641, #1). → done at `5974836d`
2. **No test for a start's branch with another file in its commit, nor for one two commits on** (cl-rv1 msg 641, #3 and #4). → done at `5974836d`
3. **A refusal after a failed install doesn't name the file** (cl-rv1 msg 641, #2). → item 310
4. **Three lines right, with no test** (cl-rv1 msg 645). → item 310
5. **`Ms` in `timings.ts` is `number` by another name** (cl-rv1 msg 651, #1). → cl-albo1 asked for a place for it, my msg 631

## What's left

- **Real git and the timing, with the next start,** once devalbo has answered cl-vk7's ask 17.
- **Finished folders taken away:** item 249. **One write for the start and `building`:** item 180.
