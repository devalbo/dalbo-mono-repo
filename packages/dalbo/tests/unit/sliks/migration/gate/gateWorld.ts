import { formatMessage } from "@optique/core/message";
import { type Fake, path } from "../../../../helpers/fakeContext.ts";
import { envValueSchema } from "../../../../../src/adapters/ports.ts";
import { agentNameSchema } from "../../../../../src/facts/kinds/brands.ts";
import { migrationGate } from "../../../../../scripts/migrate-boxes/gate.ts";
import {
  AGENTS,
  DATED,
  inBox,
  messageText,
  migrateAs,
  migrationWorld,
  RELAY,
  type WorldOf,
} from "../rows/world.ts";

/**
 * The gate's world (slice-012f, part 8): every author's box, one message each, each run into a trio's store whose
 * JSON root holds the reports; then the gate as one author, and its answer in words.
 */

export const ROOT = "/records/sor";
export const reportAt = (author: string): string => `${ROOT}/sliks/migration/${author}.jsonl`;

const SHORTS = AGENTS.map(({ short }) => String(short));

/** Each author's box: a message to the next, and an inbox dated. */
const boxes = Object.fromEntries(
  SHORTS.flatMap((short, at) => [
    [
      inBox(short, "msg-1.md"),
      messageText(
        `${short} → ${SHORTS[(at + 1) % SHORTS.length] ?? ""} @ Dec 21 10:00:00 UTC [msg 1]:`,
      ),
    ],
    [inBox(short, "inbox.md"), DATED],
  ]),
);

/** Every author. */
export const EVERY = SHORTS;

/** A world whose every author has run once, unless left out. */
export const gateWorld = async (
  left: readonly string[] = [],
  world: Partial<WorldOf> = {},
): Promise<Fake> => {
  const fake = await migrationWorld({ boxes, store: "trio", root: ROOT, ...world });
  for (const short of SHORTS.filter((each) => !left.includes(each))) await migrateAs(fake, short);
  return fake;
};

/** Where the gate runs from, and the relay it's given: the repo, and the tests' relay, unless said. */
export interface GateFrom {
  readonly from?: string;
  readonly relay?: null;
}

/** The gate as `author`, its session started as it. */
export const gate = (
  fake: Fake,
  author = "cl-vk7",
  clanker: string | null = author,
  at: GateFrom = {},
) =>
  migrationGate(
    {
      ...fake.ctx,
      env: { ...fake.ctx.env, clanker: clanker === null ? null : envValueSchema.parse(clanker) },
    },
    path(at.from ?? "/repo"),
    {
      author: agentNameSchema.parse(author),
      agents: AGENTS,
      relay: at.relay === null ? null : RELAY,
    },
  );

/** The gate's refusal, its code and words; null where it holds. */
export const refusal = async (
  fake: Fake,
  author?: string,
  clanker?: string | null,
  at?: GateFrom,
) => {
  const result = await gate(fake, author, clanker, at);
  return result.success
    ? null
    : { code: result.error.code, words: formatMessage(result.error.message, { quotes: false }) };
};

/** An author's report, its text changed. */
export const edit = (fake: Fake, author: string, change: (text: string) => string): void => {
  fake.files.set(reportAt(author), change(fake.files.get(reportAt(author)) ?? ""));
};

/** A line appended to an author's report. */
export const append = (fake: Fake, author: string, line: unknown): void => {
  edit(fake, author, (text) => `${text}${JSON.stringify(line)}\n`);
};
