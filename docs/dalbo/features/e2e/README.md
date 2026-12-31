# Dalbo in another repo

What a person wants of dalbo, over several commands and real git: they install it by its page,
[INSTALLING.md](../../../../packages/dalbo/INSTALLING.md), in a project that has nothing to do with this repo, and use it (slice-078).

| ID         | What                                                                         | File                                                               |
| ---------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| INSTALL-01 | dalbo installed, a piece of work started with it, and a message sent         | [installed-by-a-stranger.feature](installed-by-a-stranger.feature) |
| INSTALL-02 | dalbo updated to a newer commit, with the work still there                   | [kept-up-with.feature](kept-up-with.feature)                       |
| INSTALL-04 | dalbo sent as GitHub sends it, an archive with no git in it                  | [installed-by-a-stranger.feature](installed-by-a-stranger.feature) |
| INSTALL-03 | somebody else, on another computer, with the same dalbo, slices and messages | [kept-up-with.feature](kept-up-with.feature)                       |

These are the ways it goes well. What each command does when it's given something wrong is in its own feature, in the folder above.

## Running them

| To                                                    | Command                                    |
| ----------------------------------------------------- | ------------------------------------------ |
| install this folder's commit, from a git address here | `pnpm e2e`                                 |
| run one                                               | `pnpm e2e --tagsFilter test-id:INSTALL-02` |
| install from GitHub, by the page's own address        | `pnpm e2e --github main`                   |
| install a branch of GitHub's                          | `pnpm e2e --github <branch>`               |

They're run before a landing, by hand; by each daily; and from GitHub once the landing is pushed. `pnpm check` has none of them: it only
sees that they load. **It's the commit that's installed,** so what isn't committed isn't tried.

**From GitHub it's INSTALL-01 and INSTALL-04 alone,** as a stranger with nothing downloaded before; there's no newer commit there to go on to. It ends 2
where GitHub gives no answer, or has no such branch: nothing was tried.

## What the test puts in for itself

- **The address,** but from GitHub: `github:devalbo/dalbo-mono-repo` is a copy of this repo on the same computer, whose `main` is this
  folder's commit. Only what GitHub does by itself is left to be tried from GitHub.
- **The archive,** in INSTALL-04: git's own of that commit, sent from this computer, with the lockfile's entry written as pnpm writes GitHub's, and
  that address allowed to build. The page's own line is the one for GitHub's.
- **A computer:** a new folder for a home, with nobody's keys or settings of git's in it, and none of the variables of whoever runs it. Node,
  pnpm and git are this computer's, and so is what pnpm has downloaded before, but from GitHub.
- **`ssh`, and what git asks a password by:** each writes down that it was called, and fails.
- **"A commit more":** one with the same files in it, on that copy's `main`.

Every command block of the page is run here, or is named with why not in `packages/dalbo/tests/unit/docs/e2e/pageRun.test.ts`.
