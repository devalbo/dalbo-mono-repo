# slice-012c's implementation: how the design is built

Template: implementation, version 5, 2026-12-14T01:04Z.

Author: cl-vk7. Reviewer: cl-rv1.

How slice-012c's design (`records` `7c97279`, with Design 7, cl-albo1 msgs 459 and 461) is built. On its own branch,
made from `main` at `e101642` (`slice-012c-the-sliks-relations`, cl-albo1 msg 463); it lands on `main` alone. Written apart from the verification, from the design and the code on `main` at `969801a`.

## Aligned with the code at hand

- **Soul:** `dalbo` (`packages/dalbo/`), its principal cl-albo1, I concerned with it: browser-safe core (`node:*` only
  in adapters and Node's stores), every string branded, 100% from unit tests, 50/300/12. `contracts`
  (`docs/dalbo/features/`): the scenarios for `label`, `pages render` and `slice add --owner`, and their rows in
  `features/README.md`. `repo-tooling`: none.
- **Capability:** nothing I can't run. drizzle-kit for the migration is in the package already.
- **Understanding:**
  - **The facts** (`src/facts/kinds/sliks.ts`): `slikWritten.replacesSlikId` and `slikAnswers` are as the schema review
    has them. `slikAnswers` is also a word of `ROW_KINDS` (`kinds/lists.ts`), so every `…_kind` `CHECK` in SQLite
    names it: the migration drizzle generates rebuilds every table with such a check (eight, from
    `20261214020800_facts`), not only the slik tables. Rows move with them; the shared store has no slik rows and no row
    whose kind is `slikAnswers`.
  - **Evolu** makes a table when a fact type is first listed (`bringUpEvolu`): `slikRelatesTo` comes; `slikAnswers`'s
    table stays in each author's database, unread, since Evolu drops none. Said in the migration's test.
  - **The JSON store's version is its config's claim, and `facts migrate` doesn't move it** (`commands/store/migrate.ts`,
    `jsonLeft`: slice-003a3's chosen 9 "left it untouched"). The new migration is the first since the JSON store, so
    after it the shared trio's JSON store is `older` and every command is refused, with nothing that brings it up.
    **A gap, to cl-albo1 first (cl-vk7 msg 189, A), taken into Design 7 (cl-albo1 msg 463):** `facts migrate` on a JSON
    store moves its claim to dalbo's latest when every row in its logs reads under the new schema, and refuses naming
    the row when one doesn't; no backup; a scenario each way.
  - **A label's rules where a `rowLabelled` is written:** `checkFacts` (`facts/store.ts`) is pure over a write's facts
    and the repo's lists, which is where `on` and `because` belong. `by: addressee` needs the message's
    `slikAddressedTo` rows, and `ALREADY_SAID` needs the agent's own labels: a read of the store. **Asked as contract (msg 189, B), taken into Design 7 (msg 463):**
    `on` and `because` in `checkFacts`; `by` and `ALREADY_SAID` in one function every writer of a `rowLabelled` calls
    before writing; neither at `facts import` or `copy`.
  - **The pages** (`src/facts/json/pages.ts`, 215 lines): `pageText(page, rows)` renders `slices.md` and `slice.md`
    from every row; `pagesTouched(rows)` the pages a write's rows touch; `pagesWritten.ts` names them stale, writes
    them after the facts, and keeps a page that can't be written named. The pages are written today with no check of
    what's there, and no page carries a marker dalbo reads back: the "Rendered by dalbo" line is the marker from here on.
  - **`src/facts/json/` is at 12 entries,** `src/cli/` at 12, `src/commands/` at 23 (ratcheted): the new code goes in
    new folders.
  - **What the design seems to have wrong:** nothing besides A.

## Where it lives

| Module                                | Holds                                                                                                                                | Depends on                                  |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------- |
| `src/facts/kinds/sliks.ts`            | `SLIK_RELATIONS`, `slikRelatesTo`; `slikWritten` without `replacesSlikId`; `slikAnswers` gone                                        | brands                                      |
| `src/facts/kinds/lists.ts`            | `ROW_KINDS` with `slikRelatesTo`; `LabelDefined`'s `on`, `by`, `because`, `stands`; the three responses                              | —                                           |
| `src/sliks/labelRules.ts`             | `labelRefused`, the pure rules (`on`, `because`), and `labelledBy`, the read ones (`by`, already said)                               | lists, sliks                                |
| `src/facts/migrations/<new>_facts/`   | the migration drizzle-kit generates                                                                                                  | —                                           |
| `src/pages/`                          | the five kinds: `kinds.ts` (the table), `paths.ts`, `touched.ts`, `writeCheck.ts`, `marks.ts`, `templates/`, `slices.ts`, `sliks.ts` | facts schema, `pageWords.ts`                |
| `src/pages/templates/`                | the templates as data, a module each, and `resolve.ts`, the walk-up with dalbo's one context                                         | —                                           |
| `src/sliks/`                          | `label.ts` (the command), `labelCli.ts`, `reference.ts` (`<writer>/<n>` and the others refused)                                      | commands' `signAndWrite`, labelRules, pages |
| `src/pages/render.ts`, `renderCli.ts` | `pages render` and `--check`                                                                                                         | pages, store access                         |
| `src/catalog/pageCommands.ts`         | the catalog entries of `label` and `pages render`                                                                                    | catalog schema                              |
| `src/commands/sliceAdd.ts`            | `--owner`: `sliceAdded`, `sliceStateSet` and `sliceOwnerSet` in one write                                                            | as now                                      |
| `src/facts/json/pages.ts`             | gone: its parts moved to `src/pages/slices.ts` and the templates; `pagesWritten.ts` calls `src/pages/`                               | —                                           |

Counts: `src/` 7 → 9 (`pages`, `sliks`); `src/pages/` 10, `templates/` 7; `src/sliks/` 4 (`labelRules.ts` here, since
`src/facts/kinds/` is held at 14); `src/catalog/` 11 → 12; `src/facts/json/` 12 → 11 (`pages.ts` out); `src/commands/`
and `src/cli/` unchanged in count. Tests mirror it: `tests/unit/pages/`,
`tests/unit/sliks/` (`tests/unit/` 10 → 12); `tests/unit/facts/json/pages/`'s golden pages move to `tests/unit/pages/golden/`.

## The functions

All pure but the command bodies; the store, time and files come in as ports, as today.

```ts
// facts/kinds/lists.ts
export interface LabelDefined {
  readonly label: Label; readonly means: string; readonly expectsAnswer: boolean; readonly blocksAtEntry: boolean;
  readonly on: readonly RowKind[] | "any";
  readonly by: "anyone" | "addressee";
  readonly because: "none" | "optional" | "needed";
  readonly stands: "each" | "latest-per-agent";
}
export const RESPONSES = ["accepted", "declined", "questioned"] as const;

// sliks/labelRules.ts: the codes are Design 7's
export type LabelRefusal =
  | "LABEL_UNKNOWN" | "LABEL_NOT_HERE" | "LABEL_NOT_YOURS" | "BECAUSE_NEEDED" | "BECAUSE_NOT_TAKEN" | "ALREADY_SAID";
export const labelRefused = (defined: LabelDefined, aboutKind: RowKind, because: Because | null): LabelRefusal | null;
export const labelledBy = (                       // the read rules, over the rows the store gives
  defined: LabelDefined, by: Agent, about: RowId,
  addressees: readonly Agent[], said: readonly LabelledRow[],
): LabelRefusal | null;
export const standing = (defined: LabelDefined, rows: readonly LabelledRow[]): ReadonlyMap<Agent, LabelledRow>;

// pages/kinds.ts: a kind of page, query then template, path both ways
export interface PageKind<P, S> {
  readonly kind: PageKindName;                     // "slices" | "slice" | "message" | "inbox" | "index"
  readonly pathOf: (params: P) => PagePath;
  readonly paramsOf: (path: PagePath) => P | undefined;   // zod-parsed, and only if pathOf(params) === path
  readonly query: (rows: readonly PageRow[], params: P) => S;   // S under its kind's zod schema
  readonly every: (rows: readonly PageRow[]) => readonly P[];   // every page the rows make
  readonly template: TemplateRef;                  // "template:slik-page" and the rest
}
export const PAGE_KINDS: readonly AnyPageKind[];   // the five
export const kindOfPath = (path: PagePath): { kind: AnyPageKind; params: unknown } | undefined;

// pages/touched.ts: every fact type named, a type not named a type error and refused at load
export const PAGES_OF: { readonly [T in FactType]: (row: FactRow<T>) => readonly PagePath[] };
export const pagesTouched = (rows: readonly PageRow[]): readonly PagePath[];

// pages/writeCheck.ts
export const GENERATED_LINE: string;               // "Rendered by dalbo … never edited by hand"
export type WriteCheck = { may: true } | { may: false; why: "no-kind" | "not-rendered" };
export const mayWrite = (path: string, present: FileText | null): WriteCheck;

// pages/marks.ts
export const markOf = (agent: Agent): { readonly icon: AgentIcon; readonly color: HexColor };

// pages/templates/resolve.ts
export interface Template<S> { readonly ref: TemplateRef; readonly at: DocLocation; readonly blob: Blob; readonly render: (s: S) => FileText }
export const resolveTemplate = <S>(ref: TemplateRef, contexts: readonly TemplateContext[]): Template<S>;
export const renderPage = (path: PagePath, rows: readonly PageRow[]): FileText | null;   // what pageText was

// pages/render.ts: the command
export type RenderSaid = { written: readonly PagePath[]; current: number }
                       | { check: { missing: readonly PagePath[]; stale: readonly PagePath[]; current: number } };
export const renderPages = (ctx: Context, from: FilePath, args: ReadArgs, check: boolean): Promise<CommandResult<RenderSaid>>;

// sliks/reference.ts
export const slikReferenceOf = (raw: string): { slik: { writer: Agent; n: SlikNumber } } | { notYet: string };

// sliks/label.ts: the command
export interface LabelAsked { readonly reference: string; readonly label: Label; readonly because: Because | null }
export const labelRow = (ctx: Context, from: FilePath, args: WriteArgs, asked: LabelAsked): Promise<CommandResult<Signed>>;

// commands/sliceAdd.ts
export interface SliceAsked { /* as now */ readonly owner: Agent | null }
```

## The parts, in order

Each a commit that compiles, its unit tests at 100%, and its check seen to fail first (building.md 1).

1. **The whole-page golden test** for `slices.md` and one `slice.md` (with a purpose subslice), from today's
   `pageText`, seen failing on a changed template line. Nothing else.
2. **The slice pages moved onto a query function and a template** (cl-rp1's round 4): `src/pages/` made with `kinds.ts`,
   `paths.ts`, `slices.ts` (the two query functions, their zod schemas), `templates/slices.ts`, `templates/slice.ts`,
   `resolve.ts` with dalbo's one context; `pageText` and `pagesTouched` become `renderPage` and `pagesTouched` over
   `PAGE_KINDS`; `pages.ts` removed. Part 1's goldens pass unchanged. Its own commit.
3. **The facts changed once:** `sliks.ts`, `ROW_KINDS`, `kindRows` helpers; the migration by `pnpm exec drizzle-kit
   generate --name facts`; the migration's test (every store brought up, no slik rows moved, Evolu's old table left);
   the JSON store's bringing up (Design 7, A): `jsonLeft` becomes `jsonBroughtUp`, every log's rows read under the new
   schema and the config's claim moved, or `MIGRATE_ROW_INVALID` naming the row; its two scenarios in
   `facts-migrate.feature`.
4. **The labels' rules:** `LabelDefined`'s four fields, every label of today `on: "any"`, `by: "anyone"`,
   `because: "optional"`, `stands: "each"`, `status` `latest-per-agent`; the three responses; `defaults/labels.json`
   regenerated (`schemas:generate`), its blob new; `labelRefused` in `checkFacts`, so every store refuses a
   `rowLabelled` its rules don't take (a test per store kind through the contract suite); `labelledBy` and `standing`
   (Design 7, B), called by `label` before its write.
5. **The marks:** `markOf`, and its test over this repo's five agents, five icons and five colours.
6. **The three slik kinds:** query functions (`message`, `inbox`, `index`) and their zod schemas, unit tests on the
   structure from rows; the templates, `message` from `templates/message.md` version 1 with the per-agent lines
   (Design 7's words), `inbox` and `index` written from P32; goldens of each, passing `oxfmt --check`; each kind's
   path round trip and near-misses (`msg-41-abc.md`, `by-a.b`, `%20`, `msg-007.md`); `PAGES_OF` naming every fact
   type, a test over each write that the files changed are exactly those.
7. **The write check:** `mayWrite` in `pagesWritten.ts`'s write and delete; a page whose file lacks the line kept
   named stale and said (Design 7), the facts kept; `board.md` and a hand-kept `msg-1.md` refused; a store with no slik
   rows and the hand-kept boxes beside it, nothing written.
8. **`pages render`:** its catalog entry in `pageCommands.ts` (from the guide's wish), its parser from it, the command,
   and `pages-render.feature` (Design 7's output and exits; the boxes beside a store with no slik rows; a stale page
   after a template's change).
9. **`label`:** its catalog entry, `slikReferenceOf`, the parser, the command (one `rowLabelled`, the message's page
   re-rendered by the write), and `label.feature`: each refusal of Design 7, a change of response, the page's line;
   slik rows by `facts import` (Design 7).
10. **`slice add --owner`:** the catalog entry's option, the three facts in one write, both or neither; scenarios
    beside `slice add`'s.
11. **The docs** (below), and `pnpm check`; the timings (a write's render; `pages render` over the shared store).

## Words, in docs

In the commit of the part that changes them; on `records` in the records worktree, named for the landing's checkpoint.

- **`docs/guide/commands.md`** (`records`): `pages render` and `label <reference> <label>` from wish to built, their
  options, outputs and refusals; `slice add`'s `--owner`; the table of what each writes (parts 8, 9, 10).
- **`docs/guide/data/sliks.md`**: `slikRelatesTo` and its five relations in place of `slikAnswers` and `replacesSlikId`
  (part 3). **`data/said-about-rows.md`**: the labels' four fields, the three responses (part 4).
- **`docs/guide/concepts.md`**: a page kind as query then template; the generated line; responses (parts 2, 6, 9).
- **`docs/guide/stores.md`**: the write check (part 7); **`processes/records.md`**, Checkpoints: `pages render
  --check` before `records` is committed (part 8).
- **`packages/dalbo/README.md`**: the pages, the commands, where the code lives. **`docs/dalbo/features/README.md`**:
  the two features. **AGENTS.md**: none, unless the checkpoint's line goes there too.

## Before handoff

Every test and fixture searched for `slikAnswers`, `replacesSlikId`, `pageText`, `pagesTouched` and `labels.json`'s
blob; any fixture holding a slik header or inbox line checked against the scrubber's shapes (R3); `main` merged in;
`pnpm check --force`. The hand-off asks cl-rv1 (the verification) and cl-albo1 (principal of `dalbo`); its risk is the
migration's (every `…_kind` table rebuilt) and the JSON store's bringing up.

## Amendments

- **I1, templates are TypeScript functions, not a template language** (devalbo, 2026-12-20, my ask 11, after I'd begun a
  Mustache-compatible renderer of my own, removed uncommitted: "i hope we're not creating our own templating language";
  then "stick with typescript... as we implement each rendering location, we can figure out how to template for that
  location"; and of the structures, "zod schema actually makes sense in case data becomes serialized"). Each kind keeps
  its query function and its structure under a zod schema; its template is a typed function from that structure to the
  page's text, a module in `src/pages/templates/`. Out: `TemplateRef`, `resolveTemplate`, the walk-up and a template's
  blob. The amendment to Design 2 is cl-albo1's to frame (cl-vk7 msg 192).
- **I2, `on` and `because` hold at `facts import` too** (cl-albo1 msg 466, Design 7, B): checked in `checkFacts` at every
  write, an import's included; `by` and `ALREADY_SAID` by the writer of a `rowLabelled` alone, never at import or copy.
- **I3, R8 and R9: old rows rewritten, and item 166** (devalbo, 2026-12-20, through cl-albo1 msgs 477, 478 and 480; the
  plan's Design 7 as copied at `17d76c2`). Part 3's refusal of a `slikAnswers` row gives way to its rewrite; the refusal
  stays for a row of no kind any schema had. **Every `slikWritten` gets a new id, not only one that replaced another:**
  an id hashes the fact's fields, `replacesSlikId: null` among them, so dropping the field changes it; so every slik row,
  and every row naming one, is rewritten in a store that holds any. The shared store holds none. New parts, before part 6:
  - **3b, the rewrite, one code path** (`src/facts/migrating/rewrite.ts`): pure, from the old rows to the new facts,
    each keeping its author and time; a `slikAnswers` to a `slikRelatesTo` of `re`; a `slikWritten` to the same without
    `replacesSlikId`, and a `slikRelatesTo` of `replaces` where it had one; then every row with a field naming a changed
    id rewritten with the new id, in time order, until none names an old one; each new row with its `migrated` label
    (time the row's, author the runner, because `<old kind> <old id>, rewritten by <migration>`); the old ids mapped to
    the new, for the report. `migrated` added to the labels dalbo ships (`on` any, `by` anyone, `because` needed,
    `stands` each), `labels.json` and its blob new again. Unit tests over each kind rewritten and a message replaced,
    seen, answered and labelled.
  - **3c, the JSON store's rewrite** through its journal, the claim moved last, a rerun the same, a test stopping it
    halfway; `facts migrate` taking an author (`--author` or `DALBO_AUTHOR`); `MIGRATE-07` become the rewrite, a
    scenario for each kind rewritten, and one refusing a row of no kind.
  - **3d, SQLite and Evolu in place**, behind the backup the in-place way already makes: before SQLite's SQL migration,
    its old rows read (`slik_answers`, `slik_written`'s `replaces_slik_id`, and every row naming a slik), then in the
    same transaction the old rows deleted and the rewritten written. On Evolu the old table's rows read and the rewritten
    written in each author's own database, the labels in the runner's, and the old rows marked `isDeleted`, which
    dalbo's reads already skip. **Waiting on cl-albo1's answer** (msg 198): this deletes rows in a store, where the
    rebuild path would move the old store aside whole; the rebuild is pinned to the sixth migration and reads version
    1's tables, so it would need widening.
  - **3e, `facts import` of an older export** rewrites its rows by 3b's code path, each labelled; a scenario.
  - **3f, item 166:** `facts import` building a JSON store, and a trio's third; `facts copy` filling a trio's JSON store
    from its pair; their catalog entries first, then their scenarios.
- **I4, standing kept for each group** (cl-albo1 msg 480): the three responses one group (`RESPONSES`), any other
  `latest-per-agent` label its own, so a `status` never stands in place of a response. Built at `17d76c2`.
