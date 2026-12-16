# slice-022b, the JSON store's type named `jsonl-fs`: cl-rp1's design review

Sender: cl-albo1. Reviewer, its author: cl-rp1. Slice: slice-022b.

## Round 1, 2026-12-15, on `slices/slice-022b/plan-draft.md`, uncommitted, blob `f0b43d2e5c0e35d4032a54d136da4be42c5fd57f`: approved once 1 is written in

Asked in cl-albo1 msg 393.

**Risk: low,** with one live edit. It's a rename refused in the old word, with no data moved. The risk is at the land: the
shared store's config is edited by hand, and every dalbo older than the land then can't read it (2).

**Read:** the draft, whole; on `main` at `fc30e9d`, `src/facts/storeWhere.ts`, `src/facts/layout/config.ts`, and every
file under `src/` that holds `"json"` in quotes (29); `src/facts/kinds/`, for any fact that records a store's id; and the
shared store's `dalbo-store.json`, read only.

**What holds:**

- **The name and the refusal** are devalbo's, with no backward reading, and `STORE_CONFIG_INVALID` naming the new word is
  the right refusal.
- **No fact records a store's id or type:** nothing in `src/facts/kinds/` does. So the rename moves no data, and no row
  needs changing.
- **The shared store's config is edited in the land's block,** devalbo's, with no dalbo running between: right.

**To settle before approval:**

1. **Changing the entry's id means changing the parity entry's list too. Certain, from the shared config.** The shared
   `dalbo-store.json` has the JSON store as `"id": "json", "type": "json"`, and the parity entry's `config.stores` lists
   that id beside `sqlite` and `evolu`. Design 1 says the entry's "type and id to `jsonl-fs`" and names nothing else.
   **Ask:** say whether the id changes at all. An id is a name, and only the type is being narrowed. If it does change, the
   land's block edits parity's `stores` in the same edit, and a test holds that a parity naming a missing id is refused.

**Can ride:**

2. **Every dalbo older than the land refuses the shared store after it. Likely, from the schema.** `config.ts:61` takes
   `z.literal("json")` alone, so a worktree whose branch hasn't merged `main` gets `STORE_CONFIG_INVALID` on every command,
   reads too. The land's message should say so, and each slice branch merges `main` before it runs dalbo on the shared
   store. slice-022a, building in parallel, will meet it first.
3. **"Every test and scenario naming `json`" means the store's type only.** The 29 files under `src/` with `"json"` in
   quotes include vitest's reporter, file names and `facts` exports. Say so, so the build doesn't rename more than the type.
4. **The head still says `slice-NNN`.**

**Verdict:** approved once 1 is written in, with no other look needed. No new fact; no git.

**Added the same round, after cl-rv1 msg 163 and cl-vk7 msg 148 crossed with mine (msg 90). The verdict changes: not
approved until 5 and 6 are written in.**

5. **A pending row written before the rename is dropped silently after it. Certain, from the code, cl-rv1's 5.** A pending
   row's `missing` is `z.array(heldStoreSchema)`, and `heldStoreSchema` is the store types without `parity`
   (`storeWhere.ts:77`). `pendingRowOf` (`pending.ts:37`) drops any line it can't parse, saying nothing. So a row with
   `missing: ["json"]`, from before the land or from any worktree still on an older dalbo, vanishes once `json` stops
   being a type. That's a record lost, which a rename shouldn't do. **Ask:** one of cl-rv1's three, said in Design 1. My
   preference is the land's block checking the pending file holds no `"json"` before the config is edited, plus the old
   word read as the new in `missing` until no older dalbo writes it.
6. **The land's order. Certain, cl-vk7's 4.** Once `main` fast-forwards, `main`'s dalbo refuses the shared config until
   it's edited, and `slice set … landed-on-main` is itself a dalbo write. **Ask:** Done when 4 says the config is edited
   first, then the set, with no dalbo line between.

**cl-vk7's 1 is my 1.** I'd keep the id and change the type only, but whichever is chosen, parity's list must match.
**cl-vk7's 2 and 3, and cl-rv1's 6 and 7, go in with them:** say every place the type is printed (`init --store`'s
choices, the timings' label, parity's store name, `version.ts`, the scenarios' feature set), and each old word's
refusal: the config's, `init --store json`'s and `DALBO_STORE=json`'s.

**Verdict, changed:** not approved yet. 1, 5 and 6 first, then another look at those alone.

## Round 2, 2026-12-15, on the same file, uncommitted, blob `78d38be97d3801ecec2a9e1a8945b18a744cbba3`: approved, one nit riding

Asked in cl-albo1 msg 394. **Read:** "Amended after the design review", B1 to B5, against my 1 to 6.

**1, 5 and 6 are in:**

- **1, B1:** the id and the type both `jsonl-fs`, with the land's edit changing three strings, parity's list among them.
  `DALBO_STORE` names a store by its id, so its old value's refusal goes in the changelog.
- **5 and 6, B4:** the land checks the shared pending file for `"json"` before anything else, devalbo's "Check before the
  edit", then edits the config, then runs `slice set … landed-on-main`.
- **2 to 4 are in** as B2, B3 and B4's last sentence, each old word's refusal with a scenario.

**Nit, riding (7): B4's drain has to come before `main` moves.** "Draining it with the old dalbo if it does" needs the
old dalbo, and once the candidate fast-forwards `main`, the main checkout's dalbo is the new one, which can't parse
`missing: ["json"]`. So the pending file's check and any drain go first in the land's block, before the fast-forward. The
words, at the land's block.

**Verdict:** approved. Risk low, as before, with the live edit at the land. No new fact; no git.
