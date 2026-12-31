import { message, text } from "@optique/core/message";
import { filePathSchema, STORE_FILES, whyOf } from "dalbo-facts";
import type { CommandError } from "#src/commands/result.ts";
import { CONFIG_FILE, type ConfigFileFound } from "./config.contract.ts";
import type {
  ConfigAt,
  ConfigCopy,
  ConfigFiles,
  ConfigJudged,
  ConfigPlace,
  ConfigSaid,
} from "./configPorts.ts";
import { configInvalidError } from "./configWords.ts";
import { settingsSchema } from "./declared.ts";
import { judge, sectionsIn } from "./judge.ts";
import { SECTIONS } from "#src/workspace/sections/every.ts";

/**
 * The workspace's config (slice-043): `config.json` under the JSON store's root, and dalbo's copy of the last right one
 * in the store's folder, to put back by hand and never read from. The JSON store reads its flag by this too, so what's in force is decided in one place.
 */

/** The file is wrong, or can't be had, and a command asked for a setting: refused for every command, by `runRecorded`. */
export class ConfigInvalid extends Error {
  readonly refusal: CommandError;

  constructor(refusal: CommandError) {
    super("no setting can be read from the workspace's config");
    this.name = "ConfigInvalid";
    this.refusal = refusal;
  }
}

const ABSENT: ConfigFileFound = { is: "absent" };

/** Where the two files are. */
export const configFilesAt = ({ root, folder }: ConfigPlace) => ({
  file: filePathSchema.parse(`${root}/${CONFIG_FILE}`),
  backup: filePathSchema.parse(`${folder}/${STORE_FILES.configBackup}`),
});

/** The last right one, where there's one that reads as sections; null for one nobody could put back. */
const copyOf = (at: ConfigCopy["at"], backup: ConfigFileFound): ConfigCopy | null =>
  backup.is === "text" && sectionsIn(backup.text).is === "sections"
    ? { at, writtenAt: backup.writtenAt }
    : null;

/** The file and dalbo's copy of it; both not there where the store has no root. */
const foundAt = (
  files: ConfigFiles,
  at: Readonly<ReturnType<typeof configFilesAt>> | null,
): Promise<readonly [file: ConfigFileFound, backup: ConfigFileFound]> =>
  at === null
    ? Promise.resolve([ABSENT, ABSENT])
    : Promise.all([files.found(at.file), files.found(at.backup)]);

/** The config at a place, through its files: read again each time it's asked, so an edit is in force at once. */
export const configOver =
  (files: ConfigFiles, said: ConfigSaid): ConfigAt =>
  (place) => {
    const at = place === null ? null : configFilesAt(place);
    const look = async () => {
      const [file, backup] = await foundAt(files, at);
      const judging = judge(SECTIONS, file, backup);
      if (at !== null && judging.keep !== null) {
        try {
          await files.keep(at.backup, judging.keep);
        } catch (thrown) {
          said(
            message`dalbo: ${text(CONFIG_FILE)} is right, and its copy, ${text(STORE_FILES.configBackup)}, can't be written: ${text(whyOf(thrown))}. After a slip in it there'd be no right one to put back`,
          );
        }
      }
      const judged: ConfigJudged = {
        ...judging,
        file: at?.file ?? null,
        copy: at === null ? null : copyOf(at.backup, backup),
      };
      return { judged, file };
    };
    return {
      judged: async () => {
        const { judged } = await look();
        return judged;
      },
      read: async (section) => {
        const { judged, file } = await look();
        if (judged.inForce === "nothing") throw new ConfigInvalid(configInvalidError(judged));
        const read = file.is === "text" ? sectionsIn(file.text) : null;
        const given = read?.is === "sections" ? read.sections[section.name] : undefined;
        return section.schema.parse({ ...section.shipped(), ...settingsSchema.parse(given ?? {}) });
      },
    };
  };
