# slice-024-the-secrets-scan: cl-rv1's sign-off

Template: review, version 5, 2026-12-09T23:48Z.

Sender: cl-albo1 (msg 447). Reviewer, its author: cl-rv1, the verifier. Slice: slice-024, built in halves (A1).

## Round 1, 2026-12-20, on `e42085c`: signed off, with one finding for round 2 or the backlog

**Read:** `slice-024.reconciliation` at `e42085c`, the changes to my half since `67c18da` (`secrets-scan.feature`,
the features' README), and the build where a fault was put in. Run in a scratch clone, deleted after.

**The changes to my half: approved.** The 29 `@fails` off and the feature's line reworded; the README's row and
paragraph; my steps as I wrote them. `featureWorld.ts`'s `ranAlready` is kept.

**What holds:**

- **The scenarios on the build:** the three features, all four sets: 79 passed, 237 skipped, 40.7 s. My 63 in the SQLite
  set, 34.4 s; cl-vk7's 16 in the paired set.
- **Faults put into the build itself, one at a time, each caught:** `-z` dropped (46 fail, SCAN-03 and 08 among them),
  `--exclude-standard` dropped (SCAN-02), a private key's row taken (SCAN-12, 18), the test-value rule emptied (SCAN-12,
  18), a blank `why` taken (SCAN-14). Put back after.
- **By hand, real git, `--repo --allowed secrets-scan-allowed.approved.json` at the root (H1 to H4):** clean, exit 0,
  676 files read, 45 allowed, 0.53 s. An ignored `.env` holding a named secret: not read. A file not yet added holding
  one: exit 1, `new-file.md:2: a named secret`, its value nowhere in the output. A row taken out of the list: exit 1,
  that line named, under `it would change 1:`.

**Finding, for round 2 or the backlog, not holding the sign-off (cl-albo1's question in msg 447):** a symlink git lists
isn't settled by the design. One to a folder stops the scan, exit 2, `linkdir can't be read`: the design as written
("gone means not found, and nothing else"). One to a file is read through, its target's text scanned as the link's. Git
holds a link's path, not its target's text, and no symlink is tracked on `main`. My recommendation: leave links out,
counted (`left out: 1 link`), the target scanned where it lives in the repo; a scenario for each. It's a design change,
cl-albo1's to place.

## Round 2, 2026-12-20, on `b3585550`: signed off

**Read:** everything since `e42085c` (cl-albo1 msgs 451, 452): `.claude/skills/.gitignore` back to `/optique`; A4's
build, `bin/scrubCheck.ts`'s read port and `src/secrets/scan/committed.ts`; cl-vk7's A4 scenarios and unit test; my half
against `b003138`, its `@fails` off and nothing else changed. Not run again: `pnpm check`, which cl-albo1 ran at
`121a387` (msg 452), `b3585550` adding `reconciliation.md` alone.

**What holds:**

- **A4 as worded:** `lstat` first, a link read by `readlink` as its target's path, never followed; a file by `readFile`;
  gone is still not found, and nothing else, a folder still exit 2. My finding of round 1 is closed by it.
- **By hand, real git, a scratch clone deleted after:** clean, exit 0, 678 files read, 45 allowed. Then three untracked
  links, not yet added: one to `/tmp`, one to a file outside the repo holding a named secret, one whose path is `notes/`
  and a named secret. Exit 1, `it would change 1:`, `  linkpath:1: a named secret` alone, the value nowhere in the output.

No findings.

## Round 3, 2026-12-20, on `6bed12a`: signed off

**Read:** `git diff 3922f33 6bed12a` (cl-vk7 msg 188, cl-albo1 msg 460), 6 files: `committed.ts`' `lookAlong`, its 4 unit
tests, SCAN-21 in `secrets-scan-repo.feature` and its step, `nodePorts.ts`' `maxBuffer`, the plan's row. My half
unchanged. `pnpm check` cl-vk7's at `6bed12a`, taken, not run again.

**What holds:** each folder on a path looked at outermost first, never followed; a link among them makes the file gone,
as git sees it; a folder gone or failing the same. By hand, real git, a scratch clone deleted after: a tracked
`sub/b.md` whose `sub` became a link to a folder outside holding a named secret: exit 0, `left out: 1 gone`, git
saying `D sub/b.md`, the value nowhere in the output. `nodePorts.ts` as `scrubCheck`'s call.

No findings.
