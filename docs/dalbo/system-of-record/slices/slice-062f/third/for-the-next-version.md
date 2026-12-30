# slice-062h: each place that went by a store's name, and what answers it

By cl-albo1. **Approved, and in the plan and its contract** (devalbo, 2026-12-30T01:25:19.401Z: "yes", ask 300).

- **2026-12-29, software principle 21, from cl-rp1/978:** `facts migrate` decides by a store's name in three places, `packages/dalbo/src/cli/migrateCli.ts:117`, `:140` and `:147`: whether a backup has secrets, in two, and whether to say the migrations added or the authors, in the third. The approved plan keeps what they print, and has no question for either. **It was first answered with two fields on every store, `backupHolds` and `saidOfUp`;** read by cl-vk7/953 and cl-rp1/999, that became what's below. One line printed changes, said below.
- **`StoreOfFolder`, at the end of [wholeStore.contract.ts](wholeStore.contract.ts):** each store of a folder by itself, with what it can do. The rest of that file is the approved contract. Whoever goes over the stores one by one is given these.

  | What was found                                                                                                                        | What answers it                                                                             |
  | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
  | the stores together have no one answer (cl-vk7/953#1, cl-rp1/999#4)                                                                   | they aren't one of these: each store has its own                                            |
  | `standing.ts:50`, whether a store's own list is read; `init.ts:101` and `:174` (cl-vk7/953#2)                                         | `list`, or null                                                                             |
  | `backup.ts:182`, which store is copied, and `:183`, the relay's folder with Evolu's                                                   | `backup`, or null                                                                           |
  | `migrateCli.ts:117` and `:140`, whether a backup has secrets (cl-rp1/978)                                                             | `backup.holds`: with the copying, so a store that's never copied can't say it (both)        |
  | `migrateCli.ts:147`, migrations or authors                                                                                            | `copiedBy`, which slice-062e has already, so `saidOfUp` goes and `broughtUp` stays as it is |
  | `gaps.ts:70` and `between.ts:101`, whose a row is to copy                                                                             | `copiedBy` too                                                                              |
  | `refusals.ts:69` and `:243`, which file a store is (cl-rp1/999#1); `initCli.ts:35`, the JSON store's root                             | `keptAt`                                                                                    |
  | `make.ts:45` and `bringUp.ts:22`, which keeping                                                                                       | `keeping`: `facts migrate` is given those that know the retired tables                      |
  | `rewrittenPages.ts:25`, whose pages are made again, and `import.ts:122`, filled under a hold of its own (cl-vk7/954#1, cl-rp1/1004#2) | `pages`, or null                                                                            |
  | `verdictRefused.ts:51` and `refusals.ts:130`, SQLite's `-wal` and `-shm` (cl-vk7/954#2)                                               | `keptAt`'s `beside`                                                                         |
  | `verdictRefused.ts:29`, whose backups are looked for; `refusals.ts:165`, that a lost store's secrets went with it (cl-vk7/954)        | `backup`, and `backup.holds`                                                                |
  | `broughtUpBy.ts:16`; `refusals.ts:143`; `export.ts:166` (cl-rp1/1004#3)                                                               | `copiedBy`; `keptAt`; `keeping.everyRow`                                                    |
  | `refusals.ts`, `logUnreadable`, which store a bad line is from (cl-rp1/1004#1)                                                        | `LineUnreadable` says its `store`, as the other errors do: `wholeStore.needs.patch`         |
  | `factsCli.ts:28`, a sentence for each store on why it won't take a row with no author (cl-vk7/954#3)                                  | **one sentence for every store, so no field: the one line printed that changes**            |

- **That line,** `rowLabelled 14a… isn't in sqlite, and has no author, so SQLite won't take it as anyone's`, becomes `…isn't in sqlite, and has no author, so it won't take it as anyone's`. The store is named in it already.
- **Tests of it:** a store under a made-up name whose backups hold secrets is told of as Evolu's are; and one kept by author, with no author yet, says `for no author yet` (cl-rp1/999).
