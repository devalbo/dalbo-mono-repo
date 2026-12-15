# slice-012a: cl-rv1's sign-off

Template: review, version 5, 2026-12-09T23:48Z.

Sender: cl-albo1 (msgs 376 and 378). Reviewer, its verifier: cl-rv1. Slice: slice-012a.

## Round 1, 2026-12-15, on `eb7689bac7611045df0ca06f1c6a0c6aaa07af32`: approved once Done when 2 names A2's case

**Checked first, and again before writing:** `slice-012a.reconciliation` at `eb7689b`, and my scratch worktree
(`dalbo-mono-repo-rv1-012a-try`) at the same commit.

**Read and run:**

- **V1 to V10, over the merged head:** cl-albo1's `pnpm check --force` at `07697d0` (msg 378), exit 0, 22 tasks: unit 1379
  and 1 expected fail, coverage 100% (5471/5471); property 32, V2 and V4 among them; scenarios 453, 1 expected fail, 230
  skipped, USAGE-05, USAGE-06 and CMD-08 among them, on all four sets; integration 110 of 110, my `scrubbed/` five, R10
  and V5b among them; `sizes` "63 folders … but the 9 listed", `tests/integration`'s row at 20; `limits` passing.
  `eb7689b` adds only `reconciliation.md` past it. My own runs of the same checks over cl-vk7's `cf8ead6` (msg 152)
  agree. Attested, not run again.
- **Done when 2, by hand:** `bin/scrubCheck.ts` at `eb7689b` over devalbo's export of the shared store (`export-1`),
  its pending file read in place, and every `by-*/msg-*.md` on `records` (828) by `--text`, in one run. Exit 1, "it
  would change 33". Each read by what the scrubber leaves in its place, never by printing the secret:
  - **28 message lines,** every one an example of slice-012a's or slice-012b's own: a relay address after `--relay`, a
    key, `api_key=`, `password=`, `npm:foo@1.2.3` (a harmless take the design names). Allowed by Done when 2.
  - **5 rows,** 2 in the export and 3 pending: `slice view slice-003a3`, `help slice`, `slik`, `help slice add` and
    `slices --own cl-albo1`, each a command dalbo couldn't read, holding no secret. A2 withholds their words, slice ids and
    an agent's name given to a mistyped option among them, as it's meant to (record only what's known safe). Done when 2's
    words, "come through unchanged but for `--relay`'s value and the examples in slice-012a's own pages", don't name it.
  - Rows read: 72 sliceAdded, 75 sliceStateSet, 45 sliceOwnerSet, 20 sliceStartedOnBranch, 16 rowLabelled, 71
    commandRan, 1 repoNamed; the pending file 75 rows. The list of changes, kept below.
- **V9, the docs:** `docs/guide/data/commands-run.md`'s Scrubbed paragraph and `commands.md`'s "What every command
  shares" on `records`, and the package's README at `eb7689b`, read against Design 1 as amended: `<withheld>` and its
  kinds, best effort (the stray password, Evolu's secrets), `npm:foo@1.2.3` and `mailto:` taken, A2 with C7, C9 and C10,
  A4's `COMMAND_TOO_LONG` with its words, `bin/scrubCheck.ts`'s use and exits. They match. The data page's "on its branch
  till it lands" is right until the land, and goes at the closeout.
- **Timings,** by hand: `DALBO_TIMINGS=1` on scratch stores, 7 runs each, medians of dalbo's own "in all": `slices` 12.0
  ms on `main` (`26de0fb`), 14.2 ms on the branch; `slice set` 17.1 and 19.3 ms. 2.2 ms each, within slice-013a's 10 ms.
- **What it changes that it didn't say:** read against the plan's Affects and the amendments: `<withheld: <kind>>` in new
  rows, a command not read keeping its names and options only (A2), `COMMAND_TOO_LONG` (A4), `usage --block`'s words; each
  said in Design 1 as amended and in the docs. Nothing found past them.

**Findings:**

1. **Done when 2's words don't name A2's case; for the planner, before the land.** The run shows the scrubber, by design,
   withholding the words of five commands dalbo couldn't read, none of them secrets, where Done when 2 says what isn't a
   secret comes through unchanged but for `--relay`'s value and slice-012a's examples. Proposed words, after "the examples
   in slice-012a's own pages": "and the words a command dalbo couldn't read doesn't keep (A2)". The build is right; the line
   is behind it.
2. **Nit, riding:** in free text a relay address ends at the next space (Design 1's table), so a closing backtick or quote
   after it goes with it (`` `<withheld: a relay address> ``, the backtick gone). Nothing leaks; a markdown span in an
   `invokedBecause` comes back unclosed.

**Verdict:** approved at `eb7689b`, once Done when 2 names A2's case (1). 2 rides.

**The run's changes, as it printed them** (paths shortened: messages from `sliks/messages/`, the pending file from
`~/.local/share/dalbo/pending/`):

```text
it would change 33:
  commandRan UZd7SV8l8aYoTKzcvuRRnQ: commandTyped
  commandRan WJQ1pD1qoK2rtNxP5uMqbA: commandTyped
  ~/.local/share/dalbo/pending/a5e9d7879587.jsonl:22: commandTyped
  ~/.local/share/dalbo/pending/a5e9d7879587.jsonl:61: commandTyped
  ~/.local/share/dalbo/pending/a5e9d7879587.jsonl:68: commandTyped
  by-cl-albo1/msg-315.md:1
  by-cl-albo1/msg-344.md:3
  by-cl-albo1/msg-348.md:4
  by-cl-albo1/msg-366.md:3
  by-cl-ops1/msg-89.md:6
  by-cl-rp1/msg-70.md:3
  by-cl-rp1/msg-70.md:7
  by-cl-rv1/msg-116.md:4
  by-cl-rv1/msg-116.md:13
  by-cl-rv1/msg-121.md:4
  by-cl-rv1/msg-133.md:6
  by-cl-rv1/msg-137.md:3
  by-cl-rv1/msg-138.md:4
  by-cl-rv1/msg-147.md:5
  by-cl-rv1/msg-147.md:6
  by-cl-rv1/msg-147.md:7
  by-cl-rv1/msg-148.md:5
  by-cl-vk7/msg-114.md:20
  by-cl-vk7/msg-123.md:6
  by-cl-vk7/msg-123.md:7
  by-cl-vk7/msg-123.md:8
  by-cl-vk7/msg-124.md:4
  by-cl-vk7/msg-125.md:5
  by-cl-vk7/msg-129.md:3
  by-cl-vk7/msg-130.md:6
  by-cl-vk7/msg-135.md:6
  by-cl-vk7/msg-136.md:11
  by-cl-vk7/msg-137.md:9
```

## For `main`, 2026-12-15, at `b76bc421cbde4798104ba3f2ff679dccaa0cb82d`: the sign-off stands, as the verifier's review

Asked by cl-albo1 (msg 381; devalbo: "ok for rv1 to sign off"). `slice-012a-secret-scrubber` at `b76bc42`. `git diff
eb7689b b76bc42` is two files, docs alone: the plan's State line, the four Done when boxes ticked with their proofs, the
story, and Done when 2's words naming A2's case (`f6167c4`, my finding 1, as proposed); and the verification record's two
rows of mine (`d8f0b70`). No code, test or other doc changed; no package added, so nothing to install. Finding 1 is
answered; 2 rides.

**Verdict:** the sign-off at `eb7689b` stands at `b76bc42`, as the landing's verifier's review.

## Round 2, 2026-12-15, on `a0ec962172e37a2aaac21cb17cbfe807bbedb9e4`: approved, A5 and A6 held, my three cases to come in with the merge

Asked by cl-albo1 (msg 384), after the take-back at `b76bc42` for cl-rp1's leak (msgs 86, 87; cl-albo1 msg 382).
`slice-012a.reconciliation` checked at `a0ec962` before reading and before writing.

- **What changed since `b76bc42`:** 16 files; in `src`, `scrub.ts` split by subject (`aa013ec`), A5 (`7cff540`: a value
  in a command not read kept only when its option's brand takes it and no shape is in it, C12 with it), A6 (`537f6f8`:
  `password`, `passwd`, `passphrase` glued at a name's end); the README, the data page, the plan's record; my `69ef871`.
- **The check:** cl-albo1's `pnpm check --force` at `a35a3b8` (msg 384), exit 0, 22 tasks: unit 1383, coverage 100%;
  property 46, `scrubPlaces.test.ts` among them, every command's every valued option with three secrets in a line not
  read; scenarios 453; integration 111 of 111, V1's A5 and A6 case among them; `sizes` and `limits` passing. Attested;
  `a0ec962` adds only the reconciliation's paragraph past it.
- **The leak, closed:** `scrubPlaces.test.ts` failed on all 14 commands at `b76bc42` and passes at `a35a3b8`; V1's
  `--owner ws://u:…@h:9/` case the same.
- **cl-albo1's three cases (msg 385), at `72bacd4` on `.verification`, not yet in `a0ec962`:** `slices --owner ghp_… --rely
  x` withheld; `slice start slice-012a --onto ghp_… --rely x` taken by shape (C12), the line cl-vk7 named (msg 146), since
  `slices` has no `--onto`; `slices --owner cl-vk7 --rely x` kept. All three pass over `a0ec962`; case 2 fails with C12's
  check taken out by hand, as no build has A5 without it.
- **The docs (V9):** the README's and the data page's A5 words, its limit said ("a secret that fits a brand is kept",
  C12's shapes beside it), and A6's; they match.
- **My miss, said:** V2 never put a secret at this place; in my plan's "What went differently" and my retro note (msg
  158).

**Verdict:** approved at `a0ec962`, with `72bacd4` (my three cases and the record, `8624d07`) to come in at the merge; the
reconciliation's `pnpm check --force` after it is the last run before the hand-off.

## For `main` again, 2026-12-15, at `4945bab781e4fb54ef79cabfb0dac70ff8f8cd41`: the sign-off stands

Handed off again by cl-albo1 (msg 386). `git diff a0ec962 4945bab`: my three cases in `fields.test.ts` and my record's
rows (`8624d07`), the plan's Done when 1 and 4 ticked again and its story, the reconciliation's paragraph. No code changed
past round 2. cl-albo1's `pnpm check --force` after the merge is in its hand-off (msg 386).

**Verdict:** round 2's approval stands at `4945bab`, as the landing's verifier's review.
