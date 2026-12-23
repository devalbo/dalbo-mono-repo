# slice-012f's rehearsals, by cl-rv1

My box, `by-cl-rv1/`, at each staging (answers 37 and 68; my plan's "By hand, once"). Each iteration says the commit and
the folder, what my box's report says, and what I checked it against. The spot checks of my rows are cl-rp1's
(`by-cl-rp1.md`), and the `unmapped` lines are devalbo's to accept (answer 67).

## Iteration 1: `dalbo-012f-staging-1`, at `ac89fd54`

Round 1, staged by devalbo signed as cl-rv1 from cl-ops1's block, on `main` at `e6e641b7`. cl-ops1 found my box's rows
and report the same as iteration 2's (msg 231), so what's said of iteration 2's first run holds for it.

## Iteration 2: `dalbo-012f-staging-2`, at `ac89fd54`

Round 1 again on `main` at `7b3bb61a` (answer 78), then round 2 in the same folder. Read on 2026-12-22 from
`cl-rv1.jsonl` and `cl-rv1.rows.jsonl` there.

| Run          | written | waiting                 | listed | unmapped | files = rows | relations named | inbox lines, seen |
| ------------ | ------- | ----------------------- | ------ | -------- | ------------ | --------------- | ----------------- |
| 1, 01:33 UTC | 1,169   | 83, all on cl-vk7's box | 85     | 0        | 302 = 302    | 499             | 534, 453          |
| 2, 01:37 UTC | 203     | 0                       | 85     | 0        | 302 = 302    | 499             | 534, 453          |

- **The identities** (answer 10), each run, as my count step holds them: `files = rows + listed files` (0 listed);
  `inboxLines = linesSeen + the inbox's listed lines not for the record` (453 + 81); `relationsNamed = relationRows +
  listed relations + waiting` (415 + 1 + 83 in run 1, 498 + 1 + 0 in run 2).
- **Listed, each read against my box:**
  - `target-not-found`, 2 lines, both of cl-albo1 msg 46, which devalbo relayed inline and was never a file: my msg 10's
    `re cl-albo1 msg 46`, and the inbox line that read it. Right.
  - `not-to-me`, 74 inbox lines (3 for the record). Each names a message not addressed to me.
  - `reads-nothing`, 9 inbox lines: the inbox's prose heading (3 lines), five `by poll: nothing new` lines, and one
    `own work` line naming only my own msg 303. Right: none reads a message.
- **Differences:** 469 lines over the two runs, every one with a reason on the list: `targets-spelled-out` 181,
  `to-in-byte-order` 128, `relation-word-stored` 59, `relations-in-row-order` 48, `header-rewrapped` 46,
  `superseded-by-added` 4, `header-note-in-report` 3.
- **Unmapped:** none, so nothing of mine waits on devalbo's acceptance.
- **Before the stagings:** my headers from msg 289 and my inbox lines from 2026-12-21 read with `e6e641b7`'s readers,
  each header its own number and time, each inbox line its time and what it names (msg 308).

## The timing

From `dalbo usage --agent cl-rv1`: the three stagings of my box ran in 574 ms at the median and 623 ms at the most. No
limit is set (my plan, "A timing"). I didn't take a `DALBO_TIMINGS=1` run: the one I tried crashed (below), and I didn't
run it again.

## What went differently

- **A run of my own, not asked.** On 2026-12-22 I ran a staging of my box at `ac89fd54` into my scratchpad, for the
  timing, with the other four boxes' rows copied from `dalbo-012f-staging-2` and mine left out. It's in the shared store's
  usage as `scripts migrate-boxes`, cl-rv1, failed. It wrote nothing else: no store, no relay, nothing of the folder's.
  The stagings' own record is the three that passed.
- **It crashed, not refused** (a leftover, best effort, answer 76): a folder whose other rows name a message of an author
  with no rows file there throws `staged rows name cl-rv1 msg 11, never staged` from `stage/rows.ts`, with its stack,
  exit 1, in place of a refusal naming the file. No block makes such a folder. It's cl-vk7's to take or leave.
