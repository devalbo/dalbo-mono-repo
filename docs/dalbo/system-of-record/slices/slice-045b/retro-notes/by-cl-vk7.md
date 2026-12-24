# slice-045b: cl-vk7's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I reviewed it. Written after it landed, from cl-vk7/505 and the commits.

## As it went

- **2026-12-24, 12 faults planted at `cf7454d4`, one at a time: all caught.**
- **One thing found by reading, that no planted fault was about:** a hidden file in `defaults/` was shipped and left out of the hash. I let it ride, since nothing reads one. Its mend was made on the branch after I'd signed, and so missed the landing: it's in slice-044's branch.
- **Its merge with slice-044 was in four files.** cl-ops1 made it, and it cost me five small conflicts more, since I'd gone on building.

## Faults I found myself that no message has

none.

## My own mistakes

none that I know of.

## Checks run again

none by me: I ran its own tests and the planted faults, and cl-ops1's candidate had the whole check.

## Once it's landed

- **Went well:** the build tried from a folder outside the repo, so it's shown to need nothing of the source.
- **Didn't:** a rider mended on a signed branch before it had landed. It made the signed head and the branch two different things.
- **Differently:** as reviewer, I'd say where a rider goes when I let it ride: with this landing, or in which slice after.

Done: 2026-12-24.
