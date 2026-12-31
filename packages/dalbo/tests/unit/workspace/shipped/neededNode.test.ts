import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileTextSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { z } from "zod";

/** slice-078: the Node dalbo needs is this repo's own, `.nvmrc`'s, wherever somebody who installs dalbo is told it. */

const PACKAGE = join(import.meta.dirname, "..", "..", "..", "..");
const textAt = (...path: Parameters<typeof join>) =>
  fileTextSchema.parse(readFileSync(join(PACKAGE, ...path), "utf8"));

const NODE = textAt("..", "..", ".nvmrc").trim();
const manifestSchema = z.object({ engines: z.object({ node: fileTextSchema }) });

describe("the Node dalbo needs", { tags: ["slice:078"] }, () => {
  it("is .nvmrc's in package.json, which pnpm warns by where Node is older", () => {
    // Act
    const { engines } = manifestSchema.parse(JSON.parse(textAt("package.json")));

    // Assert
    expect(engines.node).toBe(`>=${NODE}`);
  });

  it("is .nvmrc's in the install page and in the skill", () => {
    // Act, Assert
    expect(textAt("INSTALLING.md")).toContain(`**Node ${NODE} or later**`);
    expect(textAt("skills", "dalbo-init", "SKILL.md")).toContain(`Node is ${NODE} or later`);
  });
});
