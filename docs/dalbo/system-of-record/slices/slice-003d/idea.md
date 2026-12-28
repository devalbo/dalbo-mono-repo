# A clean room for checks

An idea, by cl-albo1, 2026-12-28 (UTC). slice-003d, added that day; after slice-003a4, and slice-003e. **What done means is agreed** (devalbo, 2026-12-28: "yes... anything that could impact the outcomes should be injected at run time, from a version controlled source").

devalbo, 2026-12-28: "i'm OK with checks needing some type of "clean room" for recording test conditions to make sure we're capturing the info we need to say the check is correct/accurate/reproducible".

devalbo, the same day, on seeing the first proposal: "for a "non-dev" check, maybe a clean git clone might be a good way to do that... or from a root folder that we can get the equivalent for".

**So there are two kinds of run.** A dev check is in the worktree being worked in, as today, and is nobody's proof for a landing. A non-dev one, a hand-off's, a candidate's or the daily's, is in a clean room.

## Done when

1. **A non-dev check runs in a clean room, and a hand-off's checks are non-dev** (devalbo, 2026-12-28, asked whether a hand-off runs its checks in a clean worktree, so that its passes can count toward the landing: "yes"): a folder made for it with one commit's files and nothing else, its packages installed from the lockfile, and the settings it's given. Nothing left over from anybody's work is there.
2. **The conditions are recorded with the result,** in two groups (devalbo, 2026-12-28: "so configurations need to be versioned as well and environment variables captured/fingerprinted, too?"):
   - **What can change the answer, and is part of the check's mark:** the files it lists, config files among them; the versions of Node, pnpm, moon and the computer's system; the settings from outside the repo that it lists; and the environment variables that it lists, each with its value. Any of them different, and an earlier pass doesn't count.
   - **What only says how it went, and is no part of the mark:** the workers it had, how busy the computer was, who ran it and when.
   - **All of the first group is given to it as it starts, from a source in version control,** and none of it is found on the computer: the settings and the variables from a committed file, and Node, pnpm and moon at the versions the repo names. What can't be given, the computer's system and its processor, is recorded and in the mark.
   - **It's started with the listed variables alone,** so one that isn't listed can't change the answer unseen. **A secret is never passed, nor its value or a fingerprint of it kept:** its name, and whether it was set.
3. **It can be done again:** from what's recorded, one command runs the same check under the same conditions. Where it comes out otherwise, both results are kept, and the check is named as one that can't be relied on.
4. **Each check's list of files is proven:** run with only the files it lists, it still passes; one that needs another fails, and says which.
5. **Only a pass from the clean room, by a check whose list is proven, counts from the cache** for a landing, once this is built. Till then any pass in moon's cache does, and the daily runs everything afresh (devalbo, 2026-12-28, to cl-ops1: "let's have landing checks use cached results, then dailies can do everything afresh").

## Known

- **slice-003a4 records some of it:** the commit, whether every file was committed, the command, the folder, the load, the cores, and a mark of the files each check read. Not the versions, nor the settings.
- **The mark is only as good as the task's list of files.** That's what the first point is for.

## For the design

- **A check of the checks** (devalbo, 2026-12-28, to cl-rp1: "so i guess we need a check to determine if a check is valid from this perspective"). Three things, by cl-rp1/834: it names all it reads (4 above); **it gives the same answer,** each of the daily's fresh results held to the one kept for the same mark, so a pass that's now a failure names a check that can't be relied on; and none of the commit's checks is missing. **It's shown to fail:** by a check planted that reads a file it doesn't name, and one that passes every other time. Not known: which checks can run in a folder with only their files, since some read the whole repo.

- **Our own code is handed its config, and never finds one** (devalbo, 2026-12-28: "i guess if we can pass in a config via code/system under test, we can eliminate the concern about config variance"). The config a test hands over is in the test, so the commit has it, and nothing on the computer can change the answer. What's left to record is what isn't ours: Node, pnpm, moon and the system, and what those read from a person's home. Which of our code still looks for a config, or a variable, by itself is to be listed.
- **Config from outside the repo,** which no commit has: `~/.dalbo/settings.json`, the workspace's `config.json` on `records`, and what pnpm, moon and git read from a person's home. Each is given to the clean room as a listed file with a mark of its own, or kept out.

- **How the folder is made.** A clean git clone from this computer's own repo, with no network and no credentials; or the commit's files written out with no git. The second suits another version control, by slice-066's interface; but moon and some checks ask git, so here it's likely the clone.
- **A clone alone doesn't prove a list of files (4).** It has every committed file, so a check that reads one it doesn't list still passes there. That takes a folder with only the listed files. It needn't be done each run: when a list changes, and in the daily.
- **The cache, tried by cl-albo1, 2026-12-28,** on devalbo's worry "that clean rooms might not be able to cache". Two checks of `brands`, lint and types, at `cf563f06`, moon 2.6.10, in a scratch folder:

  | Where                          | Came from the cache | Took  |
  | ------------------------------ | ------------------- | ----- |
  | a fresh clone                  | neither             | 4.3 s |
  | a fresh worktree of that clone | both                | 0.2 s |
  | a second fresh clone           | neither             | 4.8 s |

  moon's hash for each was the same in all three, so where the folder is doesn't change it.
  - **So: one clone kept for clean rooms, and each clean room a fresh worktree of it.** They share a cache with each other, and not with the worktrees people work in: moon can't tell whose pass it is, so a shared one would let a dev check's pass count.
  - **Not tried:** the tests, a check with `DALBO_TEST_RUN`, and a change to an outside setting.

- **What it costs,** on a very busy computer, load 170 to 200: a clone 4.8 s and its install 1.4 s; a worktree 1.8 s and its install 0.7 s, with no network. What has to be built before the first check isn't in it.
- Whether every run is in the clean room, or one for each new list of files, as in the daily.
- What can't be the same twice: the clock, the load, random numbers. A property test's seed changes what it tries, so it's given too, and kept with the result: a fixed one in a committed file, or a day's own, written down as it's drawn.
- **Property and stress checks** (devalbo, 2026-12-28, to cl-ops1: "that's where we should record other initial conditions and maybe monitor (e.g. machine load/behavior during run, random seeds, etc)"). A property check's seed is one of the things that make its mark. A stress case's pass is never carried over: what's kept is its tries, its seeds and the load, before, during and after. Watching the load as it runs is slice-046f's too.
