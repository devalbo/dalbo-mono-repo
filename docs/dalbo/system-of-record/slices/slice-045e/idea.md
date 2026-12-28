# slice-045e: what it might hold

- **2026-12-28, a dalbo that hasn't landed can't open the shared store at all.** devalbo: "we're going through contortions because we have dev artifacts that we're trying to keep in sync with our "prod" version of dalbo"; "how would we know that it's a dalbo that hasn't landed?"; "i think this is where build version info could maybe help?"
  - **It's known already, and asked only where a store is older** (`released.ts`). A build says it itself: `build.json`'s `from`, `landed`, `not-on-main` or `uncommitted`, settled as it was built (slice-045b). A source is asked of git: its commit on `main`'s first-parent line, and nothing uncommitted in dalbo's packages.
  - **Once everyone runs the build, asking costs a small file's read,** so it can be asked at every open. A source, run by its path, asks git, or is refused without asking: to be settled.
  - **It stops a mistake, not somebody who means to:** `build.json` can be edited.
  - **It doesn't take the version's check away:** a dalbo that landed last month is landed, and may be older than the store.
- **2026-12-28, the order, by devalbo, "yes":** cl-ops1 alone for a day, then everyone, then the switch taken out. slice-045d landed at `824fe408` the same day, and its build, `824fe4083d07-20261228T054716948Z`, was on for cl-ops1 when looked at just after 05:54 UTC. The day is counted from the build's own time.

## Definition of done, agreed by devalbo, 2026-12-28, "yes"

- [ ] **cl-ops1 has run the build for a day's work,** a landing's build among it, and wrote down whatever went wrong.
- [ ] **Its commands were no slower, and none was refused that shouldn't have been,** by `dalbo usage`.
- [ ] **Going back has been done once for real,** and forward again.
- [ ] **Everyone runs it:** each clanker, devalbo, and the poll hook, in every worktree.
- [ ] **The switch is gone from the code,** and going back to the build before stays.
- [ ] **A dalbo that hasn't landed can't open the shared store,** so nobody's half-done change reaches it.
