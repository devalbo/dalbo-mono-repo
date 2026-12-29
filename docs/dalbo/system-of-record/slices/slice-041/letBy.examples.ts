const JUJUTSU = { what: "jujutsu's package", broughtBy: "item-404" };

export const EXAMPLES = {
  broughtBySchema: {
    takes: ["item-404", "slice-020"],
    refuses: ["jujutsu", "item-0", "slice-", ""],
  },
  nothingBuiltSchema: { takes: [JUJUTSU], refuses: [{ what: "jujutsu's package" }] },
  taggedEndSchema: {
    takes: [{ is: "passed" }, { is: "nothing-built", found: JUJUTSU }, { is: "other" }],
    refuses: [{ is: "nothing-built" }, { is: "skipped" }],
  },
  letByAnswerSchema: {
    takes: [
      { is: "let-by", note: "not built yet: jujutsu's package, item-404" },
      { is: "passes-now", note: "not-built:item-404: it passes now: take the tag off" },
      { is: "as-it-ended" },
    ],
    refuses: [{ is: "let-by" }],
  },
  letByMarkSchema: { takes: [{ letBy: "item-404" }], refuses: [{ letBy: "jujutsu" }, {}] },
  taggedRanSchema: {
    takes: [
      { test: "jujutsu: a", tag: "item-404", state: "skipped", mark: { letBy: "item-404" } },
      { test: "jujutsu: b", tag: "item-404", state: "passed", mark: null },
    ],
    refuses: [{ test: "jujutsu: c", tag: "item-404", state: "skipped" }],
  },
  waitingForSchema: {
    takes: [{ broughtBy: "item-404", tests: 34 }],
    refuses: [{ broughtBy: "item-404", tests: 0 }],
  },
};
