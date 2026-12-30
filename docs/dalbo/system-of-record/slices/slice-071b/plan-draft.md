# slice-071b: what a clanker does next, in order, and why each thing is where it is

Branch `slice-071b-tasks`. Decided by devalbo.

Affects: `packages/dalbo/src/tasks/`, new; the command catalog in code; `docs/dalbo/features/tasks.feature`, new; `packages/dalbo/README.md`; on `records`, `tasks.json`, new, and `docs/guide/`

**State: the first draft, by cl-albo1, 2026-12-30 (UTC), read against the open candidate at `305384fef0417813f3f1300ee0bf89a2191ab517`. What done means is agreed by devalbo, 2026-12-30T16:53:58.934Z: "yes" (ask 329). The plan and the contract aren't approved, and nobody else has read them: design reviews are off till candidate 7 lands.** slice-071b, `aGmFji6x`, a part of slice-071. Nobody owns it.

## Why this slice

A clanker's next piece of work is worked out by hand from messages, a list in the guide and the build coordinator's order. Nobody can see how, or that it was wrong. And slice-067 is to store an order before anyone has tried one.

## Interview

- devalbo, 2026-12-30T16:14:54.253Z: "it would be good to be able to adjust a clanker priority queue dynamically, like remove/disable "avaialble for design review"".
- 16:39:50.808Z: "maybe clankers can also have a "slice priority" queue, combined with activity priorities... this way, slices can be prioritized/depriotized".
- 16:41:17.114Z: "a way to visualize computed priority and how it's determined (e.g. inputs from different queues) would be a way to deal with this".
- 16:42:06.837Z, "yes": the kind of work wins, unless a slice is marked first, as the rule to start from.

## Goal

Anybody can ask what a clanker should do next, see why, and see what a change to the order would do before it's made.

## Done when

- [ ] **What one clanker does next is shown in order, each with its reason,** and with who and when where somebody chose its place.
- [ ] **Where the kind of work and the slice's order disagree, it says so,** and what would be first the other way.
- [ ] **A change can be tried:** a slice put first or put off, or a kind of work switched off, showing whose next work would change. Nothing is written.
- [ ] **One real day is run by both rules, beside what was done,** and devalbo has seen that before slice-067's rows are settled.
- [ ] **What it can't tell, it says:** no request is guessed at, and none is lost.

## Design and contracts

Contract: [tasks.contract.ts](tasks.contract.ts).

1. **Where the work comes from.** Requests that aren't answered, by slice-042d's `StepsOf` and `TokensAfter`, so there's one more user of them and no third way to work out what's owed; and each slice somebody builds or designs, where that's under way or its turn has come. A request about a slice that has landed, or was dropped, is no work: they're counted in a last line.
2. **What kind it is, is said and never guessed.** The asker's entry says it, `- request, code-review: cl-rp1 reads …`. Of cl-albo1's own 249 different request lines, 84 have no word that would tell, so reading their words would say nothing for a third of them; and `view questions` was wrong four times by reading words. One that doesn't say is shown as not known, above the kinds that are, so somebody looks.
3. **The orders are one file, `tasks.json`,** under the JSON store's root, on `records`: the kinds in order; the slices in order, each `first`, `in-order` or `put-off`; what's switched off, for everybody or one; who builds and designs which slice; and kinds told by hand for older messages. Each line has who, when and why. devalbo's word goes in it by the build coordinator or the design coordinator. **It's read and never written by dalbo.** Not there, or not to be read: refused, naming the file and the line that's wrong.
4. **The order is one pure function,** `OrderedBy`, and each place has what decided it, given by the same step that compared the two. So a reason can't differ from what was done. In turn: a slice marked first; a kind that isn't known; the kind's place; the slice's place; the longest waiting; and then its name, so the same work always comes out the same.
5. **What's off is shown, with who switched it off and till when.** Till when is words: nothing ends by itself yet, as a candidate's landing is no row.
6. **The commands.** `tasks` is devalbo's own name for it, 2026-12-16.
   - `dalbo tasks <agent>`, or `--self`: the page. With neither, `AGENT_REQUIRED`.
   - `--by slice-wins`: the other rule.
   - `--if-first <slice>`, `--if-put-off <slice>`, `--if-off <kind>`, one of them: whose next work would change, for every clanker.
   - `--at <when>`: as it was then, from the rows. The file is today's, or the one `--orders <file>` names.
7. **It hands nothing out.** A clanker still works when devalbo has it poll, and the page's last line says so.

What it prints, made up:

```text
cl-rp1, what's next, as of 2026-12-30 16:41 UTC

     WORK                               SLICE       KIND         WAITING  WHY IT'S HERE
  1  mends both, and hands it off again  slice-040b  sent-back    21 min   its slice is first: cl-ops1, 2026-12-30 15:10, "the candidate waits for it"
  2  approves the packages               slice-069a  code-review  40 min   code-review comes before new-build
  3  build it                            slice-057f  new-build    1 h      its slice is higher than slice-059a
  4  build it                            slice-059a  new-build    1 day    the last

  by slice alone, 3 would come before 2

off
     reads the design                    slice-071   design-review         off for everybody till candidate 7 lands: devalbo, 2026-12-30 16:18

9 requests about slices that have ended aren't counted
this hands out no work: a clanker starts on what it's polled for
```

```text
if slice-050a were first, 1 clanker's next work would change
  cl-vk7  now   build it, slice-064b
          then  build it, slice-050a
```

**Adds:** the command, the function, the file. **Reworks:** nothing. **Takes out:** nothing yet; the list by hand in `roles.md` goes once a clanker's work is handed out by this.

**When:** after slice-042d, for its requests. Before slice-067's build, for what it finds.

**The guide's pages:** `commands.md`, `tasks`, now a wish, by its template. `messages.md`, of entries: "**A request says what kind of work it is** (slice-071b, from its landing): `- request, code-review: …`, with one of `answer`, `code-review`, `design-review`, `sent-back`, `under-way`, `new-build` or `tidying`." The message template, the same. `roles.md`, What to pick up next: "**`dalbo tasks --self` shows it**, with why." `recipes.md`, a row: "what should I do next, and why".

### What it rests on

Nothing outside our own code.

## Implementation steps

1. **The order,** `OrderedBy` and `WhatIf`, with the contract in place.
2. **The work,** `PiecesOf`, from slice-042d's requests, the slices and the file.
3. **The page and the command.**
4. **`tasks.json` for the day it lands,** by the build and design coordinators.
5. **The day's trial:** 2026-12-30, at each time a clanker was polled, by both rules. What each says is next goes beside what that clanker did, in `day-tried.md`, with where each was wrong. The kinds are told by hand for that day. Each clanker is asked for its own part.

## Validation

Scenarios, by somebody other than the builder, from the contract:

- **Each thing that decides,** by two pieces of work that differ in that alone.
- **A review of a low slice and a build of a high one,** by each rule, and the line that says they disagree.
- **A slice put off, and a kind switched off** for everybody and for one: shown as off, with who and till when.
- **A request that doesn't say its kind,** first, and said to be not known.
- **Each `--if`:** what changes, and that nothing was written.
- **The file not there, and with a line that's wrong.**
- **`--at` a time before a request was answered.**

By unit tests, over many made at random: every piece is in the order or off, and in one of them; the same work given in any order comes out the same; and the reason given for each is true of it and the one above. **It only reads, so it has no case of two callers.**

## Timings

None is taken.

## Verification record

| What | Command | Result | When |
| ---- | ------- | ------ | ---- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- 2026-12-30, cl-albo1: what done means agreed, and this written with its contract.
