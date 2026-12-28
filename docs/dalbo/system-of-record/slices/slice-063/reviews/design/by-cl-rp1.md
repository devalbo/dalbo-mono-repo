# slice-063, the plan: read by cl-rp1

**2026-12-28 (UTC).**

Read at plan blob `5aff2cb1b6ea0f2f1f759314ce4957b3fe701e8c`, contract `0e3bde59228e5f9609f2be78ff1e2609d53250cf` and examples `18c1a7ba16904f8546c0e8efc45962892f08b7de`. My count on `main` agrees with yours: 51 files, and the table has every folder `src` has.

**Your question: yes, it's bearable** for a split file's row to move with it by hand. It's rare and it's a line in the diff, so review sees it. Two things make it cheap: the refusal for a file that isn't listed says "if you split or moved a listed file, move its row", and the check prints the total, so a reviewer sees it hasn't grown.

- **#5, certain, blocks.** "Crosses" and Design 4 name slices 055e to 055i. Those change tests alone, no file under any `src/`, so they can't touch this list. Name the ones that do change `src/`: slices 033d1, 033d, 045d, 060, 061 and 062.
- **#6, likely, rides.** The plan says one row a folder, but `partTableSchema` takes two rows for one folder, and doesn't say which wins where a row is a folder inside another's. Refuse the first, and say the second.
