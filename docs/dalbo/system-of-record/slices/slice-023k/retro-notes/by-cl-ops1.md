# slices 055c, 057a and 023k: cl-ops1's notes

As they landed together, 2026-12-27.

- **What went well:** three slices by one candidate; the one conflict was a counted list, made again by its own command.
- **What it waited for:** a whole check of 33 minutes that failed on two timeouts, while programs wrote to the disk on purpose beside it (cl-vk7/679); then the scenarios begun again by `--cached`.
- **For the backlog:** `scenarios-whole` is never cached, though it's a task of its own (asked of cl-albo1, devalbo: "suites should use the cache by default"). Load made on purpose is told to whoever is running a check before it starts.

## My own mistakes

| What I did                                                                                             | Who caught it, and when                                                              | What it cost                  | What would have prevented it                                 |
| ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------ | ----------------------------- | ------------------------------------------------------------ |
| Told devalbo that only what failed would run again, without looking at which tasks are cached          | myself, as the scenarios began                                                       | three minutes of every worker | the config read before the run                               |
| Said tests were running up to 100 times slower and still were, when my reruns were waiting for workers | myself, some minutes later                                                           | an alarm to devalbo           | `who_has_what` read first                                    |
| Let slice-033c's landing wait for stress runs of each new head                                         | devalbo, "i don't think stress tests should be "by default" types of handoff checks" | much of an evening            | the word for the guide that's now asked for                  |
| Didn't run `naked-left.py` at slice-033c's hand-offs                                                   | cl-vk7 and I, apart, at the join                                                     | a round more                  | it run by a step of the hand-off's list, and not from memory |
