import { z } from "zod";
import {
  configFileFoundSchema,
  type ConfigSection,
  sectionNameSchema,
  settingDoesFreeTextSchema,
  settingMayBeFreeTextSchema,
  settingShownSchema,
} from "../../../src/workspace/config.contract.ts";
import { declared } from "../../../src/workspace/declared.ts";
import { WRITTEN_AT } from "../../helpers/jsonStores.ts";

/** Sections of the tests' own (slice-043): the one flag there is now is to be retired. */
const says = {
  does: settingDoesFreeTextSchema.parse("what it does"),
  mayBe: settingMayBeFreeTextSchema.parse("what it may be"),
};
const waiting = {
  looks: z.int().min(1).max(10),
  every: z.int().min(1),
  note: z.string().nullable(),
};

/** Its looks and its seconds are held to one another: their product is at most 100. */
export const WAITING: ConfigSection<typeof waiting> = {
  name: sectionNameSchema.parse("testWaiting"),
  schema: z
    .strictObject(waiting)
    .refine(({ looks, every }) => looks * every <= 100, "over 100 seconds in all"),
  shipped: () => ({ looks: 3, every: 30, note: null }),
  about: { looks: says, every: says, note: says },
  comesTo: { looks: ({ looks, every }) => settingShownSchema.parse(`${String(looks * every)} s`) },
};
const showing = { pages: z.boolean(), sizes: z.strictObject({ wide: z.int() }) };
export const SHOWING: ConfigSection<typeof showing> = {
  name: sectionNameSchema.parse("testShowing"),
  schema: z.strictObject(showing),
  shipped: () => ({ pages: true, sizes: { wide: 80 } }),
  about: { pages: says, sizes: says },
};
export const SECTIONS = [declared(WAITING), declared(SHOWING)];
export { says };

/** A file as it's found holding `text`. */
export const holding = (text: unknown) =>
  configFileFoundSchema.parse({ is: "text", text, writtenAt: WRITTEN_AT });
export const ABSENT = configFileFoundSchema.parse({ is: "absent" });
export const NOT_READ = configFileFoundSchema.parse({ is: "not-read", why: "EACCES" });
