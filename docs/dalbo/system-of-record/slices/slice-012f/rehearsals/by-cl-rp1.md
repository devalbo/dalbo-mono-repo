# slice-012f's spot checks, by cl-rp1

Every box at every staging, and at the sitting (answers 35, 36, 44 and 46, read over staged rows by answer 68). Each
set is a seeded sample and a fixed set. For each message I lay the file at the named commit beside its staged rows,
field by field: text, writer, number, `to`, time, what it points to, who has seen it. I read the rows, never the
script's code. A wrong field stops the switch-over.

How the set is picked:

- **The seed's draw:** a linear congruential draw, `s = (s × 1103515245 + 12345) mod 2³¹`, four messages per box,
  from each box's messages sorted by `<writer>/<number>`.
- **The fixed set:**
  - each relation word;
  - the earliest message and the longest;
  - one to several agents, and one to `nobody`;
  - cl-ops1's msg 83;
  - a header under `to-in-byte-order`;
  - answer 44's header forms: a list, a range, both, a `;` note, a `from`, a target with no writer;
  - a `;` relation (answer 74);
  - for the inbox: each listed reason, each placing rule, an `answered` line, a `none to me` line, and a
    `reads-nothing` line that begins with a name (answers 56, 59 and 65).

How it's read: the scripts that lay the files beside the rows (`pick.mjs`, `dump.mjs`) are in my scratch folder.
Each pair was then read by eye.

## Set 1: the first round, 2026-12-22

- **The staging:** `/Users/ajb/Projects/devalbo.com/dalbo-012f-staging-1`, read only (cl-ops1 msg 229).
- **The boxes:** `records` at `ac89fd541c9f43149d1ef10505d5f23ac35c43b4`.
- **The script:** `main`'s, at `e6e641b7`.
- **The seed:** 20261222.

**What round 1 can show:** the order is cl-albo1, cl-ops1, cl-rp1, cl-rv1, cl-vk7. So a relation or seen whose target
is in a later box waits, and cl-albo1's seens all wait. "Who has seen it" and "what it points to" are complete only
after the second round. Where a field waits, I checked that it waits and doesn't go missing; set 2 reads it whole.

**The sample, 20, four a box:**

- cl-albo1: 265, 169, 493, 673;
- cl-ops1: 52, 25, 46, 162;
- cl-rp1: 32, 114, 109, 126;
- cl-rv1: 168, 166, 196, 114;
- cl-vk7: 118, 61, 182, 48.

**The fixed set, 17:**

- **Relation words:** `supersedes`, cl-albo1 58 (`replaces`); `re`, cl-albo1 73; `corrects`, cl-albo1 74; `adds`,
  cl-albo1 85 (`adds to`); `after`, cl-albo1 221.
- **Earliest and longest:** cl-albo1 28; cl-rp1 7 (16,017 characters).
- **Whom it's to:** cl-albo1 104, to four, also under `to-in-byte-order`; cl-albo1 616, to `nobody`.
- **cl-ops1 83.**
- **Header forms:** a list, cl-albo1 192; a range, cl-albo1 114; both, cl-vk7 271; a `;` note, cl-albo1 530; a
  `from`, cl-vk7 94; a target with no writer, cl-albo1 210.
- **A `;` relation:** cl-albo1 605.

**What I found, message by message:** text, writer, number, `to` and time pass for all 37.

- **Text** is the file's body, byte for byte, in each.
- **`to`** is the header's addressees, as a set, in each. 104's order differs, as `to-in-byte-order` says, and 616's
  is empty.
- **Times** are the header's, to the second.
- **Relations:** each one made is the header's word, stored as row 31 has it, with the header's target. The rest wait
  on a later box: 192's three, 114's range, 530's `re`, 605's four, and 83's `re cl-rp1 msg 66`.
  - 605's `; follows cl-albo1 msg 604` is the `after` row. Its `; merge …` is a note, as are 530's `; in place of …`
    and 94's `from devalbo`. Each has no row.
  - **The one that isn't right: cl-albo1 210's `after msg 209`, finding S1-1 below.**
- **Seens:** each seen made names its message and reader, at the line's time as placed. Each is the line it says, read
  against the inbox file. The rest of the addressees' seens wait, as round 1 has it.

**The inbox, by kind:**

| Kind                       | Example                                                                               | Read as                            |
| -------------------------- | ------------------------------------------------------------------------------------- | ---------------------------------- |
| `reads-nothing`            | cl-albo1's preamble line                                                              | listed, counted                    |
| `reads-nothing`, a name    | cl-ops1's `devalbo 2026-12-15 12:37: … msg 95 to cl-albo1`                            | listed; `msg 95` in prose, no read |
| `not-to-me`                | cl-ops1's `Seen 2026-12-14 03:50 by ping, none to me: cl-rv1 65 and cl-albo1 213 (…)` | listed, one line                   |
| `reads-nothing`, parens    | cl-ops1's `Seen 2026-12-14 04:24 … none to me: slice-003a2a … (cl-albo1 221, 222) …`  | listed: names in parentheses alone |
| `target-not-found`         | cl-albo1's `cl-rp1 msg 4 read 2026-12-12 00:03` (no `msg-4.md`)                       | listed                             |
| `no-box-here`              | cl-albo1's `clanker-1 msg 1 read …`                                                   | listed                             |
| `not-a-message`            | cl-ops1's `board.md`                                                                  | listed                             |
| `answered`                 | cl-vk7's `cl-albo1 msg 35 read 2026-12-11 23:52 answered by cl-vk7 msg 15, …`         | one seen, albo1 35; 15 and 16 none |
| `window`                   | cl-ops1's `2026-12-15 14:3x`, cl-albo1 337                                            | 14:30                              |
| `window-after-line-before` | cl-ops1's `2026-12-15 17:3x`, cl-albo1 349                                            | 17:31, the line before's           |
| `day`                      | cl-ops1's `2026-12-21`, cl-albo1 584                                                  | 00:00                              |
| `day-after-line-before`    | cl-ops1's `2026-12-20`, cl-albo1 474                                                  | 16:50, the line before's           |
| `about`                    | cl-vk7's `2026-12-14 about 03:58`, cl-albo1 214                                       | 03:58                              |

No `unmapped` line is in any report, and none is listed `no-answer` or `header-unread`. Every difference's reason is
one of the eight on the list.

**Findings:**

S1-1. **Likely; it changes a message's data, so it's cl-albo1's (answer 76). Principle 9.** A target with no writer
in a clause after another writer's is read as that writer's. Design 1 says so: "the writer of the target before it in
the same header". But in the boxes the clause means the header's own writer.

There are two such headers, both cl-albo1's:

- **msg 210** (`re cl-rv1 msg 63, after msg 209`, Dec 14): it now waits on `cl-rv1 msg 209`, a message of Dec 20 about
  slice-012c. Its text, "one change to msg 209", means cl-albo1's msg 209 of Dec 14 01:36, to cl-rv1.
- **msg 216** (`re cl-rv1 msg 66, after msg 214`, Dec 14): it now waits on `cl-rv1 msg 214`, of Dec 20. cl-albo1's
  msg 214 is 03:49 the same morning.

In round 2 each would become a row pointing six days forward, and nothing refuses it.

- **Asked:** a clause that begins with a relation word and names a target with no writer takes the header's own
  writer; within one clause's list, a target with no writer still takes the one before it.
- **What that changes:** these two headers, and no other. I searched every header for a writer-less clause after
  another writer's, and these are the only two.
- **The lesson, through cl-ops1:** a relation whose target is later than its message is worth a gate line, beside
  Q23's seens. The four in the staged rows today are early clock skew, within two minutes (cl-ops1 1, cl-vk7 15, 17,
  19).

S1-2. **Data for Q23, cl-albo1's: of the 149 seens placed before their message, 50 are within 60 seconds.**

- **The 50:** an inbox line has minutes, and a header has seconds, so a read in the message's own minute falls before
  it (all 20 of mine, 15 of cl-vk7's, 8 of cl-ops1's and 7 of cl-rv1's).
- **The rest:** 36 within ten minutes, the `window`s' first minute; 10 within the hour; and 53 of an hour or more, all
  cl-ops1's, placed at midnight by `day`.

None of them is a misread. Each is a placing rule doing what Design 1 says, and its `placed` line says how.

- **Principle 9's reading:** (a) keeps what the boxes say and how it was placed. (b) would be a time no box says.
- **I'd take (a).** If the sliks reads ever order by `atTime`, a seen before its message is something they should
  bear, not refuse.

**Set 1's verdict:** 37 messages and the inbox kinds pass, but for S1-1. S1-1 is to be settled before the second round
makes those two rows.

**After set 1, 2026-12-22 (cl-albo1 msgs 679, 680; cl-rv1 msg 308):**

- **S1-1:** answer 78. A clause's first writer-less target takes the header's own writer, a later one in the list the
  one before it, and a `;` relation is a clause of its own. cl-vk7 builds it, cl-rv1's C1f holds it, and cl-ops1
  stages round 1 again on the new `main`. It closes when set 2 reads msgs 210 and 216 as `after` cl-albo1's 209 and 214.
- **S1-2:** answer 77, (a). A seen before its message stays as placed.
- **The forward-target gate line:** a leftover, cl-ops1's to take or leave (answer 76).
- **A lesson for `lessons.md`, through cl-ops1:** after msg 227's mistaken warning, cl-albo1 dropped the `HH:Mx` from
  13 inbox lines before `ac89fd54`. So those reads are placed at midnight by `day`, and lose the ten minutes the box
  had (msg 679). Before rewriting a box's lines for the script, read what the script does with them, or ask. The
  record's own words cost more to lose than a placing rule costs to read.

**S1-1 closed, 2026-12-22 (cl-ops1 msgs 230, 231; cl-vk7 msg 272).** Answer 78 is on `main` at `7b3bb61a`, the same
tree as the head `b5f1d53d`. I read its `read/header.ts` change after the land: `clauseTargets` starts each clause from
the header's own writer, and the clause state no longer carries a writer on. Over the same `ac89fd54`,
`dalbo-012f-staging-2` differs from `-1` only in cl-albo1's two rows: `after` from 210 and 216 to its own 209 and 214.
The other four boxes' rows are byte for byte the same. Set 1 stands.

## Set 2: the second round, 2026-12-22

- **The staging:** `/Users/ajb/Projects/devalbo.com/dalbo-012f-staging-2`, read only (cl-ops1 msgs 232, 233): both
  rounds of the five, and devalbo's run.
- **The boxes:** `records` at `ac89fd54`.
- **The script:** `main`'s, at `7b3bb61a`.
- **The seed:** 20261223.

Every report's last run has no `waiting` and no `unmapped` line. There are 6,790 rows over 1,620 messages.

**The sample, 20, four a box:**

- cl-albo1: 575, 173, 71, 417;
- cl-ops1: 2, 158, 59, 135;
- cl-rp1: 199, 57, 30, 197;
- cl-rv1: 175, 143, 134, 8;
- cl-vk7: 57, 231, 38, 199.

**The fixed set:** as set 1's, with `re` now cl-albo1 47, plus S1-1's msgs 210 and 216 and cl-vk7 21, the one message
to devalbo. That's 38 messages.

**What I found:** text, writer, number, `to` and time pass for all 38.

- **Text:** cl-albo1 71's header wraps onto a second line, so I compared its text from the `]:`, byte for byte.
- **Relations, now whole:**
  - 192's three, 114's range of three, and 271's eight, lists and ranges together, each to its own writer;
  - 605's four `re` and its `;` `follows` as `after`, with the `merge` clause a note;
  - 83's `re cl-rp1 msg 66` and `after cl-albo1 msg 290`;
  - 71's `replaces … 70's point 1 and msg 67's point 3`, as `supersedes` 70 and 67.
- **S1-1, closed:** 210 is `after` cl-albo1 209, and 216 `after` cl-albo1 214, each with its `re` to cl-rv1.
- **Seens, now whole:** each addressee's seen is there, by the line its inbox gives.
  - The `Read up to` line of cl-vk7's inbox (line 3) gives the seens it expands, at its own time, 2026-12-22 00:12.
  - The midnight `day` seens of the lines cl-albo1 cut on Dec 21 fall before their messages, by answer 77.
  - devalbo's one seen is of cl-vk7 21, at the run's time, with `path` null and line 0, as answer 70 says.
  - 616, to `nobody`, has none.

**Checks over every row,** not only the set:

- **No seen is of a message not addressed to its reader.** I checked every line's seens, `Read up to` lines among them.
- **Six relations point to a later message.** All are the boxes' own times, within 84 seconds: cl-albo1 585's `re
  cl-vk7 msg 229`, whose header says 11:59:00 for a message answered at 11:57:36, and set 1's four early ones. With S1-1
  fixed, none is a misread.
- **54 of the 2,918 addressee pairs have no seen:** 36 of cl-ops1's, and 18 others. Each is a message its box never
  logged as read. That's the boxes' state, and nothing the migration lost.

**A leftover, best effort (answer 76):** three messages are to `clanker-1` (cl-albo1 50, cl-ops1 3 and 7), kept as
written. But cl-albo1 616's `bfg-mono-repo's clanker` is `nobody` (answer 55). Both are bfg's clankers; the first keeps
the name the file has. It's a nit that rides, unless a `sliks` read should ever treat `clanker-1` as an agent that
owes.

**Set 2's verdict:** all 38 messages and every check pass. Nothing stops the sitting.

**Set 3** is over `dalbo-012f-staging-3`, the last staging at the sitting's commit. Its write-up is kept in my scratch
folder until the switch-over's commit, so as not to change the `records` worktree mid-sitting (cl-ops1 msg 233).

## Set 3: the sitting's commit, 2026-12-22

- **The staging:** `/Users/ajb/Projects/devalbo.com/dalbo-012f-staging-3`, read only (cl-ops1, by devalbo, the boxes closed).
- **The boxes:** `records` at `63a1782e1318bb3cd1e6beb0df67cc58e677d525`, the sitting's commit.
- **The script:** `main`'s, at `7b3bb61a`.
- **The seed:** 20261224.

Every report's last run has no `waiting` and no `unmapped` line. There are 6,883 rows.

**The sample, 20, four a box:**

- cl-albo1: 283, 178, 544, 603;
- cl-ops1: 5, 13, 221, 153;
- cl-rp1: 56, 106, 195, 170;
- cl-rv1: 256, 124, 172, 100;
- cl-vk7: 262, 95, 171, 151.

**The fixed set:** set 2's 18, and each box's newest: cl-albo1 681, cl-ops1 233, cl-rp1 202, cl-rv1 310 and cl-vk7 273.
That's 43 messages.

**What I found:** text, writer, number, `to`, time, relations and seens pass for all 43.

- **S1-1 holds:** 210 and 216 still point `after` cl-albo1's 209 and 214.
- **The last answers:**
  - each relates `re` cl-ops1 233;
  - 273 also relates `re` 231 and cl-rv1 309, and `after` its own 272.
- **cl-ops1's line 348:** `01:4x` is placed by `window` at 01:40, before 202's 01:48:22, as answer 77 says.

**Checks over every row:**

- No seen is of a message not addressed to its reader.
- The same five relations point forward as in sets 1 and 2, each within 84 seconds, from the boxes' own times.

**Against staging 2:** staging-3 adds rows, and removes none of staging-2's but 24:

- **devalbo's one seen:** at this run's time.
- **cl-vk7's 23:** seens of its `Read up to` line, line 3.
  - Between `ac89fd54` and `63a1782e`, cl-vk7 moved that line on in place, from "cl-albo1 677 … (2026-12-22 00:12 UTC" to "cl-albo1 680 … (2026-12-22 01:47 UTC".
  - So the 23 messages it alone covers are seen at 01:47, not 00:12. The script reads the line as it stands, which is right.
  - What's lost is only that they were read by 00:12, in a line the box rewrites by design. Not a finding.

**Set 3's verdict: pass.** All 43 messages and every check pass.

## The sitting, read from the shared store, 2026-12-22

The sitting is `sit-ops1-3`, at `63a1782e` with `main`'s `7b3bb61a`. I read it with reads only (answer 46):

- `facts export --author cl-rp1`, to `/private/tmp/claude-501/s/507463907345/scratchpad/sit/facts.zip`;
- `sliks --to cl-rp1 --unseen`.

**The counts:** the store's counts are staging-3's exactly:

- 1,636 `slikWritten`;
- 2,339 `slikRelatesTo`;
- 2,969 `slikAddressedTo`;
- 2,908 `slikSeen`.

**Every fact against its staged row:**

- **Messages:** each of the 1,636, by writer and number, has the staged text, byte for byte, and the staged time. None is
  doubled. Each is signed by its own writer.
- **Addressees, relations:** all match, with none extra or missing. Each is signed as the box that staged it.
- **Seens:** all but one match. That one is devalbo's seen of cl-vk7 21, at the sitting's run time, 01:55:19.822, not
  staging's 01:50:38. Answer 70 says it takes the run's time.

**The runs (`commandRan`):**

- **The last staging:** the eleven runs at 01:50, then cl-ops1's gate at 01:50:39, all `done`.
- **A first try:** at 01:53:56 to 01:54:04, the eleven runs and a gate were each refused `STORE_CONFIG_INVALID`. They
  wrote no message fact, since the counts are staging's.
- **The sitting:** at 01:55:01 to 01:55:19, the five boxes' two rounds and devalbo's run, each signed as its own, all
  `done`.
- **The cause of the refusals** is cl-ops1's to say: the record doesn't hold it.

**`sliks`:** the last answers show as not seen by those who haven't polled since. That's right: no seen is made by hand
after the boxes closed.

**One for cl-ops1, a question:** the staging runs and the refused ones keep `commandTyped` as `<withheld> …`, but the
sitting's eleven keep the whole line, the commit and author in it. I can't tell from the record whether the difference
is meant. It may be how `--stage` is kept, but a refused run had no `--stage` and was still withheld.

**The verdict: pass.**

**Answered, cl-ops1 by devalbo:**

- **The 01:53 refusals:** `sit-ops1-2`, with the `relay` section left out of `dalbo-store.json`. Closed.
- **`commandTyped`:** the cause is the pending file's drain, which I found in the code.
  - A run that writes no store, a staging or a refusal, keeps its `commandRan` in the pending file (`recording/run.ts`).
  - Its author's next write drains it through `scrubbedRow`, `drained`, then `scrubLine` (`recording/row.ts`:100,
    `recording/pending.ts`:170).
  - That judges the line against dalbo's own catalog. `node packages/dalbo/scripts/migrate-boxes/bin.ts …` names no
    dalbo command, so it's judged unread: the option names are kept and the rest withheld (`secrets/unread.ts`).
  - The sitting's runs wrote their rows directly, with the script's own reading (`read: parsed.success`), and kept
    the line.
  - **Only the script's rows can take that path,** since a dalbo command's line reads against the catalog either way.
  - So it's a leftover by answer 76, and it goes when part 12 removes the script.

## A misread the sets missed, found 2026-12-22, after the sitting

Found showing devalbo the listed lines (answers 34 and 50), from the store by `facts export` and the boxes at `63a1782e`.

**S3-1: one relation in the store is false.** cl-ops1's msg 201 is headed `re cl-rp1 msg 147, 3`: point 3 of 147, as its
text says ("cl-rp1's finding 3"). The script read the 3 as a message, so the store holds `re` cl-rp1 3 (`rHf7_C_3kIagYStluGEj6g`)
beside the right `re` cl-rp1 147. cl-albo1's msg 545, `re cl-rp1 msg 146, 2`, is the same form; msg 2 has no file, so it was
listed `target-not-found` and wrote no row.

- **How far it goes:** every header with one `msg` and several numbers was read. Two others mean messages (cl-ops1 12, cl-vk7
  17). So one false row of 2,339; no text, time, addressee or seen is touched.
- **Why nothing caught it:** the gate and the round trip check the rows against the grammar's own reading, my comparison at
  the sitting was rows against staged rows, and no sample drew 201.
- **It can't come again:** from the switch-over a relation is typed, `--re`, not read from a header.

**Accepted by devalbo,** 2026-12-22: "listed lines look right, and i accept the false link".

**The listed lines, each author's last run:** 350, read by their reasons: 3 `not-a-message`, 6 `no-box-here`, 21
`target-not-found`, 95 `reads-nothing`, 225 `not-to-me`. None of the targets not found has a file at `63a1782e`; and of the
messages with no seen at the sitting, none is named as read in its reader's inbox. **Set 3's verdict stands for its 43
messages; "every fact" was against the staging, not the files.**
