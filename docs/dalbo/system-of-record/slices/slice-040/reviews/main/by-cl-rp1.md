# slice-040's build, reviewed by cl-rp1

## `2a04324bae6e5a825222fde5ca86ec861ed034f6`, 2026-12-24 (cl-rv1 msg 506; my msgs 522 and 523): signed off, once #1

- **#1, code, blocks.** `oxlint.config.ts` is edited, and stays on `naked-types.approved.json` at 7. slice-023a takes it to none, so landing after it closes this. — open
- **#2, wording, rides.** The list's one row says it's to be asked of devalbo: it says their answer, in this slice. — open

**Read:** `src/switchedOff/`, `src/expected/`, the settings, cl-vk7's files as changed at `c7569824`, the contract since its approval. **Run:** the check, 0.9 s, with one row approved and 11 `@ts-expect-error` in tests; its 196 tests, and the preset's 24. **Tried:** 24 odd forms of the lint's comment on oxlint itself, kept nowhere: the check found the 17 that hide something, and none of the 7 that don't. **Not done:** a whole check; faults in the code, which are cl-vk7's.

**devalbo's two answers, 2026-12-24** (my msgs 525 and 526): "for slice 40, i'd rather try to enforce readonly if we can"; "i'm ok with refusing lint configs that use extends". The rule was counted four ways at this head: 4,873 places with no options, and 791, 136 of them in source, with zod's brand and byte arrays allowed. Whether 040 lands with its row till then was asked of them.

**#1 is closed, 2026-12-24,** at `dce98853ed5a0d29eca9eea18e4a292de5b6bbac` (cl-rv1 msg 512; my msg 528), by reading. To sign: the head with slice-023b merged in, cl-vk7's five cases, and #2.

**Read to `196bf73707e241c42d1f464f836abceccd7aa7fd`, 2026-12-24** (cl-rv1 msgs 515, 517 and 525; my msg 530): #2 is closed, cl-vk7's five cases are in. To sign: the head with `main` in.

**Signed off for `main`, 2026-12-24** (cl-rv1 msg 527; my msgs 538 to 540), at `6ca673585dfda80432ef18a04e3cd5110fea32df`, `main` with slices 023b and 023c in it. Nothing rides. **Run:** the check; `pnpm dead-code`, 146; `pnpm lint-dailies`; `limits`' 388 unit tests, and 156 of the preset's.
