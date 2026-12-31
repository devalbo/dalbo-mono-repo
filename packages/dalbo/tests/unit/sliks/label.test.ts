import { describe, expect, it } from "vitest";
import {
  referenceFreeTextSchema,
  becauseFreeTextSchema,
  labelSchema,
  slikNumberSchema,
  factOfSchema,
  FACTS,
  agentSchema,
  defaultLabelsBlob,
  type Agent,
} from "dalbo-facts";
import { type LabelAsked, labelSlik, slikReferenceOf } from "#src/sliks/label.ts";
import { seedBoth } from "#tests/helpers/fakeContext.ts";
import { cli } from "#tests/helpers/cli.ts";
import { idOf, REPO_ID } from "dalbo-facts/shared-test";
import { IN_REPO, WRITE, workspace } from "#tests/helpers/sliceCommands.ts";
import { plainResult } from "#tests/helpers/plainError.ts";

/**
 * `label`'s core (slice-012c, Design 1 and 7): one `rowLabelled` on a message by its writer and
 * number, after every rule its definition has; the reason a plain value until ask 15 names its option.
 */

const VK7 = agentSchema.parse("cl-vk7");
const RV1 = agentSchema.parse("cl-rv1");
const AT = "2026-12-05T22:00:00.000Z";

const FACT = factOfSchema(FACTS);

const MESSAGE = FACT.parse({
  type: "slikWritten",
  repoId: REPO_ID,
  atTime: AT,
  writtenByAgent: VK7,
  slikNumber: 181,
  slikText: "a message",
});
const MESSAGE_ID = idOf(MESSAGE, VK7);

/** cl-vk7's msg 181, to cl-rv1; `devalbo` runs the commands, so is no addressee unless `to` says. */
const messageTo = (to: readonly Agent[]) => {
  const fake = workspace({});
  seedBoth(fake.rows, MESSAGE, VK7);
  for (const agent of to) {
    const address = { type: "slikAddressedTo", atTime: AT, slikId: MESSAGE_ID, toAgent: agent };
    seedBoth(fake.rows, FACT.parse(address), VK7);
  }
  return fake;
};
const withMessage = () => messageTo([RV1]);

type Said = "accepted" | "declined" | "questioned" | "comment" | "bogus";
type RuleRefused = "LABEL_NOT_YOURS" | "REASON_NEEDED" | "REASON_NOT_TAKEN";
type Reason = "not mine" | "noted" | "fine";

const askedWhy = (label: Said, reason: Reason | null): LabelAsked => ({
  reference: { writer: VK7, number: slikNumberSchema.parse(181) },
  label: labelSchema.parse(label),
  reason: becauseFreeTextSchema.nullable().parse(reason),
});

const asked = (label: Said) => askedWhy(label, null);

const as = (author: "cl-rv1" | "cl-albo1") => ({ ...WRITE, author: agentSchema.parse(author) });

const codeOf = (result: Awaited<ReturnType<typeof labelSlik>>) =>
  result.success ? "written" : result.error.code;

/** A reference read from its words. */
const read = (...[text]: Parameters<typeof referenceFreeTextSchema.parse>) =>
  slikReferenceOf(referenceFreeTextSchema.parse(text));

/** A refusal's code and its message's first words. */
const saidOf = (result: Awaited<ReturnType<typeof labelSlik>>) => {
  const plain = plainResult(result);
  return plain.success ? null : { code: plain.error.code, message: plain.error.message };
};

describe("a message's reference (slice-012c, Design 1)", () => {
  it("reads a writer and number, and refuses any other reference, REFERENCE_NOT_YET", () => {
    // Act, Assert
    expect(read("cl-vk7/181")).toStrictEqual({ success: true, data: { writer: VK7, number: 181 } });
    expect(plainResult(read("slice-001"))).toMatchObject({
      success: false,
      error: {
        code: "REFERENCE_NOT_YET",
        message:
          "slice-001 isn't a message's reference, its writer and number, as cl-vk7/181\na label on any other row waits on item 27: label a message",
      },
    });
    for (const text of ["cl-vk7/0", "Cl VK7/3", "cl-vk7/3/4"]) {
      expect(read(text).success).toBe(false);
    }
  });
});

describe("label (slice-012c, Design 1 and 7)", () => {
  it("writes one rowLabelled on the message, a response by an agent it's to", async () => {
    // Arrange
    const fake = withMessage();

    // Act
    const labelled = await labelSlik(
      fake.ctx,
      IN_REPO,
      as("cl-rv1"),
      askedWhy("declined", "not mine"),
    );

    // Assert
    expect(labelled).toMatchObject({
      success: true,
      data: {
        fact: {
          type: "rowLabelled",
          aboutKind: "slikWritten",
          aboutId: MESSAGE_ID,
          label: "declined",
          labelledAtEntry: false,
          labelledBecause: "not mine",
        },
      },
    });
  });
});

describe("label, said twice", () => {
  it("writes an agent's one response, and refuses a second, ALREADY_SAID (R11)", async () => {
    // Arrange
    const fake = withMessage();
    const by = as("cl-rv1");
    const said = async (given: LabelAsked) => {
      const labelled = await labelSlik(fake.ctx, IN_REPO, by, given);
      return codeOf(labelled);
    };

    // Act, Assert
    await expect(said(asked("questioned"))).resolves.toBe("written");

    // Arrange
    const noted = askedWhy("comment", "noted");

    // Act, Assert
    const labelled = await labelSlik(fake.ctx, IN_REPO, as("cl-albo1"), noted);
    expect(codeOf(labelled)).toBe("written");
    await expect(said(asked("questioned"))).resolves.toBe("ALREADY_SAID");
    await expect(said(askedWhy("declined", "not mine"))).resolves.toBe("ALREADY_SAID");
  });
});

describe("label, by anyone (slice-012c, Design 1 and 7)", () => {
  it("takes a label anyone gives from anyone, the message to no one, one no one signed not counted", async () => {
    // Arrange
    const fake = messageTo([]);
    const labelsBlob = await defaultLabelsBlob();
    const unsigned = {
      type: "rowLabelled",
      atTime: AT,
      aboutKind: "slikWritten",
      aboutId: MESSAGE_ID,
      label: "comment",
      labelsBlob,
      labelledAtEntry: false,
      labelledBecause: "noted",
    };
    seedBoth(fake.rows, FACT.parse(unsigned), null);

    // Act
    const labelled = await labelSlik(fake.ctx, IN_REPO, WRITE, askedWhy("comment", "noted"));

    // Assert
    expect(codeOf(labelled)).toBe("written");
  });
});

describe("label refused (slice-012c, Design 7)", () => {
  it("refuses a label off the repo's list, LABEL_UNKNOWN, naming the message and the list", async () => {
    // Act
    const refused = await labelSlik(withMessage().ctx, IN_REPO, as("cl-rv1"), asked("bogus"));

    // Assert
    expect(saidOf(refused)?.code).toBe("LABEL_UNKNOWN");
    expect(saidOf(refused)?.message).toMatch(
      /^cl-vk7\/181: bogus: it isn't one of the repo's labels\ngive one of /u,
    );
  });

  it("refuses a message not in the store, its writer's others there, SLIK_UNKNOWN", async () => {
    // Arrange
    const other = {
      ...asked("accepted"),
      reference: { writer: VK7, number: slikNumberSchema.parse(182) },
    };

    // Act
    const refused = await labelSlik(withMessage().ctx, IN_REPO, as("cl-rv1"), other);

    // Assert
    expect(plainResult(refused)).toMatchObject({
      success: false,
      error: {
        code: "SLIK_UNKNOWN",
        message:
          "no message cl-vk7/182 in the store\nname one by its writer and number, as its page does",
      },
    });
  });
});

describe("label refused by its rules (slice-012c, Design 7)", () => {
  it("refuses each of its rules' refusals, naming the message, nothing written", async () => {
    // Arrange
    const fake = withMessage();
    const cases: readonly (readonly [ReturnType<typeof as>, LabelAsked, RuleRefused])[] = [
      [as("cl-albo1"), asked("accepted"), "LABEL_NOT_YOURS"],
      [as("cl-rv1"), asked("declined"), "REASON_NEEDED"],
      [as("cl-rv1"), askedWhy("accepted", "fine"), "REASON_NOT_TAKEN"],
    ];

    // Act, Assert
    for (const [by, given, code] of cases) {
      const refused = await labelSlik(fake.ctx, IN_REPO, by, given);
      expect(saidOf(refused)?.code).toBe(code);
      expect(saidOf(refused)?.message).toMatch(/^cl-vk7\/181: /u);
    }
    expect(fake.rows.sqlite.size).toBe(2);
  });
});

describe("dalbo label's command line (slice-012c, R10)", () => {
  it("labels a message, said as slice assign says its write, --reason the label's", async () => {
    // Arrange
    const fake = withMessage();

    // Act
    const { code, printed } = await cli(
      fake,
      "label",
      "cl-vk7/181",
      "declined",
      "--reason",
      "not mine",
      "--author",
      "cl-rv1",
    );

    // Assert
    expect([code, printed]).toStrictEqual([
      0,
      [expect.stringMatching(/^dalbo: cl-vk7\/181 labelled declined \S{8} to sqlite and evolu$/u)],
    ]);

    // Act
    const accepted = await cli(
      withMessage(),
      "label",
      "cl-vk7/181",
      "accepted",
      "--author",
      "cl-rv1",
    );

    // Assert
    expect(accepted.code).toBe(0);
  });

  it("refuses a reference not a message's, REFERENCE_NOT_YET, exit 2", async () => {
    // Act
    const { code, printed } = await cli(withMessage(), "label", "slice-001", "accepted");

    // Assert
    expect([code, printed[0]]).toStrictEqual([
      2,
      "dalbo: REFERENCE_NOT_YET: slice-001 isn't a message's reference, its writer and number, as cl-vk7/181\n  a label on any other row waits on item 27: label a message",
    ]);
  });
});
