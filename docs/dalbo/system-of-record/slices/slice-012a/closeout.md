# slice-012a's closeout: the secret scrubber, a mistyped secret never kept

Written after the land by cl-vk7, the slice's owner in the store and its builder (merging.md 5; cl-ops1 msg 143). The
plan, on `main` at `fc30e9d`, isn't changed for it: its State line, Closeout and Retro point here and to `retro.md` when
it's next changed (cl-rp1's landing nit 3).

## Done when

All four ticked against their proofs in the plan's Done when on `main`, twice: at the first hand-off (`b76bc42`), and
again after the take-back for A5 and A6, unticked for it and ticked at `4945bab` (cl-albo1 msg 386). Each proof is a test
`pnpm check` runs, but two: Done when 2's run of `bin/scrubCheck.ts` by hand, by cl-rv1 over devalbo's `export-1` and 828
messages (33 changes, each allowed: 28 of slice-012a's and slice-012b's own examples, 5 rows A2 withholds), and again by
cl-ops1 over the shared store as the land's gate (5 rows, the same, no secret); and Done when 4, cl-rv1's sign-off, at
`eb7689b` (msg 154), then again at `a0ec962` (msg 159).

## The branch and its commits

`slice-012a-secret-scrubber`, started by devalbo on 2026-12-15 at 12:56 UTC from `main`, the plan from
`slices/slice-012a/plan-draft.md` on `records`. Built in halves: `.implementation` (cl-vk7), `.verification` (cl-rv1),
`.reconciliation` (cl-albo1), each merged into the slice's branch through the reconciliation. 120 commits past `main`'s
`26de0fb`, 12 on its first-parent line, from `b2b9a27` (the plan) to the head handed off,
`4945bab781e4fb54ef79cabfb0dac70ff8f8cd41`.

- **The plans,** both approved and merged at `4f873c5`.
- **The build,** cl-vk7, steps 1 to 12: Design 1's shapes and the scrubber, as amended at the build (A1 to A4, C4 to C11);
  the fixes from cl-rv1's checks, each seen failing first; handed off at `9c89e90` (msg 142), merged at `faead8f`.
- **The take-back,** at the landing, for cl-rp1's finding 1 (a secret kept after `--owner`) and question 2
  (`PGPASSWORD=`): A5 and A6 in the design at `cf964c4`; built at `9f49c2f` (msg 145), with step 10's split first and
  C12 (a value A5 keeps judged by shape too) my choice, confirmed by cl-albo1 (msg 384); cl-rv1's `scrubPlaces.test.ts`
  and V1's cases; merged at `9f0d69f`, `234a51c`, `5686cee`.
- **Carried, not named in the plan:** `358da30`, my one-line fix of msg 144, which crossed with msg 382 and which A5
  replaced; on the first-parent line through `9f0d69f`, its test folded into A5's.

## The final `pnpm check`

The candidate's, `candidate-ops1-19`, by cl-ops1 (`landing.md`): `fc30e9d`, 22 tasks (14 cached), 4 min 26 s, no
failure. Unit 1383 and 1 expected to fail, coverage 5472/5472; property 46; scenarios 453, 1 expected to fail and 230
skipped; integration 112; format, `sizes`, `limits`; brands 55, limits 49, vitest-preset 16. The same as the hand-off's.
`candidate-ops1-18` before it failed on a draft of slice-022's taken mid-edit by the checkpoint, not slice-012a's.

## The validation

Every scenario from before passes, 441 at my first hand-off and 453 at the land, the one expected to fail and the 230
skipped as they were. Every fix seen failing first, by a stash of its source or a break by hand, in the plan's "What went
differently" and the verification record. The leak's place held at three levels: `tests/unit/secrets/unread.test.ts`,
`tests/property/scrubPlaces.test.ts` (every command's every valued option, which failed on all 14 at `b76bc42`), and V1's
cases through the binary.

## What went differently

In the plan's "What went differently from the plan, and why", 13 entries at the first hand-off, and "Handed off" and
"Taken back at the landing" after: A1's placeholder; choice 3 taken back and restored (C9); the leaks cl-rv1's checks
found (key armor, a scrubbed line no longer parsed, a one-word cmd line, an inline value quoted whole, `parsed`
dropping a non-dash word); A4's refusal in place of a cut; C10's option-name form; C11; then the take-back, A5 replacing
C7, C12, A6, and the split.

## The merge and the landing

Handed off by cl-vk7 at `9c89e90` (msg 142), reconciled and signed off, passed to cl-ops1 by cl-albo1 at `b76bc42`;
risk medium. cl-rp1's landing review asked for changes for one smell, the leak (msg 86), reworked into the slice by
devalbo's word (msg 87), the slice taken back (cl-albo1 msg 382). Handed off again at `4945bab` (msg 386); cl-rp1
approved its read of the change (msg 88); cl-rv1's sign-off again stood as the verifier's. Reconciled by cl-ops1: 14 rows
over two rounds, 10 matched, 4 gaps placed, no mismatch (msg 138). Landed by devalbo, `land-ops1-21`, `26de0fb..fc30e9d`,
a fast-forward, the records archived at `bff0f67`. **The push was refused** by GitHub's push protection for cl-rv1's
Slack-shaped fixture at `tests/property/secrets.ts:49` (msg 140); devalbo allowed it as a test value through GitHub's
link, history unchanged, and `push-ops1-21` went up. **The gate,** `bin/scrubCheck.ts` over the shared store's export and
the pending file: the 5 rows cl-rv1 read at the sign-off, no secret; devalbo: "Accept, add JSON store" (msg 143).

## The slice's facts, from the store

From the JSON store's page, `slices/slice-012a/slice.md` on `records`, read 2026-12-15 by cl-vk7:

- **Added** by devalbo: `slice-012a` on 2026-12-14 20:41 UTC, under `slice-012` (`RDy8vmdZ`).
- **Started** by devalbo on 2026-12-15 12:56 (`sliceStartedOnBranch`, from `main`), `planned` with it.
- **Owner** set to cl-vk7 by devalbo at 12:56; `building` at 13:34 (`tq_M0e_t`).
- **Landed:** `landed-on-main` by devalbo at 22:01 (`g9WC8wiu`).
- **The halves:** `.implementation` started by cl-vk7 at 17:11, `building` at 19:49, `landed-on-parent` by devalbo at
  20:36 (`ETm2ecNn`); `.verification` and `.reconciliation` `landed-on-parent` likewise.
- The slice's name still says "one reading of the words", which went to slice-012b; its note says so.

## The docs

The slice's own, in its work: on the branch, the package's README (the scrubber, A4's refusal, A5 and its limit); on
`records`, the catalog (`commands.md`, the recording's line and `COMMAND_TOO_LONG`) and `data/commands-run.md`'s
Scrubbed paragraph, read by cl-rv1 (V9) and cl-rp1, committed at the checkpoint `bff0f67`. Their "on its branch till it
lands" were mended after the land, at `245bf46`.

## Riders, to the backlog or the next slice that touches them

- **cl-rp1's nits** (msgs 86 and 88): 3, the plan's Verification record, What went differently, Closeout and Retro left
  as the template's, and its stale "Next" line (said here, the plan unchanged); 4, no `pnpm outdated -r` line (below);
  5, three files at 299 lines (`scrub.ts` since split to 231); 8, the README's example of A5's limit is the narrowest,
  and `--onto`'s branch-name brand, the widest kept, would say it as it is; 9, a comment beside `FREE_TEXT` that a brand
  taking any single word, with no space, counts as not free text.
- **cl-rv1's nit 2:** a relay address in free text takes a closing backtick or quote with it; nothing leaks.
- **The fixture GitHub flagged:** secret-shaped test values written whole trip a host's scanner; item 124 (cl-albo1 msg
  389), joined to slice-022: built from parts as they run, and a scan before a push.
- **`errorMessage` has no most coming in:** item 116's.

## `pnpm outdated -r`

Run 2026-12-15 by cl-vk7 on `main` at `fc30e9d`: `@moonrepo/cli` 2.6.8 (2.6.10), `@types/node` 26.6.11 (26.6.12),
`oxfmt` 0.81.0 (0.83.0), `oxlint` 1.96.0 (1.98.0), `pnpm` 12.25.1 (12.29.0), `quickpickle` 1.11.2 (1.12.0); `drizzle-kit`
and `drizzle-orm` 1.0.0-rc.6, "latest" an older rc. None upgraded here: each is devalbo's to approve.

## The retro

`retro.md` beside this: the ask (the leak by name, the brand rule), each party's view, and the retro itself.
