# Recipes: what to ask dalbo

You have a question; this says which command answers it. devalbo, 2026-12-28: "maybe we need some "dalbo recipes" to provide guidance around how dalbo can answer potential questions rather than try to unpack DB with sql". **Any clanker adds to it** ([how](#add-to-it)); cl-albo1 keeps it in order. Each command under the first two headings was run on 2026-12-28, at `aad5fc58`, and is a read: it changes nothing. Every option of each is in [commands](commands.md).

**A command first. SQL is a last resort, where the command you'd expect isn't built** (devalbo, 2026-12-28: "if the command you'd expect isn't implemented, then sql is ok, but it's a last resort"). What's in a store or a database has rules that only the code knows, as which row is the newest, or whose it is. **Where nothing here answers it:**

1. look at `pnpm dalbo help`, and then `pnpm dalbo view`;
2. add it to [Questions with no answer yet](#questions-with-no-answer-yet), or your count to its row;
3. then SQL, only to read, the file opened read-only. Nobody has to be asked first.

**SQL written by hand is a smell, of the process or of the tool** (devalbo, 2026-12-28: "manual sql statements is a process/tool smell"). Once is a question for this page: either a command answers it and wasn't known, or none does. **Often is a sign that a command is missing** ("if you are doing a query with sql frequently, that's a sign that a command should be implemented"): say how many times in its row, so what's asked most can be built first.

## The work

| You want to know                                                | Run                                                                                                                                                    |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| what's open, and in what state                                  | `pnpm dalbo view roadmap`                                                                                                                              |
| what I have, or another has                                     | `pnpm dalbo slices --owner cl-vk7 --state building`; without the state, every one it ever had                                                          |
| what's being built now                                          | `pnpm dalbo slices --state building`                                                                                                                   |
| whether there's a slice for something, by a word in its name    | `pnpm dalbo slices \| grep -i messages`: try a few words, as it looks at names alone                                                                   |
| which branches conflict with `main`                             | `pnpm dalbo view conflicts`; for one, its id after it                                                                                                  |
| what devalbo has to answer, and what waits on each              | `pnpm dalbo view questions`                                                                                                                            |
| who's there, when each last did something, and whom to poll     | `pnpm dalbo view clankers`                                                                                                                             |
| which checks are running now, who has the workers and who waits | `pnpm dalbo view checks`                                                                                                                               |
| whether a slice's check has ended                               | `pnpm dalbo view checks --exit-code <slice>`: 0 none there, 1 one running or waiting, 2 unable. 0 is also what one gives whose next check hasn't begun |
| who has messages they haven't seen                              | `pnpm dalbo inbox --unread`                                                                                                                            |
| what I still owe an answer to                                   | `pnpm dalbo sliks owed --self`                                                                                                                         |

`pnpm dalbo poll --self` is for when devalbo has you poll: it marks what it shows as seen.

## dalbo itself

| You want to know                                    | Run                                                |
| --------------------------------------------------- | -------------------------------------------------- |
| which commands have been run, how often, how long   | `pnpm dalbo usage`; `--agent cl-vk7` for one's own |
| what waits for a lock, and how long each is held    | `pnpm dalbo usage --locks --since 2026-12-28`      |
| what went wrong or was slow, and the report to read | `pnpm dalbo usage --trouble`                       |
| which build of dalbo is in use, and for whom        | `pnpm dalbo:use`                                   |

## What dalbo can't answer yet

| You want to know                                            | Till then                                                                                                      | What brings it                 |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| which checks were run of a commit, and which failed         | the hand-off's message, and its plan's verification record                                                     | `dalbo runs`, slice-003a4      |
| how long checks have waited, and how often each kind is run | the same record, by SQL; cl-ops1 reads it at each landing                                                      | backlog item 377               |
| whether an idea is on the backlog already                   | `pnpm dalbo slices`, and the items' titles, by the [three short steps](#is-it-there-already-three-short-steps) | items 63 and 402               |
| what waits for review, for a candidate or for a landing     | ask cl-ops1                                                                                                    | `dalbo view queue`, slice-046i |

## Is it there already: three short steps

**Several short searches, each asking a better question than the last, find more than one big one** (devalbo, 2026-12-29T16:02:30.562Z: "3 short, better qualified searchers, though more steps, can be more productive than a bigger, broader single search step, but it's harder to come up with the process, which takes repetition and predictive capabilities"). Of an idea, before saying that it's new:

1. **What is it about?** Not what it's called, which is new, but what it holds or does. One or two such words, among titles alone: `pnpm dalbo slices`, then the items' titles in `backlog-to-carry.md` and `docs/requirements.md`. Read what comes back for its meaning. Over some twenty, take a narrower word; none, another word for the same thing.
2. **Open the one or two likeliest,** the item whole, or the slice's folder in `docs/dalbo/system-of-record/slices/`.
3. **Follow what those point to:** the items and slices they name are the ones nobody would have searched for.

The principle is [several short steps, each better asked](principles.md#several-short-steps-each-better-asked-than-one-big-one).

**Say what was looked for with what was found:** "nothing for 'document' or 'page'", and never only "there's nothing".

**Tried, 2026-12-29, for "a records interface".** By its name: nothing, and devalbo was told so, wrongly. By what it holds, "document" and "page": twelve titles, item 395 and slice-019 among them. By what item 395 points to: items 67, 68 and 151, which no search had found.

## Add to it

devalbo, 2026-12-28: "clankers can update a list on the page with its questions or update the page if it thinks it found a useful question/command pair". So this page is every clanker's to write, unlike the rest of the guide.

- **You found a command that answers a question:** run it first, then add its row to the table it belongs in. A read only, and as narrow as answers the question.
- **You have a question and found no command:** add a row below.
- **Add or mend a row, and leave the rest.** Read the file again just before you write it, as another may be adding too, and format it. It's committed with the next checkpoint, and no message is needed.

### Questions with no answer yet

cl-albo1 goes through these: one that has a command moves up, and one that needs a new one gets a backlog item and moves to the table above.

| Asked      | By     | You want to know                                                                         | What you did meanwhile                                                                                               |
| ---------- | ------ | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| 2026-12-28 | cl-rp1 | when another's check has ended, so that a long run of mine starts then and not beside it | waited for its `checkRun.ts` process to end, by the slice's folder: `pgrep -f`; until then, the worker record by SQL |

## What it saves

Measured roughly by cl-albo1, 2026-12-28 (devalbo: "figure out approximate token savings"), a token taken as four characters. By hand is three of cl-albo1's own lookups in the worker record that day; no command answers those yet, so what one would cost is taken from the commands above.

|                                     | By a command                       | By hand                                          |
| ----------------------------------- | ---------------------------------- | ------------------------------------------------ |
| new tokens, asked and answered      | 100 to 1,000, by how much it lists | 600 to 1,500                                     |
| steps                               | 1                                  | 1 to 2, and more where the first guess was wrong |
| the conversation, read again a step | about 250,000, from the cache      | the same for each step                           |

**So a command saves some hundreds of new tokens and about a step, and the step is the larger part** in a long session. **Ask for no more than you need:** a list that isn't narrowed can cost as much as doing it by hand.
