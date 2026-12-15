# slice-017: cl-rp1's review

Sender: cl-albo1. Reviewer, its author: cl-rp1. Slice: slice-017, the size limits written once, the lint reading them,
and folders held by a ratchet.

## Round 1, 2026-12-15, on `slices/slice-017/plan-draft.md` on `records`, uncommitted (blob `b584ccd`): approved once 1 is in

Asked in cl-albo1 msg 328. The draft changed once while I read it: the builder named, cl-rv1. Nothing else.

**Read and run:**

- **The plan, whole.**
- **bfg-mono-repo at `7ce6e0d`:**
  - `packages/config/limits`;
  - `tooling/scripts/src/ratchets/folderSizes/` (`sizes.ts`, `check.ts`, `command.ts`);
  - `packages/config/oxlint-config/src/limitRules.ts` and `workspaceLimits.ts`;
  - the root `oxlint.config.ts`;
  - the names of its limits check.
- **This repo at `main` `e0763d2`:** `.oxlintrc.json`, `.oxlintrc.smells.json`, `.moon/tasks/checks.yml`, the root
  `moon.yml` and `package.json`, `packages/brands`' `counted`, and `vitest-preset`'s coverage `include`.
- **Run, in scratch folders deleted after,** with the repo's oxlint 1.96.0:
  - a 308-line file holding a 58-line function, under `.oxlintrc.json`;
  - the same under an `oxlint.config.ts`;
  - a file with two classes and blocks five deep;
  - bfg's counting rule over `git ls-tree -r e0763d2`, in a script of mine.

**What holds:**

- **The goal is right, and on the theme:** a rule kept by hand, and not kept, moved into a check `pnpm check` runs. No
  halves, as maintenance the tests cover (planning.md, Exceptions). Nothing here is a security slice.
- **The nine folders are right.** bfg's rule over `main`'s tree gives `packages/dalbo`'s nine at exactly the counts
  Design 3 lists, and no others over 12 in `packages/`. Four more sit at 12 and will be held: `src/adapters`,
  `src/facts/json`, `src/facts/layout` and `tests/unit/facts/layout`.
- **Design 2 works on oxlint 1.96.0 with nothing of bfg's `oxlint-config`** (your look 2; certain, run):
  - `oxlint` finds `oxlint.config.ts` by itself and reads `defineConfig` from `"oxlint"`.
  - With limits of 400 and 60 from TS values, the 308-line file and its 58-line function pass. At 300 and 50 both
    fail.
  - An `overrides` block by `files`, with its own `max-lines`, judges that folder by its own value.
  - `compose.ts` isn't needed.
- **Today's limits are oxlint's defaults, as item 87 says:** under `.oxlintrc.json`, the file fails "Maximum allowed is
  300", and the function "is 50".
- **`counted` and `nonEmptyFreeText` are in `packages/brands`,** as bfg's `limits` uses them.
- **Coverage takes in `src/**` alone,** so `bin/` and its git listing need no exclusion.
- **There is a precedent for the task:** a root moon `format` task, and `pnpm check` naming tasks.

**Findings:**

1. **Blocking. `archive/` is counted, and Done when 3 fails on `main`'s tree** (certain, run). bfg's rule takes as a
   package every folder with a `package.json`, leaving out only the root and anything under `fixtures/`. Here,
   `archive/dalbo` and `archive/brands` are packages by that rule. So four of the archive's folders are over 12 as
   well:

   | Folder                              | Entries |
   | ----------------------------------- | ------- |
   | `archive/dalbo/src/cli`             | 13      |
   | `archive/dalbo/src/commands`        | 33      |
   | `archive/dalbo/src/facts`           | 20      |
   | `archive/dalbo/tests/unit/commands` | 30      |

   The check would refuse them as unlisted. Listing them would put frozen folders on a list meant only to shrink. Leave
   `archive/` out, as the lint's `ignorePatterns` does, and say so in Design 3, with a test of it.

2. **Not blocking. More comes across from bfg than the plan names** (certain, read). Each one is brought, or written
   small here. Say which in Design 3, so the builder doesn't find it at the build:
   - `sizes.ts` imports `partSchema` from `ratchets/codeSmells/smells.ts`. That is the ratchet this slice leaves out,
     so the held folders (`src`, `tests`) are written here.
   - `check.ts` imports `CheckReport` from `lintDisables/check.ts`, and `filePathSchema` from tooling's `brands.ts`.
   - `command.ts` imports `reasonWords` and `readJson` from `parts.ts`, and `command`, `linesOf` and `Runner` from
     `release/runner.ts`.
   - Design 4's looser-override check is bfg's `tooling/scripts/src/packages/limitsCheck.ts` and `limitsCommand.ts`,
     with `bin/limitsApproved.ts` and the fixtures in `fixtures/limits-approved/`. It isn't in bfg's `limits` package.
   - Design 2's per-package values come from `oxlint-config`'s `limitRules.ts` and `workspaceLimits.ts`, the second of
     which reads `pnpm-workspace.yaml`'s globs. They are small, but they're the part of that package that is needed.
   - The root `package.json` needs `packages/limits` as a dev dependency (`workspace:*`) for `oxlint.config.ts` to
     import it (likely).
3. **Not blocking. Item 87's drift isn't closed by three limits** (your look 3; certain, run). `pedantic` also turns on
   `max-classes-per-file`, `max-depth` and `max-nested-callbacks`, each at oxlint's own default:
   - Two classes in a file fail with "Maximum allowed is 1".
   - Blocks five deep fail with "Maximum allowed is 4".
   - `max-nested-callbacks` I didn't run. `oxlint --rules` shows it on beside the other two (likely).

   The code leans on the first one: slice-003a3's build split `StoreLocked` into a file of its own because "the lint
   holds a file to one class". An upgrade could move these as unseen as the two this slice writes down. They needn't
   be limits in `packages/limits`. Writing them in `oxlint.config.ts` at today's values (1, 4, 10) closes item 87. So
   three limits are enough for the package, but not for the config.

   The same goes for `.oxlintrc.smells.json`, which gives other numbers for the same rules (`max-lines` 200, and the
   rest). The daily's part 8 reads it. Say in Design 5 that it stays as it is until the code-smells ratchet, so
   "written once" isn't read as covering it.

4. **A question for devalbo: one override level or two** (your look 1). In this repo, the root and the packages have one
   maintainer. A root `"limits"` would be a second place for the same numbers, with a second answer to "looser than
   what?". And a repo that brings dalbo in gets neither `packages/limits` nor this lint config: they're dalbo-mono-repo's
   workspace, not shipped through `node_modules/dalbo`. So the repo's level has no reader yet.

   devalbo's "explicit, but can be overridden by repo configuration" is met by bfg's package-level `"limits"` in
   `package.json`: configuration in the repo, not numbers in code. I'd take the package's level alone, and add the
   repo's level when `limits` ships to the repos that bring dalbo in (item 42, `dalbo init`). If both are kept, Design 4
   should say that each override is judged against the style guide's value, not the repo's, and which wins where both
   are set.

5. **Not blocking. Where git is read, said as a contract** (the style guide's "Git only behind its interface", cl-albo1
   msg 298). Design 3 says `bin/` alone runs `git ls-files`. bfg's `command.ts` already takes a `Runner`. Keep that
   shape: the core takes the paths listed, and `bin/` lists them. Done when 3's "the check passing on `main`'s tree" is
   then proved by `pnpm check` running the `sizes` task, never by a test, since tests never run real git. A line in
   Done when 3 would say so.
6. **Not blocking.** Small things: the title and branch still say `slice-NNN`. The timings could say "three runs each",
   as slice-003a3's did. Ride.

**Verdict on blob `b584ccd`: approved once 1 is in,** with no other look needed. 2, 3 and 5 can be taken with it. 4 is
devalbo's. 6 rides.

## Round 2, 2026-12-15, on blob `06b2ef1`, on 1: approved

Asked in cl-albo1 msg 333. **Read:** the amended Done when and Designs 1 to 6.

- **1 is in:** Design 3 leaves `archive/` out of the packages, beside the root and `fixtures/`, with a test of it, and
  Done when 3 says so. The nine rows stand as counted.
- **2, 3 and 5 are in:** the pieces from bfg each named, brought or written small; the three other size rules written in
  `oxlint.config.ts`, the smells config left; git listed in `bin/` through a runner, Done when 3 proved by `pnpm check`,
  never a test.
- **4 is answered by devalbo:** the package's level alone, judged against the style guide's value. Design 1 says so.
- **6 is in.** Design 6, landing after slice-012b and counting again, is sound: the list is at `main`'s counts then.
- **One thing for the build, not a finding:** `max-nested-callbacks` 10 is the default I didn't run. Written explicit,
  a wrong guess shows as a lint failure in `pnpm check`, not silently.

**Verdict on blob `06b2ef1`: approved.** No other look needed.

## Back and forth

<!-- Appended, oldest first: one line each, by anyone. -->
