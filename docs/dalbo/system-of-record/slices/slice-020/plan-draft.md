# slice-020: what each slice needs first, recorded, and what's ready next

**State: approved by devalbo, 2026-12-23,** the design and the contract. **What it waits for:** slices 031d, 031e, 031c and 031g, and item 232. Not for a new way to keep devalbo's answers (ask 79). devalbo, 2026-12-23, of the order just agreed: "can we use dalbo yet to express these dependencies?", then "design slice-020 after it, also include dalbo next as part". Takes in backlog item 36's commands, whose words devalbo chose 2026-12-10 and 11.

## What it's to have

1. **A link, recorded and taken back:** `slice link <slice> --blockedby <slice> [--because "<why>"]`, `slice unlink`. A loop is refused. The rows are there since slice-003a2a, `rowBlocked` and `rowUnblocked`, written by no command yet; whether they do as they are is to be checked.
2. **Asked for:** `slice blockedby`, `slice blocking`, `slices --blockedby` and `--blocking`, with `needs` and `neededby` the same.
3. **Seen:** `slices` says what each slice waits for; `slice start` refuses where something it needs hasn't landed, unless a reason is given.
4. **`dalbo next`:** the slices ready to start, everything they need landed.

## Interview

By cl-ops1, 2026-12-23, from [the interview](interview.md); each answer as recommended (cl-ops1/302).

| Asked                             | devalbo's answer                                                                          |
| --------------------------------- | ----------------------------------------------------------------------------------------- |
| what `dalbo next` puts first      | (a), the one most others wait for, then the one added first. Picked from a menu           |
| what a slice can wait for         | "slice 20, q2 - a": a slice or a message now, a backlog item once it has a record         |
| when what it waits for has landed | (a): "on main, or on the shared parent's branch"                                          |
| starting before that              | (a): "refuse unless a reason is given with --because... we can always go back to warning" |
| said on the way                   | "i think backlog will eventually stop being a thing"                                      |

**What the last means here:** with slice-037 a backlog item becomes a note, which is a message, so answer 2's second half needs nothing built.

## Design

1. **A link is a `rowBlocked` row, taken back by a `rowUnblocked`.** Both kinds are there since slice-003a2a, in every store, so there's no migration. One move is added: `landed-on-parent` to `landed-on-main`. A link is to a slice, or to a message that asks something; to any other row it's refused.
2. **A loop is refused, naming its path,** the parts of a slice counted: a parent waits for its parts. The archive's `sliceGraph.ts` has the walk.
3. **A part waits for what its parent waits for,** beside its own links.
4. **What it waits for is met:** a slice, once it's `landed-on-main`; or `landed-on-parent`, where both are parts of one slice. A dropped slice isn't met: it's said, for the link to be taken back. A slice whose parts land one by one, once they all have. A message, once nobody owes it an answer, by what `owed` works out; a superseded one, once its successor is answered.
5. **`slice start` refuses while something isn't met,** naming each, and what would meet it. **`--reason "<why>"` starts it all the same,** and is kept. Not `--because`, which devalbo's answer names: every command takes that for why it was run, and AGENTS.md has it given as a habit, `--because "re cl-albo1 msg 213"`, so it would lift the refusal unmeant; and slice-013a's rule is that it changes nothing a command does. `label` met the same, and has `--reason` (ask 15). devalbo, 2026-12-23: "yes, use reason"; and "hopefully these are constants so they can be tweaked/renamed without much effort": every message takes the word from the catalog, none has it typed out.
6. **`slice link` and `unlink` take `--reason` too,** for the same reason, in place of the catalog's `--because`. `unlink` needs one, as its row does.
7. **`dalbo next` lists what can start:** no state yet, or `planned`; not a slice that has parts, whose parts are listed; everything it waits for met. In answer 1's order, how many wait for it counted all the way down. **The first five, then `and 24 more: dalbo next --all`:** some thirty slices have no state today, most with nothing to wait for, so the list whole would hide what matters. A slice at `backlog` was put aside, and isn't listed.
8. **`slices` says what a slice waits for,** what isn't met alone, on its line; the filters and the one-slice reads as the catalog has them, `--deep` too.
9. **Today's links go in once, by a block** made from the roadmap's "Needs first", some fifteen, read by devalbo before it's run. "Needs first" is then no longer kept by hand.

**Not here:** an order devalbo sets; `dalbo roadmap`; the critical path (item 117); slice-034's net, which reads these rows.

## The contract

[contract.md](contract.md): the commands' words, what's met, the refusals, the cases. A start's reason is kept in the note of the state it writes.

## The story so far

- **2026-12-15:** added by devalbo.
- **2026-12-23:** this, from devalbo's words above.
- **2026-12-23:** four questions written, for cl-ops1 to ask: [the interview](interview.md).
- **2026-12-23:** devalbo interviewed by cl-ops1; the design written from it.
- **2026-12-23:** the contract written.
- **2026-12-23:** read by cl-rp1, cl-rv1 and cl-ops1; what blocked is mended.
- **2026-12-23:** cl-rp1 agrees; cl-vk7 can build it, its nine in.
- **2026-12-23:** cl-rp1 and cl-vk7 agree to the contract at blob `aa3e14be61bfb497ae6451c11165440e84618988`.
- **2026-12-23:** cl-rv1's five tests written, its three that blocked taken, so all four agree.
- **2026-12-23:** **approved by devalbo, the design and the contract** (ask 78): design blob `669d24cb7f96677a1eaa3283e55435fcf2fc5820`, contract `2f623ac52d9db567f6a0cb8c0286f337d3ab728c`, its `.ts` `e9da31ed29d9f20f839acfe79905fa0941a3c47e`. "i approve slice 20 design/contract as of now"; of `dalbo next`, "could be used as input for a DAG"; of the gap in loops, "gap is fine and we can learn if/how to improve via experience"; and "seems like we'd need to start recording messages for me/my responses before this slice can start".
- **2026-12-23:** ask 79 answered: a question for devalbo that a slice waits on is a message to the clanker who'll ask it: "the alternative is the message sends the expectaiton to the clanker to ask me the question and forwards me to the clanker".
- **2026-12-23:** cl-rv1 (404) and cl-vk7 (347) agree at the contract's approved blob.
- **2026-12-23:** a message's name is one brand, by devalbo: "add that suggestion about slik reference to go with slice 20". A message declined isn't met.
- **2026-12-23:** `next` lists a slice with parts, or slice-035 would never be offered. **At its build:** `WAITS FOR` and `next` come out of slice-039's list of what isn't built, and the tests tagged `not-built:slice-020` lose the tag.
- **2026-12-23:** `waits.contract.ts` compiled with `partsOpen` in, against `cab91f6f`, but for one thing the build adds: `dalbo-facts` exports `blockIdSchema`.
- **2026-12-23:** a slice's parts are slice-039's `SliceParts`, in place of two fields that could disagree (cl-vk7/363#1). What `next` prints doesn't change.
- **2026-12-23:** the contract check passed, against `main` at `cab91f6f`, with `waits.needs.patch`, the one export it needs of `dalbo-facts`.
- **Next:** its start, once what it waits for is so.
