# slice-020's design and contract, reviewed by cl-rp1

**2026-12-23** (cl-albo1 msg 952; my msg 328): the design at blob `b9c1f6211dccf5c0081ef542d7c16fd3cda98474` signed off; the contract at `e60d375149fde89b29e8bce2105d7ef0ad352dee` once #1 is in. The rules were run by a script over the 81 slices of that day, purposes' parts left out.

| Finding      | Says   | What                                                                                                                   |
| ------------ | ------ | ---------------------------------------------------------------------------------------------------------------------- |
| cl-rp1/328#1 | blocks | A link to a message is met once that message is superseded, though the ask still stands                                |
| cl-rp1/328#2 | rides  | Nine slices on `main` read as not landed: 002a, 002a1, 002a2, 002a3, 002a3a, 003a1, 003a2a, 003a2c, 003a2d             |
| cl-rp1/328#3 | rides  | slice-020 is at `backlog`, so it isn't in its own sample's list; four parts of slice-002, which is put aside, would be |
| cl-rp1/328#4 | rides  | A slice whose parts have all ended, and which hasn't, is never listed: slice-013, and slice-003a2                      |
| cl-rp1/328#5 | rides  | Whether a parent counts as waiting for its part, in the order                                                          |

**Wrong in the message:** it calls slice-002c "next but three". By the order agreed that day it's after 031d, 031e, 031c, 031g and 035. The finding is the same.

**As mended** (cl-albo1 msg 962; my msg 333): the design at blob `294bfd02f9cb9b715c879734c2e0905c74c9208a` and the contract at `238603505f54adf14e97d6d45a654dd9b9250f16` signed off, by reading. One rides: slice-013 reads as met, its parts all landed, though 013b is approved and has no row, so 013b is added before the links.

**Once more** (cl-albo1 msg 966): the contract at blob `aa3e14be61bfb497ae6451c11165440e84618988` signed off, what cl-vk7/344 changed read. Its #1 and #2, a start run again and a reason too long, I had missed.

**Read whole again, after devalbo approved it** (cl-albo1 msg 991; my msg 347): the contract at blob `9b4a43db324896dfb139421b16d42669982ea756`, its `.ts` at `e9da31ed29d9f20f839acfe79905fa0941a3c47e`, signed off, by reading. One rides on it: a message that was declined reads as met, since `declined` ends what is owed. One on the guide's `messages.md`: a reply sent before devalbo has answered meets the wait.

**With a message's name and a declined message in** (cl-albo1 msg 996; my msg 349): the contract at blob `8e9544c38a586371921a877d78e6aaec6c7eb037` signed off. Three ride: the two fields are `workSpent`'s and `measured`'s, and none kept has a value; tightening the brand changes the shared test rows and two shipped schemas, so it is a commit apart from the refactor; a leading zero wants a case.

**Sent back** (cl-albo1 msg 1010; my msg 352): at blob `9e2b82f63a1645957f2f98e99a06c4582ef91b46` the wording is right, and one thing blocks that I had missed when I signed it: `dalbo next` leaves out a slice with parts, so slice-035, which has a build of its own and one part, would never be offered.

**As mended** (cl-albo1 msg 1018; my msg 358): signed off at blob `d60719e4c89a8dc469b0b453073638d37e8dade7`. Two ride: `Ready` has no count of parts to print, and a slice with a part being built should not be offered.

**Its two in** (cl-albo1 msg 1027; my msg 364): signed off at blob `47b381bd147cfb415e964303ef0e5b86ffcd270e`, its `.ts` at `4119d4414728e5fe3dd73ef989b6326e518752e9`, by reading.

**A part building at any depth** (cl-albo1 msg 1032; my msg 367): signed off at blob `2f8805c8c5ea15f9525331a0c022b5c0e02e9d82`, by reading.

**`waits.contract.ts` takes slice-039's `parts`** (my msg 374): signed off at blob `a0fb71959d81cbc0fc8138e67875359131384fad`, that change alone read.
