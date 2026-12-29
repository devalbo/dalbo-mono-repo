# slice-003a4: cl-rp1's notes

I reviewed its design and its build, and wrote the scenarios of `check` and `runs`. Written 2026-12-29 (UTC), after it landed, from my reviews and not as it went.

- **What went well:** trying it by the real program found what reading hadn't: a `DALBO_CHECK_FOR` of spaces alone stopped every dalbo command.
- **What cost time:** the design went to ten versions, some of them after an approval, and each was read again.
- **Said by the plan and not by the build:** a run's report was to have what was printed, and moon's reports. It hadn't, and "What went differently" didn't say so. Reading each Design number beside the code found it.
- **Two docs said the opposite of the code** about dalbo's exit, and the code was right.

## My own mistakes

| What                                                         | What would have prevented it                                  | Its ending                                        |
| ------------------------------------------------------------ | ------------------------------------------------------------- | ------------------------------------------------- |
| None of my scenarios ran a command with a variable set blank | a row for each variable a slice adds: unset, blank, and wrong | a step in `test-design.md`, proposed in the retro |
