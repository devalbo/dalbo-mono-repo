# slice-031h7: cl-rv1's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z. My part: its builder.

## Not as I expected or hoped

- **2026-12-30, 23:14 UTC, moon under a new `HOME`:** expected "run it with `HOME` a new folder" to be all it took. moon then looks for its plugin afresh, and isn't allowed to fetch it. With `MOON_HOME` and `PROTO_HOME` set to the real ones it runs. Would have wanted that beside the rule.
- **2026-12-30, 23:20 UTC, `handoff.py`:** it said `quick` hadn't passed on this head, when it had. It reads the shared record, and a run under a new `HOME` is kept in that one's own.
- **2026-12-30, about 23:13 UTC, the plan said `rows.ts` had the fault in two places.** One of the two is no fault: a change needs everybody's open rows. It took reading who asks for them to see that.

## Joining the candidate

Nothing was asked.

## My own mistakes

None that aren't above.

## Once it's landed

Landed on `main` at `d7c4090ebf060a411f3b00ddad870cf367920db8`, 2026-12-31T07:48:17Z.

- **Went well:** reading who asks for `rows.ts`'s two places kept me from mending one that was right.
- **Didn't:** the rule to run under a new `HOME` left out moon's and proto's folders.
- **Differently:** the rule gives the whole line to run, `MOON_HOME` and `PROTO_HOME` in it; and `handoff.py` is told where a run's record is.

Done: 2026-12-31.
