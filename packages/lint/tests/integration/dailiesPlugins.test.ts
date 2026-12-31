import { freeText } from "dalbo-brands";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { OWN_PLUGINS } from "#src/lintCounts/ownPlugins.ts";
import { dailiesConfig } from "#tests/helpers/dailiesConfig.ts";
import type { Words } from "#tests/helpers/written.ts";

/** bfg's eleven plugins as the dailies' lint reads them (slice-023d): by oxlint's own reading of its config. */

/** It starts oxlint. */
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const pluginSchema = z.object({
  default: z.object({
    meta: z.object({ name: freeText("a plugin's name") }),
    rules: z.record(freeText("a rule of a plugin's"), z.looseObject({})),
  }),
});
/** Each by its path, as the lint's settings take it. */
const PLUGINS = await Promise.all(
  OWN_PLUGINS.map(async (path) => {
    const loaded = await vi.importActual<z.input<typeof pluginSchema>>(path);
    return pluginSchema.parse(loaded).default;
  }),
);

const rulesSchema = z.record(freeText("a rule, as oxlint prints it"), z.json());
const configSchema = z.object({
  rules: rulesSchema,
  overrides: z.array(z.object({ rules: rulesSchema })),
});

/** Each rule of a plugin's, by its whole name. */
const wholeNames = (rules: readonly Words[], plugin: Words) =>
  rules.map((rule) => `${plugin}/${rule}`);

describe("the dailies' lint", () => {
  it("has on every rule of bfg's eleven plugins, so one that's added is on its list or fails here", () => {
    // Arrange
    const every = PLUGINS.flatMap(({ meta, rules }) => wholeNames(Object.keys(rules), meta.name));
    const names = PLUGINS.map(({ meta }) => `${meta.name}/`);

    // Act
    const { rules, overrides } = configSchema.parse(dailiesConfig());

    // Assert
    const on = [rules, ...overrides.map((each) => each.rules)]
      .flatMap((each) => Object.keys(each))
      .filter((rule) => names.some((name) => rule.startsWith(name)));
    expect(PLUGINS).toHaveLength(11);
    expect(on.toSorted()).toStrictEqual(every.toSorted());
  });
});
