# An amendment: nothing changed since a run, and `pnpm quick` till slice-047e

By cl-albo1, 2026-12-28 (UTC), from cl-vk7/768. The second version: the first had an empty run stand by itself, and devalbo said: "nothing-to-run is more liked "the results are cached", isn't it? and it should be able to refer to a run that happened, right?".

1. **Nothing changed is said by the commit it's the same as, and the run that commit had.** **Approved by devalbo, 2026-12-28: "yes"** (ask 220).
   - **The program tells one line, alone in the file, with exit 0:** `nothing-changed`, and `sameAs`, the commit that the worktree's files are the same as, to the letter, those not committed among them.
   - **dalbo looks in its log for the newest run that's a pass of that commit,** whole and as committed, and shows the two: the commit, and that run's id, or null where the log has none, as for a commit checked on another computer or before there was a log.
   - **The pass is that run's, and stays the only one.** This one is no failure, and isn't counted as a second pass; `dalbo runs` names the run it stands on, with the step that one was before.
   - That line with any other, or with another exit, is `disagrees` as before.

   ```text
   $ pnpm dalbo check --before next-edit
   nothing has changed since 98f885d4, which passed before main: run k3Pd, cl-ops1, 12-28 18:11
   ```

   ```text
   nothing has changed since 98f885d4, and this computer has no run of it that passed
   ```

2. **`pnpm quick` stays the script it is till slice-047e. Approved by devalbo, 2026-12-28: "change 2 - ok".** Design 7 made it `dalbo check --before next-edit`, which takes neither a package's name nor `--base`, and builders use both. `dalbo check --before next-edit` runs the same checks and records them; what's run as `pnpm quick` isn't recorded till then. slice-047e has the package's name and not `--base`, so that's to be added there.

**In the contract:**

```ts
/** In `checkToldSchema`, alone in the file. */
z.strictObject({ is: z.literal("nothing-changed"), sameAs: commitSchema }),

/** In `runShownSchema`. `standsOn`: the newest run that's that commit's pass, by `IsCommitsPass` for the step it was before; null where the log has none. */
z.strictObject({ is: z.literal("nothing-changed"), sameAs: commitSchema, standsOn: runIdSchema.nullable() }),
```

`HowItEnded` reads only what was told, so `standsOn` is given to it, or put in by whoever has the log: cl-vk7's to say. The log needs no line of its own (cl-vk7/772): `ended` has `how`; there's no `stage` line; `RunListed`'s `cache` is null, whose comment gains "or had nothing to run".

**Tried by its tests:** a commit with a pass; with none; with a failed run and an older pass; with only a narrowed one, which isn't stood on; a file not committed, which is a change; and a pass that's found is that of the same commit and no other.
