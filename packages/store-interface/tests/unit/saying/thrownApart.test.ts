import { describe, expect, it } from "vitest";
import { thrownApart } from "dalbo-store-interface";

/** A body's error told from its closes' (slice-033, Design 6; case 11). */

/** What's thrown when `body` ends as it does over stores whose closes each throw their words. */
const thrownBy = async (body: () => Promise<void>, ...closes: readonly Error["message"][]) => {
  try {
    await using opened = new AsyncDisposableStack();
    for (const words of closes) opened.defer(() => Promise.reject(new Error(words)));
    await body();
  } catch (error) {
    return error;
  }
  return null;
};
const BODY = new Error("the body's");
const failing = () => Promise.reject(BODY);
const worked = () => Promise.resolve();

describe("a body's error, its stores closed after it", () => {
  it("is as it is, with no close's, when every close works", async () => {
    // Arrange
    const thrown = await thrownBy(failing);

    // Act, Assert
    expect(thrownApart(thrown)).toStrictEqual({
      body: BODY,
      closes: null,
      every: "Error: the body's",
    });
    expect(thrownApart("no error").body).toBe("no error");
  });

  it("is the body's, under every close's, those said in the order they closed", async () => {
    // Arrange
    const thrown = await thrownBy(failing, "opened first", "opened last");

    // Act
    const { body, closes } = thrownApart(thrown);

    // Assert
    expect(body).toBe(BODY);
    expect(closes).toBe("Error: opened last\nError: opened first");
  });

  it("is none when the body worked: what's thrown is all the closes'", async () => {
    // Arrange
    const one = await thrownBy(worked, "the only one");
    const two = await thrownBy(worked, "first", "last");

    // Act, Assert
    expect(thrownApart(one).every).toBe("Error: the only one");
    expect(thrownApart(two).every).toBe("Error: last\nError: first");
  });
});
