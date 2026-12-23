const about = { does: "how many times a monitor may wake its clanker", mayBe: "1 to 100" };
const knob = { name: "monitor.wakes", about, shipped: "1", now: { from: "shipped" } };

/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  knobNameSchema: {
    takes: ["monitor.wakes", "flags.sliksPages"],
    refuses: ["wakes", "monitor.", "Monitor.wakes", "a.b.c"],
  },
  sectionNameSchema: { takes: ["flags"], refuses: ["", "feature-flags"] },
  knobDoesFreeTextSchema: { takes: [about.does], refuses: ["", "two\nlines"] },
  knobMayBeFreeTextSchema: { takes: ["true or false"], refuses: [" "] },
  configFileNameSchema: {
    takes: ["config/feature-flags.json"],
    refuses: ["feature-flags.json", "config/../x.json"],
  },
  knobAboutSchema: { takes: [about], refuses: [{ does: about.does }] },
  knobShownSchema: { takes: ["1", "true"], refuses: [""] },
  configWhyFreeTextSchema: { takes: ["101 is over 100"], refuses: [""] },
  knobStandingSchema: {
    takes: [
      knob,
      { ...knob, now: { from: "file", shown: "5" } },
      { ...knob, now: { from: "wrong", shown: "0", why: "at least 1" } },
    ],
    refuses: [
      { ...knob, now: { from: "file" } },
      { ...knob, now: { from: "wrong", shown: "0" } },
    ],
  },
  configProblemSchema: {
    takes: [{ is: "no-such-setting", file: "config/monitor.json", found: "wake" }],
    refuses: [{ is: "no-such-setting", file: "config/monitor.json" }],
  },
  configShownSchema: { takes: [{ knobs: [knob], problems: [] }], refuses: [{ knobs: [knob] }] },
  configRefusalSchema: { takes: ["CONFIG_INVALID"], refuses: ["FLAGS_WRONG"] },
};
