import { describe, expect, it } from "vitest";
import { vitestConfigsRun } from "#src/repo/vitestConfigs.ts";
import { repoOf } from "#tests/helpers/repoOf.ts";

/** vitest-configs-by-preset (src/repo/vitestConfigs.ts). */

const ROOMS = "packages/room/vitest.config.ts";
const FROM = 'from "dalbo-vitest-preset";';
const OURS = `import { packageConfig } ${FROM}\nexport default packageConfig(import.meta.dirname);`;
const VITESTS = 'import { mergeConfig } from "vitest/config";';
const BY_HAND = "isn't made by a function of dalbo-vitest-preset that asks for workers";

const ALLOWED = [
  ["a package's", ROOMS, OURS],
  [
    "one of another kind",
    "packages/room/vitest.property.config.mts",
    `import { packagePropertyConfig } ${FROM}\nexport default packagePropertyConfig("a");`,
  ],
  [
    "one by another name",
    ROOMS,
    `import { withWorkers as w } ${FROM}\nexport default w(ROOT, "unit", {});`,
  ],
  [
    "one merged with more",
    ROOMS,
    `import { packageConfig } ${FROM}\n${VITESTS}\nexport default mergeConfig(packageConfig("a"), {});`,
  ],
  [
    "the root's",
    "vitest.config.ts",
    'import { everyPackageConfig } from "#packages/vitest-preset/src/index.ts";\nexport default everyPackageConfig("a");',
  ],
  [
    "the preset's own",
    "packages/vitest-preset/vitest.config.ts",
    OURS.replace("dalbo-vitest-preset", "./src/index.ts"),
  ],
  [
    "the preset's own, by its name for it",
    "packages/vitest-preset/vitest.config.ts",
    OURS.replace("dalbo-vitest-preset", "#src/index.ts"),
  ],
];

const REFUSED = [
  ["one made by hand", "export default { test: {} };"],
  [
    "one by Vitest's own function",
    'import { defineConfig } from "vitest/config";\nexport default defineConfig({});',
  ],
  [
    "the preset's settings, which ask for no workers",
    `import { settingsOf } ${FROM}\nexport default settingsOf("a", {});`,
  ],
  [
    "a function of its own by the same name",
    "const packageConfig = () => ({});\nexport default packageConfig();",
  ],
  ["one from another file by the same name", OURS.replace("dalbo-vitest-preset", "./src/index.ts")],
  ["one from another package's own", OURS.replace("dalbo-vitest-preset", "#src/index.ts")],
  ["one merged from nothing of ours", `${VITESTS}\nexport default mergeConfig({}, {});`],
  ["one merged from what's spread", `${VITESTS}\nexport default mergeConfig(...both);`],
  ["one merged from nothing", `${VITESTS}\nexport default mergeConfig();`],
  [
    "one merged by a function of its own",
    `import { packageConfig } ${FROM}\nexport default mergeConfig(packageConfig("a"), {});`,
  ],
  [
    "all of the preset at once",
    `import * as preset ${FROM}\nexport default preset.packageConfig("a");`,
  ],
];

describe("vitest-configs-by-preset", () => {
  it.each(ALLOWED)("lets %s by", async (_what, path, text) => {
    // Act, Assert
    await expect(vitestConfigsRun([], repoOf({ [path]: text }, "lists"))).resolves.toStrictEqual({
      exit: 0,
      counts: [],
      lines: ["vitest-configs-by-preset ✓: 1 files"],
    });
  });

  it.each(REFUSED)("refuses %s", async (_what, text) => {
    // Act, Assert
    await expect(vitestConfigsRun([], repoOf({ [ROOMS]: text }, "lists"))).resolves.toStrictEqual({
      exit: 1,
      counts: [{ of: "made-by-hand", in: ROOMS, many: 1, needsApproval: false }],
      lines: [
        `✗ ${ROOMS}: ${BY_HAND}`,
        "vitest-configs-by-preset ✗: 1 found: export packageConfig(import.meta.dirname), or withWorkers(…) round its own settings",
      ],
    });
  });

  it("refuses one with nothing exported for Vitest", async () => {
    // Act
    const { counts, lines } = await vitestConfigsRun(
      [],
      repoOf({ [ROOMS]: "export const a = 1;" }, "lists"),
    );

    // Assert
    expect(lines[0]).toBe(`✗ ${ROOMS}: has no default export for Vitest to take`);
    expect(counts).toStrictEqual([
      { of: "no-default-export", in: ROOMS, many: 1, needsApproval: false },
    ]);
  });

  it("reads no config but those at the root and in a package's own folder", async () => {
    // Act
    const { lines } = await vitestConfigsRun(
      [],
      repoOf({ "packages/room/tests/vitest.config.ts": "" }, "lists"),
    );

    // Assert
    expect(lines).toStrictEqual(["✗ vitest-configs-by-preset: no file to read: not judged"]);
  });
});
