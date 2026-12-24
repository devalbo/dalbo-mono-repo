import { z } from "zod";
import {
  type ConfigSection,
  type ConfigShown,
  configProblemSchema,
  configWhyFreeTextSchema,
  type DeclareSection,
  settingNameSchema,
  settingShownSchema,
} from "./config.contract.ts";

/**
 * A section put in the list (slice-043): its own shape is known here and nowhere after, so what it holds, what's wrong
 * with it and what it comes to are all worked out here.
 */

/** A section as the file has it: its settings by name. */
export const settingsSchema = z.record(z.string(), z.json());

const shownOf = (value: unknown) => settingShownSchema.parse(JSON.stringify(value));

/** A shape's settings, each known to be one of its own. */
const keysOf = <Shape extends z.ZodRawShape>(shape: Shape) => {
  const keys = [];
  for (const key in shape) keys.push(key);
  return keys;
};

/** What zod found wrong, a line: where in the setting, when it's inside one, then what. */
const whyWrong = ({ issues }: z.ZodError, inside: boolean) =>
  configWhyFreeTextSchema.parse(
    issues
      .map(({ path, message }) =>
        inside && path.length > 0 ? `${path.map(String).join(".")}: ${message}` : message,
      )
      .join("; "),
  );

/** Refused as it's declared: a setting its shape would fill in, or let be left out, has a second home for what's shipped. */
const noneFilledIn = <Shape extends z.ZodRawShape>({ name, schema }: ConfigSection<Shape>) => {
  for (const [key, shape] of Object.entries(schema.shape)) {
    const setting = settingNameSchema.parse(`${name}.${key}`);
    if (z.strictObject({ [key]: shape }).safeParse({ [key]: undefined }).success) {
      throw new Error(
        `${setting} would be filled in by its shape, or may be left out: what's shipped is said by shipped() alone`,
      );
    }
  }
};

/** What's wrong with a section's settings, each by itself: one that isn't declared, one that isn't what it may be. */
const wrongAlone = <Shape extends z.ZodRawShape>(
  { name, schema }: ConfigSection<Shape>,
  given: z.output<typeof settingsSchema>,
): ConfigShown["problems"] => {
  const shapes = new Map(Object.entries(schema.shape));
  return Object.entries(given).flatMap(([key, value]) => {
    const shape = shapes.get(key);
    if (shape === undefined) {
      return [configProblemSchema.parse({ is: "not-known", found: `${name}.${key}` })];
    }
    const read = z.safeParse(shape, value);
    return read.success
      ? []
      : [
          configProblemSchema.parse({
            is: "wrong",
            setting: `${name}.${key}`,
            shown: shownOf(value),
            why: whyWrong(new z.ZodError(read.error.issues), true),
          }),
        ];
  });
};

/** What's wrong with settings each right alone: held to one another, those not in the file as shipped. */
const wrongTogether = <Shape extends z.ZodRawShape>(
  { name, schema }: ConfigSection<Shape>,
  settings: unknown,
): ConfigShown["problems"] => {
  const read = schema.safeParse(settings);
  return read.success
    ? []
    : [
        {
          is: "not-together",
          section: name,
          why: whyWrong(new z.ZodError(read.error.issues), false),
        },
      ];
};

export const declared: DeclareSection = (section) => {
  noneFilledIn(section);
  const { name, schema, about, comesTo } = section;
  return {
    name,
    standing: (inFile) => {
      const read = settingsSchema.safeParse(inFile === undefined ? {} : inFile);
      if (!read.success) {
        const why = configWhyFreeTextSchema.parse(`${name} isn't settings by name`);
        return { settings: [], problems: [{ is: "not-json", why }] };
      }
      const given = new Map(Object.entries(read.data));
      const shipped = new Map(Object.entries(section.shipped()));
      const settings = Object.fromEntries(
        [...shipped].map(([key, value]) => [key, given.has(key) ? given.get(key) : value]),
      );
      const alone = wrongAlone(section, read.data);
      const problems = alone.some(({ is }) => is === "wrong")
        ? alone
        : [...alone, ...wrongTogether(section, settings)];
      const now = schema.safeParse(settings);
      const standing = keysOf(schema.shape).map((key) => ({
        name: settingNameSchema.parse(`${name}.${key}`),
        about: about[key],
        shipped: shownOf(shipped.get(key)),
        now: {
          shown: shownOf(settings[key]),
          from: given.has(key) ? ("file" as const) : ("shipped" as const),
        },
        comesTo: now.success ? (comesTo?.[key]?.(now.data) ?? null) : null,
      }));
      return { settings: standing, problems };
    },
  };
};
