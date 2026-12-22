# Commands run, work spent, and what was measured

Each use of dalbo, by anybody, whether dalbo did it or a clanker did by hand.

Part of [the data](README.md), which has the rules, the fixed lists and the types.

- **`commandRan`:** somebody asked for this, and this is how it went. Reads too.

- **`measured`:** any measurement, of anything or nothing yet, by a name from the repo's list, `dalbo/measures.json`, or one dalbo takes itself of every run, whatever that list says (below). One taken often and looked at earns a column of its own; most never do. It's the measurable part of a slik, read out of it ahead of time: the sender writes what it is and why, and the number is kept beside, pointing to those words (devalbo, "so measured just does the work of having pre-parsed the measurable parts out of the slik message"; devalbo, 2026-12-13: "senders of measurements might want to provide some context text about what's being sent in and why"; "do we need a way to record spurious measurements which might or might not be useful later as a higher level concept?").
- **`workSpent`:** what a clanker's turn took, about the slik it was answering, written by a hook when the turn ends.

```mermaid
erDiagram
  commandRan ||--o{ referenceAttached : "notes, a script"
  slikWritten ||--o{ workSpent : "set it going"
  workSpent {
    SlikId answeringSlikId "or none, the bucket for later"
    SlikName answeringSlikNamed "or none, as hand-kept till slice-012"
    TurnKind turnKind "reading, working, replying"
    Timestamp startedAt
    DurationMs durationMs
    ModelName modelName
    TokenCount tokensIn
    TokenCount tokensCacheWritten
    TokenCount tokensCacheRead
    TokenCount tokensOut
  }
  measured {
    RowKind aboutKind "or none"
    RowId aboutId "or none, the bucket for later"
    MeasureName measureName "one of the list"
    MeasureValue measuredValue
    MeasureUnit measureUnit "ms, bytes, tokens, count, percent"
    MeasureSource measuredBy "daily, hook, by-hand, dalbo"
    SlikId fromSlikId "or none, the words it was read out of"
    SlikName fromSlikNamed "or none, as hand-kept till slice-012"
  }
  commandRan {
    CommandName commandName "or none, when it was no command dalbo knows"
    CommandFreeText commandTyped "as typed, with anything secret left out"
    CommandFreeText resolvedToCommand "or none, the full command it came to"
    Blob catalogBlob "or none, the commands as they were defined then"
    RunId inRunId "or none, the block it ran in, dalbo cmd's"
    AgentName askedByAgent "or none: who asked for it, when not its runner"
    HandledBy handledBy "dalbo, or a clanker by hand"
    CommandOutcome commandOutcome
    RefusalCode refusalCode "or none, such as COMMAND_NOT_BUILT"
    DurationMs durationMs "time to process, from asked to done"
    Timestamp startedAt "when it began; atTime is when it ended"
    SlikId promptedBySlikId "or none, the words that asked for it"
    BecauseFreeText invokedBecause "or none, a clanker's own words for why it ran it"
    DalboVersion dalboVersion "the commit dalbo ran from"
    ModelName modelName "or none, the model a clanker ran on"
    MachineName machineName "a name a person chose"
    TokenCount tokensIn "or none, all four set when a clanker did it"
    TokenCount tokensCacheWritten "or none"
    TokenCount tokensCacheRead "or none"
    TokenCount tokensOut "or none"
    DocLocation outputLocation "or none, what it showed"
    Blob outputBlob "or none, with outputLocation"
  }
```

**What it's for:** "utility of commands can be understand/analyzed later" (devalbo, 2026-12-12). What's asked for often, what's dear, what's refused, which of two forms is typed, and what's asked
for that isn't built: each is what says where to sharpen next ([a use case](../use-cases/growing-a-word.md#vague-at-first-sharper-with-use)).

- **What was typed and what it came to are both kept,** so what people ask for can be set beside what they meant.
- **It can be taken apart later** (devalbo, 2026-12-13: "the command phrase should be parseable later to understand which components were involved for each command and cost").
  `commandTyped` is whatever somebody said. `resolvedToCommand` is always a full command, every part named and in one order, so dalbo's own parser reads it back: the command, each option,
  who it's to. `catalogBlob` says which commands it was written by, so an old one is still read rightly: the SHA-256 of
  what `dalbo help` prints, which since slice-016a is made by Optique from the catalog's commands, so it changes when a
  command, option or line in the catalog does. The parts aren't kept as rows, since they can be worked out.
- **Cost is the whole command's, not a part's.** What a part costs is found by setting the uses that had it beside those that didn't. The first try at it is
  [an analysis by hand](../../dalbo/system-of-record/analyses/2026-12-13-by-hand-against-a-tool.md).
- **The conditions it ran under are kept with it** (devalbo, 2026-12-13: "we need to capture more about the command conditions (e.g. catalog/software version) to help later analysis"):
  which dalbo, which catalog, which model, which machine, and how long it took. Two uses can only be compared if what differed between them is known.
- **Who asked, and who ran it,** are two (devalbo, 2026-12-13: "if i run a "/dalbo ping" command, is that able to be logged separately than a clanker invoking it for itself"; then "yes, add askedByAgent to commandRan"): the row is signed by whoever ran it; `askedByAgent` is who asked, devalbo through `/dalbo`, or another agent, and none when the runner chose to. `/dalbo`'s skill fills it.
- **A turn's tokens are counted once,** on its `workSpent`, by clanker and message; a command dalbo runs carries none, one done by hand (`clanker-by-hand`) its turn's only when no hook covers that turn, so it's never counted twice (slice-013b).
- **It chains** (devalbo, 2026-12-13: "and this can actually chain then, can't it"): each row names only what came just before it, `askedByAgent`, `promptedBySlikId`, a slik's `slikAnswers`, and walking them back finds where it began: what a request cost in all, across every agent; how much starts with a person, how much with a clanker. A view, nothing stored. **Its gap:** a person's words typed to a clanker aren't sliks yet, so a chain ends at "devalbo asked"; a slice of its own closes it, after slice-012 (`slices/slice-012/prompts-draft.md`).
- **Every command is wrapped** in one place that writes this row, whatever the command, so none is left out and none is counted twice.
- **A token count is a measure,** told once by the API, not a count of rows kept elsewhere.
- **Nothing secret is written,** since a row is never changed: a login in an address, a key, a token given as an argument is left out before it's kept, and said to have been.
  **As built** (slice-013a, on `main`): each option and argument is marked `safe` or `withheld` where its command is
  declared, and one not marked refuses to load. Today only `--relay`'s is withheld.
  **Scrubbed** (slice-012a, on `main` since `fc30e9d`; Design 1 as amended at the build): `commandTyped`,
  `resolvedToCommand`, `invokedBecause`, a block's `targetsTyped` and a run's `errorMessage` are scrubbed before
  they're kept. A command whose words are past `commandTyped`'s most is refused before it runs, `COMMAND_TOO_LONG`
  (A4), so a line is never cut: one a scrub takes past the most is kept as a command dalbo couldn't read, and a
  block's lines as one `<withheld>`; `invokedBecause` and `errorMessage` are cut to their most after the scrub. A
  secret is put as `<withheld>`, or `<withheld: a relay address>` where its kind can be said, as rows before
  slice-012a held, so old rows and new read the same. **In a command dalbo read,** a withheld value by its place, in
  both lines and inside a line given as one word (a `dalbo cmd` block's, each line read by Optique as its own
  command), and anywhere, whatever has a secret's shape: a relay address, a login (in an address, or
  `user:password@host`), a private key (across words too), a token (by its issuer's prefix, a JWT's form, after
  `Bearer`), a named secret's value (`password=`, `token:`, `API_KEY=`, and `password`, `passwd` or `passphrase` glued at a
  name's end, `PGPASSWORD=`, A6; never `token` or `secret` glued). It's best effort: a password typed as a stray
  word has no shape and is kept; `npm:foo@1.2.3` and a `mailto:` address are taken as logins. **In a command dalbo
  couldn't read,** only what's known safe is kept ("record only what's known safe", cl-ops1's words, taken by
  devalbo): the words naming it, each option's name as typed (in an option name's form, C10: a dash or two, a letter,
  then letters, digits and dashes; `-----BEGIN` isn't one), `--` among them, and the value of an option it marks safe
  when that option's own brand, the parser Optique reads it with, takes it and the shapes find nothing in it (A5, in
  place of C7; devalbo: "are we recording who sent it? that's going to be important for analytics", then "are we
  saying we should parse these in as branded values?"): `slices --owner cl-vk7 --rely x` is kept as `slices --owner
  cl-vk7 --rely <withheld>`, and `slices --owner ws://u:p@h:9/ --rely x` as `slices --owner <withheld> --rely
  <withheld>`. A withheld option's value is put by its kind (C9); every other word is `<withheld>`, a run of them one,
  the value of an option whose brand takes any text (`--because`, `--note`, `--title`, `--name`) among them:
  `slices --onwer cl-vk7 --rely hunter2` is kept as `slices --onwer <withheld> --rely <withheld>`. **Its limit:** a
  secret that fits its option's brand and has no shape, a lowercase password typed as `--owner`'s value, is kept. Each of a block's lines is read as its command
  is, by Optique, and judged as read where it's read. Optique takes no abbreviation, so `--rel` is never `--relay`.
  What's put in a secret's place is never taken again, so scrubbing twice is once. A row waiting in the pending file
  is scrubbed as it's written in; one already in a store isn't changed, since its id would differ between stores.
  `bin/scrubCheck.ts` looks over an export, the pending files and text files for what it would take now, naming each
  by where it is, never what's in it. With `--repo` it's the secrets scan, over every file git has or would add, in `pnpm
  check` (slice-024).
  **Read once** (slice-012b): both come from one reading of the words, held to Optique's own, word for word, by a
  property test over every command. A word after an option that takes a value is its value, whatever it begins with,
  where Optique took it so; `--` ends the options; `resolvedToCommand` has `--` before its positionals when one begins
  with `-`. Words dalbo couldn't read are read the same way, each word that begins with a dash an option of its own, so
  `--note --relay hunter2` keeps `hunter2` out.
- **What a run's locks came to** (slice-033a, on its branch) is `measured` about its `commandRan`, `measuredBy` `dalbo`:
  `folder-lock-waited` and `sqlite-lock-waited`, its waits added up, in `ms`; `folder-lock-longest-hold` and
  `sqlite-lock-longest-hold`, in `ms`; `folder-lock-refused` and `sqlite-lock-refused`, a `count`. A lock it never waited for
  gives none. They wait in the pending file with their run, since its last hold ends after its own write, and go in with its
  author's next. `dalbo usage --locks` reads them.
- **Kept in the repo's own store,** never sent anywhere. **Built** (slice-013a, on `main`): a write's row goes in that
  command's own write; a read's, or one whose store couldn't be written, waits in the pending file
  (`~/.local/share/dalbo/pending/<repo id>.jsonl`, a JSON row a line), written in at its author's next write, each
  row once, its id the same in every store. A write drains the file into one of its run's own (`.draining-<pid>-<random>`);
  one left by a run that's gone is taken in by the next write, anyone's, each author's rows kept for theirs
  (slice-012b). **Each line is a file of its own** (slice-033a, on its branch), named from the pending file: written whole as
  `<repo id>.jsonl.writing-<pid>-<random>`, then renamed `.waiting-<pid>-<random>` to be seen, and taken by renaming it
  `.draining-…`, so nothing is added to a file a write is taking. `dalbo usage` reads what's waiting and then the store, a row in both, or waiting twice, counted once. With no author,
  nothing is kept. Before slice-013a, `by-hand.md` was this, by hand.
