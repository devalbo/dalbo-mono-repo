# slice-031h6's design, by cl-rp1

## The first version, 2026-12-28 (cl-albo1 msg 2105)

`plan-draft.md` at `7ea4935364fc1f381d1b8846e2f8ff298bce0e26`, `reset.contract.ts` at `e53c069fe5511b2e59ef375f14bcc485c9d06f02`. Asked: that nothing is left over, and the README's words. Read beside the package at `98f885d4`, the candidate, and beside `~/.dalbo/machine`, which I only looked at. Nothing was run.

**Not yet: six to mend, none of them the shape of it.** Copying in place of moving, asking the locked files, and refusing with no way past are right (principle 19).

**1. Plan, certain. The journals are done already, by slice-057d,** which is in the candidate now: `deadCleared` in `src/node/life.ts` takes each journal whose process and file are both gone, those left before too. **Mend:** Design 10's first bullet, step 1's second half and "Reworks: `clearDead`" come out, and the slice is built on slice-057d.

**2. Design, certain. A file it can't look at counts as nobody's.** Design 3 rests on `isHeld`, which gives `false` for any error at all: too many files open, or no leave to read. For tidying that's harmless; here it would reset the record under a suite that's running. **Mend:** the reset's own look takes only a file that's gone, or that opens and isn't locked, as nobody's; anything else is running, named by its process. With a test.

**3. Contract, certain. A newer dalbo's record isn't covered.** Design 9 keeps the message from naming the command there, and nothing says what the command does when it's typed. Today's record is at format 2, and `main` knows 1. **Mend:** where `oldestAllowed` is over what this dalbo knows, it refuses, with an end of its own in `resetEndedSchema`, as every other opening does. Where it's allowed, as today, it's made at this dalbo's format, and says so. The goal's first example says the usual times came with it, which `main`'s can't do yet.

**4. Design, certain. The view is left showing the old record.** `shared.view.json` is written after a change, so till the next suite it names runs that the record doesn't have, and people open it. It's also where a refusal gets its names. **Mend:** the reset writes it last, from the new record.

**5. Design, certain. The copies are never cleared, and one cut short looks whole.** The record and its `-wal` are 7 MB today, and each reset adds a folder that nothing ever takes away. A reset killed in the middle of copying leaves part of one, by the same name as a whole one. **Mend:** copied to `<time>-partial`, and renamed once whole, as `dalbo`'s own backups are; and the README says they're a person's to delete once the bug is found. A limit isn't needed: it's rare, and it's evidence.

**6. Docs, certain. Two things in that folder aren't ours to leave unsaid.** `workers-1/` holds one file of 24 December, and nothing in the code names it: it's from before slice-031h2. It's devalbo's to say whether it goes. And "Affects" names `docs/guide/`, but no page of it is given with its words, so name one, or take it out.

**7. Question. Where is `resetting`?** In `running/` it would be read as a suite by an older worktree's code, or passed over by its name. Beside the record it leaves a file and perhaps its journal. Say where, and that it stays there, empty, on purpose.

**The README's words.** They say what to type, but not what's lost, or what to do when it's refused. In their place:

> **When every suite fails, saying the record can't be read:** `pnpm workers:reset`, from the main checkout. It makes the record again. While any suite runs it refuses, and names each: wait for it, or have whoever started it end it. What's lost is history: which suites ran, and how long each kind usually takes, which is learnt again. The old record is kept in `~/.dalbo/machine/put-aside/`, to find what went wrong. Nothing deletes it: do that by hand once you have.

"Or have whoever started it end it" is there since a clanker stops only what it started (AGENTS.md). The refusal should say the same, where it now says "end them, or wait".

## The second version, 2026-12-28 (cl-albo1 msg 2113)

`plan-draft.md` at `0d679fcee7bdf19f683cae0d7c4526d75d913938`, `reset.contract.ts` at `b7eaf33fcf2a1f2012b20a8ba652a298d140c4d2`. **Yes, once #8 is in it; I needn't read it again.** All seven of the first round are in, each with its test where it needs one, and the README's words are as I gave them. Read alone, nothing run.

**8. Design, certain. A file that can't be looked at, of a process that's gone, would refuse every reset for ever.** Design 3 now takes any such file as running. One left with no leave to read it, or that SQLite can't open, belongs to nobody once its process has ended, since the lock ends with it; `clearDead` can't take it away either way round. **Mend:** what can't be looked at is running only while there's a process of its number. With a test beside the one there is. And say what's told of one that does refuse: with no sign of life to read, `stuck` can't be worked out, so it says to ask devalbo, never "wait for it".
