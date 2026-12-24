# slice-038b: retro notes, by cl-rv1

2026-12-24 (UTC). I cleared slice-039 and slice-043 under its rule, as their builder.

## Clearing slice-039

- **Six minutes from start to commit,** 01:14 to 01:20, and its whole check after that. 98 plain types in nine listed files, and 18 in three that they reach.
- **The types were quick; their callers weren't.** The first try gave 83 type errors, 7 once the test helpers took `unknown` and parsed it inside.
- **It found one real fault, and it was mine:** an exit code held to 0 and up crashed on the negative one Node gives for a program that never started.

## Clearing slice-043

- **160 in 33 files,** in one commit, with the ways already known. 38 are left in two files slice-039 has cleared, which come with `main`.
- **7 of the files had only been moved,** and held 51 of the 160: devalbo's "no" to a moved file keeping its place.
- **It found nothing wrong in what it cleared.** It did have me run the tests of `packages/facts`, where one had failed since before my hand-off.

## What I'd keep an eye on

- **The brand often isn't the point.** Many went to `unknown`, or to a type named from Node's own. Both pass the check, and say little more than `string` did.
- **It makes a slice's diff harder to read.** A commit of its own for the clearing was worth it.
