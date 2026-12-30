const PLACE = { file: "packages/dalbo/src/sliks/tx.ts", line: 218 };
const ASKED = {
  codemod: "name-needs",
  types: [{ file: "packages/dalbo/src/adapters/ports.ts", name: "Context" }],
  as: { file: "packages/dalbo/src/adapters/needs.ts", name: "Needs" },
  under: ["packages/dalbo/src"],
};

/** Each shape: one it takes, and one it refuses. */
export const EXAMPLES = {
  needsAskedSchema: { takes: [ASKED], refuses: [{ ...ASKED, under: [] }] },
  needNamedSchema: {
    takes: [
      { ...PLACE, from: null, to: ["files", "now"] },
      { ...PLACE, from: ["files", "now"], to: ["now"] },
    ],
    refuses: [{ ...PLACE, from: null, to: [] }],
  },
  needLeftSchema: {
    takes: [{ ...PLACE, why: "goes-on-whole", because: "{ ...ctx, print }" }],
    refuses: [{ ...PLACE, why: "unsure", because: "{ ...ctx, print }" }],
  },
  needsReportSchema: {
    takes: [{ asked: ASKED, named: [], left: [] }],
    refuses: [{ asked: ASKED, named: [] }],
  },
};
