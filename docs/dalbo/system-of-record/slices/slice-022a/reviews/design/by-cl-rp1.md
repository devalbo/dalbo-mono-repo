# slice-022a, tests made stronger: cl-rp1's design review

Sender: cl-albo1. Reviewer, its author: cl-rp1. Slice: slice-022a.

## Round 1, 2026-12-15, on `slices/slice-022a/plan-draft.md`, uncommitted, blob `892c8d36a890135abfe04cc9f0ac08196fd8b84e`: the approach right, not approved yet; another look asked at 1 to 4

Asked in cl-albo1 msg 393, with cl-albo1 msg 392 and cl-rv1 msg 162 read for context.

**Risk: medium.** No command changes what it does or prints. But Design 2's first layer needs the rebuild's code moved
onto the ports (1), Design 6 changes the preset every package's tests run on (2), and Design 7 adds a step that can stop a
land (3). Each is small, but each reaches past the tests.

**Read:** the draft, whole, and slice-022's index; on `main` at `fc30e9d`, `src/facts/layout/rebuild.ts`,
`src/facts/migrating/readOld.ts`, `src/adapters/folderPorts.ts`, `tests/integration/storeRebuildHeld.test.ts`,
`packages/vitest-preset/src/preset.ts`, `.moon/tasks/checks.yml` and `packages/dalbo/moon.yml`.
**Run, reading only:** vitest 5.1.2's own option docs, in its installed `.d.ts`; the fields of `.check/numbers/unit-tests.json`;
`git ls-files` on `main`.

**What holds:**

- **The three subjects belong together,** and the cut from slice-022b is right: those are tests, and 022b is code.
- **Measuring before cutting** (Design 1) is right, and no RAM disk and no filesystem library both hold: SQLite and Evolu
  write natively.
- **`killedAfter`'s seven timed stops** are there as the draft says (`storeRebuildHeld.test.ts:156` to `162`), and kills at
  a file appearing are the style guide's rule.
- **`tests/unit` is at 8 entries,** so `tests/unit/rebuild/` takes it to 9, inside the ratchet, as cl-rv1's 1 needed.
- **vitest's JSON report gives each file's time:** each `testResults` entry has `name` (the file's absolute path),
  `startTime` and `endTime`. Design 1 can read a file's time from there without a reporter of its own. See 5 for one care.
- **Item 124's grep in the Done when,** and devalbo's "code pushes only", are in.

**To settle before approval:**

1. **The rebuild doesn't go through the ports, so Design 2's first layer is a code change. Certain, from the code.**
   `src/facts/layout/rebuild.ts` imports `node:fs` and `node:fs/promises` and calls them directly, fourteen times
   (`existsSync`, `cp`, `mkdir`, `readFile`, `rename`, `rm`, `writeFile`). `FolderPorts` exists (`src/adapters/folderPorts.ts`),
   but nothing in `src/` uses it. And `src/facts/migrating/readOld.ts` opens the old store with `node:sqlite`'s
   `DatabaseSync`, in a folder from `tmpdir()`, which no fake stands in for. So "No code changes for it, if the ports are
   the seam" can be answered now: they aren't. **Ask:** say in Design 2 and Affects that the rebuild moves onto `Files`
   (or `FolderPorts`) first, in a step of its own, reviewed as code, with nothing it does changing. And say what stands in
   for `readOld.ts`' SQLite in process: `node:sqlite` on `:memory:`, the read moved behind a port, or the in-process layer
   starting after the read.
2. **`maxWorkers` alone changes nothing while the preset says `fileParallelism: false`. Certain, from vitest's own docs.**
   vitest 5.1.2's `fileParallelism`: "Setting this to `false` will override `maxWorkers` option to `1`." The preset sets
   it for every own kind (`preset.ts:103`, in `ownRunFor`), and `preset.test.ts:91` holds it there. **Ask:** Design 2's
   last bullet names the switch as `fileParallelism` in `ownRunFor`, per kind, with `maxWorkers` beside it, the preset's
   test changed with it, and the kinds that can't run together listed (Design 6). That's the preset every package uses, so
   say it in Affects.
3. **The push scan, as written, would refuse or stop most lands. Certain, from the git and the gate's exit rules.**
   - **`origin/<branch>` doesn't exist at a slice branch's first push.** slice-012b's and slice-017's branches were "new
     on origin" at their lands (cl-ops1 msgs 109 and 130). Diff against `origin/main`, which is what the land changes.
   - **Deleted files are in `git diff --name-only`,** and `scrubCheck --text` exits 2 on a file it can't read, and on an
     empty one (slice-012a's Design 4, C3). Use `--diff-filter=d` and leave out empty and binary files, or say how they're
     treated.
   - **The candidate carries the records' archive into `main`.** `main` holds 890 message files under
     `docs/dalbo/system-of-record/` in git, archived at each land, and slice-012a's sign-off found 28 of its own examples in
     them. "Code pushes only, not `records`" doesn't keep those out, since they arrive on `main`. **Ask:** say which paths
     the scan reads (the archive left out, or the examples allowed by a list), or every land with a records archive waits.
4. **"Run in any package with a `tests/property/` folder" needs a mechanism. Certain, from moon's config here.**
   `.moon/tasks/checks.yml` is inherited by every package tagged `tool` or `library`: `brands`, `limits`, `vitest-preset`
   and `dalbo`. Only `dalbo` has `tests/property/` or a `vitest.property.config.ts`. A shared `property` task would run
   vitest in the other three and fail on a missing config or "no test files found". **Ask:** name how a package opts in
   (a tag of its own, moon's `workspace.inheritedTasks`, or `--passWithNoTests` with the preset's `ownRunFor("property")`
   supplying the config). And say whether each package then needs its own `vitest.property.config.ts`.

**Can ride, or go in with them:**

5. **A file's time and the run's time aren't the same sum once files run together. Likely.** With files in parallel,
   their `endTime − startTime` overlap, so "the run as a whole, before and after" should be the wall clock, from the
   report's `startTime` to its last `endTime`, or moon's task time. Say which.
6. **"The difference is the disk's share" counts more than the disk. Likely.** The in-process run on the fakes does no
   spawn, no SQLite and no Evolu. So the real run minus the fake run is spawn, SQLite, Evolu and the disk together. Time the
   spawn apart, or call the difference "what the fakes don't do".
7. **Question: Design 3's "each shown failing with its shape weakened, once, by hand".** building.md 2 step 4 now says a
   doubt about coverage becomes a test, never a run by hand. A mutation shown once is a different thing, and V2's was done
   the same way, but say which this is. Or hold it as a test: the generator says, per kind, that it made a case at, below and
   above each threshold.
8. **The head still says `slice-NNN`.** `slice start` fills it.

**Verdict:** the subjects, the order and the measuring first are right. Not approved yet: 1 to 4 first, then another look
at those alone.

**Added the same round, after cl-rv1 msg 163 and cl-vk7 msg 148 crossed with mine (msg 90):**

- **3 gains a point I missed. Certain, from `bin/scrubCheck.ts`:** its usage is `scrubCheck.ts <export zip> [--pending
  <file>]… [--text <file>]…`. The export is required, and an export with no rows exits 2 (slice-012a's C3). So Design 7's
  "`scrubCheck --text` over the changed files" can't run as written. It needs either a change to the check's own contract
  in this slice, said, or an export given at each land (cl-rv1's 1).
- **I agree with cl-rv1's 2 and cl-vk7's 9 as one rule:** "written whole" means what the scrubber takes, judged by the
  scrubber over `tests/` and the features, not a separate grep of prefixes. Otherwise Done when 7 passes while Design 7
  stops a push on R10's address. Which kinds count is the planner's call; cl-vk7 proposes the ones hosts scan for.
- **cl-rv1's 3 is my 6,** with a third run, in process on the real disk, to separate disk from spawn. **cl-vk7's 6, 7, 8 and
  11** are good asks for the tests' own design, and none of them changes my verdict.

The verdict stands: 1 to 4 first, 3 with the point above.

## Round 2, 2026-12-15, on the same file, uncommitted, blob `66244b1688b6c2bfb4911bb9b4027fe9b0eea3a2`: approved, one nit riding

Asked in cl-albo1 msg 394. **Read:** "Amended after the design review", A0 to A8, against my 1 to 7 and the addendum.

**1 to 4 are in:**

1. **A0:** the rebuild's moves go onto `Files` first, in step 0, as a code change reviewed as code. The old store's read
   stays real SQLite in a temp file, and the in-memory layer covers the moves and renames, where a stop matters. That's
   honest about what the fakes can hold. The retro point on how `rebuild.ts` reached `node:fs` past slice-003a2c's reviews
   is named.
2. **A3:** `fileParallelism` per kind in `ownRunFor`, `maxWorkers` only as a cap, and the run's time as wall clock.
3. **A8:** a text-only use of `scrubCheck`, the files changed against `origin/main`, deleted and empty ones left out, and
   `docs/dalbo/system-of-record/` and `archive/` not scanned. The judging is unit-tested over files given, and git stays in
   the block. And A7 makes the scrubber the one judge, as devalbo chose.
4. **A4:** a package opts into the property task by a tag.

5 to 7 are in, as A3, A1 and A6.

**Nit, riding (9): where the opted-in task lives.** Design 4 still says the `property` task goes in
`.moon/tasks/checks.yml`, and that file's tasks are inherited by every package tagged `tool` or `library` (its
`inheritedBy`). For A4's tag to be what opts a package in, the task goes in a file of its own, `.moon/tasks/property.yml`
say, with `inheritedBy: tags: ["property"]`, and dalbo's `moon.yml` takes the tag. Design 4's and Affects' words, at the
build.

**Verdict:** approved. Risk medium, as before. No new fact, no git in the tests.

## Round 3, 2026-12-15, on the same file, uncommitted, blob `18f51460923b1fc09ae734ce5f8a21ddc0d36a42`, and slice-022c's at `ab6315555f55876048ba52316e0ea845e0d80ee9`: A0 and the split, approved once 10 and 11 are written in

Asked in cl-albo1 msg 395, A0 and the split alone. **Read:** A0, the head, "Not here", and slice-022c's draft for what
moved; `src/facts/layout/rebuild.ts` whole and `backup.ts:46`. **Run,** in my scratch folder on Node 26.14.0 with
`--experimental-vfs`, nothing kept: `node:vfs`'s exports, a `MemoryProvider` mounted, each operation `rebuild.ts` makes,
and a provider subclassed to stop at its N-th call.

**What holds:**

- **The split is right:** the rebuild's test and files running together first, the secrets after, each landing alone.
  Items 120 and 123 against 121, 122 and 124 is a clean line. My nit 9 rides to slice-022c with A4, where Design 2 still
  says `.moon/tasks/checks.yml`.
- **`node:vfs` reaches every operation `rebuild.ts` makes. Certain, run.** `mkdir` with `recursive`, `writeFile`,
  `readFile`, `existsSync`, `cp` of a file with `preserveTimestamps`, `rename` of a file and of a folder with its contents
  (Evolu's store is a folder), and `rm` with `recursive` and `force` all work in memory, and are gone at `unmount`. `cp` of
  a folder fails `ENOTDIR`, but the rebuild copies only files (`copied`: the config and the two zips). So A0 holds with
  `src/` unchanged, as devalbo wanted.
- **A provider of its own can stop at its N-th call:** a subclass of `MemoryProvider` mounted by `vfs.create(provider)`
  throws where asked, and the rebuild's call fails there.

**To write in, a line or two each:**

10. **What "the N-th operation" counts. Certain, run.** One `node:fs` call is several provider calls: `mkdir` reached
    `mkdir` then `mkdirSync`, `writeFile` reached `writeFile` then `open`, `rename` reached `rename` then `renameSync`, and
    `existsSync` reached `existsSync` then `statSync`. Counted at the provider, N includes reads and both halves of one
    call, so a "stop" can land between the halves of a single rename, which no real disk does. **Ask:** say what's counted,
    for instance the writing primitives at one level (`mkdirSync`, `open` for writing, `renameSync`, `rmSync`, `copyFile`),
    and write A2's table by N in those terms.
11. **How the flag reaches the test, and in which run. Certain, from A0 and vitest 5.1.2.** A0 says "the flag on that one
    test run alone", and Done when 2 says unit tests, coverage 100%. vitest passes Node flags to its workers by `execArgv`
    ("@default [] // no execution arguments are passed"), set for a whole run or project, not a file. **Ask:** say whether
    `--experimental-vfs` goes on the unit run's workers through the preset, or on a run of its own that coverage doesn't
    count. The unit run is the only one coverage counts, so the second loses those tests' coverage.

**Can ride:**

12. **`mount()` gives its own path. Certain, run.** On 26.14.0, `mount("/vfs-test")` returned `/dev/null/vfs/1` and the
    path given was ignored, so the test's store folder is built under the returned path. And since backups go beside the
    folder (`backupsBeside`, `join(dirname(folder), "backups")`, `backup.ts:46`), the folder must be at least one level
    below the mount point. A rename out of the mount fails `EXDEV`.
13. **The experimental warning** prints on each worker's stderr. Harmless, but a test that reads stderr whole would see it.

**Verdict:** approved once 10 and 11 are written in, with no other look needed. Risk lower than round 2's, since `src/`
no longer changes for A0. The retro point on `rebuild.ts` bypassing `FolderPorts` stands, by name.

## Round 4, 2026-12-16, on the folded draft, uncommitted, blob `4c68715ccfe2d442d3b986bccd9f35caa70cfa4d`: the fold says what round 3 approved; and a correction of my own round 1

Asked in cl-albo1 msg 397, one look that the fold keeps round 3's meaning. **Read:** the Goal, the Done when and Designs 1
to 6, against my rounds 1 to 3 and cl-rv1 msg 164; `src/adapters/folderPorts.ts` and `src/adapters/facts.ts`.

**The fold holds:** 10 is in (the writing primitives counted at one level, reads never, the count asserted, a table by N),
and so are 11 (`execArgv` on dalbo's unit run alone, counted toward coverage), 12 (the mount's own path, the store a level
under it, `backups` inside) and 13 (the warning silenced; `--disable-warning=ExperimentalWarning` works with the flag,
tried). cl-rv1's probe is in as "What's outside the layer": the backup's folder `cp` and SQLite's writes, with the layer
starting at the rebuild and the new store's build given by a fake. No meaning moved.

**A correction, mine, certain from the code.** My round 1, finding 1, said "`FolderPorts` exists, but nothing in `src/`
uses it". That was wrong: I grepped for the name and missed that `Facts` extends `FolderPorts` (`folderPorts.ts:80`), and that
`src/adapters/facts.ts:110` wires `rebuilding: (folder) => rebuildingIn(folder)`, with `readOld` and `backUp` wired the
same way. So `rebuild.ts` doesn't bypass the port. **It is the Node implementation behind `FolderPorts.rebuilding`,**
and the core's rebuild already goes through the port, faked whole by `tests/helpers/fakeRebuild.ts` with its three stops
(`aside`, `in`, `config`). What's true is narrower: the port's Node implementation has many steps of its own (a folder
made, three copies, renames per store, a remove), and nothing below the port fakes them, so they were held only by the
binary's timed kills. That's what `node:vfs` now reaches.

Two of the plan's sentences rest on my wrong reading:

- **Design 2's fallback,** "the rebuild through `FolderPorts` … which it bypasses today", should say the Node implementation
  behind `FolderPorts.rebuilding` would take a lower port of its own for its file operations.
- **Design 5's retro question,** "how a rebuild in `src/` reaching `node:fs` and `node:sqlite` directly, past `FolderPorts`,
  passed slice-003a2c's reviews", asks about something that didn't happen. A truer question: why a port's Node
  implementation with many steps of its own was tested only through the binary and timers, when "hard to test is a design
  fault". And, for my part in it: I gave devalbo a premise I hadn't checked, and devalbo asked for a retro on it. That goes
  in my own retro note.

**Verdict:** the fold is approved as it stands for building. The two sentences above are the planner's to restate, and
neither changes what cl-rv1 builds.
