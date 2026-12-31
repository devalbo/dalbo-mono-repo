import { fileTextSchema, repoPathSchema } from "dalbo-limits";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { brandNameWrittenSchema, brandPlaceSchema } from "#src/repo/brandNames.contract.ts";
import { brandsIn } from "#src/repo/brandNames.ts";

/** The brands a file defines (slice-047c, Design 1). By cl-rv1, from the contract. */

const FILE = repoPathSchema.parse("packages/toy/src/toy.ts");
/** A file's text, from its lines. */
const linesSchema = z
  .array(fileTextSchema)
  .transform((lines) => fileTextSchema.parse(lines.join("\n")));
/** Definitions, each as its name, its file and its line. */
const foundSchema = z
  .array(z.tuple([brandNameWrittenSchema, repoPathSchema, brandPlaceSchema.shape.line]))
  .transform((rows) => rows.map(([name, file, line]) => ({ name, at: { file, line } })));

describe("the brands a file defines", () => {
  it("are each found, with the line its call starts on", () => {
    // Act
    const brands = brandsIn(
      FILE,
      linesSchema.parse([
        'import { defaultBranded } from "dalbo-brands";',
        'const one = defaultBranded("FileText", z.string()).schema();',
        "export const two = {",
        "  deep: z.array(",
        "    defaultBranded(",
        '      "PackageFolder",',
        "      z.string(),",
        "    ).schema(),",
        "  ),",
        "};",
      ]),
    );

    // Assert
    expect(brands).toStrictEqual({
      found: foundSchema.parse([
        ["FileText", FILE, 2],
        ["PackageFolder", FILE, 5],
      ]),
      unnamed: [],
    });
  });

  it("are found twice where one file has the same name twice", () => {
    // Act
    const brands = brandsIn(
      FILE,
      linesSchema.parse([
        'defaultBranded("RegistryTestClash", z.string());',
        'expect(() => defaultBranded("RegistryTestClash", z.number())).toThrow();',
      ]),
    );

    // Assert
    expect(brands?.found).toStrictEqual(
      foundSchema.parse([
        ["RegistryTestClash", FILE, 1],
        ["RegistryTestClash", FILE, 2],
      ]),
    );
  });
});

describe("the brands a file defines in the midst of its code", () => {
  it("are found inside a function, and inside another brand's schema", () => {
    // Act
    const brands = brandsIn(
      FILE,
      linesSchema.parse([
        "const made = () =>",
        '  defaultBranded("Outer", z.array(defaultBranded("Inner", z.string()).schema()));',
      ]),
    );

    // Assert
    expect(brands?.found).toHaveLength(2);
    expect(brands?.found).toStrictEqual(
      expect.arrayContaining(
        foundSchema.parse([
          ["Outer", FILE, 2],
          ["Inner", FILE, 2],
        ]),
      ),
    );
  });
});

describe("what isn't a brand a file defines", () => {
  it.each([
    { what: "a line comment", text: '// defaultBranded("FileText", z.string())' },
    { what: "a doc comment", text: '/** `defaultBranded("FileText", z.string())` */' },
    { what: "a string", text: `const text = 'defaultBranded("FileText", z.string())';` },
    { what: "a template", text: 'const text = `defaultBranded("FileText", z.string())`;' },
    { what: "a name in a registry of its own", text: 'branded("Answer", z.string(), registry);' },
    {
      what: "another function of a module's",
      text: 'z["string"](); brands.branded("Answer", text);',
    },
    { what: "a call of what a call gives", text: 'made("one")("Answer", text);' },
    { what: "a family's name", text: 'familyBranded("Answer", z.string());' },
    { what: "the function, passed on and not called", text: "const make = defaultBranded;" },
    { what: "the function's own definition", text: "const defaultBranded = (name, schema) => 1;" },
    { what: "nothing at all", text: "" },
  ])("is $what", ({ text }) => {
    // Act, Assert
    expect(brandsIn(FILE, linesSchema.parse([text]))).toStrictEqual({ found: [], unnamed: [] });
  });
});

describe("`defaultBranded` by another way to it", () => {
  it.each([
    {
      what: "imported by another name",
      lines: [
        'import { defaultBranded as made } from "dalbo-brands";',
        'made("FileText", z.string());',
      ],
    },
    {
      what: "called on the module",
      lines: [
        'import * as brands from "dalbo-brands";',
        'brands.defaultBranded("FileText", text);',
      ],
    },
    {
      what: "given a template with nothing to fill in",
      lines: ["", "defaultBranded(`FileText`);"],
    },
  ])("is found, $what", ({ lines }) => {
    // Act
    const brands = brandsIn(FILE, linesSchema.parse(lines));

    // Assert
    expect(brands).toStrictEqual({
      found: foundSchema.parse([["FileText", FILE, 2]]),
      unnamed: [],
    });
  });

  it("is told from another function's import by another name", () => {
    // Act
    const brands = brandsIn(
      FILE,
      linesSchema.parse([
        'import { branded as made } from "dalbo-brands";',
        'made("Answer", text);',
      ]),
    );

    // Assert
    expect(brands).toStrictEqual({ found: [], unnamed: [] });
  });
});

describe("a file that doesn't parse", () => {
  it("gives null, and not a file with no names", () => {
    // Act, Assert
    expect(brandsIn(FILE, linesSchema.parse(["const = ;"]))).toBeNull();
  });
});

describe("a brand's name that isn't written out", () => {
  it.each([
    { what: "a helper's own variable", call: "defaultBranded(name, z.string())" },
    { what: "a property", call: "defaultBranded(names.one, z.string())" },
    {
      what: "a template with a part to fill in",
      call: `defaultBranded(\`\${name}Text\`, z.string())`,
    },
    { what: "one that begins with text", call: `defaultBranded(\`File\${name}\`, z.string())` },
    { what: "two joined", call: 'defaultBranded("File" + kind, z.string())' },
    { what: "one of two", call: 'defaultBranded(short ? "Id" : "LongId", z.string())' },
    { what: "a call's answer", call: 'defaultBranded(nameOf("x"), z.string())' },
    { what: "a list spread", call: "defaultBranded(...given)" },
  ])("is in `unnamed` with its place, as $what", ({ call }) => {
    // Act
    const brands = brandsIn(
      FILE,
      linesSchema.parse(["// a helper", `const make = (name) => ${call};`]),
    );

    // Assert
    expect(brands).toStrictEqual({ found: [], unnamed: [{ file: FILE, line: 2 }] });
  });

  it("leaves the ones beside it found", () => {
    // Act
    const brands = brandsIn(
      FILE,
      linesSchema.parse(['defaultBranded("FileText", text);', "defaultBranded(name, text);"]),
    );

    // Assert
    expect(brands).toStrictEqual({
      found: foundSchema.parse([["FileText", FILE, 1]]),
      unnamed: [{ file: FILE, line: 2 }],
    });
  });
});
