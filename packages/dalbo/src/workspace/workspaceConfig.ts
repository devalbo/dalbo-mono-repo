import { message, text } from "@optique/core/message";
import { type FilePath, filePathSchema, STORE_FILES, whyOf } from "dalbo-facts";
import type { CommandError } from "../commands/result.ts";
import { CONFIG_FILE, type ConfigFileFound } from "./config.contract.ts";
import type {
  ConfigAt,
  ConfigFiles,
  ConfigJudged,
  ConfigPlace,
  ConfigSaid,
} from "./configPorts.ts";
import { configInvalidError, usingBackup } from "./configWords.ts";
import { settingsSchema } from "./declared.ts";
import { judge, sectionsIn } from "./judge.ts";
import { EVERY_SECTION } from "./sections/every.ts";

/**
 * The workspace's config (slice-043): `config.json` under the JSON store's root, and dalbo's copy of the last right one
 * in the store's folder. The JSON store reads its flag by this too, so what's in force is decided in one place.
 */

/** The config can't be had, and a command asked for a setting: refused for every command, by `runRecorded`. */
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

/** The text in force, of the file's or its backup's; null for everything as shipped. */
const textInForce = (
  inForce: ConfigJudged["inForce"],
  file: ConfigFileFound,
  backup: ConfigFileFound,
) => {
  const from = inForce === "file" ? file : inForce === "backup" ? backup : ABSENT;
  return from.is === "text" ? from.text : null;
};

/** The config at a place, through its files: read again each time it's asked, so an edit is in force at once. */
export const configOver =
  (files: ConfigFiles, said: ConfigSaid): ConfigAt =>
  (place) => {
    const at = place === null ? null : configFilesAt(place);
    const found = (path: FilePath | undefined) =>
      path === undefined ? Promise.resolve(ABSENT) : files.found(path);
    const look = async () => {
      const [file, backup] = await Promise.all([found(at?.file), found(at?.backup)]);
      const judging = judge(EVERY_SECTION, file, backup);
      if (at !== null && judging.keep !== null) {
        await files.keep(at.backup, judging.keep).catch((thrown: unknown) => {
          said(
            message`dalbo: ${text(CONFIG_FILE)} is right, and its copy can't be written: ${text(whyOf(thrown))}. A slip in it later has no right one to go back to`,
          );
        });
      }
      const judged: ConfigJudged = { ...judging, file: at?.file ?? null, backup };
      return { judged, text: textInForce(judging.inForce, file, backup) };
    };
    return {
      judged: async () => (await look()).judged,
      read: async (section) => {
        const { judged, text: inForce } = await look();
        if (judged.inForce === "nothing") throw new ConfigInvalid(configInvalidError(judged));
        if (judged.inForce === "backup") said(usingBackup(judged));
        const read = inForce === null ? null : sectionsIn(inForce);
        const given = read?.is === "sections" ? read.sections[section.name] : undefined;
        return section.schema.parse({ ...section.shipped(), ...settingsSchema.parse(given ?? {}) });
      },
    };
  };
