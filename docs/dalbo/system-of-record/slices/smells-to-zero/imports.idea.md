# Imports by their package's name

The idea, devalbo's; what's found and the words here are cl-albo1's. slice-051, `7oY2n1Oa`, added 2026-12-27; its definition of done agreed that day, and it's designed next. Backlog items 329 and 294.

devalbo, 2026-12-27: "we should spin up slices for the different kinds of smells we're getting down to 0... when we have a chunk of time, a calnker should spin up a subslice to knock the count down a bit". And of a change where only import lines differ, whether its files may keep their plain strings and numbers till the plain types' slice: "yes".

## What's known

By reading, at `main`'s `8fdbdea6`, nothing changed; the script that counted is a trial, not kept.

- **Four of the smells are how an import is written,** 5,235 in all: `parent-import` 2,145, `deep-import` 1,572, `folder-reach` 1,368, `subfolder-import` 150. One import is often counted by two or three of them.
- **Each looks only at a path that begins with a dot.** `#src/…` and `#tests/…`, which every package has, pass all four.
- **A script can rewrite 2,191 of the 2,338 imports,** in 681 files, 317 of which still have plain types. So one change does nearly all of it, and not a subslice a day.
- **147 have no such name today:** they go to a package's `shared-test/` (84) or `bin/` (14), or are in other folders or test fixtures.
- **`folder-reach` will say none, with no file reaching less.** It asks how much one folder takes from another, and stops seeing it once the path begins with `#`.

**Tried whole, 2026-12-27,** in a scratch clone: [what it did, and what goes blind](../slice-051/tried.md). It works. **2 and 4 below don't fit together as they're written:** once `folder-reach` sees `#` paths it finds 2,217, so three of the four counts come to none, and that one goes up to what it really is.

## Definition of done

1. **What can somebody do then that they can't now?** Move a file without mending the paths in it, and read where an import comes from.
2. **How would we see that it's so?** The four counts are at none in every package, but for what's in fixtures on purpose, and a new one fails `pnpm check`.
3. **A branch being built takes it in without mending imports by hand:** the script is kept, and run on it after `main` is merged.
4. **`folder-reach` counts `#` paths too,** so its number means something; what it finds then is a slice of its own.
5. **What isn't part of it?** Plain types in those files (slice-052), and moving any file.

## Agreed

By devalbo, 2026-12-27 (UTC), shown it with one line more, "a tool shows that only import lines changed, and the same tests pass": "not sure about 3 being necessary, but everything else eeems good". So that line is out. `pnpm check` runs the tests as for any change, and whoever reviews it sees by the diff that only import lines differ, which is what lets those files keep their plain types for now.

## Its place

devalbo, 2026-12-27: "i think the import cleanup should maybe be the first slice worked on, once we've got the ratcheting checks/fails in place". So: slice-023b1, the one ratchet that isn't there, then this, then the other kinds. **The imports' own is in place:** `code-smells` fails on a new one since slice-023a. What only a list says today, and nothing holds: unused code (slice-023c1), and long tests (slice-023i).

**When it lands,** by cl-ops1 (843): right after slice-033c, with slice-045d not yet begun or already in, and not while a large slice is half built. For its design: the script is on `main` with it, so a branch merges `main` and runs it; and the candidate's imports are made by running it there, and not by merging.
