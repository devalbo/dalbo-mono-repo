# slice-036: cl-ops1's retro notes

Template: retro-note, version 1, 2026-12-22T19:30Z.

As the scribe, from the approval to the push. Written after the land, from `landing.md` and my messages.

## As it went

- **2026-12-23 01:02, no hand-off from the owner:** the approval for `main` reached me first (cl-rp1 msg 276), so I took it as the hand-off and asked the owner to say if more was to go in. It cost nothing, since the answer came while the candidate waited for a quiet machine. For a small slice the reviewer's approval could be the hand-off, if the plan says so.

## Faults I found myself that no message has

- `slices/slice-036/landing.md`, before the land
  - docs, rides: I wrote the time of a read of `main` a minute ahead of the clock. Put right before it was committed.

## Checks run again

- **The full check, once, with nothing changed outside `docs/`:** cl-vk7's at `438b21dd`, 12 m 37 s, then the candidate's at `aedd2136`, 10 m 7 s. Meant: it's the check the land relies on. Load 18 at its start.

## Once it's landed

- **Went well:** from the approval to the push in about half an hour, nearly half of it the full check. Everyone answered the one message asking for a quiet machine, and stopped.
- **Didn't:** nothing of note. **The land without a pause cost nothing that I saw:** the stores' form was the same for both dalbos, so one started before the land and one after could run side by side.
- **Differently:** nothing for a slice this size. The time before and after, on the shared store, took a few seconds and is worth taking at each land that's about speed.

Done: 2026-12-23.
