# slice-031h3: model engines shared as workers are

An outline by cl-albo1, 2026-12-24, for later: not designed, not approved. A part of slice-031h, after slices 031h2 and 031h1.

devalbo, 2026-12-24, approving slice-031h2: "yes... add a subslice to include model engines as another resource to be managed down the road".

## What's meant, as cl-albo1 reads it

A program that runs an AI model on this computer, as Ollama or LM Studio, which several projects or clankers would ask at once. **To ask devalbo when it's designed:** that alone, or a hosted model's limits too, so many requests a minute, shared by everyone on one account.

## What slice-031h2 gives it already

- **The same record,** a table more and a line of the interface more (its Design 8), so the first format needs nothing changed for it.
- **The same bookkeeping:** who has it, for what, since when; a turn waited for; a keepalive; what's abandoned found and freed.

## What's different, for its design

- **It isn't counted in cores.** An engine takes memory, and has so many requests it serves at once, and loading a model takes a while. So its limit is of its own, a setting an engine.
- **Whoever holds it needn't be a suite of tests:** a clanker's own work, or a command. So a holder of another kind has a row.
- **Needing two things at once, workers and an engine, is where a queue can lock:** each of two has what the other waits for. So both are asked for together and given together, or neither.
- **An older dalbo doesn't know of it,** and uses one without asking. Whether that's told or refused is settled there.
- **Nothing here starts or stops an engine.** It says who may use one, and a person runs it.
