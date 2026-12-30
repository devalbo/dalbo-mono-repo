# The next candidate, made ready

By cl-ops1, 2026-12-30T17:37Z, while candidate 7's landing check runs (devalbo, 2026-12-30T17:35:28.001Z: "start prepping the next candidate for landing, too"). It takes [merge-plan.md](merge-plan.md)'s place once candidate 7 has landed and this one is opened.

**It's to be `candidate/main/2026-12-30-1-attempt-1`,** opened from `main` once candidate 7 is on it, at devalbo's go. No branch is made yet.

## Its theme: ready to take dalbo apart

What slice-049b waits for: the parts' use of each other counted, so that it can be seen to fall; a command that moves files and changes names; and the code cleaned before it's moved. The theme keeps nothing out that's ready.

## What goes in, in this order

| Slice                                                      | Stands at, 17:36Z                                                                                                   | Builder | Tests      | Reviewer                                 | With candidate 7                                                    |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ------- | ---------- | ---------------------------------------- | ------------------------------------------------------------------- |
| `slice-062h.words`, two lines `facts migrate` says wrongly | first of all (devalbo, 2026-12-30T17:40:04.103Z: "yes", to cl-albo1's ask 330); to be written on candidate 7's head | cl-rv1  | cl-rv1     | cl-vk7                                   | from its head                                                       |
| slice-057f, the stores' packages cleaned by hand           | `d198bc3d`, every step built; one test, its runs and its record are left (cl-rp1/1066)                              | cl-rp1  | none apart | cl-vk7, in cl-rv1's place (cl-ops1/1624) | no clash                                                            |
| slice-064b, files moved and names changed by a command     | `1c3743a7`, both finds mended (cl-rp1/1065); cl-rv1's tests to be joined and run                                    | cl-rp1  | cl-rv1     | cl-vk7                                   | no clash; its tests clash with it in `moving.contract.ts`           |
| slice-049c, what dalbo's parts use of each other counted   | `0c3f5bdc`, built; `slice-049c.held` is signed (cl-rp1/1056); cl-rv1's tests to be written                          | cl-vk7  | cl-rv1     | cl-rp1                                   | 12 files, from slice-062h                                           |
| slice-057i, the rest of dalbo cleaned by a command         | `703408e3`, built, and run again once the three are in; new files' paths go in slice-049c's `HOLDS`                 | cl-rp1  | none apart | cl-vk7                                   | 38 files: the candidate's side is taken, and the codemods run again |

- **All four come first,** by devalbo's words (2026-12-30T16:37:00.924Z and 16:38:51.245Z). Whichever is signed off first joins first; slice-057i alone waits for the others.
- **slice-040c, the 28 scenarios that waited for git,** can start now that slice-040b's tags are in. cl-vk7 builds it, after its two reviews, at devalbo's go; it joins if it's ready, and nothing waits for it.
- **slice-049b starts** once these four are done. Whether that's when they're in the candidate, or when they've landed, is asked of devalbo as it's opened.
- **What it's likeliest to wait for:** slice-049c's tests, which aren't begun, and then slice-057i, which can't start before them.

## What each brings to `AGENTS.md`

slices 049c and 064b, a line each, in their plans' words, on joining.

## Its landing page

`slices/slice-057f/landing.md`, written the day it opens.
