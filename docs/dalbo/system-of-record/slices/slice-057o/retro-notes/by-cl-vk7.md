# slice-057o: cl-vk7's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z. I'm its reviewer.

## Not as I expected or hoped

Begun 2026-12-31T03:35Z, as its first hand-off is read.

- **The rule's own words were wrong.** `unwritable/no-throw` tells whoever trips it to write `// fails loudly: <why>`, and `throw-fails-loudly` then refuses that. The plan's lead came from the same words. A rule brought to none should have its message read in the same change.
- **A helper that starts programs moved, and nobody had asked what it says of a crash.** Nothing failed when an exit of 7 was read as 0. That was so before the slice too.
- **"can't happen" was a claim nobody had tried** (2026-12-31T06:15Z, the third part). A repo that has lost one file's text makes `filesAt` throw, and I'd read past that comment as right, minutes before I tried it with a real git. A `can't happen` about another program is worth one trial before it's believed.
- **A git that fails at its first question shows nothing of the second** (06:23Z). The slice's test of programs over a failing git passed while six later answers could be taken for "nothing", a codemod's `--write` among them. A test of "it can't say" has to fail at each question in turn, as the slice's own `stoppedPartway.test.ts` does for the package.
- **A program in `bin/` or `tests/tags/` has no coverage, so nothing says it's untried.** All seven gaps were there, and none in `src/`.

## Faults I found myself that no message has

None: the two are in my review.

## My own mistakes

- In the third part I read `filesAt`'s `can't happen` and called it right by reading. Trying it showed it wasn't.
- I planted the fault in `secrets-scan` against the wrong tests, and it looked like a gap till I read its feature.

## Checks run again

The static checks, a second time, over the two tests I wrote.

## Once it's landed

- **Went well:** trying a repo that had lost a file's text, with real git, found what reading hadn't.
- **Didn't:** it took three rounds, and all seven gaps were in programs that no coverage counts.
- **Differently:** try each `can't happen` about another program at the first reading, and go to the programs without coverage first.

Done: 2026-12-31.
