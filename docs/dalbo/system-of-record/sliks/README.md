# Sliks

Sliks and skeins kept as part of the system of record, raw, until `dalbo slik` records them as
facts (backlog item 25). See the user guide's [slik and skein](../../../guide/concepts.md#slik-and-skein).

devalbo, 2026-12-10: "i want session recorded in a raw data/notes in this repo (i.e. a slik to
become part of system of record)... maybe we need a sliks folder to start".

One folder per skein: `<yyyy-mm-dd>-<who>-<what>`. In it, a `README.md` saying what it is, where
it came from, and its hash; and what can be public of it. Raw data that holds personal
information is withheld, kept where it was captured, its hash given here; what's kept here is
extracted from it, never edited, with what was left out or replaced said
([principles](../../../guide/principles.md#public-and-read-only-ideally-personal-information-withheld-for-now)).
A session's transcript is made by [`extract-session.py`](extract-session.py), and brought up to
date, with its README's row, by [`refresh-session.py`](refresh-session.py): a step done by hand
twenty times this session, then mechanized. A skein that grows
(a session that goes on) is copied again: the new copy holds the old one as its start, and its
README gives each copy's line count and hash.

| Skein                                                                                         | What                                                                                                                              |
| --------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| [2026-12-10-devalbo-cl-albo1-session-1c74c4c8](2026-12-10-devalbo-cl-albo1-session-1c74c4c8/) | devalbo and cl-albo1's session: slice-002's candidate, the user guide, the principles                                             |
| [2026-12-12-devalbo-cl-albo1-session-8370320f](2026-12-12-devalbo-cl-albo1-session-8370320f/) | devalbo and cl-albo1's session: slice-003a2c reconciled, the processes with roles, slice-003a2a's data redesigned                 |
| [2026-12-12-devalbo-cl-ops1-session-3e21ab09](2026-12-12-devalbo-cl-ops1-session-3e21ab09/)   | devalbo and cl-ops1's first session: the board started, two dailies, three landings carried to `main`                             |
| [2026-12-13-devalbo-cl-ops1-session-031fb00c](2026-12-13-devalbo-cl-ops1-session-031fb00c/)   | devalbo and cl-ops1's second session: slice-003a2d, slice-003a2 and slice-013a carried to `main`, the 2026-12-14 daily            |
| [2026-12-13-devalbo-cl-albo1-session-7f43f3a2](2026-12-13-devalbo-cl-albo1-session-7f43f3a2/) | devalbo and cl-albo1's third session: slice-003a3 and 013a reconciled, 012a, 012b, 016 and 017 planned, slice-012 split, views    |
| [2026-12-13-devalbo-cl-vk7-session-2ee4a193](2026-12-13-devalbo-cl-vk7-session-2ee4a193/)     | devalbo and cl-vk7's session: slice-013a and slice-003a3 built, slice-012b begun                                                  |
| [2026-12-13-devalbo-cl-rv1-session-1ece6afa](2026-12-13-devalbo-cl-rv1-session-1ece6afa/)     | devalbo and cl-rv1's session: slice-013a's and slice-003a3's checks and sign-offs, slice-012a's verification plan                 |
| [2026-12-13-devalbo-cl-rp1-session-efe5d3f3](2026-12-13-devalbo-cl-rp1-session-efe5d3f3/)     | devalbo and cl-rp1's session: the plans of 012, 012a, 012b, 016 and 017 reviewed, slice-003a3's implementation plan               |
| [2026-12-20-devalbo-cl-albo1-session-66954cea](2026-12-20-devalbo-cl-albo1-session-66954cea/) | devalbo and cl-albo1's session: slice-024 drafted and reconciled, slice-012c refreshed and started                                |
| [2026-12-20-devalbo-cl-ops1-session-3f1fd032](2026-12-20-devalbo-cl-ops1-session-3f1fd032/)   | devalbo and cl-ops1's session: slice-016a closed out, slice-024 carried to its land, the 2026-12-20 daily                         |
| [2026-12-20-devalbo-cl-rp1-session-afa26a8f](2026-12-20-devalbo-cl-rp1-session-afa26a8f/)     | devalbo and cl-rp1's session: slice-024's design and landing reviews, slice-012c's design review                                  |
| [2026-12-20-devalbo-cl-rv1-session-587309c9](2026-12-20-devalbo-cl-rv1-session-587309c9/)     | devalbo and cl-rv1's session: slice-024's verification, slice-012c's begun                                                        |
| [2026-12-20-devalbo-cl-vk7-session-b4cacb42](2026-12-20-devalbo-cl-vk7-session-b4cacb42/)     | devalbo and cl-vk7's session: slice-016a's retro, slice-024 built, slice-012c begun                                               |
| [2026-12-22-devalbo-cl-albo1-session-2caa202b](2026-12-22-devalbo-cl-albo1-session-2caa202b/) | devalbo and cl-albo1's session: slice-033, 033a and 033b designed, slice-031 in parts, slices 034 and 035 drafted                 |
| [2026-12-22-devalbo-cl-ops1-session-baf32ced](2026-12-22-devalbo-cl-ops1-session-baf32ced/)   | devalbo and cl-ops1's session: slice-012f's last land, slice-033 reconciled, landed and its stores migrated, the 2026-12-22 daily |
| [2026-12-22-devalbo-cl-rp1-session-f6f94af7](2026-12-22-devalbo-cl-rp1-session-f6f94af7/)     | devalbo and cl-rp1's session: slice-012f's and slice-012's retros, slice-033's reviews and its rehearsal                          |
| [2026-12-22-devalbo-cl-rv1-session-9d8c94aa](2026-12-22-devalbo-cl-rv1-session-9d8c94aa/)     | devalbo and cl-rv1's session: slice-012f's last sign-off, slice-033's checks and sign-offs                                        |
| [2026-12-22-devalbo-cl-vk7-session-c291a449](2026-12-22-devalbo-cl-vk7-session-c291a449/)     | devalbo and cl-vk7's session: slice-033, 033a and 033b built                                                                      |
| [highlights](highlights/)                                                                     | every other clanker session to 2026-12-14, day by day                                                                             |
