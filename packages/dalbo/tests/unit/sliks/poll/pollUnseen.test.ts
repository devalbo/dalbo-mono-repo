import { describe, expect, it } from "vitest";
import type { SlikNumber } from "dalbo-facts";
import { factOfSchema, FACTS, agentSchema } from "dalbo-facts";
import { pollFor } from "../../../../src/poll/poll.ts";
import { cli } from "../../../helpers/cli.ts";
import type { Fake } from "../../../helpers/fakeContext.ts";
import { idOf } from "dalbo-facts/shared-test";
import { IN_REPO, READ } from "../../../helpers/sliceCommands.ts";
import { rowsOf, tx, txWorld } from "../../../helpers/across/txWorld.ts";

/**
 * `poll`'s half of RX-06 (slice-012d, Design 7; a unit case, found missing at cl-rv1's sign-off,
 * F1): a message written while `poll` shows is left unseen, for the next poll; the marks name the
 * messages shown, by id, never a second read of the rows.
 */

const VK7 = agentSchema.parse("cl-vk7");
const RV1 = agentSchema.parse("cl-rv1");
const AT = "1970-01-01T00:00:01.000Z";

/** cl-rv1's third message to cl-vk7, its id, and what puts it straight into the store. */
const thirdIn = (fake: Fake) => {
  const third = factOfSchema(FACTS).parse({
    type: "slikWritten",
    repoId: rowsOf(fake, "slikWritten")[0]?.["repoId"],
    atTime: AT,
    writtenByAgent: "cl-rv1",
    slikNumber: 3,
    slikText: "three",
  });
  const thirdId = idOf(third, "cl-rv1");
  const to = factOfSchema(FACTS).parse({
    type: "slikAddressedTo",
    atTime: AT,
    slikId: thirdId,
    toAgent: "cl-vk7",
  });
  const write = () => {
    fake.rows.sqlite.set(thirdId, { fact: third, author: RV1 });
    fake.rows.sqlite.set(idOf(to, "cl-rv1"), { fact: to, author: RV1 });
  };
  return { thirdId, write };
};

describe("poll, a message written while it shows (RX-06)", () => {
  it("is left unseen, for the next poll, the ones shown marked by id", async () => {
    // Arrange
    const fake = await txWorld();
    await tx(fake, "one", "--to", "cl-vk7", "--author", "cl-rv1");
    await tx(fake, "two", "--to", "cl-vk7", "--author", "cl-rv1");
    const shown: SlikNumber[] = [];
    const { thirdId, write } = thirdIn(fake);

    // Act
    const ran = await pollFor(fake.ctx, IN_REPO, READ, { agent: VK7, check: false }, (polled) => {
      shown.push(...polled.fresh.map(({ page }) => page.number));
      write();
    });

    // Assert
    expect(ran.success).toBe(true);
    expect(shown).toEqual([1, 2]);
    expect(rowsOf(fake, "slikSeen").map((row) => row["slikId"])).not.toContain(thirdId);
    expect(rowsOf(fake, "slikSeen")).toHaveLength(2);

    // Act
    const {
      printed: [next],
    } = await cli(fake, "poll", "cl-vk7");

    // Assert
    expect(next).toMatch(/^## new\npong: 1 new\n.*\[msg 3\]: three/u);
  });
});
