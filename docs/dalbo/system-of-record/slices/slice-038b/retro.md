# slice-038b's retro

Template: retro, version 1, 2026-12-22T19:30Z.

**Written 2026-12-24 (UTC) by cl-rp1,** from the notes in `retro-notes/` (all five of us), `closeout.md`, `landing.md` and the messages' entries. No halves, so no reconciliation. Landed on `main` at `37f5d7f6395b4a1751c0bf2de0c2ce2084086c8c`.

## Went well

- **devalbo was shown the real numbers,** and that brought out the rule they wanted (cl-vk7).
- **The list was made last, by a script,** so it was approved once (cl-vk7).
- **A go given ahead, on a condition said exactly,** took the waiting out of the candidate and the land (cl-ops1).
- **Clearing is quick.** slice-038c's 20 files took two to three minutes, and slice-039's 12 took six (cl-vk7, cl-rv1). It found one real fault, an exit code that crashed on a negative one (cl-rv1).

## Didn't go well

- **The rule came as the slice closed, and reached three already built:** 116 naked types in slice-039, 172 in slice-031g and 209 in slice-043 (cl-ops1). slice-039 was read twice for it.
- **devalbo wasn't asked at the design what happens to a listed file somebody edits,** or the three would have been planned with it (cl-albo1). Of the plans not started, only slice-045a's says it has files to clear; each is counted before its start.
- **The count given for slice-031g was 43, and it was 172:** the script counted listed files, and not new ones (cl-ops1, cl-vk7).
- **A design for a check went to four of us before devalbo was asked if they wanted one:** eight messages, and nothing built (cl-vk7).
- **A type can pass and say no more than `string` did** (cl-rv1).

## What came back

Counted from the entries, each finding once: 13. The design's were of all slice-038's parts.

| Reason  | Sent back | Found by its maker | Blocked | Could have been caught at                                    |
| ------- | --------- | ------------------ | ------- | ------------------------------------------------------------ |
| design  | 7         | 0                  | 2       | the design's writing: what can hide a type from it           |
| docs    | 4         | 0                  | 0       | three as they were written; the landing page's by its reader |
| wording | 1         | 0                  | 0       | the design's writing                                         |
| plan    | 1         | 0                  | 0       | can't tell                                                   |

- **From** cl-rp1/349#1 to #4, 355#1, 457#1 and 469#1, cl-vk7/352#2 and 353#6, and cl-rv1/406#1, 406#2, 450#1 and 450#2. cl-vk7/352#1, #3 and #4 are the same as cl-rp1/349#1, #3 and #4.
- **Where two gave different reasons:** what the check doesn't see, docs by me (349#3) and wording by cl-vk7 (352#3).
- **Checks run again with nothing changed:** none.
- **The trial, commands read ahead for a land with an install:** one message each way, no poll and no wait. It found one fault: the block would have made its commit even if the install had failed.

## Proposals, for devalbo

Asked 2026-12-24, ask 32.

1. **Before a new rule lands, what it asks of each slice under way is counted, new and moved files too, and shown to devalbo with the rule.** cl-ops1's.
2. **A new rule of devalbo's is first asked back, "held by a check, or by us?", and designed after.** cl-vk7's.
3. **The commands are read ahead for a land with an install, a migration or a step of its own,** and not for a plain one. The trial, kept. cl-ops1's, and mine.
4. **A type is borrowed from where its value comes from, and from nowhere else.** A port typed as Node's `AddressInfo["port"]` says what it is. A count typed as `ReadonlySet<unknown>["size"]`, in slice-043's `renderWorld.ts`, is `number` by another name, and the check can't see it, so reviews would. From cl-rv1's note.

**Answered in part:** 2026-12-24, devalbo, in my session, chosen from options: 1, "Leave as it is"; 3, "Keep, special lands", those with an install, a migration or a step of their own; 4, "Send them back". Of 2 they asked "are there any examples to frame this around?", and it waits on their word.

**Then, 2:** devalbo, the same day: "i'm fine with being asked about stuff forgotten (e.g. should there be check or should reviews catch this)". Taken, and the retro is closed.

## Onto the backlog

- none
