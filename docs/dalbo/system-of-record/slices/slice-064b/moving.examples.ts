const MOVE = { from: "packages/dalbo/src/sliks/tx.ts", to: "packages/messages/src/tx.ts" };
const RENAME = {
  codemod: "rename",
  file: "packages/store-interface/src/storeKeeping.contract.ts",
  of: "StoreKeeping",
  name: "opened",
  to: "openedFor",
  withSchemaKeys: false,
};
const PLACE = { file: MOVE.from, line: 4 };

/** What each schema of the contract beside this takes and refuses. */
export const EXAMPLES = {
  moveSchema: {
    takes: [MOVE, { from: "packages/dalbo/src/sliks", to: "packages/messages/src" }],
    refuses: [
      { from: MOVE.from, to: MOVE.from },
      { from: "packages/dalbo/src", to: "packages/dalbo/src/sliks" },
    ],
  },
  moveAskedSchema: {
    takes: [{ codemod: "move", moves: [MOVE] }],
    refuses: [{ codemod: "move", moves: [] }],
  },
  renameAskedSchema: {
    takes: [RENAME, { ...RENAME, of: null }],
    refuses: [
      { ...RENAME, to: "opened" },
      { ...RENAME, to: "opened for" },
    ],
  },
  mentionSchema: {
    takes: [
      { ...PLACE, in: "string" },
      { ...PLACE, in: "by-place" },
      { ...PLACE, in: "own-index" },
    ],
    refuses: [{ ...PLACE, in: "import" }],
  },
  ruleLeftSchema: {
    takes: [
      { ...PLACE, covers: "packages/dalbo/src/**/*.ts", only: "the-old-place", moved: MOVE.to },
    ],
    refuses: [{ ...PLACE, covers: "", only: "the-old-place", moved: MOVE.to }],
  },
  packageChangedSchema: {
    takes: [
      {
        package: "packages/messages",
        dependsOn: [{ name: "zod", in: "dependencies", ours: false }],
        entries: [{ entry: "./made", file: "packages/messages/src/made.ts" }],
        gives: [{ name: "Slik", usedBy: "code" }],
      },
    ],
    refuses: [
      { package: "packages/messages", dependsOn: ["zod"], entries: [], gives: [] },
      { package: "packages/messages", dependsOn: [], entries: [], gives: ["Slik"] },
    ],
  },
  rowMovedSchema: {
    takes: [{ list: "naked-types.approved.json", file: MOVE.from, to: MOVE.to, most: 3 }],
    refuses: [{ list: "naked-types.approved.json", file: MOVE.from, to: MOVE.to, most: 0 }],
  },
  movedReportSchema: {
    takes: [
      {
        asked: { codemod: "move", moves: [MOVE] },
        saving: "only-says",
        moved: [MOVE],
        changed: [],
        packages: [],
        rows: [],
        rules: [],
        mentions: [],
      },
    ],
    refuses: [{ asked: RENAME, saving: "only-says", moved: [MOVE] }],
  },
  renamedReportSchema: {
    takes: [
      {
        asked: RENAME,
        saving: "writes",
        changed: [{ file: RENAME.file, places: 1 }],
        schemaKeys: [],
        mentions: [],
      },
    ],
    refuses: [{ asked: RENAME, saving: "writes", changed: [], schemaKeys: [], mentions: [] }],
  },
  anotherRunningSchema: {
    takes: [
      { refused: "another-is-running", note: "node_modules/.codemod-running", running: false },
    ],
    refuses: [{ refused: "another-is-running", running: true }],
  },
  movingRefusedSchema: {
    takes: [
      {
        refused: "reaches-back",
        imports: [{ ...PLACE, reaches: "packages/dalbo/src/cli/args.ts" }],
      },
      { refused: "cant-be-given", places: [{ ...PLACE, why: "for-its-effect" }] },
      { refused: "another-is-running", note: "node_modules/.codemod-running", running: true },
    ],
    refuses: [
      { refused: "reaches-back", imports: [] },
      { refused: "too-hard" },
      { refused: "another-is-running", running: true },
    ],
  },
};
