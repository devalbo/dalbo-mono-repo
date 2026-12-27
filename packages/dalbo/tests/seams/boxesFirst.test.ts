import { describe, expect, it } from "vitest";
import { cli, type Ran } from "../helpers/cli.ts";
import type { Fake } from "../helpers/fakeContext.ts";
import { ROOT, tx, txWorld } from "../helpers/across/txWorld.ts";

/**
 * slice-033's case 19 (its contract's C20): a message sent while a read looks at the boxes' files and
 * at the messages' rows, whichever it looks at first, is never a box not imported. The message is sent
 * whole, by another's `sliks tx`, just before or just after each look the read makes, in turn, so no
 * run rests on chance. Not asked of `poll`, `sliks rx` and `sliks tx`: they look inside `exclusive`,
 * where nobody else's message can land.
 */

const BOXES = `${ROOT}/sliks/messages`;

/** Each read that takes no lock, as cl-vk7 runs it. */
const READS: readonly (readonly [string, readonly string[]])[] = [
  ["sliks", ["sliks", "--to", "cl-vk7"]],
  ["inbox --unread", ["inbox", "--unread"]],
  ["status", ["status", "--agent", "cl-vk7"]],
  ["sliks owed", ["sliks", "owed", "cl-vk7"]],
  ["sliks receipts", ["sliks", "receipts", "cl-vk7"]],
];

/** What a look was at. */
type At = "files" | "rows";
type Around = (at: At, look: () => Promise<void>) => Promise<void>;

/** cl-rv1's `n`th message: its row in every store, then its file, as a send leaves them. */
const send = async (fake: Fake, n: number): Promise<void> => {
  expect(
    (await tx(fake, `message ${String(n)}`, "--to", "cl-vk7", "--author", "cl-rv1")).code,
  ).toBe(0);
  fake.files.set(`${BOXES}/by-cl-rv1/msg-${String(n)}.md`, `message ${String(n)}`);
};

/** The fake, each list of a boxes' folder and each list of the messages' rows run by `around`. */
const looking = (fake: Fake, around: Around): Fake => {
  const { files, facts } = fake.ctx;
  const through = async <R>(at: At, list: () => Promise<R>): Promise<R> => {
    const found: R[] = [];
    await around(at, async () => {
      found.push(await list());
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
            list: (type) =>
              type === "slikWritten" ? through("rows", () => store.list(type)) : store.list(type),
          };
        },
      },
    },
  };
};

/** The trio, cl-rv1's first message in it. */
const sentWorld = async (): Promise<Fake> => {
  const fake = await txWorld("trio");
  await send(fake, 1);
  return fake;
};

/** The looks `words` makes, in order, with nothing sent. */
const looksOf = async (words: readonly string[]): Promise<readonly At[]> => {
  const looks: At[] = [];
  const fake = looking(await sentWorld(), (at, look) => {
    looks.push(at);
    return look();
  });
  expect((await cli(fake, ...words)).code).toBe(0);
  return looks;
};

/** `words` run, cl-rv1's box holding `stray` too, a second message sent just before or after its `nth` look. */
const sentAt = async (
  words: readonly string[],
  { nth, when }: { readonly nth: number; readonly when: "before" | "after" },
  stray: string | null = null,
): Promise<Ran> => {
  const world = await sentWorld();
  const strayed = (): void => {
    if (stray !== null) world.files.set(`${BOXES}/by-cl-rv1/${stray}`, "old");
  };
  // The sender's own command would refuse the stray: it's out of sight while that runs.
  const landing = async (): Promise<void> => {
    if (stray !== null) world.files.delete(`${BOXES}/by-cl-rv1/${stray}`);
    await send(world, 2);
    strayed();
  };
  strayed();
  let looks = 0;
  const fake = looking(world, async (_at, look) => {
    const mine = looks === nth;
    looks += 1;
    if (mine && when === "before") await landing();
    await look();
    if (mine && when === "after") await landing();
  });
  const { code, printed } = await cli(fake, ...words);
  expect(world.files.has(`${BOXES}/by-cl-rv1/msg-2.md`), "the message was sent").toBe(true);
  return { code, printed: printed.filter((line) => line.startsWith("dalbo: ")) };
};

/** Just before and just after each look `words` makes, both kinds of look among them. */
const everyMoment = async (words: readonly string[]) => {
  const looks = await looksOf(words);
  expect(new Set(looks), "it looks at both").toEqual(new Set(["files", "rows"]));
  return looks.flatMap((at, nth) =>
    (["before", "after"] as const).map((when) => ({
      nth,
      when,
      name: `${when} ${at} (${String(nth)})`,
    })),
  );
};

describe("a message sent while a read looks (case 19)", () => {
  it.each(READS)("B1: %s, at every moment: taken", async (_name, words) => {
    for (const moment of await everyMoment(words)) {
      expect(await sentAt(words, moment), moment.name).toMatchObject({ code: 0 });
    }
  });

  it.each(READS)("B2: %s, a file truly with no row: still refused", async (_name, words) => {
    for (const moment of await everyMoment(words)) {
      const { code, printed } = await sentAt(words, moment, "msg-9.md");
      expect(code, moment.name).toBe(2);
      expect(printed.join("\n"), moment.name).toContain(
        "BOX_NOT_IMPORTED: cl-rv1's box holds msg-9.md",
      );
    }
  });
});
