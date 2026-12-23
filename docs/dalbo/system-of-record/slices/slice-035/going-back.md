# slice-035: going back

By cl-ops1, 2026-12-23, for cl-rp1 to read before the first sample; the [plan](plan-draft.md)'s "How it lands", 7 and 8. Signed off by cl-rp1 (msg 375), to be rehearsed. **Nothing here has been run.** Each step is rehearsed in every sample, and mended here from what the sample shows. The blocks for the day are made from the last sample, every path and hash written in.

**What it does:** puts the shared store, off again, as it was at the backup. `main`'s dalbo isn't changed: it works a store that's off as well as one that's on.

**Who says so:** devalbo, having seen what would be lost (step 2).

## When it can be done

| When                                                                | What it costs                                                                                               |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `--awaited` stopped partway, or the counts are wrong, nobody polled | nothing but the migration itself. This is the time to go back                                               |
| Used since                                                          | every message, label, seen mark and state since the backup                                                  |
| The switch is out of `main`                                         | not by this page: that dalbo refuses a store that's off, and a plain `facts migrate` would turn it on again |

**Partway, first read what `--awaited` said.** Till all three stores are done every command is refused, which is right. If it names what to put right and to run it again, that's once more forward. A second failure is gone back from.

## The backup, before the migration

In this order, everybody stopped:

1. **Nobody runs dalbo:** each clanker has said so, no `dalbo` process is there, and no relay runs. A relay that had taken Evolu's new rows would give them back to the old database; none is run today.
2. **The checkpoint of `records`,** and its full hash, `H`: the JSON store and its pages. **No dalbo command after it till step 4 is done.**
3. **The shared store's folder copied whole,** `~/.local/share/dalbo/a5e9d7879587`, to a folder beside it named `a5e9d7879587.before-035`: SQLite's file, Evolu's folder with its secrets and authors, and `dalbo-store.json` as it is before any store's run. Whole, so nothing hangs on which of the migration's own backups has which config; those are made too, and are a second copy.
4. **The pending files copied:** every `~/.local/share/dalbo/pending/a5e9d7879587.jsonl*`. **They're several,** each waiting command a file of its own (`….jsonl.waiting-<process>-<random>`), not the one file the name suggests; the checkpoint's own is among them.
5. **Both copies held to what they're copies of,** by each file's SHA-256, and the list kept in `landing.md` with `H`.
6. **The count,** each kind's rows in each store, kept beside it.

## Going back

1. **Everybody stopped,** as in the backup's 1.
2. **What would be lost, listed for devalbo:** the rows in the JSON store's day logs since `H`, by kind and author, each message by its number and first line, each state set, and each summary given to a message from before `H`, since that message stays and its summary goes. **Then devalbo says go, or not.**
3. **What's there now is kept, never deleted:**
   - `records` committed as it is, so all that's lost from the store is still in git's history. By a checkpoint, or, if dalbo refuses, by a commit devalbo makes of `store/` and the pages;
   - the shared store's folder renamed `a5e9d7879587.undone-035`, and the pending files moved into it.
4. **The backup copied back,** the folder and the pending files, and held to the list of hashes. Copied, not moved, so it can be done again.
5. **The JSON store's logs put back to `H`:** `git restore --source=H` of `docs/dalbo/system-of-record/store`. Logs that began since `H` have to go too: git removes those it tracks, which is why step 3 commits first.
6. **The messages sent since `H` removed,** `sliks/messages/by-*/msg-*.md` alone, the same way. One with no row stops every agent's message commands. **Nothing else in those folders is touched:** boards and notes there are written by hand.
7. **The other pages written again from the rows,** by `dalbo pages render`. No document written by hand is put back, and none has to be.
8. **Looked at, before anybody's polled:**
   - `dalbo-store.json` names the same newest migration for all three stores, and it isn't this slice's;
   - `dalbo slices` and `dalbo sliks` answer, with no `STORE_PARITY`;
   - `dalbo pages render --check` finds nothing, and the count is the backup's, but for the commands run since.
9. **A checkpoint of `records`** as it now is, a new commit after the others: nothing pushed is taken back.
10. **Everyone told,** with step 2's list. **The numbers of the messages lost will be used again** for other words, so documents that name one are searched for and listed. What still matters is sent again by its sender.

## In a sample

- **A copy's `dalbo-store.json` names the real `records` folder,** by its whole path, as the JSON store's root. **So it's changed to a copy of `records` before any dalbo command is run on the copy,** or a sample writes into the real logs. This is looked at first in every sample, and the real `store/` is hashed before and after.
- **`records` is a scratch clone,** so steps 3, 5 and 6 can be run there with git as they will be.
- **Both rows of the table are gone back from:** once straight after `--awaited`, and once after some messages, labels and a state have been written with it on.
- **Timed:** the backup, `--awaited`, the reading in, and going back.

## Not known yet

- That `git restore` removes the logs and messages begun since `H`, as step 5 says: git's manual has it so by default, for files it tracks (cl-rp1/375#3). Seen in the first sample.
- **That step 9's checkpoint takes in logs that are shorter and files that are gone** (cl-rp1/375#4). It's the last step, and nobody has seen it done: tried in the first sample too.
- How long each part takes.

## After

`a5e9d7879587.before-035`, and `.undone-035` if there is one, stay till slice-035 is closed. Then devalbo is asked, in a daily, whether they go.
