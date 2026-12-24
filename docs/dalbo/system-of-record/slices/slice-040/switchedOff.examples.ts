/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  listableSwitchOffSchema: {
    takes: [
      { kind: "lint-rule-hidden", rule: "typescript/no-explicit-any" },
      { kind: "type-error-hidden", comment: "@ts-expect-error" },
      { kind: "coverage-hidden", hides: "start" },
      { kind: "format-hidden", tool: "oxfmt" },
      { kind: "lint-rule-off", rule: "typescript/prefer-readonly-parameter-types" },
    ],
    refuses: [
      { kind: "lint-rule-hidden" },
      { kind: "type-error-hidden", comment: "@ts-ignore" },
      { kind: "coverage-hidden", hides: "stop" },
      { kind: "format-hidden", tool: "oxfmt", rule: "any" },
    ],
  },
  switchedOffFoundSchema: {
    takes: [
      {
        is: "listable",
        file: "packages/dalbo/src/poll/poll.ts",
        line: 41,
        what: { kind: "format-hidden", tool: "prettier" },
      },
      {
        is: "never-allowed",
        file: "packages/dalbo/src/poll/poll.ts",
        line: 41,
        what: "every-lint-rule",
      },
    ],
    refuses: [
      { is: "listable", file: "packages/dalbo/src/poll/poll.ts", line: 41, what: "@ts-nocheck" },
    ],
  },
  switchedOffRowSchema: {
    takes: [
      {
        kind: "lint-rule-hidden",
        rule: "no-explicit-any",
        file: "packages/dalbo/src/poll/poll.ts",
        count: 1,
        why: "the library types it so",
        approvedBy: "devalbo, 2026-12-23",
      },
    ],
    refuses: [
      {
        kind: "lint-rule-hidden",
        rule: "no-explicit-any",
        file: "a.ts",
        count: 1,
        why: "",
        approvedBy: "devalbo",
      },
      { kind: "lint-rule-hidden", rule: "no-explicit-any", file: "a.ts", count: 1, why: "needed" },
      {
        kind: "lint-rule-hidden",
        rule: "no-explicit-any",
        file: "a.ts",
        count: 0,
        why: "needed",
        approvedBy: "devalbo",
      },
      {
        kind: "type-error-hidden",
        comment: "@ts-ignore",
        file: "a.ts",
        count: 1,
        why: "needed",
        approvedBy: "devalbo",
      },
    ],
  },
  switchedOffListSchema: {
    takes: [
      { approved: [] },
      {
        approved: [
          {
            kind: "lint-rule-hidden",
            rule: "no-explicit-any",
            file: "packages/dalbo/src/poll/poll.ts",
            count: 1,
            why: "the library types it so",
            approvedBy: "devalbo, 2026-12-23",
          },
        ],
      },
    ],
    refuses: [[], { approved: [{}] }],
  },
  heldSourceSchema: { takes: [{ file: "a.ts", text: "" }], refuses: [{ file: "", text: "" }] },
  ruleLevelSchema: {
    takes: ["off", "allow", 0, "warn", 1, "error", "deny", 2],
    refuses: ["none", 3, false],
  },
  ruleOffWordSchema: { takes: ["off", "allow", 0], refuses: ["warn", "Off", false] },
  ruleSettingSchema: {
    takes: ["off", ["off"], ["error", { max: 4 }]],
    refuses: [[], [{ max: 4 }], "of"],
  },
  lintConfigSchema: {
    takes: [
      { rules: { "no-eval": "off" } },
      { overrides: [{ files: ["a"], rules: { "no-eval": 0 } }] },
    ],
    refuses: [
      { extends: [{ rules: { "no-debugger": "off" } }] },
      { rules: ["no-eval"] },
      { rules: { "no-eval": "of" } },
    ],
  },
};
