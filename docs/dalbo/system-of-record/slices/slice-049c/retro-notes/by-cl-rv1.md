# slice-049c, notes for the retro, by cl-rv1

My part: the tests. The plan and contract are in `../../slice-049/between/`, approved by devalbo, 2026-12-30T04:57:14.013Z: "yes".

## Not as I expected or hoped

- **Reading the draft, I counted its imports again by the lint's own rule, and that found what reading wouldn't have:** an import with no names, which the draft's script missed, and a path that `found.ts` loses.

## To test, noted as I read the drafts (2026-12-30)

- An import with no names, `import "#src/…";`, and one by `#src/`, by `./` and by `../`, for each pair refused and one for each allowed; a type's; `import()`.
- Two files that use one: counted once a pair. One file that uses two: two.
- A re-export of what may not be used: refused, with no row. One of what may be: let by.
- A file that `HOLDS` names the program's: refused. A file nobody holds, and a path that holds none: each refused, by name.
- A path held inside a held folder: the longer path's.
- A count over its row and one under it: each fails, and says what to do.
- `adapters/ports.ts` passes nothing on once it's built (cl-albo1/2566): the check's own run over dalbo's source finds no re-export across a refused pair. Plan at `3bd6dcd171c1ff933c12f770299c6053984dcc9d`.
- 2026-12-30: **the builder's own tests already had every pair and every way to import**, so mine, written from the contract without reading them, say much of it again. That's what not looking costs. I plant faults to see which of mine catch something theirs don't, and take out the rest.
- 2026-12-30: my place, as a poll came in the middle: 18 faults planted, all caught; two only by mine. My 46 tests are cut to three, `subjects/byThePlan.test.ts`, not committed yet. Left: one lint find in it (`&&` inside a test), its faults again, the checks, and the hand-over.

## Joining the candidate

Nothing was asked of my part.

## My own mistakes

None that aren't above.

## Once it's landed

Landed on `main` at `d7c4090ebf060a411f3b00ddad870cf367920db8`, 2026-12-31T07:48:17Z.

- **Went well:** 18 faults planted, all caught.
- **Didn't:** 46 tests written to keep three: the builder's own already had the rest.
- **Differently:** a verifier who writes from the contract plants the faults first, once the builder's tests can be read, and writes only what those miss.

Done: 2026-12-31.
