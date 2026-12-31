import { agentSchema, defaultLabelsBlob, factIdSchema, fileTextSchema } from "dalbo-facts";
import { jsonPathSchema } from "dalbo-store-json";
import { JSON_ROOT, keepingOver, memoryFileOps } from "dalbo-store-json/shared-test";
import { describe, expect, it } from "vitest";
import { logsBroughtUp } from "#tests/helpers/older/bringing/logsUp.ts";
import { REWRITES } from "#src/facts/migrating/steps.ts";
import { DALBOS } from "#tests/helpers/jsonStores.ts";
import { storeOf } from "#tests/helpers/older/oldInLogs.ts";

/** Which of two bad lines `facts migrate` names: every row is read before any is judged (slice-062c, What it changes). */

const ME = agentSchema.parse("cl-vk7");

describe("logs with a row of no kind, and a line that's no row in a later one", () => {
  it("are refused by the line that's no row, and nothing's changed", async () => {
    // Arrange
    const odd = {
      type: "slikAsked",
      id: factIdSchema.parse("C".repeat(22)),
      author: ME,
      fields: { atTime: "2026-12-13T10:03:00.000Z" },
    };
    const next = jsonPathSchema.parse(`${JSON_ROOT}/store/days/2026-12-14.log.jsonl`);
    const files = new Map([...storeOf([odd]), [next, fileTextSchema.parse("{not JSON\n")]]);
    const memory = memoryFileOps(new Map(files), new Set());
    const labelsBlob = await defaultLabelsBlob();
    const by = { runner: ME, migration: REWRITES, labelsBlob };

    // Act
    const refused = logsBroughtUp(keepingOver(memory, DALBOS, {}), JSON_ROOT, by);

    // Assert
    await expect(refused).rejects.toMatchObject({
      log: "store/days/2026-12-14.log.jsonl",
      line: 1,
    });
    expect(memory.files).toStrictEqual(files);
  });
});
