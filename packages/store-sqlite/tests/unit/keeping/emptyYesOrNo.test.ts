import { openedSqlite } from "dalbo-store-sqlite";
import { defaultBranded } from "dalbo-brands";
import { agentSchema, factIdSchema, factTypeNameSchema, TEN_SECONDS } from "dalbo-facts";
import { NODE_TIMING } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { sqliteRowsAsWritten } from "#src/keeping/rowsAsWritten.ts";
import { unmadeFile } from "#tests/helpers/madeFile.ts";

/** A yes or no with nothing in it, read as it was written (slice-062a; cl-vk7's case). */

describe("a yes or no that's empty", () => {
  it(
    "is read as empty, and never as no",
    { tags: ["test-id:U-SQLITE-EMPTY-01", "guarantee:store/as-it-was-written"] },
    () => {
      // Arrange
      const file = unmadeFile();
      const type = factTypeNameSchema.parse("oddKind");
      const id = factIdSchema.parse("8QmTq0aXb1cD2eF3gH4iJw");
      using db = openedSqlite(file, { waitMs: TEN_SECONDS.ms(), readOnly: false });
      db.exec(
        `CREATE TABLE odd_kind (id TEXT, author TEXT, sure INTEGER); INSERT INTO odd_kind VALUES ('${id}', 'cl-vk7', NULL)`,
      );
      const sure = defaultBranded("Sure", z.boolean()).schema().nullable();

      // Act
      const rows = sqliteRowsAsWritten(file, new Map([[type, z.strictObject({ sure })]]), {
        lockWait: TEN_SECONDS,
        timing: NODE_TIMING,
      });

      // Assert
      expect(rows).toStrictEqual([
        { type, id, author: agentSchema.parse("cl-vk7"), fields: { sure: null }, at: null },
      ]);
    },
  );
});
