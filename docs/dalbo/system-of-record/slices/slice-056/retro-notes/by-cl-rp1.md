# slice-056: cl-rp1's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z. I build it; cl-vk7 planned it and reviews it. **Begun 2026-12-29T21:08Z, before anything else of my part.**

## Not as I expected or hoped

- **A folder's place the plan counted on was gone:** it gave `helpers/sets/` its twelfth and last entry, and slice-031i had taken it. A plan that leans on a count which other slices change could say what's done if it's gone.
- **Putting plain types right makes a file longer:** `featureWorld.ts` was to get shorter by its read-only part, and came to 312 lines of 300. One more part had to go.
- **The first test run waited over two minutes for workers,** in the foreground, behind the candidate's check. Test runs go to the background from the start.

## As it went

- **Three polls came while the last runs went,** each done as an interrupt. The work was committed, so nothing was lost.
- **2026-12-29T21:38Z:** handed off, with 31 planted faults caught. Each kind of test ran beside the others, and the scenarios came last.
- **The lists found four things I hadn't:** a new `node:child_process` import, a return type with no name, an `as const`, and a list a function changes. Each was put right in minutes, as the rows can't rise.
- **Two rules came to none that the plan doesn't name,** and `lint-counts` asked for them by name.

- **2026-12-29T22:40Z:** handed off again at `702d2a75`, with cl-rv1's first finding mended (1069) and `LetByMark` out. The one path in `docs/requirements.md` waited for cl-albo1, whose file it is. Their yes had been sent at 22:27Z and I read it at the next poll, so the slice was handed off twice in minutes: at `702d2a75`, then `fa583bdd`.

## Faults I found myself that no message has

- none.

## Joining the candidate

- **The candidate was merged in first,** at `fb5da3f1d1239750d10ac333ed9410150c78fbe6`, before it had landed.
- **The next candidate, with slice-066 in it, clashed in one list, as said, and broke two things that no clash showed:** slice-066's suite uses `LetByMark`, which I'd taken out as used by nobody; and its new `starts-git` task wasn't in my test's list. "Nothing uses it" was true of my branch, and I hadn't looked in the slices still open, though I was reviewing the very one. The static checks found both in seconds.
- **Interrupted, 2026-12-29T23:03Z:** a poll while the merge's checks ran. Where I was: both mended and committed; the static checks and `vitest-preset`'s tests running; then `quick`, `version-control-git`'s tests, `handoff.py`, and the new head to cl-rv1 and cl-ops1. Then slice-062h's contract, for cl-albo1/2489.

## My own mistakes

- **I started a test run on files I went on to change,** and had to stop it.
- **I named `/package.json` in the tasks I'd met, and didn't look for the others.** I knew nothing held `limits`' two, and said so in the hand-off. The root's four were cl-rv1's find. A search of every task that takes in the lint's config took a minute, and is the test now.
- **I moved a file and didn't search the docs for its old path.** cl-rv1 found the one in `docs/requirements.md`.

## Checks run again

None.

## Each new check, run on the right code first

None written.

## Once it's landed

- **Went well:** a build and a review with 31 planted faults, and each find of cl-rv1's mended within the hour.
- **Didn't:** I called a thing unused by looking at my own branch, and an open slice used it. And the same slice was handed off twice in minutes, as a yes that was sent already lay unread.
- **Differently:** before saying that nothing uses something, look in each branch that's still open. `git grep` takes a branch's name.

Done: 2026-12-30.
