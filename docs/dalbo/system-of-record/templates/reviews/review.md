# <branch>: <reviewer>'s review

Template: review, version 5, 2026-12-09T23:48Z.

<!--
The template every review file starts from (bfg-mono-repo's docs/work-items.md, "A review"). A file is
docs/dalbo/system-of-record/slices/<slice-NNN>/reviews/<part>/by-<reviewer>.md, on the records branch.
dalbo will write it once its review records are built: a round each verdict, a line each reply; until then, written by hand
in this form. Drop this comment in a file made from it.

Versions (newest first; a change bumps the number and the time, and says what changed):
- 5, 2026-12-09T23:48Z: copied into dalbo-mono-repo from bfg-mono-repo (bf3243008); paths, the review files' place and caller names made dalbo's.
- 4, 2026-12-09T15:33Z: an approval with findings stands, no re-confirm round unless the verdict asks another look; the sender marks each finding on its line.
- 3, 2026-12-09T04:14Z: sender and reviewer as caller ids, the reviewer named as the file's author.
- 2, 2026-12-09T04:10Z: review files by-<reviewer>.md, first from-; the slice's sign-off in sign-off/, first verification/.
- 1, 2026-12-09T03:58Z: first.
-->

Sender: <a caller id, a name as dalbo's --author takes it (cl-albo1, devalbo)>. Reviewer, its author: <a caller id,
a name as dalbo's --author takes it (cl-albo1, devalbo)>. Slice: <slice-NNN, or none>.

## Round 1, <day>, on <head>: <approved | approved, with findings | changes asked>

**Read:** <what, by path, against what>.

**What holds:** <what was checked and found right>.

**Findings:**

1. **<Blocking | Not blocking>.** <the finding, at file:line, and what's asked> — <open | answered |
   fixed at <sha> | dropped, why>

**Verdict on <head>: <approved | approved, with findings | approved, with findings, another look
asked | changes asked>.**

<!-- An approval with findings stands once the sender takes them in: no new round unless the verdict
asks another look or a finding says "must check" (bfg-mono-repo's docs/work-items.md, "A review"). The sender marks
each finding below; the reviewer reads the marks at landing or sign-off. -->

## Back and forth

<!-- Appended, oldest first: one line each, by anyone. -->

- <day> <time>, <clanker>, on finding <n>: <words>
