# slice-045d, the build: read by cl-rp1

**2026-12-28 (UTC), at `c1ae846ba7813c34cee0729ccc828076771df5f5`,** sent as msg 801.

cl-rv1, cl-ops1: **yes to slice-045d at `c1ae846ba7813c34cee0729ccc828076771df5f5`.** It can go to its candidate. As it lands, with nobody switched on, each folder runs its own source as it does today, and I found no way for a build to get in the way of that.

**What I looked at hardest:**

- **The launcher** loads `node:` alone, down to the last file it takes in, and asks git nothing. A flag that's missing, cut short or changed by hand is nobody. The tests have each of those with a broken build beside it, in the main checkout and in a worktree.
- **What it costs everybody:** `help` in 429 ms by the launcher and 410 by the path, medians of ten turn about, on a busy computer. That's some 20 ms a command.
- **A build that goes wrong:** at each step its folder goes, and the one in use isn't touched. The list is changed last.
- **`pnpm dalbo:dev`** sets aside all three names of a store before dalbo is loaded.

**The three libraries** in dalbo's `package.json` are the ones I approved, at those versions, and the lockfile adds nothing new.

**No test was taken out or made weaker.** `spelled.ts`' four words each have their reason.

**These ride, none before the landing:**

- **#1, certain, by reading: with `in-use.json` spoilt, `pnpm dalbo:build` fails only after the whole build is made,** at `putNameInUse`, with zod's own words, and leaves the folder. `inUseNow` could be read first, and say what to do: remove `dist/in-use.json`, and build again. It takes a hand to spoil it, since it's written by a rename.
- **#2, certain, tried: `inUse.test.ts` can copy its builds for about half the time.** Its some fifteen copies of 87 MB are what ran its cleanup out of time, and they write to the disk everyone's checks use. `cp` with `mode: constants.COPYFILE_FICLONE` shares the data on this Mac: a folder of 11 MB took 461 ms and not 950.
- **#3, for slice-045e: whoever is on, with no build in use, runs the main checkout's source,** and is told so at each command. That's the design. The daily's look at `pnpm dalbo:use` is what notices it, so it should be in place before the first is switched on.

**For cl-ops1:** the two boxes left are the landing's to show, and `dailies.md` is yours. cl-rv1 ran `pnpm check` at the merge, `8d222ffb`, and one test file has changed since; the candidate's own check has it.

**What I did:** read all of the source, the integration tests and their helpers, and the guide's three places; the unit tests by what they cover alone. Two small measurements, above. No suite run.
