# slice-071b: what a clanker does next, in order, and why each thing is where it is

Branch `slice-071b-tasks`. Decided by devalbo.

Affects: `packages/dalbo/src/tasks/`, new; the command catalog in code; `docs/dalbo/features/tasks.feature`, new; `packages/dalbo/README.md`; on `records`, `tasks.json`, new, and `docs/guide/`

**State: approved by devalbo, 2026-12-31T15:04:30.611Z, with both contracts, and kept in the backlog: "i approve plan, but don't add to build queue - attach it to a theme and keep in backlog" (ask 347). It's in the theme process efficiency improvements, and is read against `main` again when it's taken up.** **The fifth draft, by cl-albo1, 2026-12-31 (UTC), read against `main` at `d7c4090ebf060a411f3b00ddad870cf367920db8`. What done means is agreed by devalbo, 2026-12-30T16:53:58.934Z: "yes" (ask 329).** Changed by cl-ops1's reviews ([first](reviews/design/by-cl-ops1.md), [second](reviews/design/second-by-cl-ops1.md), with a stretch of its own tried, and [third](reviews/design/third-by-cl-ops1.md)), cl-vk7's (msgs 1021, 1057, 1059 and 1063, with [its own day](reviews/design/day-tried.by-cl-vk7.md)), and [a day of cl-albo1's](day-tried.md). slice-071b, `aGmFji6x`, a part of slice-071. Nobody owns it.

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

Contracts: [orders.contract.ts](orders.contract.ts), the file of orders; [tasks.contract.ts](tasks.contract.ts), what's made of it.

1. **Where the work comes from: three places.**
   - **How far each thing has come,** by the entries everybody writes already: `handed off:`, `sent back:` and `signed off:`, each with its slice and commit. Handed off is its reviewer's work, sent back its maker's, and signed off the keeper's, to join; a design signed off is its maker's, to bring to devalbo. **With two reviewers, each answers for itself alone, till the next hand-off:** it's sent back once either has sent it back, signed off only once both have signed, and still a review for whichever hasn't answered. By the third draft the first to answer took it off the other's list, and this slice's own reviews were the case (cl-ops1/1708, cl-vk7/1059). A part named after a slice counts by itself, as `slice-062h.words`, and still does once the slice has landed. **Whatever follows a dot is a part,** `slice-062h.verification` too, though dalbo takes that for an id. **None of it goes because the message was answered.** On the day tried, this slice's own rework was answered in four minutes, went from every list, and was begun ten hours later.
   - **A line of the file,** for work no message brings, as a landing.
   - **An entry of a request that isn't answered,** where the entry says all of it: `- request, answer, cl-vk7, slice-057f: …`. One that names somebody else is theirs. What isn't answered is told by slice-042d's `StepsOf` and `TokensAfter`, and by slice-035e's requests once they're built, so there's never a third way to work it out.

   **All that's of one clanker, one kind and one thing is one piece,** wherever it comes from, with the newest's words, the oldest's time, and every message that asked for it named, so whoever finishes it knows what to close. slice-040b's review was asked of cl-vk7 by five messages. Answers and tidying are never joined. **A design review asked of a slice whole is of its design,** so it's one piece with the hand-off of `<slice>'s design`, and one answer ends both. **A request for a review of something that's been signed since is shown as done, to be closed,** and isn't work: on cl-vk7's day six such were still owed.

2. **What an entry doesn't say is never guessed, and never dropped.** Each of these is in a part of its own under the list, counted, with the newest five written out: a request that doesn't say its kind or whose it is; a hand-off that isn't in the form, as cl-rv1/1178; one for a slice nobody is said to review; and a signature by somebody who isn't one of its reviewers, which ends what they sent back themselves, and nothing else. What's sent back needs nobody said: it's whoever handed it off. On the day tried, 2 request entries of 52 said their kind, and 23 asked somebody other than me. A request that says nothing of itself, about a slice that has landed or was dropped since, is only counted.
3. **The orders are one file, `tasks.json`,** under the JSON store's root, on `records`. **It has what somebody decides, and not what happens:** cl-ops1 looked at four hand-offs of one evening, and had heard of each 47 to 90 minutes late. Each line has who, when and why. It holds:
   - who makes each slice and who reviews it, said once as it starts, and what it waits for;
   - the kinds, in order;
   - the slices, each `first`, `in-order` or `put-off`, for everybody or for one clanker, whose own line is then used;
   - the kinds switched off, for everybody or one;
   - `only`: "just these slices", and nothing about any other;
   - the work no message brings.

   **One clanker keeps it, the build coordinator,** and dalbo only reads it. The design coordinator sends lines for design work. **`first` is for what the landing waits for, and not for what joins it if it's ready:** on the day tried, the kinds alone were wrong twice of eight, both times for want of it. Not there, or not to be read: refused, naming the file and the line that's wrong.

4. **The order is one pure function,** `OrderedBy`, and each place has what put it before **the one below it**, given by the same step that compared the two. So a reason can't differ from what was done. By `kind-wins`: a slice marked first; the kind's place; the slice's place; the longest waiting; the name. **Between two that are both first, the slice's place comes before the kind:** on cl-vk7's day nearly all it had was the candidate's, and the kinds alone would have put a reading above a test that had stopped it. devalbo, 2026-12-31T05:47:55.613Z: "yes, list's order". By `slice-wins`, the slice's place comes before the kind. A slice with no line, and work about none, come after those that have one.
5. **What can't be begun is under `off`, with why:** it waits for something, it isn't in `only`, its slice is put off, or its kind is switched off. A slice marked first is off by these all the same, as whoever switched it off meant all of them. Till when is words: nothing ends by itself.
6. **The commands.** `tasks` is devalbo's own name for it, 2026-12-16.
   - `dalbo tasks <agent>`, or `--self`: the page. With neither, `AGENT_REQUIRED`.
   - `--by slice-wins`: the other rule.
   - `--if-first <slice>`, `--if-put-off <slice>`, `--if-off <kind>`, one of them: whose next work would change, for every clanker.
   - `--orders <file>`: another file, as a draft tried before it's put in place.
   - `--at <when>`: the requests as they were then, from the rows. The heading always says which file of orders it went by and when that was last changed, as an old day by today's file isn't that day's order.
7. **It hands nothing out.** A clanker still works when devalbo has it poll, and the page's last line says so. **It's an order to start from:** whoever reads it takes the first they can go on with, as what's above may only be waiting for its runs, and dalbo can't tell.

What it prints, made up:

```text
cl-rp1, what's next, as of 2026-12-30 16:41 UTC, by tasks.json, last changed 16:37

     WORK                                SLICE       KIND         WAITING  WHY IT'S BEFORE THE NEXT
  1  mends both, and hands it off again  slice-040b  sent-back    21 min   its slice is first: cl-ops1, 16:37, "the candidate waits for it"
  2  approves the packages               slice-069a  code-review  40 min   code-review comes before new-work
  3  builds it                           slice-057f  new-work     1 h      its slice is higher than slice-059a
  4  builds it                           slice-059a  new-work     1 day    the last

  by slice alone, 3 would come before 2

off
     reviews it                          slice-064b  code-review   waits: cl-rv1's tests are in it
     reads the design                    slice-071   design-review off for everybody till candidate 7 lands: devalbo, 16:18

2 requests don't say what kind of work they are, or whose: cl-ops1/1586, cl-rv1/1145
1 hand-off can't be read: cl-rv1/1178, "handed off: slice-057o, its second part, at …"
1 is done, and can be closed: cl-ops1/1577, slice-040b's review, signed off since
9 requests about slices that have ended aren't counted
an order to start from, and it hands out no work: a clanker starts on what it's polled for
```

```text
if slice-050a were first, 1 clanker's next work would change
  cl-vk7  now   build it, slice-064b
          then  build it, slice-050a
```

**Adds:** the command, the function, the file. **Reworks:** nothing. **Takes out:** nothing yet; the list by hand in `roles.md` goes once a clanker's work is handed out by this.

**When:** after slice-042d, for its requests. Before slice-067's build, for what it finds.

**The guide's pages:** `commands.md`, `tasks`, now a wish, by its template. `messages.md`, of entries: "**A request says what kind of work it is, and whose** (slice-071b, from its landing): `- request, code-review, cl-vk7, slice-057f: …`, with one of `answer`, which means somebody can't go on till it comes, `code-review`, `design-review`, `sent-back`, `under-way`, `new-work` or `tidying`. **One entry for each thing asked, of each clanker.** The slice may be left out where it's the message's own. **`handed off`, `sent back` and `signed off` have nothing between the thing and `at <full hash>`:** the slice, `<slice>'s design`, or a part, `<slice>.<part>`." The message template, the same. `roles.md`, What to pick up next: "**`dalbo tasks --self` shows it**, with why. Take the first you can go on with: one that only waits for its runs isn't it"; and of the build coordinator: "**It keeps `tasks.json`:** who makes and who reviews each slice as it starts, taken out once it's joined; work that no message brings; and `first` for what the landing waits for, not for what joins it if it's ready." `recipes.md`, a row: "what should I do next, and why".

### What it rests on

Nothing outside our own code.

## Implementation steps

1. **The order,** `OrderedBy` and `WhatIf`, with the contract in place.
2. **The work,** `EntryRead`, `StageRead` and `PiecesOf`, from the messages, slice-042d's requests, the slices and the file.
3. **The page and the command.**
4. **`tasks.json` for the day it lands,** by the build coordinator, with the design coordinator's lines.
5. **The day's trial, run:** 2026-12-30, by both rules, with a file of orders written for that day. What each says is next goes beside what each clanker did, in `day-tried.md`, with where each was wrong. cl-albo1's is there already, on paper, cl-vk7's is beside its review, and a stretch of cl-ops1's is in its second.

## Validation

Scenarios, by somebody other than the builder, from the contract:

- **Each thing that decides,** by two pieces of work that differ in that alone, by each rule.
- **A review of a low slice and a build of a high one,** by each rule, and the line that says they disagree.
- **A slice put off, a kind switched off** for everybody and for one, **`only` two slices, and work that waits:** each shown as off, with why; and each again for a slice that's marked first.
- **A clanker's own line for a slice,** against everybody's.
- **A message with three entries,** of two kinds, about two slices, one of them for somebody else: two pieces.
- **A request that doesn't say its kind or whose it is:** in its own part, and not in the order.
- **A slice handed off, sent back, handed off again and signed off,** with each message answered at once: whose work it is after each, and still there. The same for a design, and for a part.
- **Two reviewers:** one signs, and the other hasn't answered; one sends back, and the other hasn't answered; one sends back, then the other signs; both sign; then it's handed off again. Whose work it is after each, and whose requests are shown as done.
- **A design signed off:** its maker's, and not the keeper's.
- **A signature by somebody who isn't its reviewer:** shown, and the review is still there. Where they had sent it back themselves, that's ended, and no other's is.
- **A design handed off and asked for in one message:** one piece, and none once it's signed.
- **`slice-062h.verification`,** in an entry, and as what a message is about: slice-062h's part. In the file as a slice: refused.
- **A hand-off not in the form, and one of a slice with no line in the file:** each shown, with why.
- **A review asked for by five messages and a hand-off:** one piece, with all five named. Once it's signed off, none, and the five shown as done. **Two questions about one slice:** two pieces.
- **A message that asks one clanker for a review and an answer, where a line of the file has that review:** the answer is still there.
- **A part handed off after its slice has landed:** its reviewer's.
- **Something sent back with no request and no line in the file:** the work of whoever handed it off.
- **Two pieces whose slices are both first,** of kinds and places that disagree, by each rule.
- **A line whose words are changed:** it has still waited since it was put in.
- **Each `--if`:** what changes, and that nothing was written.
- **The file not there, and with a line that's wrong;** and `--orders` with a draft.
- **`--at` a time before a request was answered.**

By unit tests, over many made at random: every request is a piece, the same as another piece, untold, ended, or asks only others; every last hand-off of a slice that hasn't ended is somebody's piece or is shown as having no place; no answer of one reviewer's changes what another has to do; every piece is in the order or off, and in one of them; the same work given in any order comes out the same; and the reason given for each is true of it and the one below. **It only reads, so it has no case of two callers.**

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
- 2026-12-31, cl-albo1: rewritten by both reviews and a day tried on paper, which showed that answered work was lost. The contract check passes. Next: read again by cl-ops1 and cl-vk7, who each try a day of their own; then to devalbo.
- 2026-12-31, cl-albo1: a third draft, by cl-ops1's second review. Work that passes between a maker and a reviewer is read from the entries they write, and the file has only what's decided. Then by cl-vk7's second (msg 1057): requests for one thing are one piece, a branch named after a slice counts by itself, and the list's order comes before the kind between two that are first. Next: read once more by both, then to devalbo.
- 2026-12-31, cl-albo1: a fourth draft. Both reviewers found their earlier finds met, and one new fault, each alone: with two reviewers, one's answer stood for both. Each now answers for itself; a design signed off is its maker's; a dot always means a part; and devalbo settled the order between two that are first. Next: cl-vk7 reads what's changed, then to devalbo.
- 2026-12-31, cl-albo1: a fifth draft, with cl-vk7's two sentences (msg 1063) and a scenario for each. cl-vk7 agrees with it so, and cl-ops1 agreed with the fourth. Next: devalbo's approval.
- 2026-12-31T15:04:30.611Z, devalbo: approved, and kept in the backlog, in a theme. Nobody starts it till devalbo says.
