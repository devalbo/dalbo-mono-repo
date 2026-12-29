# A command reads only the logs it needs, and each once

An idea, by cl-albo1, 2026-12-29 (UTC), from cl-vk7's [spike](spike.md). Not designed. **Its first part goes now, as slice-070a:** devalbo, 2026-12-29T13:46:02.948Z, "yes", points 1, 4 and 5 below with it. The other three parts are to be a slice right after slice-049's breaking apart, as a trial of what that gives. devalbo, 2026-12-29T13:43:07.097Z: "i feel like the version control interface should abstract away the "which repo this is", rather than raw git... this should all be done as a slice right after the breaking apart that will happen in slice 49 - it should be a good test case to show the benefits of that refactor".

## What done would mean, for devalbo

1. **`dalbo slices` takes half a second at most,** on the shared store and a quiet computer, where it's 1.05 s now; and it gets no slower as messages and runs are added.
2. **`dalbo inbox --unread` takes 1.4 s at most and under 1 GB of memory,** where it's 1.9 s and 2.96 GB now.
3. **Every command prints what it printed before.**
4. **A bad line in a log stops each command that needs that log, and no other** (cl-vk7's ask 20). Every write still reads all of them, so a bad line anywhere is found at the next write.
5. **A row in the wrong log is found at the next write too,** and refused as a bad line is. Today it's read as if nothing were wrong; with only some logs read, a command could miss it.
6. **The daily times `inbox` beside `slices`,** each against its limit here.

## Where it changes the code

| Part                                        | Where                                                                                                                     |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| only the logs a command needs are read      | the JSON store alone                                                                                                      |
| all of a command's kinds asked for at once  | `slices` itself                                                                                                           |
| which repo this is, asked once a command    | behind the version control interface, slice-066's: whoever asks doesn't know it's kept, or that it's git                  |
| each store asked for all the kinds together | the combined store, `togetherOver` in `facts/parity/shortReads.ts`: it asks its first store so, and the others one by one |

**What it's to show of slice-049:** that a change like this touches these places and no other. The hand-off counts the files outside them.

## For the design

- **Parts B, C and A of the spike;** D, some 20 ms, only if it costs nothing.
- **`readTogether` is in the interface already** (`packages/facts/src/stores/readings.ts`): all of a command's kinds asked at once. So A may be `slices` asking by it, and the combined store passing it on whole and not a kind at a time. To be read before anything is added to the interface.
- **Which logs may hold a kind is `logOf`'s to say** (`packages/store-json/src/logs.ts`), turned round, in one place, so the two can't come apart. A kind whose rows may have a slice or not is in both a slice's log and a day's.
- **Not here, told to devalbo as what's next:** `inbox` goes on growing, since more than half of the day logs is commands run and their measures. They'd want logs of their own, which changes how the files are laid out. And starting up, 270 ms.
