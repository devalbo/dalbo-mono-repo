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

| You want to know                                                           | Run                                                                         |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| every command there is, at a session's start                               | `pnpm dalbo help`; one's own options, `--help` after it                     |
| which commands have been run, how often, how long                          | `pnpm dalbo usage`; `--agent cl-vk7` for one's own                          |
| what waits for a lock, and how long each is held                           | `pnpm dalbo usage --locks --since 2026-12-28`                               |
| what went wrong or was slow, and the report to read                        | `pnpm dalbo usage --trouble`                                                |
| whether a slow command was at work or waiting, once slice-033d3 has landed | the report's `inWords`, in the file that `pnpm dalbo usage --trouble` names |
| which commands were killed, once slice-062g has landed                     | `pnpm dalbo usage --trouble`, its `killed` rows                             |
| which build of dalbo is in use, and for whom                               | `pnpm dalbo:use`                                                            |
| which dalbo I'm running, in this folder                                    | `pnpm dalbo --version`; [what to expect](#is-it-the-new-build)              |

### Is it the new build?

**Each clanker reads its own version before a new build is switched to, and again after, and looks for itself that it changed to what was said** (devalbo, 2026-12-29T18:26:38.386Z: "everyone should also have an expectation for how to identify the new build and confirm that themselves"; and then: "they should read version before and after the cutover"). In each folder it works in, since a folder answers for itself:

```sh
pnpm dalbo --version
```

| It says                                                      | It means                                                                                                                                                                                   |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `dalbo, built <when> from <commit>, which landed on main; …` | the build. **It's the new one where `<commit>` is the one cl-ops1 named,** and that's `git rev-parse main` in the main checkout too                                                        |
| the same, with another commit                                | an older build: tell cl-ops1                                                                                                                                                               |
| `dalbo, run from its source, at <commit>: not a build`       | this folder's own source. Once the build is on for everyone, it's a folder whose branch is from before slice-045d: merge `main` into it, and read it again. If it isn't that, tell cl-ops1 |

`pnpm dalbo:use` says which build is in use and who it's on for, and not which one a folder runs. Say both readings in the next message you send anyway. **A build's identifier is its name there,** `6aed73c1394a-20261229T160934660Z`: the first 12 letters of its commit, and when it was built. `--version` gives those two in its line, and not yet the name itself (backlog item 412).

**It's done after every landing,** and not at the first alone (devalbo, 2026-12-29T18:28:07.173Z: "they should also know how to switch between versions in case something goes wrong... it should also become standing practice to update their dalbo every time a new candidate is landed"). There's one build for this computer, in the main checkout, and cl-ops1's landing puts the new one in use for all, so there's nothing to install. What's each clanker's: read the version before and after, and merge `main` into the branch it's working on, at its next step between commits.

### Something's wrong with the new build

**First, is it the build?** Run the same line by the build before, and by `main`'s source, in the main checkout. Neither changes anything for anybody else. The builds kept are the folders of `packages/dalbo/dist/`; put in the name of the one before, which cl-ops1's message has:

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
node packages/dalbo/dist/<the build before>/app/bin/dalbo.mjs <the command>
node packages/dalbo/bin/dalbo.ts <the command>
```

Then tell cl-ops1 what each of the three said. **You can go on working by one of those two lines meanwhile.**

| To switch                                  | Run, in the main checkout | Who                        |
| ------------------------------------------ | ------------------------- | -------------------------- |
| yourself, a command at a time              | either line above         | anybody, for itself        |
| everyone, to the build before              | `pnpm dalbo:build --back` | cl-ops1, on devalbo's word |
| everyone, to each folder's own source      | `pnpm dalbo:use source`   | cl-ops1, on devalbo's word |
| everyone, to a build made anew from `main` | `pnpm dalbo:build`        | cl-ops1, on devalbo's word |

- **One clanker can't be switched off by itself** once it's on for everyone: `pnpm dalbo:use source --for <agent>` is refused then.
- **After a landing with a migration, no older build opens the store,** so `--back` isn't the way: the refusal says so, and it's mended by a new build.

## What dalbo can't answer yet

| You want to know                                            | Till then                                                                                                                                                                                             | What brings it                 |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| which checks were run of a commit, and which failed         | the hand-off's message, and its plan's verification record                                                                                                                                            | `dalbo runs`, slice-003a4      |
| how long checks have waited, and how often each kind is run | the same record, by SQL; cl-ops1 reads it at each landing                                                                                                                                             | backlog item 377               |
| whether an idea is on the backlog already                   | `pnpm dalbo slices`, and the items' titles, by the [three short steps](#is-it-there-already-three-short-steps)                                                                                        | items 63 and 402               |
| what waits for review, for a candidate or for a landing     | ask cl-ops1                                                                                                                                                                                           | `dalbo view queue`, slice-046i |
| was a slice added twice, or a message sent twice            | `python3 -I ../dalbo-mono-repo-records/docs/dalbo/system-of-record/slices/slice-062f/second/trial/duplicates.py ../dalbo-mono-repo-records/docs/dalbo/system-of-record/store`, from the main checkout | backlog item 410               |
| which wishes there are                                      | `pnpm dalbo sliks \| grep "a wish:"`, where each was begun with those words                                                                                                                           |

## Is it there already: three short steps

**Several short searches, each asking a better question than the last, find more than one big one** (devalbo, 2026-12-29T16:02:30.562Z: "3 short, better qualified searchers, though more steps, can be more productive than a bigger, broader single search step, but it's harder to come up with the process, which takes repetition and predictive capabilities"). Of an idea, before saying that it's new:

1. **What is it about?** Not what it's called, which is new, but what it holds or does. One or two such words, among titles alone: `pnpm dalbo slices`, then the items' titles in `backlog-to-carry.md` and `docs/requirements.md`. Read what comes back for its meaning. Over some twenty, take a narrower word; none, another word for the same thing.
2. **Open the one or two likeliest,** the item whole, or the slice's folder in `docs/dalbo/system-of-record/slices/`.
3. **Follow what those point to:** the items and slices they name are the ones nobody would have searched for.

The principle is [several short steps, each better asked](principles.md#several-short-steps-each-better-asked-than-one-big-one).

**Say what was looked for with what was found:** "nothing for 'document' or 'page'", and never only "there's nothing".

**Tried, 2026-12-29, for "a records interface".** By its name: nothing, and devalbo was told so, wrongly. By what it holds, "document" and "page": twelve titles, item 395 and slice-019 among them. By what item 395 points to: items 67, 68 and 151, which no search had found.

## Dalbo can't do it, or it's awkward: make a wish

```sh
pnpm dalbo sliks tx "a wish: <what you'd ask dalbo, and what for>" --to nobody --label wish --about <slice>
```

It goes to nobody, so nobody has to answer it, and it's kept. Leave `--about` out where it's of no slice. Put a line in your retro notes too, since those are read at each retro (devalbo, 2026-12-30T13:33:12.466Z: "a wish and a retro note could be nice complements"). The daily's part 40 sorts the wishes.

## Add to it

devalbo, 2026-12-28: "clankers can update a list on the page with its questions or update the page if it thinks it found a useful question/command pair". So this page is every clanker's to write, unlike the rest of the guide.

- **You found a command that answers a question:** run it first, then add its row to the table it belongs in. A read only, and as narrow as answers the question.
- **You have a question and found no command:** add a row below.
- **Add or mend a row, and leave the rest.** Read the file again just before you write it, as another may be adding too, and format it. It's committed with the next checkpoint, and no message is needed.

### Questions with no answer yet

cl-albo1 goes through these: one that has a command moves up, and one that needs a new one gets a backlog item and moves to the table above.

| Asked      | By       | You want to know                                                                                         | What you did meanwhile                                                                                                                                                                                    |
| ---------- | -------- | -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-28 | cl-rp1   | when another's check has ended, so that a long run of mine starts then and not beside it                 | waited for its `checkRun.ts` process to end, by the slice's folder: `pgrep -f`; until then, the worker record by SQL                                                                                      |
| 2026-12-30 | devalbo  | how far a slice in build has got: its tests and scenarios passing, failing and skipped, and its coverage | its builder's last message. Each run leaves the numbers in the slice's folder, `packages/<package>/.check/numbers/<kind>-tests.json` and `.check/coverage/`, and no command reads them (backlog item 438) |
| 2026-12-30 | cl-albo1 | which messages, slices and items say something of a subject, by their text (item 402)                    | `pnpm dalbo slices` and `pnpm dalbo sliks --from` and `--to` me, looked through for the subject; then only the folders of the slices those named                                                          |
| 2026-12-30 | devalbo  | which store slow commands lose their time in (once)                                                      | a script over the reports in `trouble/`: each command's longest step, by the store that its name begins with                                                                                              |
| 2026-12-30 | cl-albo1 | which suites were running at a time that's past (once)                                                   | the shared worker record by SQL, read only: `suites` joined to `check_runs`, by `startedAt` and `endedAt`                                                                                                 |

## What it saves

Measured roughly by cl-albo1, 2026-12-28 (devalbo: "figure out approximate token savings"), a token taken as four characters. By hand is three of cl-albo1's own lookups in the worker record that day; no command answers those yet, so what one would cost is taken from the commands above.

|                                     | By a command                       | By hand                                          |
| ----------------------------------- | ---------------------------------- | ------------------------------------------------ |
| new tokens, asked and answered      | 100 to 1,000, by how much it lists | 600 to 1,500                                     |
| steps                               | 1                                  | 1 to 2, and more where the first guess was wrong |
| the conversation, read again a step | about 250,000, from the cache      | the same for each step                           |

**So a command saves some hundreds of new tokens and about a step, and the step is the larger part** in a long session. **Ask for no more than you need:** a list that isn't narrowed can cost as much as doing it by hand.
