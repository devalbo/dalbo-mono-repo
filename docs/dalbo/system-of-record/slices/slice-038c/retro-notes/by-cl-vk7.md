# slice-038c: cl-vk7's retro notes

Template: retro-note, version 2, 2026-12-23T02:20Z.

I built it. cl-rp1 reviewed it.

## As it went

- **2026-12-24, the clearing was the small part:** two to three minutes for 20 files in one folder, and `pnpm check` took 6 m 12 s after.
- **2026-12-24, it met slice-039 in the list,** which each had taken rows from. git merged it by itself here; in slice-043 it was a conflict, settled by leaving out both slices' rows.

## Faults I found myself that no message has

None.

## Checks run again

`naked-types` alone, once `main` with slice-039 was merged in: the counts are of the merged files.

## Each new check, run on the right code first

It adds none.

## Once it's landed

- **Went well:** a folder whole, with what uses it. The kinds were made once and used all through it.
- **For whoever clears the next 20:**
  - Look first at what the slices under way edit, and pick a folder none of them is in. Their files come down to none anyway.
  - Change what a folder exports first, then run the types: they name every file that has to follow.
  - A type taken from where its value comes from is right only when that's what it is. `ReadonlySet<unknown>["size"]` for a count passes the check, and is sent back in review: use `counted`.
- **Differently:** nothing.

Done: 2026-12-24.
