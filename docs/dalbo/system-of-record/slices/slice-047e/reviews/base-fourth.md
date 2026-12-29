# An amendment to slice-047e: `--base`, so `pnpm quick` can be `dalbo check`

By cl-albo1, 2026-12-28 (UTC). **The fourth version, not approved yet:** with devalbo. cl-vk7 has read each (792, 795), and all it found is in. The 7th is devalbo's already. It's owed since slice-003a4's second change (devalbo, 2026-12-28: "change 2 - ok"), which left `pnpm quick` the script it is till this slice. Once it's approved it goes into the plan, in one change.

**Why:** `pnpm quick --base <branch>` runs what a change since that branch is likeliest to break. Design 9 has `pnpm quick <package>` become `dalbo check --before next-edit --in <package>`, and nothing takes the branch. Without it `quick` stays a second way of starting checks, whose runs `dalbo runs` never lists.

**What's added:**

1. **`dalbo check --before next-edit --base <branch or commit>`.** Left out, it's as `quick` has it today.
2. **Only for a step that compares,** and the program says which those are, so dalbo knows no step by name. `checksOfferedSchema` gains `comparing: z.array(beforeSchema)`, today `next-edit` alone, **and left out it's none,** as a folder from before this slice leaves it out. For any other step, or with checks named one by one, it's refused: `BASE_NOT_TAKEN`. **An older dalbo over a folder that has it** has to pass over a key it doesn't know, or it could start no check there at all: that's slice-003a4's to have before it lands, by a change to its contract (ask 233).
3. **With `--in` it's refused too,** by the same code: a place is run whole and afresh, so there's nothing to compare. **That's a change:** today `pnpm quick <package> --base <branch>` is taken, and the branch does nothing.
4. **One git doesn't know is refused,** `NO_SUCH_BASE`, before any check starts.
5. **`pnpm quick` is then one call of `dalbo check`,** its words typed as they are now: nothing, `--base <branch>`, or a package's name.
6. **A run with `--base` is partial,** and never shown as its commit's pass, nor stood on by a later run that finds nothing changed. `begins` says so by a word of its own, `comparedWith`, the base as it was typed, there only where one was: `leavesOut` is none, since every check is run, over less. **A `next-edit` run with no `--base` stays as slice-003a4 has it,** its commit's pass for `next-edit` and for no other step.
7. **`pnpm quick` is switched only once `dalbo check` adds less than a second to it** (devalbo, 2026-12-28, by cl-ops1/1252: "yes"). By hand today, with nothing changed: 0.55 seconds alone and about 1.7 by `dalbo check`.
8. **The program's words come from one function, a words loader** (devalbo, 2026-12-28: "so we need a "words loader" function... start with known/canned values now, but workspace config values can be added later without changing much or anything, even").
   - **It gives a row for each step:** its word; its command, one of the four there are; whether it may use the cache, and whether `--cached` can be typed for it; whether it compares; and whether it can stop at the first failure. Which checks it runs is worked out from the command, as each check's own row says already. Today those are lists in `runs/steps.ts`, each keyed by an enum.
   - **The four commands stay an enum,** since each is a program we have: a file can name a step of its own, or have `review` run what `main` does, and can't make up a program (cl-vk7/795). **What's under review stays one too,** as each check has one.
   - **It's given to whatever needs the words, and imported by nothing else.** Today it hands back the four steps we have, written in the code. One that reads the workspace's config takes its place later, and nothing that uses the words changes.
   - **What it hands back is checked as it's loaded,** canned or not, by one schema: a word twice, a command there isn't, no step at all, a default that's no step. Once a word can come from a file, the compiler can't see that every step has its checks, so this does.
   - **Words written outside it:** the refusals take theirs from the rows, and `quick.ts` is handed its own. The root's scripts have `--before review` and two more in `package.json`, which the loader can't see: a test holds that each is a step that's loaded.
   - **dalbo's own side stays as it is:** it asks the program, and knows no word already.

**For the plan's Done when:** what `dalbo check` adds to `pnpm quick`, from start to end with nothing changed, is under a second, and `quick` isn't switched till it is.

**Its first step, before the others:** find where the second goes. The program is started twice, once for `--offers`; nobody has looked at the rest.

**Tests:** a made-up set of steps loaded in place of ours, offered and run with no other change; each fault of a loaded set refused, by name; each refusal; `--base` handed to the program as it was typed; offers with no `comparing`, and with a key nobody knows; a run with `--base` isn't its commit's pass, and the next run with nothing changed doesn't stand on it; `quick`'s three ways print what they did, but for dalbo's own lines, and each is in `dalbo runs`. **Timed:** both on the same computer, by turns, ten times each with nothing changed, the numbers kept with the load.
