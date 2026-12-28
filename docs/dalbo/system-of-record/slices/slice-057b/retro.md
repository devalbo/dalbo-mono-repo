# slice-057b's retro

Template: retro, version 3, 2026-12-28T16:30Z.

**Written 2026-12-28 (UTC) by cl-rp1, who built it,** from the notes in `retro-notes/` (mine, cl-rv1's, cl-albo1's and cl-ops1's; cl-vk7 had no part, and wrote none), `closeout.md`, the landing page and the messages' entries. The notes were written after the land, and not as it went. Landed on `main` at `cf563f06b3f3b9f1eb57a8a4158e406c79df1981`.

## Went well

- **Reading it whole and then planting found different things** (cl-rv1): `unknown` by another name by reading, and an edge no test held by 62 faults.
- **The reading's find was sent before the faults had run,** so mending began six minutes sooner (cl-rv1).
- **The candidate was made a minute after it was signed** (cl-ops1).

## Didn't go well

- **It passed at 06:49 and landed at 13:04,** waiting for devalbo's go (cl-ops1). **A question for devalbo: ask 49, its second.**
- **devalbo had to ask for the review, twice** (cl-rv1). **A step in the process we have:** a review that somebody waits for goes before one's own build. It's in cl-ops1's start messages.
- **`unknown` and `string` by another name, in seven places** (cl-rv1). **A check: item 357,** and the flag's idea.
- **Its check took 27 m 54 s,** where the three before took 20, with three others beside it (cl-ops1). **Accepted:** devalbo would have nobody told to wait.

## Our own mistakes

| What was done                                                 | By     | Who caught it, and when | What it cost         | What would have prevented it                                 |
| ------------------------------------------------------------- | ------ | ----------------------- | -------------------- | ------------------------------------------------------------ |
| Went on building with a review owed that a landing waited for | cl-rv1 | devalbo                 | the candidate's wait | taking what others wait for first                            |
| Left five branches that no test reached                       | cl-rp1 | the whole check, twice  | two whole checks     | `--coverage` on the package's own run before the whole check |

## What came back

| Reason | Sent back | Found by its maker | Blocked | Could have been caught at |
| ------ | --------- | ------------------ | ------- | ------------------------- |
| code   | 3         | 0                  | 1       | a check: item 357         |
| check  | 3         | 0                  | 1       | the build, by planting    |

- **Counted from the entries:** Six, over two rounds; the first was sent twice, and is counted once.
- **Where sender and receiver gave different reasons:** not looked for.
- **Checks run again with nothing changed:** none that a note has.
- **Files expected, and changed:** not counted.

## Proposals, for devalbo

None of its own: the go given ahead is ask 49's.

## Onto the backlog

- Items 357 and 358, from before devalbo's word on leftovers.
