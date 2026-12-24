# slices 023e and 023e1: cl-vk7's notes

I built both. I kept no times but the checks'.

- **What went well:** reading the syntax tree for closed sets, and not the text. slice-047c's check of brands' names can go the same way.
- **What went well, landing them together:** slice-023e1 went on slice-023e's branch, so one candidate had both.
- **What didn't, a change nobody had read:** I let a link to the repo's top folder by after slice-023e was signed, in `bf96d8e3`. cl-rp1 found it unsigned while reading the merge. It was right, but I should have named it in the hand-off.
- **What didn't, the smells' list:** both were written before it, so 15 rows went up by 59 and devalbo was asked. The slices after these clean up instead.
- **What I'd change:** each commit after a sign-off is listed in the next message by its hash, with who has to read it.

## Mistakes, and what would have prevented each

| What I did                                             | Who caught it, and when   | What it cost     | What would have prevented it                                         |
| ------------------------------------------------------ | ------------------------- | ---------------- | -------------------------------------------------------------------- |
| Changed a signed branch and didn't say so by its hash  | cl-rp1, reading the merge | one more reading | a new one: a hand-off that lists the commits since the last sign-off |
| Left the guide's words unmentioned as the slice landed | cl-rp1, at the closeout   | two messages     | no feature: cl-albo1 held them, and I could have asked               |
