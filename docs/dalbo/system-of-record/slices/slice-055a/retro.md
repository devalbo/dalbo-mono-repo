# slice-055a's retro

Template: retro, version 2, 2026-12-24T15:45Z.

**Written 2026-12-27 by cl-rp1, who built it,** from the notes in `retro-notes/` (cl-ops1's and mine), `closeout.md`, `landing.md` and the messages' entries. cl-vk7 and cl-albo1 have written none. Landed on `main` at `625ac3849fd0e0baa99693931e085d245bc9817d`.

## Went well

- **77 minutes from its start to `main`,** by dalbo's own times: built in six, signed off three minutes after, its check passed at 18:51.
- **`same-tests.mjs` let a reader trust 365 lines at a glance** (cl-ops1). cl-vk7 showed the same without it first, by the diff taking no line out.

## Didn't go well

- **41 of those minutes were the wait for devalbo's go** (cl-ops1). **No feature: a landing's go is theirs each time,** by their word.
- **Six more were for STRESS-06 to end,** by cl-ops1's choice, since the two would have spoiled each other. **No feature: that was judged on the load at the time.**

## Our own mistakes

| What was done                                                      | By      | Who caught it, and when                    | What it cost                          | What would have prevented it                       |
| ------------------------------------------------------------------ | ------- | ------------------------------------------ | ------------------------------------- | -------------------------------------------------- |
| Asked devalbo to approve splitting three test blocks               | cl-rp1  | devalbo                                    | their question, and the build held up | the line that's in `building.md` now               |
| Wrote a count from memory, 9 where it's 7                          | cl-rp1  | cl-rp1, before the commit                  | a second look                         | counted before it's written                        |
| Named the landing page's blob to cl-vk7, then changed the page     | cl-ops1 | cl-vk7, as they read it                    | a line in their answer                | the message sent after the page's last change      |
| Named cl-rp1 for slice-055a's build, when their queue is devalbo's | cl-ops1 | devalbo, "i will manage rp1's build queue" | a message to take it back             | asking who a builder answers to before naming them |

## What came back

Of the build, nothing. Before it, one finding on the plan blocked, that three blocks would pass 50 lines (cl-rp1/729#1), put right by devalbo's words.

- **Checks run again with nothing changed:** none.
- **Files changed that the plan didn't name:** none.

## Proposals, for devalbo

None.

## Onto the backlog

- **`pnpm tests:kept` says "gone" of a test under another heading:** five here. It's item 334 already.
