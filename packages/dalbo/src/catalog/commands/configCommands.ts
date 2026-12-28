import { USUAL } from "./longest.ts";

/** `config`, built (slice-043): data the catalog's schema checks at load. */
export const CONFIG_COMMANDS = [
  {
    id: "config",
    word: "config",
    line: "every setting there is: its value now, what's shipped, and where it's from",
    more: [
      "a section's name lists its settings; a setting's gives it whole, and what it may be",
      "each fault in config.json is said, and it exits 1 for any",
      "one is changed by editing config.json, and is in force at once: end an edit with this",
    ],
    arguments: [
      {
        id: "setting",
        word: "SETTING",
        kind: "a setting's or a section's name",
        line: "a section, as featureFlags, or a setting, as featureFlags.messagePages",
        needed: false,
        mark: "safe",
      },
    ],
    options: [
      {
        option: "author",
        needed: false,
      },
    ],
    reads: ["config.json, and dalbo's copy of the last right one"],
    writes: ["dalbo's copy of config.json, once it's right"],
    refuses: ["SETTING_NOT_FOUND"],
    longest: USUAL,
    concept: "Workspace config",
    contract: "config.feature",
  },
] as const;
