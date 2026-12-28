const part = { folder: "packages/dalbo/src/commands", uses: ["dalbo-brands", "dalbo-facts"] };
const kept = { packages: ["dalbo-store-sqlite"], instead: "dalbo-facts' interface" };
const place = { file: "packages/dalbo/src/commands/a.ts", line: 3 };
const use = { is: "used", ...place, uses: "dalbo-store-sqlite" };
const files = { "packages/dalbo/src/commands/a.ts": ["dalbo-store-sqlite"] };

const workedOut = { file: "packages/dalbo/bin/here.ts", why: "it loads the build in use" };

/** What each schema of the contract beside this takes and refuses. */
export const EXAMPLES = {
  workedOutSchema: { takes: [workedOut], refuses: [{ file: workedOut.file }] },
  partRuleSchema: {
    takes: [part, { ...part, uses: [] }],
    refuses: [{ ...part, folder: "" }, { folder: part.folder }, { ...part, layer: "top" }],
  },
  partTableSchema: {
    takes: [
      { parts: [part], kept: [kept], mayWorkOut: [] },
      { parts: [part], kept: [], mayWorkOut: [workedOut] },
    ],
    refuses: [
      { parts: [part], kept: [] },
      { parts: [part], kept: [], mayWorkOut: [{ ...workedOut, why: "" }] },
      { parts: [], kept: [], mayWorkOut: [] },
      { parts: [part, { ...part, uses: [] }], kept: [], mayWorkOut: [] },
      { parts: [part], kept: [{ ...kept, packages: [] }], mayWorkOut: [] },
      { parts: [part], kept: [{ ...kept, instead: "" }], mayWorkOut: [] },
    ],
  },
  packageUseSchema: {
    takes: [use, { ...use, is: "passed-on" }, { is: "untold", ...place, by: "worked-out" }],
    refuses: [
      { ...use, line: 0 },
      { ...use, uses: "" },
      { is: "used", ...place },
      { ...use, is: "untold" },
      { is: "untold", ...place },
    ],
  },
  partListSchema: {
    takes: [
      { approval: "devalbo: yes", files },
      { approval: "devalbo: yes", files: {} },
    ],
    refuses: [
      { files },
      { approval: "", files },
      { approval: "devalbo: yes", files: { "packages/dalbo/src/commands/a.ts": [] } },
      { approval: "devalbo: yes", files: { "packages/dalbo/src/commands/a.ts": 1 } },
    ],
  },
};
