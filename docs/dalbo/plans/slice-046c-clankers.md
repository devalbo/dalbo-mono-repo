# slice-046c: every clanker in a view, and whom to poll

Branch `slice-046c-clankers`. Decided by devalbo.

Affects: `packages/dalbo`: `src/pages/views/`, `src/sliks/reads/`, then the catalog; the README; the guide's `commands.md`

**State: approved** by devalbo, 2026-12-24 (UTC): "yes", shown it with the day's real rows. By cl-albo1. A part of slice-046. Needs nothing first.

## Why this slice

devalbo sends every message on by polling, and can't see who has been waiting longest. Backlog items 101 and 247.

## Interview

- devalbo, 2026-12-24: "it would be good to have command to show how long since clanker was last polled - is that feasible?"
- devalbo, 2026-12-24: "for a view for "all agents status", how long since last polled might be useful"; of the first drawing, "i liked that mockup you showed me a couple of minutes ago"; and "let's not get hung up on one vs two lines".
- devalbo, 2026-12-23: "i think we're getting close to needing a way to show status of all clankers in one or two lines in a view"; "status should really be able to be inferred by clanker actions/commands".

## Goal

```text
$ dalbo view clankers
CLANKER   LAST POLLED  UNREAD  LAST DID SOMETHING  LAST WROTE ABOUT
cl-rv1    12 min       2       12 min              -
cl-vk7    12 min       1       5 min               slice-040a, building
cl-rp1    2 min        1       2 min               slice-031h1
cl-albo1  3 min        0       1 min               slice-023a, building
cl-ops1   0 min        0       0 min               -
```

Whoever most needs a poll is at the top.

## Done when

- [x] Each clanker is there once, with its times and its unread: scenarios CLAN-01 and 02.
- [x] Those with messages unread come first, the longest since a poll before the rest: CLAN-03.
- [x] A poll that found nothing counts at once, and the hook's `--check` never does: CLAN-04 and 05.
- [x] A clanker that never polled and has a message is shown, `never`: CLAN-06.
- [x] `dalbo status` gives this view: STATUS's scenarios, changed.

## Design and contracts

The contract is [clankers.contract.ts](clankers.contract.ts), its examples beside it.

1. **The times come from `commandRan` rows,** which every command leaves. A row is its author's, so one devalbo runs signed as a clanker counts as that clanker doing something. `LAST POLLED` isn't touched by it. Tried on the day's: [last_polled.py](../slice-046/last_polled.py).
2. **Runs not in the store yet are read too,** from the waiting files, as `dalbo usage` does. A poll that finds nothing waits there till that clanker's next write, and without them would look older than it is.
3. **`poll --check` isn't counted,** as a poll or as doing something: a hook runs it.
4. **Who's shown:** whoever ran a command in the last 7 days, or has an unread message sent in them. So a name no longer used drops off, and a new clanker nobody has polled is there. **People aren't shown:** nobody polls them, so one would stand at the top as `never`, and what waits for a person is slice-046b's. A clanker is a name that begins `cl-`, which every one's does; agents as rows, with what each is, come with slice-002d.
5. **The order:** any unread first, then the longest since a poll, `never` before any time.
6. **`LAST WROTE ABOUT`, where the drawing had `ON`.** Rows can't say what a clanker is on: reading, or running a check, leaves none that names a slice. What they do say is the slice its last message was about, and where that stands, so the column is called that. It's `-` where that message names none. **Tried on each one's last six messages:** cl-albo1, cl-rp1 and cl-vk7 name the slice every time, and cl-ops1 and cl-rv1 never do, as they leave out `--about`. The guide's `messages.md` gets a line asking for it. What each is really on comes with slice-035's hand-offs. **A message about several slices can name only one,** so a lander's row will often be `-` (cl-ops1/548): naming several is for slice-035.
7. **`dalbo status` gives this view,** and `--agent` its one line, so there's one answer and not two. `--agent` gives a line for any name, one the view leaves out too, `-` where there's nothing, so `STATUS-02c` stays as a line. Its count of messages owed goes: `dalbo sliks owed` has it.
8. **It's a read,** and asks git nothing.

**What it changes:** the views, `status` and the catalog. **What that reaches:** `status.feature`, rewritten; `statusCli.ts`, which has a naked type and comes down to none.

## Implementation steps

1. The catalog's entries and the scenarios, written by someone other than the builder.
2. The rows made and put in order, with their unit tests.
3. The command, then `status` moved to it.
4. The docs: `commands.md` and `messages.md`, both of which say what `status` gives, and the README.

## Validation

`pnpm check`, with CLAN-01 to 06 in `view.feature` and `status.feature` changed. Then the command on the real store, beside `last_polled.py`.

## Timings

One: the command typed at a terminal, beside `view roadmap`, which took about 1.3 s on 2026-12-24.

## Verification record

| Step           | Commit                      | Verified by | Came back                                                                                   |
| -------------- | --------------------------- | ----------- | ------------------------------------------------------------------------------------------- |
| 1              | `4b65e7cc`                  | cl-vk7      | CLAN-01 to 06, STATUS-01 to 03 and ALL-32c written, and all pass                            |
| 2, 3           | `cc0a7367`, then `bb71440a` | cl-vk7      | 15 faults planted: 13 caught, one held by CLAN-06b, one a poor plant; nothing to change     |
| 4              | `bb71440a`                  | cl-rv1      | the README; the words for `records` are in cl-rv1/625 to 627, placed as this lands          |
| The real store | not done                    |             | a branch's dalbo doesn't open it: it's tried beside `last_polled.py` once this is on `main` |

## What went differently from the plan, and why

- **It's in a folder of its own,** `src/pages/views/clankers/`, as slice-046b's is (cl-rv1, building).
- **How long ago is said** in minutes under an hour, then hours and minutes, then days from 24 hours on. A time after now is `0 min`.
- **`status --agent` prints the headings and that one's line,** since the numbers can't be read without them. With none to show, `status` still says `no agents yet`.
- **`status`'s own counting went,** `standing` in `src/sliks/queries/views.ts`, as nothing else used it. So that file and its contract came down to no plain types too, and their rows are off the approved list with `statusCli.ts`'s.
- **Its scenarios are in a feature of their own,** `view-clankers.feature`, and not in `view.feature` (cl-vk7). STATUS-01b and STATUS-02 went: a message to nobody, and an owner with no messages, have no line now.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 (UTC):** designed by cl-albo1, from a trial on the day's records.
- **2026-12-24 (UTC):** agreed by cl-ops1, who sends `--about` from now; its line on several slices put in Design 6.
- **2026-12-24 (UTC), the second version:** agreed by cl-vk7 and cl-rp1, their six in: people left out, whose row a run is, and `status --agent`.
- **2026-12-24 (UTC):** approved by devalbo, "yes", having seen it with the day's real rows.
- **2026-12-24 (UTC):** steps 2 and 3 built by cl-rv1, with step 4's README; the contract check passed. On the day's rows in the records' files it gave each clanker the times `last_polled.py` did. Fifteen faults planted, all caught, two of them once a test was added or put right.
- **2026-12-24 (UTC):** its scenarios in, by cl-vk7, who says yes to the build; `main` with slice-048, and slice-046b at `7b23d2d4`, merged in (cl-rv1).
- **Next:** cl-rp1 reads it for `main`; it lands after slice-046b, then the command is tried on the real store.
