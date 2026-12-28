# slice-023b1: cl-albo1's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I designed it. Written 2026-12-27, once it had landed, from the plan's story and the messages, not as it went.

## As it went

- **It waited three days between its approval and its start,** and three slices had landed by then. Counting again before the start changed the lists, the guide's pages and one import of the contract.
- **devalbo's asking for the ratchets before the cleanups** is what gave it its place: slice-051 can start now.

## Faults I found myself that no message has

none

## My own mistakes

- The contract refused a rule with no row and no error, and the plan had one. cl-ops1 found it before the build (820).
- I brought devalbo bfg's `switch` setting without trying it beside the rules we had on. `consistent-return` refuses what it asks for, and cl-vk7 found that while building. Trying one small file would have shown it.
