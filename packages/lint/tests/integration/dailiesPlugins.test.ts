import { freeText } from "dalbo-brands";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import immutablePlugin from "#src/immutable/immutablePlugin.ts";
import closedSetsPlugin from "#src/plugins/closedSets/closedSetsPlugin.ts";
import commentsPlugin from "#src/plugins/commentsPlugin.ts";
import flowPlugin from "#src/plugins/flowPlugin.ts";
import namedShapesPlugin from "#src/plugins/namedShapesPlugin.ts";
import namingPlugin from "#src/plugins/namingPlugin.ts";
import { boundariesPluginBy } from "#src/plugins/packageBoundaryPlugin.ts";
import parametersPlugin from "#src/plugins/parametersPlugin.ts";
import processesPlugin from "#src/plugins/processesPlugin.ts";
import sitePathsPlugin from "#src/plugins/sitePathsPlugin.ts";
import unwritablePlugin from "#src/plugins/unwritablePlugin.ts";
import { dailiesConfig } from "#tests/helpers/dailiesConfig.ts";
import { manifestsOf } from "#tests/helpers/manifests.ts";
import { AT, filesIn } from "#tests/helpers/sourceFiles.ts";
import type { Words } from "#tests/helpers/written.ts";

/** bfg's eleven plugins as the dailies' lint reads them (slice-023d): by oxlint's own reading of its config. */

/** It starts oxlint. */
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const PLUGINS = [
  boundariesPluginBy(manifestsOf({}), filesIn(AT, {})),
  closedSetsPlugin,
  commentsPlugin,
  flowPlugin,
  immutablePlugin,
  namedShapesPlugin,
  namingPlugin,
  parametersPlugin,
  processesPlugin,
  sitePathsPlugin,
  unwritablePlugin,
];

const rulesSchema = z.record(freeText("a rule, as oxlint prints it"), z.json());
const configSchema = z.object({
  rules: rulesSchema,
  overrides: z.array(z.object({ rules: rulesSchema })),
});

/** Each rule of a plugin's, by its whole name. */
const wholeNames = (rules: readonly Words[], plugin: Words | undefined) =>
  rules.map((rule) => `${plugin ?? ""}/${rule}`);

describe("the dailies' lint", () => {
  it("has on every rule of bfg's eleven plugins, so one that's added is on its list or fails here", () => {
    // Arrange
    const every = PLUGINS.flatMap(({ meta, rules }) => wholeNames(Object.keys(rules), meta?.name));
    const names = new Set(PLUGINS.map(({ meta }) => meta?.name));

    // Act
    const { rules, overrides } = configSchema.parse(dailiesConfig());

    // Assert
    const on = [rules, ...overrides.map((each) => each.rules)]
      .flatMap((each) => Object.keys(each))
      .filter((rule) => names.has(rule.split("/")[0]));
    expect(on.toSorted()).toStrictEqual(every.toSorted());
  });
});
