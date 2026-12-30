import { describe, expect, it, vi } from "vitest";
import { settlesBatch } from "#src/faults/settles.ts";
import { READ_ONLY } from "./seen.ts";

describe("settlesBatch", () => {
  it("leaves every mutation but the last alone", () => {
    // Act
    const first = settlesBatch(
      { index: 0, count: 2 },
      { resolve: vi.fn<() => void>(), reject: vi.fn<(error: Error) => void>() },
    );

    // Assert
    expect(first).toStrictEqual({});
  });

  it("has the last resolve the batch, or reject it with Evolu's error and SQLite's number", () => {
    // Arrange
    const resolve = vi.fn<() => void>();
    const reject = vi.fn<(error: Error) => void>();
    const last = settlesBatch({ index: 1, count: 2 }, { resolve, reject });

    // Act
    last.onSuccess?.();
    last.onError?.(READ_ONLY);

    // Assert
    expect(resolve).toHaveBeenCalledWith();
    const [refused] = reject.mock.calls.flat();
    expect(refused).toMatchObject({
      name: "EvoluRefusedError",
      message: "Evolu didn't store the facts: UnknownError: attempt to write a readonly database",
      errcode: 1544,
    });
  });
});
