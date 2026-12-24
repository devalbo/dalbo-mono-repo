import { z } from "zod";
import {
  type ConfigSection,
  type DeclaredSection,
  type DeclareSection,
  sectionNameSchema,
  settingDoesFreeTextSchema,
  settingMayBeFreeTextSchema,
  settingShownSchema,
} from "./config.contract.ts";

/** Two sections of different shapes in one list, one with `comesTo`: compiled by the check, as the design needs it. */
const says = {
  does: settingDoesFreeTextSchema.parse("what it does"),
  mayBe: settingMayBeFreeTextSchema.parse("what it may be"),
};
const looks = { looks: z.int().brand("Looks"), everySeconds: z.int().brand("Seconds") };
const waiting: ConfigSection<typeof looks> = {
  name: sectionNameSchema.parse("testWaiting"),
  schema: z.strictObject(looks),
  shipped: () => z.strictObject(looks).parse({ looks: 3, everySeconds: 30 }),
  about: { looks: says, everySeconds: says },
  comesTo: { looks: (now) => settingShownSchema.parse(`${now.looks * now.everySeconds} s`) },
};
const shown = { pages: z.boolean() };
const pages: ConfigSection<typeof shown> = {
  name: sectionNameSchema.parse("testPages"),
  schema: z.strictObject(shown),
  shipped: () => ({ pages: true }),
  about: { pages: says },
};
const declared: DeclareSection = ({ name }) => ({
  name,
  standing: () => ({ settings: [], problems: [] }),
});
export const LISTED: readonly DeclaredSection[] = [declared(waiting), declared(pages)];

const about = { does: "how many times a monitor may wake its clanker", mayBe: "1 to 100" };
const setting = {
  name: "clankerMonitor.maxWakes",
  about,
  shipped: "1",
  now: { shown: "1", from: "shipped" },

  comesTo: null,
};

/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  settingNameSchema: {
    takes: ["clankerMonitor.maxWakes", "featureFlags.messagePages"],
    refuses: ["maxWakes", "clankerMonitor.", "ClankerMonitor.maxWakes", "monitor.wakes", "a.b.c"],
  },
  sectionNameSchema: {
    takes: ["featureFlags"],
    refuses: ["", "feature-flags", "flags", "FeatureFlags"],
  },
  settingDoesFreeTextSchema: { takes: [about.does], refuses: ["", "two\nlines"] },
  settingMayBeFreeTextSchema: { takes: ["true or false"], refuses: [" "] },
  settingAboutSchema: { takes: [about], refuses: [{ does: about.does }] },
  settingShownSchema: { takes: ["1", "true"], refuses: [""] },
  configWhyFreeTextSchema: { takes: ["101 is over 100"], refuses: [""] },
  settingStandingSchema: {
    takes: [
      setting,
      { ...setting, now: { shown: "5", from: "file" } },
      { ...setting, now: null },
      { ...setting, comesTo: "90 s" },
    ],
    refuses: [
      { ...setting, now: { from: "file" } },
      { ...setting, now: { shown: "5", from: "git" } },
    ],
  },
  configProblemSchema: {
    takes: [
      { is: "gone" },
      { is: "not-read", why: "EACCES" },
      { is: "not-json", why: "line 4: a comma is missing" },
      { is: "not-known", found: "clankerMonitor.maxWake" },
      { is: "wrong", setting: "clankerMonitor.maxWakes", shown: "0", why: "at least 1" },
      { is: "not-together", section: "clankerMonitor", why: "maxWakes is over its most" },
    ],
    refuses: [{ is: "wrong", shown: "0", why: "at least 1" }, { is: "not-known" }],
  },
  branchNamingSectionSchema: {
    takes: [
      {
        nameRules: [
          { name: "main", kind: "main" },
          { pattern: ".*", kind: "unclassified" },
        ],
        branchKinds: {
          main: { about: "the trunk", commits: "no one", reaches: null, reviewed: false },
        },
      },
    ],
    refuses: [
      { nameRules: [], branchKinds: {} },
      { nameRules: [{ kind: "main" }], branchKinds: {} },
    ],
  },
  configShownSchema: {
    takes: [{ settings: [setting], problems: [] }],
    refuses: [{ settings: [setting] }],
  },
  configFileFoundSchema: {
    takes: [
      { is: "absent" },
      { is: "text", text: "{}", writtenAt: "2026-12-23T18:20:00.000Z" },
      { is: "not-read", why: "EACCES" },
    ],
    refuses: [{ is: "text" }, { is: "not-read" }],
  },
  configRefusalSchema: { takes: ["CONFIG_INVALID"], refuses: ["FLAGS_WRONG"] },
};
