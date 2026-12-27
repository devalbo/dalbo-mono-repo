import { counted, type Inferred } from "dalbo-brands";
import { type Agent, agentSchema, type DalboFacts, factId, type FactOf } from "dalbo-facts";
import { factOf } from "dalbo-facts/shared-test";
import { z } from "zod";

/**
 * A store as a repo's gets (slice-033c, Design 15): messages, each with the rows one has in dalbo's own, 13 or 14 as counted there on
 * 2026-12-27: whom it's to, who saw it, what it answers, its label, and the commands beside it with their measures.
 */

const countSchema = counted("rows, or a message's place among its author's", z.int().nonnegative());
export type Count = Inferred<typeof countSchema>;

/** Who wrote it all: none of them is one of the case's own, whose polls would show every message here. */
export const AUTHORS = ["cl-f1", "cl-f2", "cl-f3", "cl-f4", "cl-f5", "cl-f6"].map((name) =>
  agentSchema.parse(name),
);

const FROM = Date.parse("2026-12-11T00:00:00.000Z");
/** The days it's spread over, as many logs of the JSON store's. */
const DAYS_MS = 15 * 24 * 60 * 60 * 1000;
/** Some 1,600 characters, a message's usual length. */
const WORDS =
  "a message's words, as long as they are, with what was asked and what came of it. ".repeat(20);
const MEASURES = ["folder-lock-waited", "folder-lock-held", "sqlite-lock-held"];

type Fact = FactOf<DalboFacts>;

/** A command run beside a message, and its measures. */
const commandBeside = async (
  me: Agent,
  atTime: Fact["atTime"],
  nth: Count,
): Promise<readonly Fact[]> => {
  const ran = factOf("commandRan", {
    atTime,
    startedAt: atTime,
    commandTyped: `pnpm dalbo sliks tx ${nth}`,
  });
  const aboutId = await factId(ran, me);
  return [
    ran,
    ...MEASURES.map((measureName) =>
      factOf("measured", {
        atTime,
        aboutKind: "commandRan",
        aboutId,
        measureName,
        measuredValue: nth,
      }),
    ),
  ];
};

/** The `nth` message of `me`'s, of `of`, and its rows. */
const messageOf = async (me: Agent, nth: Count, of: Count): Promise<readonly Fact[]> => {
  const others = AUTHORS.filter((one) => one !== me);
  const to = [nth, ...(nth % 2 === 0 ? [] : [nth + 1])].map((at) => others[at % others.length]);
  const atTime = new Date(FROM + (nth * DAYS_MS) / (of + 1)).toISOString();
  const written = factOf("slikWritten", {
    atTime,
    writtenByAgent: me,
    slikNumber: nth,
    slikText: `${nth} ${WORDS}`,
  });
  const slikId = await factId(written, me);
  const commands = await Promise.all(
    [2 * nth, 2 * nth + 1].map((at) => commandBeside(me, written.atTime, at)),
  );
  return [
    written,
    ...to.map((toAgent) => factOf("slikAddressedTo", { atTime, slikId, toAgent })),
    factOf("slikSeen", { atTime, slikId, seenByAgent: me }),
    factOf("slikRelatesTo", { atTime, slikId, toSlikId: slikId, relation: "re" }),
    factOf("rowLabelled", { atTime, aboutKind: "slikWritten", aboutId: slikId, label: "accepted" }),
    ...commands.flat(),
  ];
};

/** One author's part of a store of `rows`: whole messages, so a few rows more than its share. */
export const usualRowsOf = async (me: Agent, rows: Count): Promise<readonly Fact[]> => {
  const first = await messageOf(me, 1, 1);
  const messages = Math.ceil(rows / AUTHORS.length / first.length);
  const made = await Promise.all(
    Array.from({ length: messages }, (_, at) => messageOf(me, at + 1, messages)),
  );
  return made.flat();
};
