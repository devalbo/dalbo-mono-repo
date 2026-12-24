import { type fileTextSchema, timestampSchema } from "dalbo-facts";
import { z } from "zod";
import {
  type ConfigFileFound,
  configFileFoundSchema,
  type ConfigSection,
  sectionNameSchema,
  settingAboutSchema,
  settingShownSchema,
} from "#src/workspace/config.contract.ts";
import { declared } from "#src/workspace/declared.ts";

/**
 * Three sections of the tests' own, since the flag there is today is to be retired (slice-043): one whose settings are held
 * to each other and one says what it comes to, one of a flag, and one of an object, which is replaced whole.
 */

export const says = settingAboutSchema.parse({ does: "what it does", mayBe: "what it may be" });

const waitingShape = {
  looks: z.int().min(1).brand("TestLooks"),
  everySeconds: z.int().min(1).brand("TestSeconds"),
};
const waiting: ConfigSection<typeof waitingShape> = {
  name: sectionNameSchema.parse("testWaiting"),
  schema: z
    .strictObject(waitingShape)
    .refine(({ looks, everySeconds }) => looks * everySeconds <= 600, "over ten minutes in all"),
  shipped: () => z.strictObject(waitingShape).parse({ looks: 3, everySeconds: 30 }),
  about: { looks: says, everySeconds: says },
  comesTo: {
    looks: ({ looks, everySeconds }) => settingShownSchema.parse(`${looks * everySeconds} s`),
  },
};

export const pagesShape = { shown: z.boolean() };
const pages: ConfigSection<typeof pagesShape> = {
  name: sectionNameSchema.parse("testPages"),
  schema: z.strictObject(pagesShape),
  shipped: () => ({ shown: true }),
  about: { shown: says },
};

const kindsShape = { known: z.partialRecord(z.enum(["main", "slice"]), z.boolean()) };
const kinds: ConfigSection<typeof kindsShape> = {
  name: sectionNameSchema.parse("testKinds"),
  schema: z.strictObject(kindsShape),
  shipped: () => ({ known: { main: true, slice: true } }),
  about: { known: says },
};

export const SECTIONS = [declared(waiting), declared(pages), declared(kinds)];

/** A file there, holding this text. */
export const holding = (text: z.input<typeof fileTextSchema>): ConfigFileFound =>
  configFileFoundSchema.parse({
    is: "text",
    text,
    writtenAt: timestampSchema.parse("2026-12-23T18:20:00.000Z"),
  });
/** The same, of a value written as JSON. */
export const written = (value: z.input<ReturnType<typeof z.json>>): ConfigFileFound =>
  holding(JSON.stringify(value));
export const ABSENT = configFileFoundSchema.parse({ is: "absent" });
export const NOT_READ = configFileFoundSchema.parse({ is: "not-read", why: "EACCES" });
