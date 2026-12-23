import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { kindJsonSchema, labelsJson } from "../../../src/facts/kinds/files.ts";
import { ROW_KINDS } from "../../../src/facts/kinds/lists.ts";
import {
  KIND_SCHEMAS_FOLDER,
  kindSchemaFileOf,
  LABELS_FILE,
} from "../../../src/workspace/shippedFiles.ts";

const PACKAGE = join(import.meta.dirname, "..", "..", "..");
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
