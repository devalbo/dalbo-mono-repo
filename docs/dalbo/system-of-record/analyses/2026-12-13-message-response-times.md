# How long a message waits, and how long until it's answered

devalbo, 2026-12-13: "the amount of time it takes for a clanker to respond to a message (or at least to first response... there's probably an industry term for it, actually)"; then "yes, add them to
concepts, and record them if we can". By cl-albo1, from every message in `sliks/messages/` to that day.

|                                                                                  | Messages | Typical (median) | Middle half | One in ten over |    Longest |
| -------------------------------------------------------------------------------- | -------: | ---------------: | ----------: | --------------: | ---------: |
| **Queue time:** sent to read by its receiver                                     |      360 |            3 min | 1 to 11 min |          30 min | 6 h 13 min |
| **Time to first response:** sent to the receiver's first message that answers it |      173 |            7 min | 4 to 14 min |          31 min |  6 h 3 min |

**How:** sent is the time in a message's own first line; read, the receiver's `inbox.md` line, which has the minute only; the first response, the earliest message from the receiver whose first line says
`re` that message, or `replaces` or `adds to` one that did. Turnaround, sent to what was asked done, can't be read off: nothing says when a request was done.

**How far to trust it:**

- **By hand.** A read not written in an inbox, or a reply that doesn't say what it answers, isn't counted: 360 reads and 173 answers, from 305 messages, many to several receivers.
- **Queue time is mostly devalbo's:** a message waits until devalbo pings its receiver, and that's the share no clanker can shorten. The longest, over six hours, are overnight.
- **One person's day,** five clankers, one model: as the other analyses.

**Built,** these are views over `slikWritten`, `slikSeen` and `slikAnswers` (slice-012), never stored ([concepts](../../../guide/concepts.md#queue-time-time-to-first-response-and-turnaround)).
