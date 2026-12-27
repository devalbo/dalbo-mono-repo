import type { SlikNumber } from "dalbo-facts";
import { agentSchema, slikNumberSchema } from "dalbo-facts";
import { describe, expect, it, vi } from "vitest";
import { boxFilesRefusal } from "#src/sliks/reads/boxes.ts";

/** Which message file has no row, asked with the store in hand by every send (slice-033c, cl-vk7/671#1). */

const [ONE, TWO] = [agentSchema.parse("cl-one"), agentSchema.parse("cl-two")];
const MANY = Array.from({ length: 300 }, (_none, at) => slikNumberSchema.parse(at + 1));
const named = (writer: typeof ONE) => (number: SlikNumber) => ({ writer, number });

describe("boxFilesRefusal", () => {
  it("goes through the messages once, however many files there are", () => {
    // Arrange
    const read = vi.fn<() => typeof ONE>(() => ONE);
    const held = MANY.map((number) => ({
      number,
      get writer() {
        return read();
      },
    }));

    // Act
    const refused = boxFilesRefusal(MANY.map(named(ONE)), held);

    // Assert
    expect(refused).toBeNull();
    expect(read).toHaveBeenCalledTimes(MANY.length);
  });

  it("names the first file with no row, though another's message has its number", () => {
    // Arrange
    const files = MANY.slice(0, 2).map(named(TWO));

    // Act
    const refused = boxFilesRefusal(files, MANY.map(named(ONE)));

    // Assert
    expect(refused).toMatchObject({ success: false, error: { code: "BOX_NOT_IMPORTED" } });
    expect(JSON.stringify(refused)).toContain("cl-two");
    expect(JSON.stringify(refused)).toContain(`"1"`);
    expect(JSON.stringify(refused)).not.toContain(`"2"`);
  });
});
