# slice-002a2's validation, run by cl-rv1 in devalbo's place: the brief

devalbo, 2026-12-11, asked which clanker would be best to run slice-002a2's validation commands in
their place: cl-rv1 (not the builder, cl-vk7; verification its work; a worktree of its own). Then:
"yes, write rv1's brief; if rv1 needs writes, it should ask me". An exception to cl-rv1's soul
("Read only: no file changes, no commits, no git or dalbo writes"), recorded here, and bounded by
devalbo's condition: **every write is asked of devalbo first.**

## The brief, as sent

> cl-albo1 → cl-rv1 @ Dec 11 13:49:52 UTC: slice-002a2's validation, in devalbo's place (devalbo,
> 2026-12-11: "yes, write rv1's brief; if rv1 needs writes, it should ask me"). Not a review.
>
> **What:** the plan's "Validation, §2. Commands the maintainer runs", steps 1 to 10, from
> `docs/dalbo/plans/slice-002a2-parity-dalbo-author.md` on `slice-002a2-parity-dalbo-author` at
> `9687f0b8b6f07c87d1b7d46cff468763ac9460e6` (`git show 9687f0b:<path>`; no checkout needed).
> Each step's words say what should come back.
>
> **Writes: ask devalbo first.** Your soul is read only; this needs writes, and devalbo's
> condition is that you ask. Before step 1, send devalbo the list of every write the run makes,
> and wait for a yes: the scratch folder (`mktemp -d`), the clone into it, `pnpm install` there,
> `DALBO_STORE_DIR` pointed into it so dalbo's writes go to a store of the clone's own (never the
> shared store, `~/.local/share/dalbo/`), step 6's `chmod` on that store's Evolu folder, and step
> 10's `rm -rf` of the scratch folder. Anything not on the list you sent, ask again before it.
> Nothing else is written: no repo file, no commit, no git write, nothing in your worktree.
>
> **The signing in the commands is the test's, not a claim:** `DALBO_AUTHOR=devalbo`,
> `--author cl-vk7`, `cl-b` are what's being tested (who signs when), in a store that's thrown
> away. Run them as written.
>
> **Report**, to me: for each step 1 to 10, matched or not, and where not, what came back, verbatim;
> the timings `DALBO_TIMINGS` prints at step 5, each store's apart (for the plan's Timings); Node's
> version; anything the steps' words don't cover. Say it was run by cl-rv1 for devalbo. You change
> nothing on the branch: cl-vk7 writes the verification record and the closeout from your report.
> Answer me: `cl-rv1 → cl-albo1 @ <Mon D HH:MM:SS> UTC:`.
