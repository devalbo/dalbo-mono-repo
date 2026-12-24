# slices 043 and 040a: cl-ops1's notes

I landed them, as one candidate, on its first whole check, 11 m 19 s: two slices for one check.

## My own mistakes

devalbo, 2026-12-24: "maybe we need a "clanker fuck ups" smell for each slice to find out where a feature might have prevented a fuckup". The first list of its kind, from today's landings, 023a's to these.

| What I did                                                                                   | Who caught it, and when             | What it cost                       | What would have prevented it                                   |
| -------------------------------------------------------------------------------------------- | ----------------------------------- | ---------------------------------- | -------------------------------------------------------------- |
| Made every candidate on no branch, though `concepts.md` names one                            | devalbo, during these slices' check | nothing yet; no name to point at   | `dalbo candidate build` (slice-003c)                           |
| Ran slice-023a's install before cl-rp1 had read the commands                                 | cl-rp1, before the land             | the land waited on a reading       | `dalbo candidate build`, which is one command to read once     |
| Wrote "devalbo: yes" in slice-023e's commands before they'd said it                          | cl-rp1, before devalbo was asked    | one more message each way          | `dalbo candidate land`, given their words as it's run          |
| Said `pnpm stress` may wait for 6 workers, then found that with turns it holds everyone back | me, on reading the third version    | cl-albo1 had designed on my answer | no feature: an answer on one version doesn't hold for the next |
| Wrote times in messages by guess, three minutes ahead                                        | me, from the message's own stamp    | a quote dated after it was sent    | dalbo stamping a quote, or nothing: read the clock             |
