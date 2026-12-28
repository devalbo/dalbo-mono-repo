# slice-049: a top level that registers and routes every command

The idea, devalbo's; what's found and the words here are cl-albo1's. Not designed. Id `rN1z_Znr`, no owner till its design is complete.

devalbo, 2026-12-27, shown the packages' map: "we should have a top level whose job is to register commands with Optique and make the routing from intention/commands/parameters to the library/implemmentation possible".

## The definition of done

Agreed by devalbo, 2026-12-27: "yes".

1. The top level is its own package, and the only one that uses Optique.
2. Each command is registered once.
3. Libraries can't import the top level, and `pnpm check` enforces it.
4. Every command behaves as it does today, its help and errors included.
5. The check commands are registered the same way.

## What's there today, and what's to settle

Backlog item 328 has both, read at `main`'s `8fdbdea6`.

## The order

devalbo, 2026-12-27: "yeah, we need to get clean builds, test infrastructure, hygiene bumped up before we do this... but we can also map the different parts to different scenario sections, i believe". So it comes after:

- **clean builds:** slice-045d;
- **test infrastructure:** slices 047b, 031i and 031j, and 003a4 (`dalbo check`);
- **hygiene:** slice-047d, and the smells' slices, brought to none: devalbo, 2026-12-27, of backlog item 329's, 038d and 023c1 among them: "and yes, these slices should be complete before we do the bigger breakdown". Read by cl-albo1 as every kind in that item, and told to devalbo so.

**Changed by devalbo, 2026-12-28** (cl-ops1/1223, 1224), asked "Do you want me to ask cl-albo1 to start designing 49 now, with each part cleaned as it moves out and without waiting for 31j?": "yes". So:

- **its design starts now,** beside the builds: [design-draft.md](design-draft.md);
- **each part is cleaned as it moves out,** and leaves with no smell and no plain type of its own; all of `dalbo` needn't be at none first;
- **slice-031j isn't waited for,** and is put off: "yes, we can defer 31j to a more appropriate time". slices 003a4, 031i and 047d are as they were.

**And its build starts after slices 062b, 062c and 062d,** what every store owes as one outline (devalbo, 2026-12-28: "yes"). Of the first two (devalbo, 2026-12-28: "actually, it might be better to get the evolu and json store implementations all behind the interface before 49 starts"). Its design goes on meanwhile. The JSON store's 36 files are in seven parts of `dalbo` (`commands` 12, `pages` 10, `facts` 7, `commits` 3, `cli` 2, `recording` 1, `workspace` 1): done first, no part takes a store along with it as it moves out.

slice-003a4 therefore lands before this one, and its commands move with the rest: its design keeps what it does apart from its reading of the words. A library at a time then, messages first, each a subslice, its scenarios unchanged.

## Each part, and its scenarios

Counted at `8fdbdea6` in `docs/dalbo/features/`, an outline once. The feature files are already one or more a command, by their `@command:` tag.

| Part                 | Feature files                                 | Scenarios |
| -------------------- | --------------------------------------------- | --------- |
| messages             | `sliks*`, `poll`, `inbox`, `label*`, `status` | 161       |
| slices               | `slice-*`, `slices*`                          | 108       |
| the stores           | `facts-*`, `store-*`, `init`, `relay`         | 92        |
| views and pages      | `view*`, `pages*`                             | 84        |
| secrets              | `secrets-scan*`                               | 53        |
| records and commits  | `records-checkpoint`, `commit-msg`            | 28        |
| runs                 | `usage`, `cmd`                                | 26        |
| settings             | `config`                                      | 17        |
| the top level itself | `common`                                      | 48        |

- **No new tag:** a command is registered with its library, so its `@command:` tag says which part a scenario is of. A second list would be one more to keep right.
- **What it gives:** a change in one library runs its own scenarios, and those of what uses it; a change in `facts` or the top level still runs them all. The check before `main` runs every one, as now.
- **Each part's scenarios are a suite of their own,** made as the part is moved: devalbo, 2026-12-28 (UTC), of the scenarios in smaller chunks: "there's a slice to re-organize the big dalbo package, which this goes with". So this slice makes them, and not slice-031j. Each asks for a few workers, and passes from the cache by itself when nothing it uses has changed. How large one may be is for the design, by slice-031i's times: messages, 161, may be cut again.
- **slice-031h1 comes after this, and no longer before:** it's on hold till the chunks are there, and may not be wanted then.
- **To look at in the design:** `poll` shows messages and slices both, so it's of the part that joins them; `common` may hold scenarios that are really one part's; the seven stress cases stay by themselves.

- **2026-12-28, devalbo, on package separation:** what bfg has and what of it is wanted here is in backlog item 349: a layer table once there are enough packages, and a graph page drawn from the package.jsons.

## The better code organization, piece by piece

devalbo, 2026-12-28, approving slice-063: "yes... and this becomes another piece in the better code organization saga". Each piece makes the next one smaller; none waits for the whole.

| Piece                                                                                | Slice                                   | Where it is, 2026-12-28                   |
| ------------------------------------------------------------------------------------ | --------------------------------------- | ----------------------------------------- |
| a file may be moved without its imports breaking                                     | slice-051                               | approved; after 055g, 055h, 055i          |
| each part uses only the packages its row allows                                      | slice-063                               | approved; after slice-062                 |
| what's asked of a store is a package of its own, `store-interface`, SQLite behind it | slice-062a                              | approved; may start at once               |
| what `facts` has of a store moves there, about 255 files' imports, by a command      | to be a slice, after slices 051 and 062 | named                                     |
| Evolu's behind it too, 8 files, and then the JSON store's, 36                        | slices 062b and 062c, after slice-063   | what done means is written, for devalbo   |
| each package is of an area: core, stores, app, tooling                               | slice-047e                              | designed, being read                      |
| only a package has an entry, and the rule that asked for one a folder is retired     | slice-023l                              | slice-065, dropped by devalbo, 2026-12-28 |
| the 46 files that go round the stores' interface, a folder at a time                 | backlog item 349                        | to be made slices, after slice-063        |
| version control is an interface, and git is behind it                                | slice-066                               | what done means agreed; after slice-063   |
| files, declarations and names moved by a command                                     | slice-064b                              | added                                     |
| the parts of dalbo become packages, each with its scenarios                          | slice-049                               | this one                                  |
