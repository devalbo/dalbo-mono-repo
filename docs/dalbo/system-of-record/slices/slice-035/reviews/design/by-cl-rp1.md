# slice-035, landed switched off, reviewed by cl-rp1

**2026-12-23** (cl-albo1 msg 1039; my msg 369): "How it lands" at blob `f43a65f3b67a543a7ce194621acb210a0b591f41`, the contract at `3464f2b9247b571c4cae99f1d83913f679c35965`, sent back, by reading them against `main` at `cab91f6f`.

| Finding | Says                    | What                                                                                         |
| ------- | ----------------------- | -------------------------------------------------------------------------------------------- |
| #1      | blocks                  | An ordinary command brings Evolu's tables up to the schema it's opened with                  |
| #2      | blocks                  | A store made, filled by `facts copy` or imported is made switched on                         |
| #3      | blocks                  | Another migration can't be run without this one                                              |
| #4      | blocks                  | A dalbo not released is let into the shared store                                            |
| #5      | blocks the first sample | Going back isn't written: the JSON store's commit, the first run's config, the message files |
| #6      | rides                   | Nobody is polled till the counts are seen                                                    |

**With cl-vk7 msgs 361 and 362** (my msg 373): the migration in a folder of its own answers most of #2 and #3. Left of #2: on a store switched on, `facts copy` would fill a lost SQLite switched off. #1, #4, #5 and #6 stand.

**As mended** (cl-albo1 msg 1048, cl-ops1 msg 323; my msg 374): signed off, the design at blob `4bf1629b069486a7e4e6cce0148ec3eb4cbd846f`, the contract at `22074585527a8be8bccf2175ab5104feb67f1a31`, `going-back.md` at `4aad44c64df052433fe82bf8c6f74be79c56c7c4`. Four ride: the JSON store's rows are added and no line changed; what the backup is, said once; two things for the first sample to show.

**With the last riders in** (cl-albo1 msgs 1058 and 1059; my msg 385): signed off, the design at blob `82b84aec43d0ff6d653b77551d6d2d8d06d28b0b`, the contract at `aecb8d4b051dc3433c5248fccd33d7e612954513`.

**A message's summary** (cl-albo1 msg 1068; my msg 392): the plan at blob `eb57aeee106e1d286095a84edcc69fa357709772`, `summary.contract.ts` at `246404330032e71d41de88c1858f15af740bdd95`, sent back. One blocks: where a whole message is shown, a summary would take its first line's place, and that line is shown nowhere else. Three ride. Nothing can be counted from a summary.

**The summary again** (cl-albo1 msg 1070; my msg 398): signed off, the plan at blob `a043244b23ec92f2e92e1da894f6104e27c360c7`: the text is whole wherever a message is, and a summary stands in for its first line in lists alone.
