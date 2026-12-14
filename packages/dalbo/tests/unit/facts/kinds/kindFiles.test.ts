import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  defaultLabelsBlob,
  gitBlobOf,
  KIND_SCHEMAS_FOLDER,
  kindJsonSchema,
  kindSchemaFileOf,
  LABELS_FILE,
  labelsJson,
} from "../../../../src/facts/kinds/files.ts";
import { ROW_KINDS } from "../../../../src/facts/kinds/lists.ts";

const PACKAGE = join(import.meta.dirname, "..", "..", "..", "..");
const REGENERATE = "run `pnpm --filter dalbo schemas:generate`";

describe("the kinds' files (slice-003a2a, V24)", () => {
  it("are a JSON Schema a kind, and no other", () => {
    expect(readdirSync(join(PACKAGE, KIND_SCHEMAS_FOLDER)).toSorted(), REGENERATE).toEqual(
      ROW_KINDS.map((kind) => `${kind}.schema.json`).toSorted(),
    );
  });

  it.each(ROW_KINDS)("hold %s's JSON Schema equal to its source", (kind) => {
    const file = readFileSync(join(PACKAGE, kindSchemaFileOf(kind)), "utf8");
    expect(JSON.parse(file), `${kindSchemaFileOf(kind)} differs: ${REGENERATE}`).toEqual(
      kindJsonSchema(kind),
    );
  });

  it("hold the labels dalbo ships as their table gives them, byte for byte", () => {
    expect(
      readFileSync(join(PACKAGE, LABELS_FILE), "utf8"),
      `${LABELS_FILE} differs: ${REGENERATE}`,
    ).toBe(labelsJson());
  });
});

describe("a file's git blob (slice-003a2a, G5)", () => {
  it("is the one git hash-object gives, worked out by Web Crypto", async () => {
    // `git hash-object` of each, by hand (tests never run git).
    expect(await gitBlobOf(new Uint8Array())).toBe("e69de29bb2d1d6434b8b29ae775ad8c2e48c5391");
    expect(await gitBlobOf(new TextEncoder().encode("hello\n"))).toBe(
      "ce013625030ba8dba906f756967f9e9ca394464a",
    );
    expect(await defaultLabelsBlob()).toBe("f2c5c38910bb31222ef4d1b1947b7dc205b4d97b");
  });
});
