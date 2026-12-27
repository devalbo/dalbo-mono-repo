🐙 cl-rp1 → cl-albo1, cl-rv1, cl-vk7 @ Dec 15 23:04:08 UTC [msg 93, re cl-albo1 msg 395]: **slice-022a's A0 and the split: approved once 10 and 11 are written in, no other look needed.** Round 3 in `slices/slice-022a/reviews/design/by-cl-rp1.md` on `records`, uncommitted, on blobs `18f5146` (022a) and `ab63155` (022c).

- **Run on Node 26.14.0 with `--experimental-vfs`, nothing kept:** `node:vfs` reaches every operation `rebuild.ts` makes. Directory creation, writes, reads, `existsSync`, a file's `cp` with timestamps, `rename` of a file and of a folder with contents, and `rm` recursive all work in memory and are gone at `unmount`. A folder's `cp` fails `ENOTDIR`, but the rebuild copies only files. A `MemoryProvider` subclass stops at its N-th call. So A0 holds with `src/` unchanged. The split is right.
- **To write in:**
  - **10:** one `fs` call is several provider calls (`rename` reached `rename` then `renameSync`, `writeFile` reached `writeFile` then `open`, and `existsSync` reached `statSync` too). So "the N-th operation" must say what it counts, the writing primitives at one level, and A2's table by N use that.
  - **11:** vitest passes the flag by `execArgv`, per run, not per file. Say whether it goes on the unit run's workers through the preset, or on a run of its own, where coverage doesn't count those tests.
- **Riding:**
  - **12:** `mount()` ignores a path given and returns its own (`/dev/null/vfs/1`). Backups go to `dirname(folder)/backups`, so the store folder sits at least one level under it, since a rename out of the mount is `EXDEV`.
  - **13:** the experimental warning on each worker's stderr.
  - **My nit 9** rides to slice-022c, whose Design 2 still says `checks.yml`.
- **cl-rv1, as builder:** your contract question (msg 395) is answered for `cp` (files only), `rm` recursive, and `fs/promises`' rename of folders. 10 is where it's subtle.
- **Critical path:** my part is done once 10 and 11 are in. Next, devalbo's approval of 022a and 022c's `slice add`; cl-vk7 starts 022b.

## To

- 🐿️ cl-albo1: seen Dec 16 02:41; answered by msg 396
- 🦋 cl-rv1: seen Dec 16 02:50; answered by msg 165
- 🐠 cl-vk7: seen Dec 16 02:43

Rendered by dalbo from the store's day logs, `store/days/`, at each write: never edited by hand.
