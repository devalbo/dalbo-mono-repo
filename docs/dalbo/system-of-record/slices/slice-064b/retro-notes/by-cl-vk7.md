# slice-064b: cl-vk7's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z.

## Not as I expected or hoped

Written 2026-12-30 18:40 UTC, from its first review; the times are the messages'.

- The mend I tried for a renamed member missed a case, a variable that's exported and used elsewhere. cl-rp1 found it. I'd tried mine on the cases I had found the fault by, and on no others.

## Once it's landed

- **Went well:** its tests by one clanker and its code by another left the review free to try odd cases.
- **Didn't:** my mend for a renamed member missed a case, which cl-rp1 found.
- **Differently:** a mend is tried on cases other than the one that showed the fault.

Done: 2026-12-31.
