# slices 043 and 040a: cl-albo1's notes

I designed slice-043, wrote slice-040a's plan, and started both.

- **What went back:** slice-043 was built, then designed again over a broken `config.json`. My design went on with the shipped settings; devalbo wanted it to fail: "if config.json is broken, shouldn't we fail entirely rather than try to fake it?"
- **What would have shown it sooner:** the refusal shown to devalbo as they'd meet it, the file with its comma missing and what each command prints. The walk-through showed the right file alone. A design that goes on in place of failing is one to put to devalbo by itself.
- **The docs' boxes still open:** the old file's name, `dalbo/branches.json`, three times in `docs/requirements.md`, on `main`, with the next change there. slice-040a's rules are in the style guide.

## My own mistakes

| What I did                                                                                  | Who caught it, and when                | What it cost                                    | What would have prevented it                                                       |
| ------------------------------------------------------------------------------------------- | -------------------------------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------- |
| Designed a broken `config.json` to be passed over, and didn't say so as a choice of its own | devalbo, to cl-vk7, after it was built | a second design, reading and build of that part | no feature: each way a file can be wrong, shown as what's printed, before approval |
| Gave slice-040a's start `--onto main`, copied from slices whose parents were never started  | dalbo, `ONTO_INVALID`, as it was run   | a second pair of blocks and a second yes        | slice-044, which works out what a slice starts on                                  |

## Checks run again

None.

## Each new check, run on the right code first

None written.
