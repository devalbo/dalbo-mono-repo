# slice-046: views that stay on the screen, and dashboards of them

Branch `slice-046-views`; each subslice has its own. Decided by devalbo.

Affects: `packages/dalbo`: `src/pages/views/`, the catalog, a section of `config.json`; the README; the guide's `commands.md` and `concepts.md`

**State: outline** 2026-12-24 (UTC) by cl-albo1, at devalbo's word: "make those views/dashbaords a slice with subslices". What each subslice is, and their order. Each is designed, read and approved by itself, before it starts. Backlog items 289, 101, 109, 209 and 247.

## Why this slice

To see how work stands, devalbo types a view again and again, or asks a clanker, who puts most of them together by hand.

## Interview

- devalbo, 2026-12-24: "could we make a view stay in place and update itselves on a refresh (at least for some views) like a primitive dashboard?"
- devalbo, 2026-12-24, as this was outlined: "oh, yeah, one of those dashboards should be stuff that's outstanding for me".
- devalbo, 2026-12-24, as slices 046b and 046c were designed: "from the dashboard views, it might be good to be able to navigate between the different ones while in monitor/watch mode"; then "another feature to add to slice".
- devalbo, 2026-12-15: "i think the user will need a view of a backlog of questions that clanker's need answers for (should provide good, full context about framing as well as an understanding of what's blocked until the question is answered or resolved)".
- devalbo, 2026-12-23: "i think we're getting close to needing a way to show status of all clankers in one or two lines in a view"; "status should really be able to be inferred by clanker actions/commands"; "in addition to roadmap, we might also need a design/review queue..."; "design queue should show who owes what for each slice, btw".
- devalbo, 2026-12-22: "it would be good to see who to poll next and why in a view".

- devalbo, 2026-12-26, to cl-rp1 (cl-rp1/632 to 636): "it would be good to have menu/view navigation for the questions/asks"; "i guess, in theory, each view could have its own menu/subnavigation and it would be good to be consistent across views in terms of controls and UI/text formatting and colors"; "can we make a "table interface" so we can experiment with different "interface themes" by swapping out color codes and expressions?"; "same for layouts... i don't want to re-invent react, but i'm cool with leveraging react concepts"; "repo should have default theme, but we'll need to carve out ability for individual preferences to override".

- devalbo, 2026-12-27, asked whether slice-046a moves up, to be designed right after slice-002e1, without waiting for the shared table and its themes: "yes". It takes on their look later.

## Goal

One terminal, left open, shows what's outstanding for devalbo; another, how the work stands and whom to poll. Neither is more than a few seconds old.

## Done when

- [ ] Each subslice's own boxes, in its own plan.

## Design and contracts

### The subslices

| Subslice   | What you get                                                                                                                                                                                                                                                                                                                                                                                              | How it's verified                                                                | Needs first                                                                  |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| slice-046a | `--watch`: a view stays in place, drawn again every few seconds, what changed marked, stopped by `q`. `view roadmap` is the first                                                                                                                                                                                                                                                                         | a screen of the tests' own, looked at after each change; devalbo uses it         | slice-043, for how often it looks                                            |
| slice-046b | What's outstanding for one person or clanker, `dalbo view questions --for devalbo`: each open ask in a line, who asked, since when and what waits on it, the most blocking first; one named is shown whole, to answer from there                                                                                                                                                                          | scenarios, from asks of the tests' own; beside the open asks of the day, by hand | nothing                                                                      |
| slice-046c | `dalbo view clankers`: each clanker in a line or two, what it's on, how long since it was polled, when it last did anything, and its messages unseen                                                                                                                                                                                                                                                      | scenarios, from rows, as every view                                              | nothing                                                                      |
| slice-046d | `dalbo view dashboard <name>`: several views on one screen, each dashboard named in `config.json` with its views. Two shipped: what's outstanding for devalbo, and how the work stands, `view clankers` with `view roadmap`. **While one is watched, a key goes to another,** without stopping                                                                                                            | as 046a                                                                          | slices 046a, 046b and 046c                                                   |
| slice-046e | `dalbo view polls`, `designqueue` and `buildqueue`: whom to poll, and who owes what for each slice, the designs in an order of their own, each with its place in the roadmap beside it (devalbo, 2026-12-24: "loosely conjoined and resolved, not kept in lockstep"); on the dashboards once they're there                                                                                                | scenarios, from rows; and beside today's, made by hand                           | slices 035 and 003b, whose rows say who owes what; slice-002c, for approvals |
| slice-046f | `dalbo view checks`: every check running on this machine, in any worktree: whose, at which commit, a progress bar a suite, parts done of all (devalbo, 2026-12-24: "think progress bars"; slice-031h2's `done` and `of`), tasks done of all, failures so far, the workers each holds and the machine's load, what each waiting suite waits for, and when it should end by the last times                  | from a run's files, of the tests' own; beside `dailies/progress.py`              | nothing; its last times come from slice-031h1's, if that's there             |
| slice-046g | `dalbo view landings`: what `main` waits for, a row a candidate in order: its head, its state, what it waits for and whose move that is, whether what was signed and checked is still its head, and the conflicts that slice-048, the conflict finder, has found (devalbo, 2026-12-24, through cl-ops1/617: "pull it out into its own slice and link to dalbo view landing slice"); it waits for that one | scenarios, from rows; beside cl-ops1's own table                                 | slices 035 and 003b, whose rows say who signed and checked what              |
| slice-046h | `dalbo view candidates`: the open candidate, what's in it and whether it could still land; and the slices being built, each with its head, its commits, how far behind `main`, and what it conflicts with. From git, so before slice-046g, which adds whose move each is                                                                                                                                  | scenarios, on a stand-in for git; beside a count by hand                         | slices 048 and 048a                                                          |
| slice-046i | `dalbo view queue <type>`: what waits for somebody's next act, a row each in its order; and alone, every queue there is, how many wait in each and who has the next act ([queues.md](queues.md)). It takes the design and build queues from slice-046e, which keeps `view polls`                                                                                                                          | scenarios, from rows and files; beside a count by hand                           | nothing for its first queues; the others as slices 035, 003b and 031h2 land  |

**Why 046e is last:** what's owed isn't in dalbo's rows yet, but in messages' words and in pages kept by hand. A view that guessed it would be wrong at the moment it's relied on.

### The design

For each subslice's own plan to settle, or change:

1. **`--watch` is for a person, in a terminal.** Anywhere else it's refused, so no clanker is left waiting on one that never ends.
2. **Drawn by the terminal's own codes,** in its second screen, so what was there comes back. No library is added. Cut to the window's height, saying how many rows more.
3. **One process, open the whole time.** It holds no lock while it waits, and it's kept as one run, not one a look.
4. **A look that fails is said on the screen,** with the last good one left there and its time.
5. **A view is written once.** `--watch` and the dashboard draw what the view gives, so each reads the same as when it's typed alone.
6. **What's outstanding for devalbo is read from the asks' files,** `backlogs/for-devalbo/`, as item 109 has it, since that's where every clanker puts them today. **For slice-046b to settle:** read them there, each held to the one form and one that doesn't fit it named; or first keep asks as rows, `dalbo ask` (item 63), which is right in the end and later. cl-albo1 would read the files first. **Some are out of date today:** ones answered and never closed. So the view shows each ask's age, and the daily asks after the oldest.
7. **What it wouldn't have at first:** a go that's asked for in a session and never filed, as a candidate's. Each clanker files those too, of kind `do`, or it misses them.
8. **How long since each clanker was polled** (devalbo, 2026-12-24: "it would be good to have command to show how long since clanker was last polled - is that feasible?") is in slice-046c, beside its messages unseen: polled an hour ago with nothing waiting is fine, and with two waiting isn't. Then, of where: "for a view for "all agents status", how long since last polled might be useful". **slice-046c is that view, and there's to be one of them:** `dalbo status` prints a line an agent today, its messages alone, with "slices: in item 101's view, not yet". cl-albo1 would have `status` give this view, so nobody has to know which of the two is fuller. **The rows have it already,** each poll a `commandRan`; tried the same day, [last_polled.py](last_polled.py). A poll with `--check` is the hook's, and isn't counted. **To settle:** a poll that finds nothing writes nothing, and may be kept only at that clanker's next write, so the time could read older than it is.
9. **Going from one dashboard to another while watching** (devalbo, 2026-12-24) is slice-046d's. For its plan to settle, cl-albo1 would have:
   - the dashboards' names along the top, numbered in `config.json`'s order, the one shown marked;
   - a number goes to that one, and the left and right arrows to the one beside it; `q` stops, as in slice-046a;
   - the one gone to is drawn at once from its last look, with that look's time, and looked at afresh;
   - only the one shown is looked at, so more dashboards cost nothing more;
   - keys move and stop, and never write: a dashboard stays a read.

   **slice-046a is built ready for it:** its keys are a list, each with what it does, `q` the first, so slice-046d adds to the list and doesn't rewrite it.

10. **What a lander needs to see is two views, cl-ops1's design** (cl-ops1/546 and 547; devalbo to cl-ops1, 2026-12-24: "albo1 is working on some dashboard views... this might be another good one... what would be useful to you for this?" and "maybe you need a better way to know how many tests are running for assisting landings"):
    - **Two, since one can be had long before the other.** What's running is in a run's own files today. Who signed and checked what is words in messages till slice-035.
    - **Its third part, what waits for devalbo, is slice-046b.** So a landing asks for a go as an ask of kind `do`, and it's there.
    - **What makes it one to trust:** read from the run itself, never from what a clanker last said; each number with when it was read; a run whose program is gone says so; a failure shown as it happens. It starts, stops and lands nothing.
    - **Workers and load, shown and kept** (devalbo, 2026-12-24: "check monitoring should also show (and log) workers consumed counts, so we can track test/system performance with tests running/"worker counts as load proxies"... and load itself, so we can see if workers are being claimed, but not used"). Shown: workers held, of the machine's 13, by whom, beside the load. Many held and a low load is workers claimed and not used. **The view stays a read, so the log is written by the runs:** each suite that holds workers adds a line every few seconds, the time, workers held and load, in the machine's folder beside slice-031h's pool. So it's kept whether or not anyone is watching. For its plan to settle: how often, how long it's kept, and one writer at a time where several suites run.
    - **A third dashboard, "landing",** is the two together.
11. **slice-042c's screen, `dalbo monitors`,** is drawn by the same code, whichever is built first.
12. **`view` is now and what's next; `log` is what happened, newest first; the same plural nouns for both** (devalbo, 2026-12-24, through cl-ops1/651: "with these view commands, i want forward looking and what happened recently looking... can you think of a good naming scheme"; then "yes... and can we get this done retroactively for all views with time elements?").
    - **Two commands and no flag,** since the columns differ. `log` covers the last day where nothing is said, and takes `--since` as `usage` does. `dalbo log` alone is all of it in one timeline. What item 4 called `dalbo log`, every command run, is `dalbo log commands`.
    - **A first part needs nothing new kept:** `log roadmap`, `landings`, `clankers` and `polls`, from rows there are, some from 2026-12-06. **It's a subslice of its own, not added yet.**
    - **The others follow what gives them rows:** `log candidates`, slice-003c; `log checks`, slice-031h2's record; `log buildqueue`, slice-003b; `log questions`, backlog items 63 and 295; `log designqueue`, slice-002c.
    - **`critical-path` has both** (cl-ops1/652): the view worked out afresh, and `log critical-path`, which steps held up what landed. Its dimensions are in item 117; it waits for slice-003b's rows.
    - **None for** `conflicts` and `roadmap plan`, which are worked out afresh or say what's meant. A dashboard can hold a `log` beside its views.
13. **What a view shows is worked out whole first, and the view picks from it** (devalbo, 2026-12-24: "when we're computing views, we should return the full data and let the views cherry pick what they need in a mapping/rendering exercise"). Two steps, each a function of its own:
    - **The answer, as data:** everything found, by a schema, with nothing left out for how it looks, and in the folder of what it's about. It doesn't know which view asked.
    - **The view:** which columns, which rows, what's said once, how wide, in which format. It works nothing out that another view would have to work out again.
    - **Why: the web comes later** (devalbo, the same day: "because these views will eventually go to web as well, but don't want to need to be literally constrained by what CLI views are showing"). So an answer has no width, no color, no words cut short and no time already said as "3 min": it has the time itself, whole ids and hashes, and each view says them its own way. It needs nothing of Node's, so a page in a browser can work it out or be given it.
    - **So one answer serves several:** a view, its `--watch`, a dashboard, `log`, and other code, as the order to merge in (item 300).
    - **Where today's stand:** slices 046b and 046c are designed so, and slice-048 is since this. `view roadmap` has its rows apart from its printing, but the rows leave out what the options leave out; that's changed when a second reader needs it.

14. **How a view looks is apart from what it says, and each can be swapped** (devalbo, 2026-12-26; the proposals are cl-rp1's, 633 to 635). Three parts: the answer (13), the layout, which says what goes where, and the theme, which says how each meaning looks.
    - **A cell gives a value with its meaning:** an id, a state, a time ago, a count, an agent, whose turn, a warning, nothing. It gives plain words today, so by the time it's drawn nobody knows it was a state, and none of the views has a color.
    - **A theme is data, by a schema:** each meaning's color and its expression (`building`, or `● building`), and the table's own lines. One that lacks a meaning doesn't compile. Never color alone: the word is there too.
    - **A layout is a pure function from an answer to a tree of plain data,** of a few kinds, a stack and a table at first; another kind comes with the first view that needs it. One drawer takes the tree, a theme and a width.
    - **From React:** what's shown is worked out from the data; small parts make bigger ones; a key comes back up as a named event; each row has a stable key. **Left out:** state inside a part, hooks, effects, and working out the smallest change. A view that needs those is when a library is weighed, and that's devalbo's to approve.
    - **Off a terminal it's always `plain`,** today's words to the letter, so clankers, scenarios and pipes see no change. `NO_COLOR` takes a theme's colors and leaves its words.
    - **To settle:** how wide a character like `●` is, measured and not taken from its length.
15. **One set of keys for every view,** made in slice-046a, since it has the first: up and down move in a list; enter goes in, escape comes out to the same row; left and right go to the one beside, at whatever level you're on; `/` filters; `?` lists the keys; `q` stops. One line at the bottom says which work here. A view says what a row opens to, and draws and moves nothing itself. **A row that opens is slice-046d's,** tried first on `view questions`. **No key writes** (9): answering an ask from the screen is a later step, devalbo's to settle once asks are rows (backlog item 312).
16. **Its parts, not added yet:** (a) one table for every view, meanings and themes, `plain` and one or two to try, `--theme`, and one command that prints the same rows in each; it needs no `--watch`, and four views on `main` have it at once; (b) the layouts, with slice-046d, the first with two views on a screen; (c) a person's own settings, backlog item 313. cl-albo1 would have (a) before slice-046a, which then draws by it.

**What `dalbo view clankers` looks like,** shown to devalbo, 2026-12-24: "i liked that mockup you showed me a couple of minutes ago". slice-046c's plan starts from it:

```text
CLANKER   LAST POLLED  UNREAD  LAST DID SOMETHING  ON
cl-rv1    12 min       2       12 min              slice-043, building
cl-vk7    12 min       1       5 min               slice-040a, its full check
cl-rp1    2 min        1       2 min               reviews
cl-albo1  3 min        0       1 min               slice-046, designing
cl-ops1   0 min        0       0 min               the dailies
```

Whoever most needs a poll is at the top: those with messages unread first, then the longest since a poll. The first four columns are in dalbo's rows. `ON` was filled in by hand here: it's to be worked out from each one's last acts, and left blank where they don't say, never guessed.

### What it changes, and what that reaches

- **Changes:** the views, and the catalog.
- **Reaches:** nothing that writes: each is a read.

## Implementation steps

1. Each subslice, in its own plan.

## Validation

In each subslice's plan.

## Timings

None yet. `view roadmap` takes about 1.3 s in all, typed at a terminal, 2026-12-24; what one look costs in a process already open is measured in slice-046a.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 (UTC):** asked for by devalbo, outlined by cl-albo1.
- **2026-12-24 (UTC):** what's outstanding for devalbo put in, second.
- **2026-12-24 (UTC), 13:54:** added to dalbo, slice-046 `W8WpAOF5` and its five.
- **2026-12-24 (UTC):** going from one dashboard to another while watching put in slice-046d, at devalbo's word. Slices 046b and 046c designed, each with its contract.
- **2026-12-24 (UTC):** two views for landings put in, from cl-ops1's list; added at 14:31 as slice-046f `INzptOFX` and slice-046g `eq-ivI0O`.
- **2026-12-24 (UTC):** `view` and `log` named by devalbo; Design 12. slice-046b approved.
- **2026-12-24 (UTC):** slice-046h, `view candidates`, added at 18:26, `RB-h9RJj`, devalbo having asked for it four times that day.
- **2026-12-26:** one look and one set of keys, themes and layouts put in, at devalbo's word through cl-rp1; Designs 14 to 16.
- **2026-12-26:** every queue listed for `dalbo view queue <type>`, at devalbo's word, in [queues.md](queues.md); added at 18:49 UTC as slice-046i `yxCrO2YV`, which takes `designqueue` and `buildqueue` from slice-046e.
- **Next:** the first `log` designed; and Design 16's first part, once its place is settled.
