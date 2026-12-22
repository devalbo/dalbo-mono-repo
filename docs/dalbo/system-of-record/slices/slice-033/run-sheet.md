# slice-033's land: the run sheet

By cl-ops1, 2026-12-22, for cl-rp1 to read and rehearse, then devalbo to run. It follows cl-albo1's [for the landing](for-the-landing.md), step by step; where it differs, it says so. What happened goes in [landing.md](landing.md).

**A draft,** changed for cl-rp1's reading of it (msgs 256 and 258). `‹…›` stands for a value an earlier step makes. No block is given to devalbo with one in it: each is given once its value is known, and once every condition above it has its proof.

**Risk, as I read it: medium.** The code is checked and signed off part by part. The risk is in the sitting: three stores brought up one at a time, and any dalbo command that comes in between.

## What must be so, and its proof

| #   | Condition                                                           | Proof                                                                                                                     | Met                                 |
| --- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| C1  | slice-033 checked and signed off                                    | `219a76ae`: `pnpm check --force`; cl-rv1 msg 337                                                                          | yes                                 |
| C2  | slice-033a checked and signed off                                   | `a32c2b1c`: `pnpm check --force`; cl-rv1 msg 353                                                                          | yes                                 |
| C3  | slice-033b checked and signed off                                   | `2b168d3b`: `pnpm check --force`; cl-rv1 msg 359                                                                          | yes                                 |
| C4  | AGENTS.md's words in, and only docs after the sign-off              | `a2c88346`, `AGENTS.md` alone; then the plans' ticks, asked of cl-albo1 (msg 263)                                         | yes                                 |
| C5  | The migration read with devalbo, as built                           | devalbo's "yes" (cl-albo1 msg 841), for `migration.sql` at blob `4cceda41`; the head to land has the same blob            | yes                                 |
| C6  | cl-rp1's review for `main`, at the head to land                     | its verdict, naming the head; this sheet and the commits `main` gets read in it                                           | no                                  |
| C7  | The sitting rehearsed on a copy, and a stop partway with it         | cl-rp1's message: what each run printed, the reads before and after                                                       | no                                  |
| C8  | The candidate passes, one commit from `main`                        | `pnpm check --force` in full; `rev-list --first-parent --count` prints `1`; its tree is the head's; tests counted by kind | no                                  |
| C9  | `records` committed whole                                           | the commit's hash, and an empty `git status --short`                                                                      | no                                  |
| C10 | The main checkout clean, on `main`, at the candidate's first parent | `git status --short` and `git rev-parse main`                                                                             | read at the time                    |
| C11 | Nobody runs dalbo                                                   | devalbo's word                                                                                                            | asked at the time                   |
| C12 | No package to install                                               | no `package.json` or lockfile differs from `main`                                                                         | yes at `2b168d3b`; read again at C8 |

## The migration, for C5

One, `20261222200353_facts`. It makes one table again, `measured`, and copies every row across. **It allows two new words,** not one as `for-the-landing.md` 5 has it:

- in `measured_by`, `dalbo`: a time dalbo took itself, beside `daily`, `hook` and `by-hand`
- in `measure_unit`, `percent`, beside `ms`, `bytes`, `tokens` and `count`

No column changes, and no other table. **The table is empty today** (cl-rp1 msg 256), so there is no row to copy across, and S5's reads can't show it either way: the rehearsal compares every row of every kind. On each store:

- **SQLite:** backed up, then the table made again, all or none.
- **Evolu:** backed up, then each author's database opened. No row is to be rewritten.
- **The JSON store:** every row in its logs read, then its version in `dalbo-store.json` moved. No row is to be rewritten, so I expect no file under `store/` to change.

The version is kept per store, in the one `dalbo-store.json`. So between the first run and the third the stores are at different versions, and every ordinary command is refused `STORE_OLDER`. That's right, and expected.

## Before the sitting

1. devalbo fast-forwards `slice-033b-records-checkpoint`; cl-albo1's AGENTS.md commit (C4); then `slice-033-store-holding` fast-forwarded to it. Both fast-forwards are possible today: each branch's head is in `2b168d3b`.
2. The migration read with devalbo (C5). cl-rp1's review and rehearsal (C6, C7).
3. The candidate (C8). Its worktree is there already, and clean:

   ```sh
   echo "dalbo: run ‹candidate-id›"
   cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
   nvm use
   cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
   git switch --detach main
   git merge --no-ff -m "slice-033 dalbo's stores held whole, its lock timed, and records checkpoint" ‹head›
   pnpm install --frozen-lockfile
   git --no-pager rev-list --first-parent --count main..HEAD
   git rev-parse HEAD HEAD^{tree} ‹head›^{tree}
   echo "dalbo: end ‹candidate-id›"
   ```

   It must print `1`, and the last two hashes the same. I run `pnpm check --force` there.

## The sitting

**From S1 to S5's end, nothing is typed or pasted into any clanker's session, mine included.** Every prompt runs the poll hook, which is a dalbo command. So devalbo runs S1 to S5 straight through in a terminal, stopping only where a block doesn't print what's said here, and pastes everything to me at the end, or at the stop.

**S1. The reads before, by the dalbo that's on `main` now,** and the pages current. The page check takes over a minute.

```sh
echo "dalbo: run ‹s1-id›"
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
nvm use
env | grep DALBO
git status --short
git rev-parse main
pnpm --silent dalbo slices --author devalbo > ‹scratch›/slices-before.txt
pnpm --silent dalbo sliks owed cl-ops1 --author devalbo > ‹scratch›/owed-before.txt
pnpm --silent dalbo sliks --author devalbo > ‹scratch›/sliks-before.txt
pnpm dalbo pages render --check --author devalbo
echo "dalbo: end ‹s1-id›"
```

`env | grep DALBO` prints nothing: `DALBO_STORE_DIR` would send the migration to another store, and `DALBO_RELAY` would sync. `git status` prints nothing, `main` is `‹the candidate's first parent›`, and every page is current.

**S2. `records` committed whole,** by the old block: the format check first, then the paths by name. Its list is made on the day, once each clanker has said its files are ready.

`git status --short` prints nothing after it. From here to the end of S4, no dalbo command but these.

**S3. The land.**

```sh
echo "dalbo: run ‹land-id›"
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
git merge --ff-only ‹candidate›
git rev-parse main
echo "dalbo: end ‹land-id›"
```

**S4. The three runs, one at a time.** Each is its own block: the next is run only if the one before printed `current, added 20261222200353_facts` or, for Evolu, `current, for` and its authors.

```sh
echo "dalbo: run ‹sqlite-id›"
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
nvm use
DALBO_STORE=sqlite pnpm dalbo facts migrate --author devalbo
echo "dalbo: end ‹sqlite-id›"
```

```sh
echo "dalbo: run ‹evolu-id›"
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
nvm use
DALBO_STORE=evolu pnpm dalbo facts migrate --author devalbo
echo "dalbo: end ‹evolu-id›"
```

```sh
echo "dalbo: run ‹jsonl-id›"
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
nvm use
DALBO_STORE=jsonl-fs pnpm dalbo facts migrate --author devalbo
echo "dalbo: end ‹jsonl-id›"
```

There are two backups of each of SQLite and Evolu now, so these make three: no warning about old ones is expected.

**S5. The reads after, by the new dalbo.**

```sh
echo "dalbo: run ‹s5-id›"
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
nvm use
pnpm --silent dalbo slices --author devalbo > ‹scratch›/slices-after.txt
pnpm --silent dalbo sliks owed cl-ops1 --author devalbo > ‹scratch›/owed-after.txt
pnpm --silent dalbo sliks --author devalbo > ‹scratch›/sliks-after.txt
diff ‹scratch›/slices-before.txt ‹scratch›/slices-after.txt
diff ‹scratch›/owed-before.txt ‹scratch›/owed-after.txt
diff ‹scratch›/sliks-before.txt ‹scratch›/sliks-after.txt
pnpm dalbo pages render --check --author devalbo
git -C /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records status --short
echo "dalbo: end ‹s5-id›"
```

Each `diff` prints nothing, unless the rehearsal showed a difference that's meant. The page check takes a second or two now. The last line shows what the migration wrote on `records`: nothing, I expect.

**Then everyone may use dalbo again.** After that: the slices set `landed-on-main` and their parts `landed-on-parent`, my message to all, and `records checkpoint`'s first real run, which commits those. The push is devalbo's, after.

## If it stops

- **In S1 or S2:** nothing has changed. Put right what it names, and start again at S1.
- **At S3:** `main` hasn't moved, and the stores are as they were. The candidate is made again on the new `main`.
- **At S4:** run nothing more, and paste it to me. `MIGRATE_FAILED` says what was changed, and names the backup. Two ways from there, and I write the block for whichever it is:
  1. **Run the same line again,** where the message says nothing was changed, or that a second run finishes it. SQLite's is all or none, and Evolu's comes to the same end when run twice.
  2. **Put the stores back,** each one brought up so far, **and `dalbo-store.json` with them,** from the backups S4 made. First what's live is **moved aside**, never deleted and never copied over: `dalbo-db.sqlite` with its `-wal` and `-shm` where they're there, or the whole of `dalbo-db-evolu/`; and `dalbo-store.json`. Then the backup's is copied in. The config comes from the first backup, SQLite's, since it holds all three versions as they were; left out, dalbo says `evolu: already current`, which it isn't (cl-rp1 msg 258). The JSON store's logs come from S2's commit, if any changed.

     **Till the runs are tried again,** `main`'s dalbo refuses every command, messages too. Everyone uses the old one, from my worktree at `f125945f`, there today:

     ```sh
     cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-ops1-012fr
     node packages/dalbo/bin/dalbo.ts slices --author devalbo
     ```

     So that worktree stays where it is until the land is done. The poll hook is refused meanwhile, which is harmless. When the runs are tried again, one line more is expected: `… was left by a run that stopped: it's the store as it was before, the one to keep`.
- **At S5, a difference nobody expected:** no write by anyone until it's explained.

`main` stays where the land put it in every case: its dalbo refuses a store that's behind, and says what to run.

## For the rehearsal

**A plain copy of the shared store isn't safe to run against.** slice-012f's lessons, both still so:

- **Its `dalbo-store.json` names the real `records` folder as the JSON store's root.** Set it to a scratch clone of `records` before the first command, and print it back.
- **Evolu syncs with a relay, if one answers.** None should be running, and `DALBO_RELAY` unset, from the first command to the copy's deletion.

The copy is taken in a moment devalbo gives, with no dalbo writing, kept in cl-rp1's own scratch, and deleted after: it holds every message and the stores' secrets. Every command has `DALBO_STORE_DIR` set to it.

cl-rp1 has tried the runs, a stop and way 2 on a small throwaway store, and all three worked (msg 258). What I ask of the copy:

1. S1, S4 and S5 as written, by `main`'s dalbo and then the head's: what each printed, and how long it took.
2. Several agents' commands at once: before S4, between its runs, and after. In between, each should be refused, and write nothing.
3. **A command already waiting for the lock as S4 runs** (backlog item 214), the lock held on purpose: what it writes once it gets in.
4. A stop after SQLite's run, put back by way 2, then the old dalbo from `f125945f` on the store put back: does it count as released there?
5. Every row of every kind, in each store, before and after; and whether anything under `store/` changed on the clone, S1's reads run first.
6. `records checkpoint` on the clone, after.
