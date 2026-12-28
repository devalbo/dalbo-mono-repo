# slices 023c1, 059 and 055f: cl-ops1's notes

As they landed together, 2026-12-28 (UTC).

- **What went well:** three slices on one check of 19 m 19 s, chosen because all three were ready. One list was in conflict.
- **Found by cl-rv1:** the joined head I sent out for slice-059 failed the format check. The candidate would have failed on it.

## My own mistakes

| What I did                                                                                       | Who caught it, and when      | What it cost                       | What would have prevented it                           |
| ------------------------------------------------------------------------------------------------ | ---------------------------- | ---------------------------------- | ------------------------------------------------------ |
| Handed over slice-059's join having run `format-check` and not `format`, which is the root's own | cl-rv1, before the candidate | a commit of theirs                 | one command for a join's static checks, which has both |
| Made the first candidate with two subjects that weren't the slices' names                        | I, before any check          | a second candidate                 | taking the subjects from the plans before the merge    |
| Wrote a commit's id as the tree's in the landing page                                            | cl-rv1, reading it           | a line put right after it was read | the page's script asking git for it                    |
