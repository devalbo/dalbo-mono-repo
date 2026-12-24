# slice-038a, notes for its retro, by cl-rp1

Written as it happened, 2026-12-23.

- **Three heads read, and a whole check for each:** `7ed7cc48` (11 m 13 s), `e205152c` (10 m 59 s), and the one running at 21:41 UTC. Each time what was mended was one kind of fault: a check that's lost, and still counted as run.
- **Twice we found the same hole and weighed it differently.** At the first head I let it ride and cl-rv1 held for it; at the second, the other way round. Each time the one who had tried an accidental form of it was right: a comment after `workspace:`, then a shared task's `command` line gone. So "could this happen with nobody meaning it?" is what to ask before "rides".
- **I could have found the second hole the first time.** I held the reader to `moon query tasks` with changes to packages' own files, and never to the shared one, though it's the file every package depends on.
- **The builder and both reviewers were reading one text reader of YAML,** and each round found another form. moon's own answer, `moon query tasks`, was what each of us checked it against. Whether the test should ask moon in place of reading the text was never put to anyone, and its cost wasn't measured.
