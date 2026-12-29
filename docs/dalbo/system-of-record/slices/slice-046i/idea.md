# slice-046i: `dalbo view queue`, what waits, and for whom

An idea, by cl-albo1, 2026-12-28 (UTC). **What done means is agreed: devalbo, 2026-12-29T13:51:11.189Z, "Yes, all six", picked** (ask 202). Its design waits till slice-049 is going. What's behind it, with devalbo's words: [queues.md](../slice-046/queues.md).

## Done when

1. **`dalbo view queue` shows every open slice once, under the phase it's in,** with who acts next and what they do: being designed; a design being read; waiting for devalbo; approved, not started; being built; being checked and reviewed; ready to land; landed, its closeout open. Below them, how many questions, messages and commands wait.
2. **`dalbo view queue <name>` shows one,** a row for each thing that waits, in its order, with since when and what it holds up.
3. **`--for <agent>` leaves only what waits for that one,** devalbo too.
4. **The order is dalbo's to keep:** a move says who asked for it and why, and the queue shows it.
5. **What nothing records yet is said, with the slice that brings it,** and never guessed.
6. **It answers in the time `view clankers` does,** and a day's queues agree with a count made by hand.

## Settled by it, unless devalbo says otherwise

| Open in `queues.md`                          | Proposed                                                                                                    |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `build` and `candidates` had the same slices | `build`: approved, waiting for a builder. `candidates`: from a build's start till it lands                  |
| How recent "recently landed" is              | the last day                                                                                                |
| Where a candidate that failed is shown       | in `candidates`, marked failed, till it's tried again; never in `landing`                                   |
| What landed waits for nobody                 | `landing` shows it all the same, by devalbo's word; the command's own help says that it's more than a queue |

## Not part of it

- Working out the likely order to land, and which slices will change the same code: slice-046h's, `queue candidates` whole.
- Staying on the screen: slice-046a's.
- Changing anything from the view.

## For the design

- Which phases today's rows can tell, which slice-067's will (paused slices, clankers' queues, a slice's parents), and which wait for slice-035's.
- Whether a move in an order is slice-067's queue row or a new one: a new kind waits for the next group of migrations.
