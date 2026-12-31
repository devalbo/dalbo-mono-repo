import { describe, expect, it } from "vitest";
import type { SlikNumber } from "dalbo-facts";
import { factOfSchema, FACTS, agentSchema } from "dalbo-facts";
import { takeSliks } from "#src/sliks/rx.ts";
import { idOf } from "dalbo-facts/shared-test";
import { IN_REPO, READ } from "#tests/helpers/sliceCommands.ts";
import { rowsOf, rx, tx, txWorld } from "#tests/helpers/across/txWorld.ts";

/**
 * `sliks rx`'s marks (slice-012d, Design 2; RX-03 and RX-06, unit cases): what's shown is marked,
 * by id, after it's shown, and nothing else.
 */

const VK7 = agentSchema.parse("cl-vk7");

/** cl-rv1's two messages to cl-vk7. */
const twoSent = async () => {
  const fake = await txWorld("sqlite");
  await tx(fake, "one", "--to", "cl-vk7", "--author", "cl-rv1");
  await tx(fake, "two", "--to", "cl-vk7", "--author", "cl-rv1");
  return fake;
};

describe("sliks rx stopped while showing (RX-03)", () => {
  it("marks nothing seen, and the next run shows them all", async () => {
    // Arrange
    const fake = await twoSent();

    // Act
    const stopped = takeSliks(fake.ctx, IN_REPO, READ, VK7, () => {
      throw new Error("stopped");
    });

    // Assert
    await expect(stopped).rejects.toThrow("stopped");
    expect(rowsOf(fake, "slikSeen")).toStrictEqual([]);

    // Act, Assert
    const told = await rx(fake, "cl-vk7");
    expect(told.printed[0]).toMatch(/^pong: 2 new\n/u);
  });
});

describe("sliks rx, a message written after the read (RX-06)", () => {
  it("is left unseen, for the next run, the ones shown marked by id", async () => {
    // Arrange
    const fake = await twoSent();
    const third = factOfSchema(FACTS).parse({
      type: "slikWritten",
      repoId: rowsOf(fake, "slikWritten")[0]?.["repoId"],
      atTime: "1970-01-01T00:00:01.000Z",
      writtenByAgent: "cl-rv1",
      slikNumber: 3,
      slikText: "three",
    });
    const thirdId = idOf(third, "cl-rv1");
    const shown: SlikNumber[] = [];

    // Act
    const ran = await takeSliks(fake.ctx, IN_REPO, READ, VK7, (taken) => {
      shown.push(...taken.map(({ page }) => page.number));
      fake.rows.sqlite.set(thirdId, { fact: third, author: agentSchema.parse("cl-rv1") });
      const to = factOfSchema(FACTS).parse({
        type: "slikAddressedTo",
        atTime: "1970-01-01T00:00:01.000Z",
        slikId: thirdId,
        toAgent: "cl-vk7",
      });
      fake.rows.sqlite.set(idOf(to, "cl-rv1"), { fact: to, author: agentSchema.parse("cl-rv1") });
    });

    // Assert
    expect(ran.success).toBe(true);
    expect(shown).toStrictEqual([1, 2]);
    expect(rowsOf(fake, "slikSeen").map((row) => row["slikId"])).not.toContain(thirdId);
    expect(rowsOf(fake, "slikSeen")).toHaveLength(2);

    // Act, Assert
    const told = await rx(fake, "cl-vk7");
    expect(told.printed[0]).toMatch(/^pong: 1 new\n.*\[msg 3\]: three/u);
  });
});
