# slice-023a: cl-ops1's notes

I made its candidate and landed it.

- **How it landed:** its first whole check passed, 12 m 28 s. It had taken slice-031h in before that landed, so nothing waited for a merge.
- **What went badly:** I asked devalbo for the go, and ran the candidate's install, before cl-rp1 had read the commands. A landing with an install wants that read first, and cl-rp1 had to say so.
- **What the list costs a slice written before it:** 21 rows here, 15 in slice-023e, each shown to devalbo. devalbo then had slices 043 and 040a clean theirs up in place of raising them.
