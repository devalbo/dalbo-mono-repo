# slice-023b1: cl-ops1's notes

Begun as it landed, 2026-12-27.

## My own mistakes

| What I did                                                                                                                                                                                       | Who caught it, and when            | What it cost                                                                                                           | What would have prevented it                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Gave devalbo the landing's commands as a block that could be run, while its check was running and its review wasn't in. They ran it: "oh, because command was there, i thought it was OK t orun" | me, as they pasted what it printed | it landed before its check had ended and before I'd seen its review; and the state's reason was kept as `<your words>` | the commands shown only once the check has passed and the review is in, with nothing left in them to fill in |
