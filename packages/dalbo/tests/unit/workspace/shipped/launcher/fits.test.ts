import { agentSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { buildNameSchema } from "#src/workspace/shipped/builtHere.contract.ts";
import { known } from "#src/workspace/shipped/launcher/fits.ts";

/** The launcher's own patterns, held to the schemas they stand in for (slice-045d, Design 4; cl-vk7/606#4). */

const NAME = "4e351943c0e1-20261227T140501123Z";
const WORDS = [
  "cl-ops1",
  "0",
  "a".repeat(31),
  "a".repeat(32),
  "-a",
  "Cl",
  "",
  "a b",
  null,
  5,
  NAME,
  `${NAME}x`,
  `../${NAME}`,
  NAME.toUpperCase(),
  NAME.slice(1),
  NAME.replace("Z", ""),
  "node_modules",
];

describe("known", () => {
  it("takes the words agentSchema and buildNameSchema take, and no other", () => {
    // Act
    const [agents, names] = [
      WORDS.flatMap((word) => known("agent", word)),
      WORDS.flatMap((word) => known("buildName", word)),
    ];

    // Assert
    expect(agents).toStrictEqual(WORDS.filter((word) => agentSchema.safeParse(word).success));
    expect(names).toStrictEqual(WORDS.filter((word) => buildNameSchema.safeParse(word).success));
  });

  it("takes any path but an empty one, and any text", () => {
    // Act, Assert
    expect(["", "/a", null].flatMap((word) => known("path", word))).toStrictEqual(["/a"]);
    expect(["", "a", null].flatMap((word) => known("text", word))).toStrictEqual(["", "a"]);
  });
});
