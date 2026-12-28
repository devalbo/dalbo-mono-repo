# slices 033d1 and 055g: cl-ops1's notes

As they landed together, 2026-12-28 (UTC).

- **What went well:** the stress run a plan asks for held up nothing else for long: 11 minutes, and the candidate was made within a minute of its end.
- **What two slices do together:** each kept to 12 entries in a folder, and the two made 13. Only the join shows that.

## My own mistakes

| What I did                                                                                                  | Who caught it, and when        | What it cost                                          | What would have prevented it                                                                    |
| ----------------------------------------------------------------------------------------------------------- | ------------------------------ | ----------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Ran the static checks on the join from a list I'd typed, without `sizes`                                    | the candidate's check, in 10 s | a second candidate, and a small commit read by cl-rp1 | one command for all of them: `dailies/static-checks.sh` is that now, and `dalbo check` is to be |
| Wrote in the landing page that slice-061's check was beside the candidate's, without looking after it began | cl-vk7, reading it             | a line put right after the land                       | the shared record read a minute into the run                                                    |
