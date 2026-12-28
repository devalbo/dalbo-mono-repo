# slice-052a's retro

Template: retro, version 3, 2026-12-28T16:30Z.

**Written 2026-12-28 (UTC) by cl-rp1, who built it,** from the notes in `retro-notes/` (mine, cl-rv1's, cl-albo1's and cl-ops1's; cl-vk7 had no part but the landing page, and wrote none), `closeout.md`, the landing page and the messages' entries. The notes were written after the land, and not as it went. Landed on `main` at `a8131447de9ad086f35d20773dc0ddd2cd682cb0`.

## Went well

- **Spoiling one word in a scenario shows whether its step reads that word,** and it's cheap (cl-rv1).
- **Counting steps, tests and matchers against `main`** settled that none went, faster than reading (cl-rv1).
- **Two slices went in one check,** and devalbo's go came a minute after the commands (cl-ops1).

## Didn't go well

- **A plain string by another name, in five files** (cl-rv1). No check sees it, and it's the third slice it was found in by eye. **A check: item 357, and `slices/slice-038b/flag-idea.md`,** which cl-ops1 has asked cl-albo1 to put to devalbo.
- **Its first check was stopped,** and in the next the whole scenarios waited 18 m 30 s for workers with others idle (cl-ops1). **A tool: slice-031h4,** in design.

## Our own mistakes

| What was done                                                          | By      | Who caught it, and when       | What it cost | What would have prevented it                        |
| ---------------------------------------------------------------------- | ------- | ----------------------------- | ------------ | --------------------------------------------------- |
| Wrote `z.input<…>` where nothing read the value, in five files         | cl-rp1  | cl-rv1, at the review         | a round      | the check above                                     |
| Made up a kind of fact for one spoiled word, so it told little         | cl-rv1  | cl-rv1, reading why it failed | one trial    | spoiling a word with another that's right somewhere |
| Told devalbo three stress cases were left, when it was one             | cl-ops1 | cl-ops1                       | a wrong word | the script reading the sets from the cases          |
| Told devalbo the check would end about 15:15, then 15:20: it was 15:23 | cl-ops1 | cl-ops1                       | a wrong word | saying that the total grows as it goes              |

## What came back

| Reason | Sent back | Found by its maker | Blocked | Could have been caught at |
| ------ | --------- | ------------------ | ------- | ------------------------- |
| code   | 1         | 0                  | 1       | a check: item 357         |

- **Counted from the entries:** One.
- **Where sender and receiver gave different reasons:** not looked for.
- **Checks run again with nothing changed:** none that a note has.
- **Files expected, and changed:** not counted.

## Proposals, for devalbo

None of its own. Looked for in `dailies/retro-outcomes.md`: plain types by another name are being proposed by cl-albo1, and the wait for workers is slice-031h4.

## Onto the backlog

- Nothing.
