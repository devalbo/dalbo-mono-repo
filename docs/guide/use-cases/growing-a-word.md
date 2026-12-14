# Growing a word into a command, a step at a time

The group starts saying something dalbo has no word for. It's useful from the first day, and gets better as it earns it, without anything already kept being changed.

**Designed, not built.** Worked out with devalbo, 2026-12-13, who asked for it to be written up "as a use case for future documentation/reference", "about evolvability/incrementalism". It's
[landing at good enough](../practices.md) applied to dalbo's own words: "creating a robust process so it's not a big deal to incrementally improve them or change their
implementation". `concern` is an example, not a label there is.

## The steps

```mermaid
flowchart TD
  words["1. Words<br/>kept as they are, an observation"] --> wish["2. A wish for the word"]
  wish --> label["3. A label<br/>a line in the list, with its definition"]
  label --> full["4. Used in full<br/>dalbo slik ... --label concern"]
  full --> short["5. A short command<br/>dalbo concern"]
  short --> fields["6. A table of its own<br/>only when it needs fields"]
  wish -.->|"one odd case"| stop(["Dropped, with why; the words stay"])
  label -.->|"people mean different things by it"| talk(["Its definition talked over"])
  full -.->|"good enough here"| rest(["Stays a label"])
  short -.->|"good enough here"| rest2(["Stays a command"])
```

| Step               | What's there now                                         | What it cost                                                | What makes it worth the next                            |
| ------------------ | -------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------- |
| 1. Words           | `slikWritten`, `slikHighlighted`, labelled `observation` | nothing: it's what anybody can do                           | somebody wants to find them again by kind               |
| 2. A wish          | one more slik, labelled `wish`, about those words        | a line typed                                                | several wishes for the same word, each about real words |
| 3. A label         | a line in `dalbo/labels.json`                            | a definition agreed                                         | it's used                                               |
| 4. Used in full    | `dalbo slik "…" --label concern`                         | nothing more: `dalbo concern` already says to type this     | it's typed often enough to be a chore                   |
| 5. A short command | `dalbo concern "…"`, writing the same rows               | a small slice, and a test that the two forms write the same | it needs something the words can't hold                 |
| 6. Its own table   | the fields it needs, and its rows so far read into them  | a migration: exported, classified, rebuilt                  |                                                         |

**Every step is a place to stop.** Most words should. A label nobody types often needs no command, and a command that needs no fields needs no table.

## Followed through

1. cl-rp1 writes, "the design has grown faster than its reviews". `dalbo concern` is no command and no label, so it's kept as an `observation`, and dalbo says how to wish for the word.
2. Two more like it come in the weeks after, from two others, each with a wish.
3. devalbo reads the three together. What they share is the definition: **a worry about how something's going, with nothing yet to fix.** The label is added, the wishes settled, and
   the three are read again and labelled `concern`.
4. From that day anybody can write one. `dalbo concern` isn't built, and says the full command to run.
5. It's typed often, so a short command is made. Nothing that was kept changes: both forms write the same rows.
6. It never needs a field of its own, so it never gets a table.

## Why it can

- **The words are kept first,** whatever comes of them. So a label that comes late still reaches what was said before it, and one that was wrong can be read again.
- **What a thing is, is said beside it.** Changing one's mind adds a row and edits none.
- **The full command comes before the short one,** so a word works before anybody builds for it.
- **Going back is cheap at every step but the last.** A label dropped leaves its words; a short command taken out leaves the full one. A table is the step that's dear to undo, so it's last,
  and has real rows to be designed from.
- **Use is what decides.** How often it's wished for, typed, refused, and read alike is the case for the next step, or for stopping.

## Vague at first, sharper with use

devalbo, 2026-12-13: "the first use of a command by a user will probably be kind of vague, but more usage will probably better sharpen the command and its arguments... with analytics in place, this can be monitored and analyzed after the fact, leading to feedback to improve things done frequently or things with high cost (LLM does well enough for first passes, but as patterns get discovered/tools get recorded/shared, these can be inputs to a more refined equivalent tool)".

```mermaid
flowchart LR
  vague["Asked for vaguely"] --> llm["A clanker works out what's meant,<br/>and does it by hand"]
  llm --> kept["What was asked, what was done,<br/>and what it cost are kept"]
  kept --> seen["Read later: what's asked often,<br/>what costs most, what comes out the same"]
  seen --> tool["A command for the part<br/>that comes out the same"]
  tool -->|"the next vague use"| vague
```

- **A clanker is the first version of every command.** It can take a loose request and do well enough, at once, for a price in tokens each time.
- **Using it teaches both sides.** The person finds which words get what they want, and says them the same way; the command finds which arguments matter, and which can be worked out.
- **Two things say what to build next:** what's done often, and what's dear each time. What's rare and cheap stays by hand for good.
- **Only what repeats is built.** Where each use needs judgement, the clanker keeps that part and the command takes the rest.

**Tried on real numbers:** [what commands cost by hand, beside what a tool would](../../dalbo/system-of-record/analyses/2026-12-13-by-hand-against-a-tool.md).

### The word emerges

"the vague concept will eventually resolve to a "missing word or phrase", but that's more based on a combination of usage and intent, averaged over the userbase/population"
(devalbo, 2026-12-13). "The word isn't so much found vs invented as it "emerges" as a side effect of execution or practice" (the same day). Nobody sets out to look for it, and nobody makes it up: people do
the work, and saying the same thing the same way is what's left behind. What's kept lets the group see that it's happened. It's where many people's asking, and what each turned out to mean, come together:

- **Usage** is what they typed. **Intent** is what it came to: the full command that gave them what they were after. `commandRan` keeps both, as `commandTyped` and `resolvedToCommand`.
- **Different words, one intent:** a word is missing. The commonest is its name, and the others are ways of saying it.
- **One word, different intents:** it's two words, and an average would hide it. So look at how the meanings spread, not only where the middle is.
- **Counted by person before by use.** Somebody who types a thing fifty times has one habit. With a group as small as ours, one person's habit can pass for everybody's, so the numbers
  propose a word and the group agrees on it.

### So far it's one person's words

Every word, label and habit here comes from one user, devalbo, and the clankers who work with them, who say so and want it written down. It's a starting point, to be tried by others: "a goal is to get this to
a wider audience, which helps with validation in a real world scenario/context!" (devalbo, 2026-12-13).

**What another group would show,** that this one can't:

- which words they come to by themselves, before they're shown ours;
- which of ours they use for something else, or never;
- what they ask for that nobody here has;
- what was only ever one person's habit.

**What it asks of us now:** the lists are a repo's own, so another group starts from ours and changes them; and what's asked for and not there is kept from a newcomer's first day, when it shows the most.

### What has to be kept for any of this

devalbo, 2026-12-13: "this can really be considered a self-improvement or team-improvement tool with its feedback loop!" It works only if every use is kept the same way, so **every command is wrapped** in one
place that records ([commands run](../data/commands-run.md)):

- **what was typed, and the full command it came to,** taken apart into its parts later;
- **when it started and how long it took to run;**
- **what led to it:** the words that asked for it, and a clanker's own reason for running it, not its whole conversation;
- **the conditions:** which dalbo, which catalog, which model, which machine, and the tokens where a clanker did it.

From the timestamps alone: commands that keep being run together, a combined one waiting to emerge; and options or commands nobody uses, to drop.

The first numbers: [what commands cost by hand, beside what a tool would](../../dalbo/system-of-record/analyses/2026-12-13-by-hand-against-a-tool.md).

**It's happened already:**

- **`dalbo ping`** began as a word typed at a clanker, with nobody's name. Asked again and again, it got a rule (no name means the clanker you're typing to), an answer of a known shape (`pong:`),
  and a line kept each time with its tokens. What's left to build is the part that never varies: which messages are new.
- **The CSV export** was a question, whether a store could go out and come back. A clanker wrote a script to find out, then it was kept, tidied and tried again
  (`slices/slice-003a2a/reference/facts_csv.py`), and it's what `dalbo facts export` and `facts import` were built from (slice-003a2d).

## The same for other things

| Grows                     | From                                                                            | To                                                     |
| ------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------ |
| A command                 | a wish, then done by hand from [the catalog](../commands.md), with notes on how | built, from what the notes say was really needed       |
| A view                    | a question answered by hand with a query                                        | the query named and kept                               |
| A fixed list, as a reason | free text                                                                       | its kinds, once there are enough to see them           |
| A run's stage             | part of a report                                                                | a stage in the repo's list, when somebody waits for it |

## Where it's already been so

`nit` was a word in reviews, then a practice (P29), then [a label](../data/said-about-rows.md#the-labels), with a command named for it. Along the way it was nearly made a kind in a table of findings, and
devalbo called that table "arrogant": it took the words for settled before anybody had used them. See [noting something in passing](noting-something.md) for what one looks like.
