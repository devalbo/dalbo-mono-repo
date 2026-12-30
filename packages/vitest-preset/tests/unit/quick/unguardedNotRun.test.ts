import { describe, expect, it } from "vitest";
import { taskSchema } from "#src/quick/quick.contract.ts";
import { tasksRan } from "#src/quick/ran.ts";
import { spansIn } from "#src/quick/spans.ts";
import { taggedInSchema, testFileTextSchema } from "#src/tags/tags.contract.ts";
import { nodeOf } from "#tests/helpers/quick/featureNode.ts";

/** What a planted fault got past slice-031g's other cases by, of what never ran: the rest are in `unguarded.test.ts` (cl-rv1's review). */

describe("what isn't to run, or didn't", () => {
  it("is each scenario of a Rule that's blocked", () => {
    // Arrange
    const tagged = [
      nodeOf("feature", 1, {}, []),
      nodeOf("rule", 3, { "blocked-by:slice-002e": 2 }, [1]),
      nodeOf("scenario", 4, {}, [1, 3]),
    ];
    const text = testFileTextSchema.parse(
      "Feature: a\n@blocked-by:slice-002e\nRule: r\nScenario: s",
    );

    // Act
    const spans = spansIn(text, taggedInSchema.parse({ is: "read", notRead: [], tagged }));

    // Assert
    expect(spans.filter(({ is }) => is === "scenario").map(({ runs }) => runs)).toStrictEqual([
      false,
    ]);
  });

  it("counts a pass from a shared cache as from the cache", () => {
    // Arrange
    const actions = [{ label: "RunTask(a:lint)", status: "cached-from-remote" }];

    // Act
    const [ran] = tasksRan({ actions }, [taskSchema.parse("a:lint")]);

    // Assert
    expect(ran?.how).toBe("cached");
  });
});
