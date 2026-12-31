import { describe, expect, it } from "vitest";
import { counted, type Inferred, type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";
import { type CliWord, cliWordSchema } from "#src/cli/words.ts";
import { cli, type Ran } from "#tests/helpers/cli.ts";
import type { Fake } from "#tests/helpers/fakeContext.ts";
import { ROOT, tx, txWorld } from "#tests/helpers/across/txWorld.ts";

/**
 * slice-033's case 19 (its contract's C20): a message sent while a read looks at the boxes' files and
 * at the messages' rows, whichever it looks at first, is never a box not imported. The message is sent
 * whole, by another's `sliks tx`, just before or just after each look the read makes, in turn, so no
 * run rests on chance. Asked of `poll`, `sliks rx` and `sliks tx` too, since they read with no lock
 * (slice-033c); what they read again under it, nobody else's message can land in.
 */

const BOXES = `${ROOT}/sliks/messages`;

/** Each command that reads with no lock, as cl-vk7 runs it. */
type Words = readonly CliWord[];
type Read = readonly [name: ShownWords, words: Words];
const readOf = (name: ShownWords, typed: ShownWords): Read => [
  name,
  typed.split(" ").map((word) => cliWordSchema.parse(word)),
];
const READS: readonly Read[] = [
  readOf(shownWords("sliks"), shownWords("sliks --to cl-vk7")),
  readOf(shownWords("inbox --unread"), shownWords("inbox --unread")),
  readOf(shownWords("status"), shownWords("status --agent cl-vk7")),
  readOf(shownWords("sliks owed"), shownWords("sliks owed cl-vk7")),
  readOf(shownWords("sliks receipts"), shownWords("sliks receipts cl-vk7")),
  readOf(shownWords("poll"), shownWords("poll cl-vk7")),
  readOf(shownWords("sliks rx"), shownWords("sliks rx cl-vk7")),
  readOf(shownWords("sliks tx"), shownWords("sliks tx hello --to nobody")),
];

/** Counted from none: a look a read makes, and a message sent. */
const nthSchema = counted("in order", z.number().int().nonnegative());
type Nth = Inferred<typeof nthSchema>;

/** What a look was at. */
type At = "files" | "rows";
type Around = (at: At, look: () => Promise<void>) => Promise<void>;

/** cl-rv1's `n`th message: its row in every store, then its file, as a send leaves them. */
const send = async (fake: Fake, n: Nth): Promise<void> => {
  const told = await tx(fake, `message ${String(n)}`, "--to", "cl-vk7", "--author", "cl-rv1");
  expect(told.code).toBe(0);
  fake.files.set(`${BOXES}/by-cl-rv1/msg-${String(n)}.md`, `message ${String(n)}`);
};

/** The fake, each list of a boxes' folder and each reading of the messages' rows run by `around`. */
const looking = (fake: Fake, around: Around): Fake => {
  const { files, facts } = fake.ctx;
  const through = async <R>(at: At, list: () => Promise<R>): Promise<R> => {
    const found: R[] = [];
    await around(at, async () => {
      const rows = await list();
      found.push(rows);
    });
    const [first] = found;
    if (first === undefined) throw new Error("the look wasn't run");
    return first;
  };
  return {
    ...fake,
    ctx: {
      ...fake.ctx,
      files: {
        ...files,
        list: (folder) =>
          folder.startsWith(BOXES)
            ? through("files", () => files.list(folder))
            : files.list(folder),
      },
      facts: {
        ...facts,
        open: async (judged, choice) => {
          const store = await facts.open(judged, choice);
          return {
            ...store,
            readTogether: (kinds) => through("rows", () => store.readTogether(kinds)),
          };
        },
      },
    },
  };
};

/** The trio, cl-rv1's first message in it. */
const sentWorld = async (): Promise<Fake> => {
  const fake = await txWorld("trio");
  await send(fake, nthSchema.parse(1));
  return fake;
};

/** The looks `words` makes, in order, with nothing sent. */
const looksOf = async (words: Words): Promise<readonly At[]> => {
  const looks: At[] = [];
  const world = await sentWorld();
  const fake = looking(world, (at, look) => {
    looks.push(at);
    return look();
  });
  const told = await cli(fake, ...words);
  expect(told.code).toBe(0);
  return looks;
};

interface Moment {
  readonly nth: Nth;
  readonly when: "before" | "after";
}
const WHENS: readonly Moment["when"][] = ["before", "after"];

/** `words` run, cl-rv1's box holding `stray` too, a second message sent just before or after its `nth` look. */
const sentBeside = async (
  words: Words,
  { nth, when }: Moment,
  stray: ShownWords | null,
): Promise<Ran> => {
  const world = await sentWorld();
  const strayed = (): void => {
    if (stray !== null) world.files.set(`${BOXES}/by-cl-rv1/${stray}`, "old");
  };
  // The sender's own command would refuse the stray: it's out of sight while that runs.
  const landing = async (): Promise<void> => {
    if (stray !== null) world.files.delete(`${BOXES}/by-cl-rv1/${stray}`);
    await send(world, nthSchema.parse(2));
    strayed();
  };
  strayed();
  const looks: At[] = [];
  const fake = looking(world, async (at, look) => {
    const mine = looks.length === nth;
    looks.push(at);
    if (mine && when === "before") await landing();
    await look();
    if (mine && when === "after") await landing();
  });
  const { code, printed } = await cli(fake, ...words);
  expect(world.files.has(`${BOXES}/by-cl-rv1/msg-2.md`), "the message was sent").toBe(true);
  return { code, printed: printed.filter((line) => line.startsWith("dalbo: ")) };
};

const sentAt = (words: Words, moment: Moment) => sentBeside(words, moment, null);

/** Just before and just after each look `words` makes, both kinds of look among them. */
const everyMoment = async (words: Words) => {
  const looks = await looksOf(words);
  expect(new Set(looks), "it looks at both").toStrictEqual(new Set<At>(["files", "rows"]));
  return looks.flatMap((at, nth) =>
    WHENS.map((when) => ({
      nth: nthSchema.parse(nth),
      when,
      name: `${when} ${at} (${String(nth)})`,
    })),
  );
};

describe(
  "a message sent while a read looks (case 19)",
  { tags: ["joins:message-reads+sliks-tx"] },
  () => {
    it.each(READS)("B1: %s, at every moment: taken", async (_name, words) => {
      // Act, Assert
      const moments = await everyMoment(words);
      for (const moment of moments) {
        const sent = await sentAt(words, moment);
        expect(sent, moment.name).toMatchObject({ code: 0 });
      }
    });

    it.each(READS)("B2: %s, a file truly with no row: still refused", async (_name, words) => {
      // Act, Assert
      const moments = await everyMoment(words);
      for (const moment of moments) {
        const { code, printed } = await sentBeside(words, moment, shownWords("msg-9.md"));
        expect(code, moment.name).toBe(2);
        expect(printed.join("\n"), moment.name).toContain(
          "BOX_NOT_IMPORTED: cl-rv1's box holds msg-9.md",
        );
      }
    });
  },
);
