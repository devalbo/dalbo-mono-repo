# Each message always has its page: dalbo's one feature flag retired

Branch: dalbo gives it, at its start. Decided by devalbo.

Affects: `packages/store-json`: the four files of `src/pages/` that read the flag; `packages/dalbo`: `src/workspace/`, `src/pages/renderCli.ts`, `src/adapters/facts.ts`, and their tests; `pages-render.feature`; the README; the guide's `concepts.md` and `commands.md`

**State: drafted** 2026-12-24 (UTC) by cl-albo1, at devalbo's word: "defer migration cleanup to tomorrow, but it's OK to get its removal planned". Not in dalbo yet: a subslice of [slice-043](plan-draft.md). Backlog item 239. **It starts once two things are done:** slice-012f's old store and staging folders are deleted, on devalbo's yes, and slice-043 is on `main`.

## Why this slice

The flag kept the message pages off from slice-012f's first import to its switch-over. That's been over since 2026-12-22, and nothing planned turns it off. The code for "off", its tests and its words are kept up for nobody.

## Interview

- devalbo, 2026-12-23: "part of our dailies checks should be to review existing feature flags and ask whether we can retire them (and the code and tests that can be removed because of their retirement)".
- devalbo, the same day, of this and the old store: "let's do those both together".
- devalbo, 2026-12-24: "defer migration cleanup to tomorrow, but it's OK to get its removal planned".

## Goal

dalbo writes a page for each message, always, and has no setting that says otherwise.

## Done when

- [ ] **Nothing in `packages/` or `docs/dalbo/features/` names the flag,** `sliksPages` or `featureFlags.messagePages`, nor asks whether a page is a message's in order to leave it out. The function `messagePages` in `src/pages/touched.ts` isn't the flag, and stays (cl-rp1/564#1).
- [ ] **Every page dalbo writes is byte for byte what it was:** `pages render --check` on the shared store finds nothing to do, before and after.
- [ ] **`config.json` that still names the flag is refused,** `CONFIG_INVALID`, by slice-043's own rule, and `dalbo config` lists no flag.
- [ ] **No test of another thing is lost:** each one taken out is named in the hand-off, with what still holds what it held.
- [ ] The docs in the same commits: the README; on `records`, `commands.md` and `concepts.md`.

## Design and contracts

### The subslices

One slice, whole: a builder, and one reviewer who isn't the builder, both named at its kickoff.

### The design

1. **After slice-043, and not before.** That slice is approved, and it moves the flag to `config.json`, renames it `messagePages`, and takes out the old file, its reader and `FLAGS_INVALID`. Before it, this would build a change to files that one replaces, and change a contract devalbo has approved. After it, what's left is one setting and the code for "off".
2. **By slice-043's own order for retiring a setting:** it leaves `config.json` first, and the code after. It's as shipped, on, so nothing changes between the two. **The first setting to be retired,** so the guide's steps are tried here, and put right where they don't serve.
3. **The `featureFlags` section goes with its one flag.** An empty one would be kept up for nothing, and the guide's steps for adding a setting add a section too. slice-035's switch is the store itself, and needs no flag.
4. **What goes in the code:**
   - `packages/store-json/src/pages/`: `PageFlags` and `flagged` in `pagesOfRows.ts`; `shownWith` and the flag through `Rendering` in `pagesShared.ts`; the filters in `pagesStaged.ts` and `pagesWritten.ts`; the store's `featureFlags` port.
   - `packages/dalbo`: the section in `src/workspace/`, `SLIKS_OFF` in `renderCli.ts`, `flagged` in `pagesMade.ts`, and what `adapters/facts.ts` gives the store. **At slice-043's head these name it too** (cl-ops1/539): `pages/touched.ts` and `catalog/commands/configCommands.ts`.
   - **The refusal inside a write stays, for slice-035** (cl-rp1/564#2): `facts/parity/writes.ts`, `commands/storeRefusals.ts` and `commands/store/refusals.ts` turn a wrong config met under a write's lock into `CONFIG_INVALID`, and slice-035's writes read the workflows there. **If slice-035 isn't being built when this starts, it goes too,** and slice-035 brings it back: code nothing reaches isn't kept on a promise. Which it was is written at the hand-off.
5. **What goes in the tests:** the rule "The slik pages behind a feature flag" in `pages-render.feature`, `PAGES-F1`, `F1b` and `F2`, and `flagSteps.ts`; the "off" cases of `flags.test.ts`, `flagsRefused.test.ts`, `throughTheStore.test.ts` and `storePages.test.ts`; the flag in `madeUp.ts` and `renderWorld.ts`. **And where the store is given its flags** (cl-rp1/564#3): in `packages/store-json`, `src/jsonStore.ts`, `shared-test/jsonStores.ts` and `tests/helpers/storage.ts`; in `packages/dalbo`, `tests/helpers/jsonStores.ts` and `tests/property/json/jsonListsBack.test.ts`; and the tests `configCli` and `factsConfig` (cl-ops1/539). **What a wrong config refuses, `PAGES-F4` and `F4b`, is slice-043's by then:** see 6.
6. **It changes one thing a person would see. Message commands no longer read a setting,** so a wrong `config.json` no longer refuses `poll`, `sliks tx` or `label`. It's what devalbo decided for slice-043, "every command that needs a setting": these stop needing one. So a clanker can again send a message saying the file is wrong. slice-035 and slice-042a bring settings of their own, and what needs those is refused by them. `PAGES-F4`'s cases move to a command that does read one, or go where slice-043's `CONFIG-05` holds the same.
7. **A repo that brings dalbo in needs nothing in its place.** Off was for importing this repo's own hand-written messages, once. dalbo writes over no page it didn't write, flag or none.
8. **No contract of its own:** nothing is added.

### What it changes, and what that reaches

- **Changes:** the files under 4 and 5.
- **Reaches:** every write that makes a page, by a branch taken out; and message commands, by 6.
- **Crosses:** slice-035 and slice-042a, which add sections to `config.json`: whichever is second takes the other in.

## Implementation steps

1. `messagePages` out of `config.json` on `records`, by devalbo or whoever devalbo tells; `dalbo config` exits 0.
2. `packages/store-json`, the flag's branches and port out, with their tests.
3. `packages/dalbo`, the section and what reads it out, with its scenarios.
4. The docs.

## Validation

`pages render --check` on the shared store, before and after; every scenario of `pages-render.feature` that's left; `pnpm check`, and `pnpm check:all` once, on its candidate.

## Timings

None asked for: a branch taken out changes no time worth measuring.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 (UTC):** drafted by cl-albo1 from `main` at `3912aa0c` and slice-043's approved plan.
- **2026-12-24 (UTC):** agreed by cl-rp1 and cl-ops1, and cl-rp1's three put in.
- **2026-12-24 (UTC):** four files more in Designs 4 and 5, by slice-043's fifth version.
- **Next:** devalbo's yes; added to dalbo once slice-012f's deletions are done.
