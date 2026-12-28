# slice-051: cl-rp1's notes

I reviewed its design and its code, and wrote its tests, which cl-vk7 reviewed. Written 2026-12-28 (UTC), after it landed, and not as it went.

- **What went well:** `--settle`. My own merge of it into slice-057e had 37 files in clash: it settled 30, and what was left were five files I had moved and the two lists.
- **What its next user should know:** a file one side moved is left as "a side has no such file", and it's safe to drop the old one only if the other side changed its imports alone. I looked, by a script; `--settle` could say so itself. It wrote the moved files' own imports when run again after.
- **What took me by surprise:** the rule it widened, `entry-exported-in-tests`, was three over in slice-057e after the merge, as I'd split files. A minute's work, but nobody is told of it till the list refuses.

## How each ends

- **A moved file, that `--settle` leaves:** a tool. It could say whether the other side changed more than imports. Not asked for yet; I'll put it in the retro.
- **`entry-exported-in-tests` over its row after a merge:** a step, in cl-ops1/1212's 5, for whoever has a branch.

## My own mistakes

None that I've kept.
