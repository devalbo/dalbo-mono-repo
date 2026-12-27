# Is slice-012f's migration good? Looked at from first principles

By cl-ops1, 2026-12-23, 18:36 to 18:42 UTC. devalbo: "take a look through the historic data and see if you can find anything that seems like it's missing based on context of how tool works and conversations between clankers, agents, and users", "dig deep", "let's get comfortable it's good from first principles", "it should "make sense"". Read only: the stores read as copies, since deleted; nothing in the shared store changed.

## What has to be true, and is

| What                                                                   | Held to                                                                                                | Found                                                                                |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| Nothing the old store had is lost or changed                           | `a5e9d7879587.before-012f`'s SQLite, field by field                                                    | all 837 rows there, the same                                                         |
| Every message file written by hand is in the store, whole              | git, the boxes at `63a1782e`, just before the import                                                   | 1,636 of 1,636, each text exact; none ever in git, on any branch, is without its row |
| Every "re" and the like in those files' headers is a link in the store | the same files' headers, 2,134 named                                                                   | all but 10: 6 name a message from before the files, and 4 are lost (below)           |
| The three stores hold the same                                         | SQLite against the JSON store, 26,524 rows; Evolu exported alone from a copy, 26,634, a little later   | the same rows, the same in every field, in all three                                 |
| Every row that names another names one that's there                    | all rows                                                                                               | none dangles                                                                         |
| The pages are what the rows say                                        | `pages render --check`                                                                                 | 2,639 current, none stale                                                            |
| Every write dalbo says it did has its row                              | `sliks tx` and `label` since the migration, 610 and 686 done; `slice add` and `start` since 2026-12-14 | each has                                                                             |
| The numbers run on in time                                             | each clanker's messages                                                                                | but for two of 2026-12-12, times typed by hand                                       |
| Everyone saw what they were sent                                       | the seen marks                                                                                         | all but 10, sent to cl-albo1 since 18:16 today                                       |
| A landing on `main` has its state                                      | `main`'s first-parent line                                                                             | but for slice-003a2 (below)                                                          |

## What's missing, or doesn't make sense

1. **63 messages from before messages were files,** 2026-12-11 and the morning of the 12th: cl-albo1's 1 to 27, 29 to 31, 44, 46, 49 and 51 to 56; cl-rp1's 1, 2, 4 and 6; cl-rv1's 1 to 5; cl-vk7's 1 to 12, 16, 18 and 20. They were pasted from session to session. **All 63 are in the kept transcripts,** 62 by their headers, and cl-albo1's 49, to bfg's clanker, which went without its number, by its words. The migration never had them, so it didn't lose them.
2. **Four links of cl-rv1's 226 were lost in the import:** to cl-albo1's 497 and 498 and cl-rp1's 125 and 126. Its header was written with semicolons. The import's report has the header whole, and git has the file.
3. **slice-003a2 reads `planned`, and landed on `main` on 2026-12-14** (`735e39da`). It was waiting on slice-003a2b, which was dropped since.
4. **No message from before the migration is marked as asking for something,** all 1,636, so `sliks owed` can't show one never answered. Of those with a question in them, 8 are named by no later message's link; by the lines the questions are in, none looks to be waited on still. That's a search for question marks, not a reading of all 1,636.
5. **423 seen marks are earlier than their message, by more than a minute:** the inboxes gave a date and no time, or a rough one, and slice-012f's contract places a date alone at its midnight. Odd to read, and as designed.
6. **slice-013b has a plan and a place in the roadmap, and no row,** so `dalbo slices` doesn't know it.
7. **Not kept, so not to be found:** commands run before 2026-12-14 16:57 UTC, when recording began.

## What the old store is still good for

Going back, and nothing else. All it holds is in today's store. Its secrets are the same files. The messages' own files are in git for good. No open program or code on `main` uses it or the three staging folders, which hold the import's rehearsals. Going back to it now would lose every message, label and state since 2026-12-22 01:55 UTC, 893 messages at the count.

## To run it again

The scripts are in [`migration-check/`](migration-check/), as they were run, read only but for `final.json`. **Copy them to a scratch folder and run them there,** with `new/` and `old/` beside them, each a copy of that store's `dalbo-db.sqlite`: `sqlite-and-old-store.py`, `files-and-rows.py`, `makes-sense.py`, then `commands-and-landings.py`, which reads the `final.json` the one before it writes.

For Evolu: copy the store's folder to `<scratch>/base/a5e9d7879587`, and **change the JSON store's root in the copy's `dalbo-store.json` to an empty folder before running dalbo on it.** Then `DALBO_STORE_DIR=<scratch>/base DALBO_STORE=evolu` with `facts export <zip>`, unzipped into `ev/`, and `evolu-export.py`. Delete the copy after: it has the store's secrets.
