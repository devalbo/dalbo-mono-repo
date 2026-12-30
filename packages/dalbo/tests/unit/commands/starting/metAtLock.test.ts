import { afterEach, describe, expect, it, vi } from "vitest";
import { factIdSchema } from "dalbo-facts";
import { cli, type Ran } from "#tests/helpers/cli.ts";
import { type Fake, fakeContext, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { ROOT, rowsOf } from "#tests/helpers/across/txWorld.ts";
import { NOTHING } from "#tests/helpers/fakeLayout.ts";
import { MAIN_HEAD, PLAN, TEMPLATE } from "#tests/helpers/sliceStarting.ts";

/**
 * One command run whole just before another gets the store's lock, at each time the other asks for it (slice-033c, V15): what the other read
 * before then isn't what it decides by.
 */

/** A command as it's typed. */
type Typed = readonly Parameters<typeof cli>[1][];
type Tries = Fake["json"]["lock"]["port"];

const INIT: Typed = ["init", "--store", "trio", "--root", ROOT];

/** A clock a second on at each look: two marks made by two commands are of two times, and so two rows. */
const CLOCK = Array.from({ length: 200 }, (_, tick) => Date.UTC(2026, 11, 5, 23, 0, tick));

/** A workspace with a plan to start from, `before` run in it. */
const world = async (before: readonly Typed[]): Promise<Fake> => {
  const files = {
    ...workspaceFiles("dalbo-mono-repo"),
    "/repo/docs/dalbo/plans/TEMPLATE.md": TEMPLATE,
    "/repo/plans/new.md": PLAN,
  };
  const code = { branches: { main: MAIN_HEAD } };
  const fake = fakeContext({ files, code, author: "devalbo", seen: NOTHING, clock: CLOCK });
  for (const typed of before) await cli(fake, ...typed);
  return fake;
};

/** How one meeting came out: each command's exit code, the second's none where it was never run, and the world after. */
interface Met {
  readonly fake: Fake;
  readonly first: Ran["code"];
  readonly printed: Ran["printed"];
  readonly second: Ran["code"] | undefined;
  /** How often the first asked for the lock, up to where they met. */
  readonly asked: Ran["code"];
}

/** `first` run, and `second` whole as `first` asks for the lock the `place`th time. */
const metAt = async (
  fake: Fake,
  first: Typed,
  second: Typed,
  place: Met["asked"],
): Promise<Met> => {
  const { port } = fake.json.lock;
  const real = port.tryTake.bind(port);
  const seconds: Ran[] = [];
  const asks = vi.fn<() => void>();
  vi.spyOn(port, "tryTake").mockImplementation(async (...given: Parameters<Tries["tryTake"]>) => {
    asks();
    if (asks.mock.calls.length === place) {
      vi.mocked(port.tryTake).mockImplementation(real);
      const ran = await cli(fake, ...second);
      seconds.push(ran);
    }
    return real(...given);
  });
  const ran = await cli(fake, ...first);
  return {
    fake,
    first: ran.code,
    printed: ran.printed,
    second: seconds[0]?.code,
    asked: asks.mock.calls.length,
  };
};

/** The two met at each time the first asks for the lock, each in a world of its own. */
const everyMeeting = async (before: readonly Typed[], first: Typed, second: Typed) => {
  const alone = await world(before);
  const { asked } = await metAt(alone, first, second, 0);
  const places = Array.from({ length: asked }, (_, each) => each + 1);
  return Promise.all(
    places.map(async (place) => {
      const fake = await world(before);
      return metAt(fake, first, second, place);
    }),
  );
};

const ADD: Typed = ["slice", "add", "--name", "one"];
const to = (state: Typed[number]): Typed => ["slice", "set", "slice-001", "--state", state];
const start = (author: Typed[number]): Typed => [
  "slice",
  "start",
  "slice-001",
  "--plan-from",
  "/repo/plans/new.md",
  "--author",
  author,
];
const tx = (words: Typed[number]): Typed => [
  "sliks",
  "tx",
  words,
  "--to",
  "cl-b",
  "--author",
  "cl-a",
];
const LABEL: Typed = ["label", "cl-a/1", "accepted", "--author", "cl-b"];

describe("two commands about a slice meeting at the lock, wherever the first asks for it", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("two moves of a slice: it ends landed, and a move from there is refused", async () => {
    // Act
    const met = await everyMeeting(
      [INIT, ADD, to("planned")],
      to("building"),
      to("landed-on-main"),
    );
    const ends = met.map(({ fake }) =>
      rowsOf(fake, "sliceStateSet")
        .map(({ sliceState }) => sliceState)
        .at(-1),
    );

    // Assert
    expect(met[0]).toMatchObject({ first: 2, second: 0 });
    expect(ends).toStrictEqual(met.map(() => "landed-on-main"));
  });

  it("two starts of a slice by two agents: it's started once, and one is refused", async () => {
    // Act
    const met = await everyMeeting([INIT, ADD], start("devalbo"), start("cl-b"));
    const starts = met.map(({ fake }) => rowsOf(fake, "sliceStartedOnBranch").length);

    // Assert
    expect(met[0]).toMatchObject({ first: 2, second: 0 });
    expect(starts).toStrictEqual(met.map(() => 1));
  });
});

describe("two commands about messages meeting at the lock, wherever the first asks for it", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("two messages by one agent: each has a number of its own", async () => {
    // Act
    const met = await everyMeeting([INIT], tx("one"), tx("two"));
    const numbers = met.map(({ fake }) =>
      rowsOf(fake, "slikWritten").map(({ slikNumber }) => slikNumber),
    );

    // Assert
    expect(met[0]).toMatchObject({ first: 0, second: 0 });
    expect(numbers).toStrictEqual(met.map(() => [1, 2]));
  });

  it("the same label twice: it's kept once", async () => {
    // Act
    const met = await everyMeeting([INIT, tx("one")], LABEL, LABEL);
    const labels = met.map(
      ({ fake }) => rowsOf(fake, "rowLabelled").filter(({ label }) => label === "accepted").length,
    );

    // Assert
    expect(met[0]).toMatchObject({ first: 2, second: 0 });
    expect(labels).toStrictEqual(met.map(() => 1));
  });
});

const POLL: Typed = ["poll", "cl-b", "--author", "cl-b"];
/** How many messages a poll said were new. */
const shownBy = ({ printed }: Pick<Met, "printed">) => {
  const { many } = /pong: (?<many>\d+) new/u.exec(printed.join("\n"))?.groups ?? {};
  return many;
};
/** Which messages cl-b has marked seen, by the order they were sent in, one marked twice there twice. */
const marked = (fake: Fake) => {
  const sent = [...fake.rows.sqlite].filter(([, { fact }]) => fact.type === "slikWritten");
  const numbers = new Map(sent.map(([id], before) => [id, before + 1]));
  return rowsOf(fake, "slikSeen")
    .map(({ slikId }) => numbers.get(factIdSchema.parse(slikId)))
    .toSorted((one, other) => Number(one) - Number(other));
};

describe("a poll meeting another at the lock, wherever the poll asks for it", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("a message sent: it's marked where the poll showed it, and else the next poll shows it", async () => {
    // Arrange
    const met = await everyMeeting([INIT, tx("one")], POLL, tx("two"));
    const after = met.map((one) => ({ shown: shownBy(one), marked: marked(one.fake) }));

    // Act
    const next = await Promise.all(met.map(({ fake }) => cli(fake, ...POLL)));

    // Assert
    expect(met.map(({ second }) => second)).toStrictEqual(met.map(() => 0));
    expect(after.map(({ shown }) => shown).slice(0, 2)).toStrictEqual(["2", "1"]);
    expect(after.map((one) => one.marked)).toStrictEqual(
      after.map(({ shown }) => [1, 2].slice(0, Number(shown))),
    );
    expect(next[1]?.printed.join("\n")).toContain("pong: 1 new");
    expect(met.map(({ fake }) => marked(fake))).toStrictEqual(met.map(() => [1, 2]));
  });

  it("another poll by the same agent: the message is marked once", async () => {
    // Act
    const met = await everyMeeting([INIT, tx("one")], POLL, POLL);

    // Assert
    expect(met.length).toBeGreaterThan(1);
    expect(met.map(({ first, second }) => [first, second])).toStrictEqual(met.map(() => [0, 0]));
    expect(met.map(({ fake }) => marked(fake))).toStrictEqual(met.map(() => [1]));
  });
});

describe("two set-ups meeting at the lock, wherever the first asks for it", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("make one store, which a slice then goes to", async () => {
    // Arrange
    const met = await everyMeeting([], INIT, INIT);

    // Act
    const added = await Promise.all(met.map(({ fake }) => cli(fake, ...ADD)));
    const slices = met.map(({ fake }) => rowsOf(fake, "sliceAdded").length);

    // Assert
    expect(met[0]).toMatchObject({ second: 0 });
    expect(added.map(({ code }) => code)).toStrictEqual(met.map(() => 0));
    expect(slices).toStrictEqual(met.map(() => 1));
  });
});
