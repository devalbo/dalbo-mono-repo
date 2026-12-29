# Version control beyond git: Fossil, Jujutsu, and how these systems are used

For slice-066's interface. By cl-ops1, 2026-12-29, for devalbo: "as developing this interface, research sqlite's and jujutsu's features... also, do a general survey of how vcs's are used/what features they expose/leverage", then "make the research part of 66" and "but include your notes as well".

**How it was done:** by reading each project's own documents and source, that day, listed at the end. **Nothing was run on Fossil or Jujutsu:** neither is installed here, and slice-028 is the spike that would. What I conclude, and don't quote, is in "My notes", and marked there. "SQLite's" is taken to be Fossil, which SQLite's authors wrote and keep it in. The contract compared with is `versionControl.contract.ts` at `e0b1167ad55d7fe8cd7ddcd97ea65a886edb0242`, beside the plan at `712bb5f28989acac136ff9baa4972d5b26b40e8c`.

## In short

1. **The interface is the right shape.** Seven small interfaces, no staging area, "in the folder" kept apart from "committed", and "this can't be told" kept apart from "no". Others who began with git's words had to begin again: moon is on its second.
2. **Most of its questions have a plain answer in both.** Five don't, and each is git's way of working taken for everybody's:
   - looking changes nothing;
   - a folder is usually on a branch;
   - a branch has one head;
   - a conflict is a merge that has stopped;
   - a repo is known by its first commit.
3. **None needs a new method.** Four are words in the contract, and one is backlog item 400's. They're under "My notes", 1 to 5.
4. **No second system is to be added** (devalbo). What the three have in common says what the interface supports, and what git gives us today is its limit: the rule, and each question by it, is under "What the interface supports".

## Fossil

Written by D. Richard Hipp for SQLite's own development. One program and one SQLite file for each repo; it's a check-in where git has a commit.

| What it has                                                                                                                                               | How it differs from git                                                                                   | For dalbo                                                                                        |
| --------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| **More than files:** tickets, wiki, technical notes, forum and chat, in the same repo as the code                                                         | git "provides file versioning services only". A clone has the whole project's history of talk and tickets | **It's the nearest thing to what dalbo is:** the record of why, beside the code, and append-only |
| **"Remembers what you actually did"**                                                                                                                     | No rebase. `amend` doesn't replace a check-in: it adds "a correction record", and the old one stays       | The same rule as dalbo's facts                                                                   |
| **A SQLite database, open to queries,** by `fossil sql`                                                                                                   | git's is a key and value store, walked by code                                                            | A question like "what came after this check-in" is one query                                     |
| **What came after, as easily as before**                                                                                                                  | SQLite's authors give this as one of their reasons for not using git                                      | "Which landing brought this in" is that question, and dalbo asks it often                        |
| **Many folders to one repo,** from the start; the repo's file is kept outside them                                                                        | git's worktrees do it, added later                                                                        | What we do with a folder for each slice                                                          |
| **Branch names are tags that pass down to children,** and "need not be unique". Two heads by one name is a fork: warned of, and allowed by `--allow-fork` | A git branch is one pointer                                                                               | `headOf` may have two answers (note 3)                                                           |
| **No staging area**                                                                                                                                       |                                                                                                           | The contract has none either                                                                     |
| **A project code,** which must match for two repos to sync, and which a clone is given                                                                    | git has no such thing                                                                                     | The shape `whichRepo` wants (note 5)                                                             |
| **Autosync,** on by default: it pulls before a check-in and pushes after                                                                                  |                                                                                                           | `sharedHeadOf` would nearly always be up to date                                                 |
| **SHA-1 and SHA3-256 names in one repo;** new check-ins get SHA3-256                                                                                      | git: SHA-1, or SHA-256 for a whole repo                                                                   | A hash's length can't be counted on (note 7)                                                     |
| **Hooks:** `before-commit`, `commit-msg`, `after-receive` and others. Its page says the interface is "in flux"                                            | git's are settled                                                                                         |                                                                                                  |
| **A JSON API** over most of it, but "may be changed at any time"                                                                                          | git has `--porcelain`, which it promises to keep                                                          | What's printed would be read, or the database asked                                              |

**Changed files:** `fossil changes` for what a check-in would take, and `--differ` for that and new files. A new file isn't taken till it's added, as in git. **Old text:** `fossil cat FILE -r VERSION`.

## Jujutsu (`jj`)

A newer system, which can keep its commits in an ordinary git repo, so others need not know it's used. 0.48.0 came on 2026-12-03, and there's one nearly every month.

| What it has                                                                                                                                                                                      | How it differs from git                     | For dalbo                                                                                                             |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| **The folder is itself a commit, `@`.** Nearly every command first takes a snapshot of the folder into it                                                                                        | git changes nothing till `add` and `commit` | **A look writes** (note 1), and `@`'s hash changes with each edit (note 2)                                            |
| **No branch you're on.** Branches are "bookmarks", moved by hand; beside git, the repo is usually in a "detached HEAD"                                                                           | In git, commits follow the branch           | `onBranch` is null as a rule, and not as an exception (note 4)                                                        |
| **Conflicts are kept in commits.** "No commands fail because of merge conflicts"; they're settled later, or never                                                                                | git stops half way                          | There's no stopped merge to find, and a finished commit can hold a conflict (note 6)                                  |
| **A change ID** that stays the same when a commit is rewritten, beside its hash. In a git repo it's in the commit's own `change-id` header, on by default; some hosts, and `git rebase`, drop it | git has the hash alone                      | A review pinned to a hash would outlive a rebase (note 8)                                                             |
| **An operation log:** every change to the repo is one entry, with `undo`, `op restore`, and a look at the repo as it was, `--at-op`                                                              | git's reflog is for each branch by itself   | "What did that command do, and put it back"                                                                           |
| **No lock:** two commands at once both succeed, and what clashed is shown afterwards. A bookmark can then have two targets                                                                       | git locks, and the second fails             | `headOf` may have two answers (note 3). They say themselves that with git behind it, it isn't quite free of locks yet |
| **Workspaces,** several folders to one repo. Since 0.46 one can be a git worktree too                                                                                                            |                                             | As ours                                                                                                               |
| **A query language for commits,** `fork_point(x \| y)`, `first_ancestors(x)`, `diff_lines(text, files)`, and `json()` for what's printed                                                         | git has an option for each question         | It fits our questions closely                                                                                         |
| **What it hasn't:** hooks, `.gitattributes`, submodules, LFS, partial clones. A shallow clone is "kind of"                                                                                       |                                             | Our commit-message hook wouldn't run; `commit-messages` in `pnpm check` still would                                   |

**Beside git, in one folder,** is how it's usually begun: `jj git init` in a git repo gives `.jj` beside `.git`, and either program can be used. Their own advice is to look with git and change with jj.

## How these systems are used

**Which:** git, nearly everywhere. Stack Overflow last asked in 2022: git 93.9%, Subversion 5.2%, Mercurial 1.1%, of 71,379. JetBrains, 2026, asked 4,519: git 90.7%, Subversion 5.9%. The rest is mostly where git fits badly: Perforce for games and very large files, and the largest single repos, at Google and Meta, on systems of their own. **For Jujutsu I found accounts by people who use it, some of them running several agents at once, and no count.**

**Where from:** the same JetBrains survey has as many running version control from their editor as from the terminal, 66.5% each. So what the most people meet is a program that's put a system behind an interface, as slice-066 does.

**What for:** I found no good count of which commands are run. Two git developers' own shell histories, of 2007, are what I read, and they're two people: in both, looking and fetching (`log`, `show`, `diff`, `status`, `fetch`) come well before `commit` and `push`. This interface is the same: nearly all of it is questions.

**What they all do, and how they differ:**

| Job                   | git                  | Jujutsu                   | Fossil                     | Subversion, Perforce  |
| --------------------- | -------------------- | ------------------------- | -------------------------- | --------------------- |
| Where history is      | in every clone       | in every clone            | in every clone             | on a server           |
| Taking a version      | `add`, then `commit` | by itself, then described | `commit`                   | `commit`, `submit`    |
| Naming a line of work | a movable pointer    | a pointer, if wanted      | a tag that passes down     | a folder, or a stream |
| Naming a version      | a hash               | a hash, and a change ID   | a hash                     | a number              |
| Changing the past     | yes, by hand         | yes, and freely           | no: a correction is added  | no                    |
| A conflict            | stops the command    | is kept in the commit     | is left in the folder      | is left in the folder |
| Several folders       | worktrees            | workspaces                | from the start             | from the start        |
| Undoing a command     | the reflog           | `undo`                    | `undo`, in the folder only | little                |

Two others are worth a line. **Sapling,** Meta's, found that "the UX and scale of your version control could be separated from the repository format", and so works over git too, as Jujutsu does. **Pijul** tracks changes and not versions, so the order that independent ones are applied in doesn't matter.

## How other tools have put several behind one interface

| Tool                                                   | Behind it                                                          | What it asks                                                                                                                                                                             | Worth taking                                                                                           |
| ------------------------------------------------------ | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| **Go's own command**                                   | git, Mercurial, Subversion and Fossil                              | For a build's stamp, three things: the revision, its time, and whether anything's uncommitted. The first two may be missing; the third may not                                           | **How little is enough.** Each question has one user, and what can be left out is said                 |
| **VS Code**                                            | anything, by an extension                                          | Groups of changed files, and a file's old text. Its editor works out the lines changed itself                                                                                            | The groups are the system's to name: git has two, and another has its own                              |
| **IntelliJ**                                           | git, Mercurial and Subversion come with it, and others by a plugin | Several small providers: changes, history, who wrote a line, and so on. A system gives those it has                                                                                      | **Many small interfaces,** as in slice-066, and a system may lack one                                  |
| **moon, first**                                        | git alone                                                          | One large interface: 20 questions or so, with "local branch", "default branch" and "worktree" in it                                                                                      | It proved too git-shaped for Jujutsu                                                                   |
| **moon, second,** in its source and run by nothing yet | git and Jujutsu, to come                                           | An exact state, apart from a movable label. What's current, apart from what's recorded, "as with a Jujutsu working-copy commit". Whether history is whole: yes, no, or **can't be told** | The third answer. And an impact may be too much, and never too little: "false negatives are forbidden" |

## The interface's questions, put to each

"Yes" is that a documented command or query answers it. **Which one is by my reading, and none was run.**

| slice-066 asks                      | Jujutsu                                                                         | Fossil                                                            |
| ----------------------------------- | ------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `top`                               | yes, `jj root`                                                                  | yes, `fossil info`                                                |
| `at`                                | yes, but it's `@-`, and not `@` (note 2)                                        | yes, `fossil info`                                                |
| `atByFiles`, with nothing started   | only beside git, from git's files                                               | not without opening its database                                  |
| `onBranch`                          | null nearly always (note 4)                                                     | yes                                                               |
| `files`, `keeps`                    | yes, `jj file list`                                                             | yes, `fossil ls`, and `extras` for new ones                       |
| `changed`                           | yes, but the look writes (note 1)                                               | yes, `fossil changes --differ`                                    |
| `joining`                           | there's no such state (note 6)                                                  | yes: `fossil changes` lists what's been merged and not checked in |
| `whichRepo`                         | no identity of its own (note 5)                                                 | yes, the project code                                             |
| `isWhole`                           | not surely, in a shallow clone                                                  | yes: a clone is a full copy                                       |
| `headOf`, `sharedHeadOf`            | yes, or two (note 3)                                                            | yes, or two (note 3)                                              |
| `beenAt`, `steps`                   | yes, `first_ancestors()`                                                        | yes, by a query                                                   |
| `partedFrom`, `leftAt`              | yes, `fork_point()`                                                             | yes, by a query                                                   |
| `everHeld`                          | yes, `diff_lines()`; whether it sees what a merge itself brought is to be tried | only by reading each version of the file                          |
| `said`, `textsAt`, `filesAt`, `has` | yes                                                                             | yes                                                               |
| `hashOf`                            | git's, where git is behind it                                                   | yes, by another hash                                              |
| `Conflicts`                         | yes, but of a commit                                                            | yes, in the folder                                                |
| a slice's branch and folder         | yes, a workspace and a bookmark                                                 | yes, a second checkout                                            |
| a checkpoint of named files alone   | yes, by splitting `@`                                                           | yes, `commit` with the files named                                |
| a merge tried, with nothing changed | yes, as a commit that's then dropped: it's in the operation log                 | I found none that leaves the folder alone                         |

## What the interface supports: what they have in common, within what git gives us

devalbo, 2026-12-29T15:52:05.114Z, of this research: "no, don't add support, but use their common features to inform what the interface supports, along with the constraint of functionality we get from git today (or use that constraint to guide changes)". So git stays the only system behind it. **What follows is my way of putting that as a rule, and each question by it,** for cl-albo1's design.

1. **All three have it, git gives it today, and something of ours asks it: it's in,** in words that are true of all three.
2. **git alone has it, or has it its own way, and we use it today: it stays, in a small interface by itself,** so what's common doesn't lean on it. Nothing dalbo does is lost.
3. **The others have it and git doesn't: it's out.** The words only mustn't rule it out.
4. **All have it, and nothing of ours asks: it's out till something does.**

| By the rule                | Questions                                                                                                                                                                    | What changes                                                                                                                                                                                                                                              |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1, as it is**            | `top`, `files`, `keeps`, `changed`, `beenAt`, `partedFrom`, `leftAt`, `said`, `steps`, `textsAt`, `filesAt`, `has`; a slice's branch and folder; a checkpoint of named files | nothing                                                                                                                                                                                                                                                   |
| **1, in wider words**      | `at`; `headOf` and `sharedHeadOf`; `onBranch`                                                                                                                                | My notes 2, 3 and 4. git answers each as it does today                                                                                                                                                                                                    |
| **1, asked another way**   | `joining`                                                                                                                                                                    | What's common isn't "a merge has stopped" but "something here isn't settled yet". git answers it from the same files as now                                                                                                                               |
| **2, by itself**           | `atByFiles`, for its speed; `everHeld`; `hashOf`; trying a merge with nothing changed; `mergedByLine`                                                                        | They're beside the common ones in `WorkingFolder`, `History` and `Conflicts` today. **`History` would be cut in two:** what's common, and what only a check that reads git's depths asks, as `lists-held` does                                            |
| **1, each in its own way** | `whichRepo`                                                                                                                                                                  | Every system answers it for itself (devalbo, 2026-12-29T15:57:47.502Z: "each repo type should be able to come up with its own unique identifier and identify itself"). The interface says what an identity must be, and never how one is come by (note 5) |
| **3, out**                 | an ID that outlives a rewrite; undoing any command; a conflict kept in a commit                                                                                              | Nothing. Notes 6 and 8 say what to keep open                                                                                                                                                                                                              |
| **4, out**                 | who last changed a line; tags; a stash; a file's own history; what came after a commit                                                                                       | Nothing. The last is the likeliest to be wanted, as "which landing brought this in": git can work it out, if slowly                                                                                                                                       |

**The staging area is git's alone, and is rightly nowhere in the contract.** A checkpoint's promise to leave alone what's staged is git's package's to keep, by rule 2.

## My notes

Mine, cl-ops1's, for cl-albo1 to take or leave. **Notes 1 to 4 are words in the contract, to settle before it's approved, since other packages will rest on them.** The rest can wait.

1. **"Asking changes nothing" can't be kept by Jujutsu as it's written.** A command that looks takes a snapshot first; `--ignore-working-copy` stops that, and then what it says of the folder may be old. So `asking-changes-nothing` and a true answer from `changed` can't both be had. **I'd promise what the asker relies on:** no file, no branch and no commit that's been recorded is changed, and what a system notes of its own looking is its affair. For git it's as strict as now.
2. **`at` should say "the last commit recorded, without what's in the folder".** In git that's the only reading. In Jujutsu the folder is a commit too, and its hash is another at every edit, so a check's report would name one that's gone by the next look. moon's second interface has the same two apart.
3. **`headOf` should say what happens where there are two.** Both systems allow it: a Jujutsu bookmark moved in two places at once, and a Fossil fork. **It throws, and never picks one:** a landing that went by the wrong head is the worst answer there is.
4. **`onBranch`'s null should read as an ordinary answer.** The contract is right already; it's what callers make of it that matters. **I'd have the plan list who asks it, and what each does with null,** since beside Jujutsu every folder would give it. To find a slice from its folder, the recorded start is better than the branch's name: dalbo wrote it down.
5. **Which repo this is, each system says for itself.** devalbo, 2026-12-29T15:57:47.502Z: "each repo type should be able to come up with its own unique identifier and identify itself". So the interface asks, and says only what the answer owes: one repo, one identity, the same in each of its clones and folders, and no other repo's. **How it's come by is inside each system's package:** Fossil has its project code; git's first commit is git's own way; Jujutsu, having none, would be its package's to settle.
   - **`RepoId` is git's way today, and not anybody's:** `facts` holds it to "the first 12 hex digits of its first commit" (`stores/storeWhere.ts:20`). Fossil's code wouldn't fit. In the interface it's a name to compare and never to read; the twelve digits are git's package's to know. It names the store's folder, so what it may be made of still has to be safe as a folder's name.
   - **"Identify itself" says what kind it is too,** so two systems' identities are never the same. Nobody decides by it (see "A repo's identity, broken down"). **git's own ID stays the twelve digits it is, to the letter.**
   - **Item 400 is then git's package's alone to mend:** its first commit fails in a clone cut short, on a branch with a beginning of its own, as `records` has, and once an older history is merged in. A line in a committed file is one way. Nobody who asks would see the change.
6. **A conflict inside a finished commit is something git can't give us,** and Jujutsu can. Before Jujutsu is ever used here, a landing would need to ask "does this commit hold a conflict?". Nothing to add now, but `stopped-is-known` alone wouldn't guard it.
7. **A commit's hash and a file's shouldn't be held to 40 letters** in the interface's own words. git with SHA-256 has 64, as Fossil's new ones have. `facts` takes 40 or 64 already (`kinds/brands.ts:88`); a check's result, in `brands`, takes 40 alone (`checks/checkResult.contract.ts:28`). That one is small, and worth its own line on the backlog.
8. **An ID that outlives a rewrite is the one thing here I'd like and we haven't got.** Every sign-off names a hash, so a branch that takes `main` in needs somebody to compare the two heads, as cl-rv1 and I did for slice-070a this very day. dalbo merges and never rebases, so it's a small cost. An idea for the hand-off's slices, and not for this one.
9. **The suite of what version control owes is where all this pays.** Each guarantee is asked of whatever system there is, so Jujutsu would be held to them from its first day. **I'd run slice-028's spike against that suite,** once it's there: in a folder beside git: each row that fails is a word of git's that's still in the interface.
10. **No second system,** as devalbo has decided. What the reading is good for is the words: they cost little today, and more once other packages use them.

## A repo's identity, broken down

devalbo, 2026-12-29T16:00:16.321Z: "we can tweak/redefine IDs if it makes the design better and just backport the changes/data if it's worth it... and if we needs multiple dimensions for ID, that's OK, too... break it down". What follows is cl-ops1's suggestion.

**What there is today:** one value, `RepoId`, the first 12 hex digits of the oldest first commit reachable from what's checked out (`git.ts:141`). It's asked to do three jobs: tell one repo from another, name the store's folder, and mark every row. In the JSON store 63,193 rows have it, counted 2026-12-29, all one value. `main` has two first commits already, `a5e9d787…` of 2026-12-05 and `ca29c2d2…` of 2026-12-09, the second being where `records` began; git happens to list the older one last, and that's the one taken.

| Dimension               | The question                    | Who answers                        | Today                                            | Suggested                                                            |
| ----------------------- | ------------------------------- | ---------------------------------- | ------------------------------------------------ | -------------------------------------------------------------------- |
| **System**              | what kind of repo is it?        | each system's package              | not said                                         | **in the identity**                                                  |
| **Own ID**              | which one, among its kind?      | each system's package, its own way | the 12 digits                                    | **in the identity,** never read by anyone else                       |
| **Earlier IDs**         | what else has it been known by? | dalbo, in the store's config       | nothing                                          | **not till an ID changes;** then a list, so that no row is rewritten |
| **Computer and folder** | which copy was this run in?     | dalbo                              | `machineName` and `worktreeName`, on a run's row | as it is: **never in the identity,** which every copy shares         |
| **Name**                | what do people call it?         | the config                         | `repo.name`                                      | as it is: a label, never compared                                    |

**So the identity is two parts, the system and its own ID, and both can be read.** The rest are facts about a copy, or a label.

**Reading the system is fine; deciding by it isn't.** devalbo, 2026-12-29T16:04:40.205Z: "however, it's going to be a real code/pproccess smell if a clanker makes decisoins based aon a type determination". Then, of my taking the system out so that nobody could: devalbo, 2026-12-29T16:07:02.175Z: "no, that ID method is useful, so we shouldn't prevent it because it can be misused... we do, however, need to swiftly and mercilessly punish misuse". So it stays, and misuse fails:

| Use of the system's name                                                                              |                      |
| ----------------------------------------------------------------------------------------------------- | -------------------- |
| Showing it to a person, keeping it on a row, putting it in a log or an error                          | fine                 |
| Comparing two whole identities                                                                        | fine                 |
| Picking the system's package, in the one place dalbo is put together                                  | fine, and only there |
| `if`, `switch`, a lookup by it, or anything else that does one thing for git and another for the rest | **misuse**           |

**How misuse is caught, without waiting for a review.** devalbo, 2026-12-29T16:07:35.619Z: "this would be a great smell to detect, if we can come up with a good way to detect it other than clanker review". My suggestion is three nets, each for what the one before lets through:

1. **The compiler.** The system's name is held in an object and not as text. Tried 2026-12-29 with our TypeScript, 7.1.2, on five ways of deciding by it:

   |                                                    | Branded text | An object   |
   | -------------------------------------------------- | ------------ | ----------- |
   | `system === "git"`                                 | let by       | **refused** |
   | `switch (system)`, `case "git"`                    | let by       | **refused** |
   | a lookup, `table[system]`                          | let by       | **refused** |
   | `["git"].includes(system)`                         | let by       | **refused** |
   | taking the text out, `system.name.startsWith("g")` | let by       | let by      |

   **So a brand alone stops none of them.** The text can still be had, to be shown.

2. **A static check: a system's name written as a value,** `"git"`, `"fossil"`, outside the system's own package and the one place that picks it. That's `store-named` in slice-062e's plan (`part-rules`), for systems as for stores: one rule and one table. `"git"` is also a program's name, in `cmd` and the scrubbing of what's typed, so those have to be told apart, by the type or by the folder.
3. **A run under a made-up name.** The suite for version control runs a second time over the same git, which now calls itself something nobody has heard of, with an ID of another shape. **Whatever comes out different, but for the name where it's shown, is a decision by the type,** however it was made: by a helper, a length, a pattern. It says that there is one, and which scenario. It sees only what a scenario reaches. The stores can have the same.

The first two fail at once, in the static checks. The third belongs with the suite, which is quick, and over every scenario only in the dailies: that run took 20 m 42 s on 2026-12-29. **It hasn't been tried.**

**How common it is,** by the stores, where nothing has stopped it: 27 lines in 18 files of `packages/dalbo` compare with a store's name, 6 of them in `adapters`, by a search on 2026-12-29. Some are allowed by slice-062e, such as making and upgrading a store.

**No approved list, and nothing switches it off.** What it says is what to do: the interface is missing a question, so ask for it there. **Reviews are left with what no program sees:** a clanker's own way of working that turns on the system. Each one caught goes in the slice's retro notes, with the question that was missing.

**Backporting:**

- **The rows: not worth it.** Every one is git's, so a row with no system named is git's, which is settled once, where rows are read. Writing 63,193 rows again, in three stores, would change a record that's only added to, and tell us nothing new.
- **The store's folder: leave its name.** It's a place, and needn't be spelled as the identity is.
- **How git comes by its ID: worth changing,** by item 400, for the short clone and `records`. The answer for this repo can stay the same.

**One to decide:** a fork on GitHub has the same first commit, so it's the same repo by today's rule, and Fossil's project code is shared by copies in the same way. I'd leave it so until somebody forks a repo that uses dalbo.

## What I didn't settle

- Whether Jujutsu's answers are fast enough to ask on every run: no timing was found that I'd rely on.
- What Fossil's printed forms promise to keep. I found no promise.
- How many people use Jujutsu. JetBrains' and Stack Overflow's figures don't name it, in what I read.
- Perforce and Subversion are here from the survey pages and general knowledge, and weren't read up.

## Sources

All read 2026-12-29.

- **Fossil:** [Fossil versus git](https://fossil-scm.org/home/doc/trunk/www/fossil-v-git.wiki); [for git users](https://fossil-scm.org/home/doc/trunk/www/gitusers.md); [branching, forking, merging](https://fossil-scm.org/home/doc/trunk/www/branching.wiki); [its design](https://fossil-scm.org/home/doc/trunk/www/tech_overview.wiki); [its file format](https://fossil-scm.org/home/doc/trunk/www/fileformat.wiki); [the sync protocol](https://fossil-scm.org/home/doc/trunk/www/sync.wiki); [hashes](https://fossil-scm.org/home/doc/trunk/www/hashpolicy.wiki); [hooks](https://fossil-scm.org/home/doc/trunk/www/hooks.md); [the JSON API](https://fossil-scm.org/home/doc/trunk/www/json-api/index.md); help for [`changes`](https://fossil-scm.org/home/help/changes), [`info`](https://fossil-scm.org/home/help/info), [`ls`](https://fossil-scm.org/home/help/ls), [`cat`](https://fossil-scm.org/home/help/cat) and [`sql`](https://fossil-scm.org/home/help/sql).
- **SQLite:** [why it doesn't use git](https://sqlite.org/whynotgit.html).
- **Jujutsu:** [with git](https://github.com/jj-vcs/jj/blob/main/docs/git-compatibility.md); [compared with git](https://github.com/jj-vcs/jj/blob/main/docs/git-comparison.md); [the working copy](https://github.com/jj-vcs/jj/blob/main/docs/working-copy.md); [the operation log](https://github.com/jj-vcs/jj/blob/main/docs/operation-log.md); [conflicts](https://github.com/jj-vcs/jj/blob/main/docs/conflicts.md); [concurrency](https://github.com/jj-vcs/jj/blob/main/docs/technical/concurrency.md); [bookmarks](https://github.com/jj-vcs/jj/blob/main/docs/bookmarks.md); [revsets](https://github.com/jj-vcs/jj/blob/main/docs/revsets.md); [templates](https://github.com/jj-vcs/jj/blob/main/docs/templates.md); [its commands](https://docs.jj-vcs.dev/latest/cli-reference/); [what changed in each version](https://github.com/jj-vcs/jj/blob/main/CHANGELOG.md).
- **Others:** [Sapling](https://sapling-scm.com/docs/introduction/); [Pijul](https://pijul.org/manual/why_pijul.html).
- **Interfaces:** [Go's `vcs.go`](https://github.com/golang/go/blob/master/src/cmd/go/internal/vcs/vcs.go); [VS Code](https://code.visualstudio.com/api/extension-guides/scm-provider); [IntelliJ](https://github.com/JetBrains/intellij-sdk-docs/blob/main/topics/reference_guide/vcs_integration_for_plugins.md); [moon's first](https://github.com/moonrepo/moon/blob/master/crates/vcs/src/vcs.rs) and [second](https://github.com/moonrepo/moon/pull/2650).
- **Use:** [JetBrains, 2026](https://blog.jetbrains.com/teamcity/2026/11/top-version-control-tools/); [Stack Overflow on its survey](https://stackoverflow.blog/2023/01/09/beyond-git-the-other-version-control-systems-developers-use), its figures by a search's summary and not from the survey's page; two shell histories, 2007, [one](https://public-inbox.org/git/Pine.LNX.4.64.0710221428390.25221@racer.site/) and [the other](https://public-inbox.org/git/20071023221358.GB729@steel.home/).
