import {
  branchNamingSectionSchema,
  type ConfigSection,
  sectionNameSchema,
  settingDoesFreeTextSchema,
  settingMayBeFreeTextSchema,
  settingShownSchema,
} from "#src/workspace/config.contract.ts";

/**
 * This repo's branch kinds, and the rules that say a branch's kind by its name: tried in order, the first that matches,
 * and the last always does. A branch's content (docs only, or code) is apart from its kind, worked out from its files
 * (the guide's concepts, "Branch, its kind and its content"; backlog item 26). Its first reader is slice-003c.
 */
const SHIPPED = {
  nameRules: [
    {
      name: "main",
      kind: "main",
    },
    {
      name: "records",
      kind: "records",
    },
    {
      pattern: "^candidate/[^/]+(/[^/]+)*/\\d{4}-\\d{2}-\\d{2}-\\d+-attempt-\\d+$",
      kind: "candidate",
    },
    {
      pattern: "^slice-\\d{3}[0-9a-z]*-[a-z0-9-]+-squashed$",
      kind: "squashed",
    },
    {
      pattern: "^slice-\\d{3}[0-9a-z]*-[a-z0-9-]+$",
      kind: "slice",
    },
    {
      pattern: ".*",
      kind: "unclassified",
    },
  ],
  branchKinds: {
    main: {
      about: "The repo's trunk: the target of landings.",
      commits: "no one directly",
      reaches: null,
      reviewed: false,
    },
    slice: {
      about: "A slice's or subslice's work, named for its slice.",
      commits: "its owner",
      reaches: "handoff, candidate, landing on its parent's branch or main",
      reviewed: true,
    },
    candidate: {
      about: "A target's proposed next commit, built by dalbo candidate build.",
      commits: "dalbo, once; none after; made by hand until slice-003c, under the same rule",
      reaches: "the target is fast-forwarded to it by dalbo candidate land",
      reviewed: false,
    },
    records: {
      about:
        "The system of record's branch: logs, reviews, shared documents. Who writes and who commits: formats.md, 'Where each fact is kept in the JSON store'.",
      commits: "devalbo now; dalbo, under its lock, once slice-003a is built",
      reaches: "archived into main, a plain merge, format check only",
      reviewed: false,
    },
    squashed: {
      about: "A slice's work squashed onto a new branch beside it.",
      commits: "devalbo",
      reaches: "as its slice",
      reviewed: true,
    },
    unclassified: {
      about:
        "No rule but the last matched: not classified at the moment. A new rule, or a rename, classifies it.",
      commits: "anyone, in their own worktree",
      reaches: null,
      reviewed: false,
    },
  },
};

export const BRANCH_NAMING: ConfigSection<typeof branchNamingSectionSchema.shape> = {
  name: sectionNameSchema.parse("branchNaming"),
  schema: branchNamingSectionSchema,
  shipped: () => branchNamingSectionSchema.parse(SHIPPED),
  about: {
    nameRules: {
      does: settingDoesFreeTextSchema.parse("which branch names mean which kind"),
      mayBe: settingMayBeFreeTextSchema.parse(
        "a list, tried in order, each a name or a pattern, and the kind it means",
      ),
    },
    branchKinds: {
      does: settingDoesFreeTextSchema.parse("what each kind of branch is for"),
      mayBe: settingMayBeFreeTextSchema.parse(
        "each kind by its name: about, commits, reaches, and whether it's reviewed",
      ),
    },
  },
  comesTo: {
    nameRules: ({ nameRules }) => settingShownSchema.parse(`${String(nameRules.length)} rules`),
    branchKinds: ({ branchKinds }) =>
      settingShownSchema.parse(Object.keys(branchKinds).join(", ") || "none"),
  },
};
