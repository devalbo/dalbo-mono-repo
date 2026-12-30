import { describe, expect, it } from "vitest";
import { heldSourceSchema, lintConfigSchema } from "#src/switchedOff/switchedOff.contract.ts";
import { categoriesHeld, rulesOffIn } from "#src/switchedOff/rulesOff.ts";
import type { Fields, Json, Words } from "#tests/helpers/written.ts";
import { wordsOf } from "./asked.ts";

/** OFF-01 and OFF-02 (slice-040): what a config of ours turns off, and the three categories it holds. */

const FILE = "oxlint.config.ts";

/** Asked of a config, and of its text: written from it, a line a value, unless given. */
const asked = (config: Json, text: Words) =>
  rulesOffIn(lintConfigSchema.parse(config), heldSourceSchema.parse({ file: FILE, text }));
const offIn = (config: Json, text?: Words) => {
  const said = asked(config, text ?? JSON.stringify(config, null, 1));
  if (said.is === "not-in-text") return "not-in-text";
  return said.found.map(({ file, what }) => `${file} ${wordsOf(what)}`);
};

const over = (rules: Json) => ({ files: ["a.ts"], rules });

describe("a rule turned off in a config", () => {
  it.each([["off"], ["allow"], [0], [["off"]], [["allow", { max: 4 }]], [[0]]])(
    "is found, written %j",
    (setting) => {
      // Act, Assert
      expect(offIn({ rules: { "no-eval": setting } })).toStrictEqual([
        `${FILE} lint-rule-off no-eval`,
      ]);
    },
  );

  it.each([["warn"], [1], ["error"], ["deny"], [2], [["error", { off: "off" }]]])(
    "isn't one, written %j",
    (setting) => {
      // Act, Assert
      expect(offIn({ rules: { "no-eval": setting } })).toStrictEqual([]);
    },
  );

  it("is found in `overrides`, each one, with those of the whole", () => {
    // Arrange
    const config = {
      rules: { "no-eval": "off", "no-alert": "error" },
      overrides: [over({ "no-alert": "off" }), { files: ["b.ts"] }, over({ "no-empty": 0 })],
    };

    // Act, Assert
    expect(offIn(config)).toStrictEqual([
      `${FILE} lint-rule-off no-eval`,
      `${FILE} lint-rule-off no-alert`,
      `${FILE} lint-rule-off no-empty`,
    ]);
  });
});

describe("where a rule is turned off", () => {
  it("is at the line its text names it", () => {
    // Arrange
    const text = 'export default {\n  rules: {\n    "no-eval": "off",\n  },\n};\n';

    // Act, Assert
    expect(asked({ rules: { "no-eval": "off" } }, text)).toMatchObject({
      is: "read",
      found: [{ line: 3 }],
    });
  });

  it("is refused where the text doesn't name it, as one a function gives, naming the rule", () => {
    // Arrange
    const text = 'export default { rules: { "no-alert": "error", ...others() } };\n';

    // Act
    const said = asked({ rules: { "no-alert": "error", "no-eval": "off" } }, text);

    // Assert
    expect(said).toMatchObject({ is: "not-in-text", report: { exit: 2 } });
    expect(JSON.stringify(said)).toContain("no-eval");
  });

  it("isn't named by a longer rule's name", () => {
    // Arrange
    const text = 'export default { rules: { "no-eval-ever": "error", ...others() } };\n';

    // Act, Assert
    expect(offIn({ rules: { "no-eval-ever": "error", "no-eval": "off" } }, text)).toBe(
      "not-in-text",
    );
  });

  it.each([["of"], ["OFF"], [3], [false], [[]]])("isn't read at all, written %j", (setting) => {
    // Act, Assert
    expect(() => offIn({ rules: { "no-eval": setting } })).toThrow("no-eval");
  });
});

/** One at `undefined` isn't written. */
const held = (categories: Fields) => {
  const written = Object.entries(categories).filter(([, level]) => level !== undefined);
  return categoriesHeld(lintConfigSchema.parse({ categories: Object.fromEntries(written) }));
};

describe("the three categories", () => {
  const HELD = { correctness: "error", suspicious: "error", pedantic: "error" };

  it("pass at `error`, others beside them as they like", () => {
    // Act, Assert
    expect(held(HELD).exit).toBe(0);
    expect(held({ ...HELD, style: "off" }).exit).toBe(0);
  });

  it.each(
    ["correctness", "suspicious", "pedantic"].flatMap((name) =>
      ["warn", "off", "allow", 0, undefined].map((level) => ({ name, level })),
    ),
  )("fail with $name at $level, naming it", ({ name, level }) => {
    // Act
    const said = held({ ...HELD, [name]: level });

    // Assert
    expect(said.exit).toBe(1);
    expect(said.lines.join("\n")).toContain(name);
    expect(said.counts).toStrictEqual([
      { of: `category-lowered/${name}`, in: "oxlint.config.ts", many: 1, needsApproval: false },
    ]);
  });

  it("fail with none written", () => {
    // Act, Assert
    expect(held({}).exit).toBe(1);
    expect(categoriesHeld(lintConfigSchema.parse({})).exit).toBe(1);
  });
});
