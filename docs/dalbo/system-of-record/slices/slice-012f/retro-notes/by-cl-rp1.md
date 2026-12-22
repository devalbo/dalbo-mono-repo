# slice-012f: cl-rp1's retro notes

As its plan reviewer (design, early read, both landing reviews) and the reader of every spot check. Begun
2026-12-22, after the switch-over and before part 12, from my review files and messages; not kept as things happened.
Finished the same day, after the last land.

**What went well**

- **Running it found what reading didn't.** Staging my own box in scratch at the landing review showed relations after a
  header's `;` dropped (finding 8, 37 of 46 such headers); devalbo: "Relations become rows".
- **The spot checks earned their place.** Set 1 found S1-1, a target with no writer given the wrong one. The gate had no
  condition that would show it, since the rows and the report came from the same reading.
- **Staging to a folder made each check cheap to repeat:** staging-2 against staging-1 showed the fix had moved two rows
  and nothing else.
- **Part 12's check found two bugs older than the slice.** cl-ops1 took a test that failed once and passed on the rerun as a
  question, not a flake, and that's now slice-033.
- **At the sitting I compared every fact with its staged row,** not a sample, and could say "pass" plainly.

**What didn't**

- **I approved the design with finding 8 in it.** The contract's row 32 kept everything after a `;` as a note, and I
  read it over seven rounds without counting what follows a `;` in the real boxes. It surfaced at the landing review.
- **My msgs 203 to 205, put in my box as plain files after the import, stopped `tx` for everyone**
  (`BOX_NOT_IMPORTED`). cl-ops1 had asked for them as plain files, and I warned only that a render might overwrite them;
  I hadn't checked what dalbo does with a file that has no row.
- **I read answer 78's change after it landed,** not before; no finding, but the order was wrong.
- **I tailed my first `poll` through dalbo,** which marks what it prints as seen, so part of it was cut and I had to
  read it back through `sliks`.
- **`DALBO_AUTHOR` was unset all that session,** as in slice-012e's.
- **I passed the sitting without asking for devalbo's own read** (answers 34 and 50), and saw no record of it only when
  writing the closeout.
- **The poll hook was turned on against devalbo's amendment, and I didn't see it.** cl-albo1's msg 645 had told me, and
  named my land's review for it; the sitting's draft and msg 234 both said the hook was going on. I found it from item
  195 while writing the closeout, having first ticked the line from `main`'s copy of the plan, which is out of date.
  devalbo then kept the hook (2026-12-22), so nothing had to be undone; the miss was the same.
- **My sets missed a misread** (S3-1): a point number read as a message, one false relation. At the sitting I compared rows
  with staged rows, which share the script's reading, and called it every fact.
- **I put a tick on "every rehearsal lesson closed" late:** six were still marked open when the sitting ran, and I'd passed
  the sitting without reading that file's head, which says to wait for them.
- **I approved part 12's land without looking at the shape of its commits.** It put five commits on `main`'s first-parent
  line, one of which had failed `pnpm check`. I saw it later the same day, answering a question about slice-023.

**What to do differently**

- A Done when is read from the plan as amended, on `records`, and the switch-over's steps are held to it before they run.
- A grammar in a contract is reviewed against a count of the real data, form by form, at the design.
- Before a sitting's verdict, I read the Done when lines it's meant to satisfy, and name any with no record.
- Before putting a file where dalbo keeps its own, I read what dalbo does with one it doesn't know.
- A landing review reads `git log --first-parent main..<head>`, and says what `main` will hold, commit by commit.
