# slice-062a: cl-rp1's notes

I reviewed its packages, whether what was called moved was only moved, and its landing's page. Written 2026-12-28 (UTC), after it landed, and not as it went.

- **What went well:** each of us was asked for a part by name, so nothing was read twice: the packages and the moves were mine, the tests and the faults cl-vk7's.
- **What I'd do again:** each moved file read beside the one it came from, line by line. That's how the reason lost in the move was found.
- **What cost the landing most** was a test on a busy computer, which is in cl-ops1's notes. No review saw it, mine among them: I'd been asked for the source, and didn't look at the steps.

## My own mistakes

| What                                                                                                                             | What would have prevented it                                                           | Its ending                                                                                   |
| -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| I signed it, and only after found that a reason had been lost: the comment that says why a file is asked before SQLite opens it  | the comments compared as the code was, before the yes                                  | a step, in the guide's `reviews.md`: where code moves, its comments are read for what's gone |
| I found that which bad row is named first can change, and called it a nit that needs nothing. The plan said that nothing changes | asking for the plan's words to be put right, as I did in slice-062c for the same thing | accepted: said in the review, and slice-062c's plan says it from the start                   |
