import { defaultBranded, type Inferred } from "dalbo-brands";
import { type DalboFacts, type FactOf, commandNameSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { CATALOG } from "#src/catalog/catalog.ts";
import { sameThingFor } from "#src/commands/signed/met/sameThing.ts";
import { tx, txWorld } from "#tests/helpers/across/txWorld.ts";
import { cli } from "#tests/helpers/cli.ts";

/** Whether a message is the one that's kept already, over every option of `sliks tx` (slice-062g, Design 8). */

const typedSchema = defaultBranded("TypedInTest", z.string()).schema();
type Typed = Inferred<typeof typedSchema>;
type Words = readonly Typed[];
const words = (...raw: readonly z.input<typeof typedSchema>[]): Words =>
  raw.map((one) => typedSchema.parse(one));

const TX = commandNameSchema.parse("sliks tx");
/** What says who runs it and where, or where its text is read from: never a thing that's asked for. */
const NOT_OF_THE_MESSAGE: ReadonlySet<PropertyKey> = new Set<PropertyKey>([
  "author",
  "relay",
  "file",
]);

const TO = words("--to", "cl-rv1");

/** Each option, given in ways that each ask for something else; the first is without it, but for `--to`, which is always there. */
const WAYS: Readonly<Record<PropertyKey, readonly Words[]>> = {
  to: [TO, words("--to", "cl-rp1"), words("--to", "cl-rv1,cl-rp1")],
  re: [TO, [...TO, ...words("--re", "cl-rv1/1")], [...TO, ...words("--re", "cl-rv1/2")]],
  supersedes: [
    TO,
    [...TO, ...words("--supersedes", "cl-vk7/1")],
    [...TO, ...words("--supersedes", "cl-vk7/2")],
  ],
  about: [TO, [...TO, ...words("--about", "slice-001")], [...TO, ...words("--about", "slice-002")]],
  label: [TO, [...TO, ...words("--label", "nit")], [...TO, ...words("--label", "smell")]],
  "for-the-record": [TO, [...TO, ...words("--for-the-record")]],
  asks: [words("--to", "cl-rv1,cl-rp1"), words("--to", "cl-rv1,cl-rp1", "--asks")],
};

/** Two slices, two messages to answer, and two of cl-vk7's own to supersede. */
const world = async () => {
  const fake = await txWorld("sqlite");
  await cli(fake, "slice", "add", "--name", "first");
  await cli(fake, "slice", "add", "--name", "second");
  await tx(fake, "one", "--to", "cl-vk7", "--author", "cl-rv1");
  await tx(fake, "two", "--to", "cl-vk7", "--author", "cl-rv1");
  await tx(fake, "mine", "--to", "cl-rv1");
  await tx(fake, "mine too", "--to", "cl-rv1");
  return fake;
};

type Rows = readonly FactOf<DalboFacts>[];

/** The rows of one more message sent so, its run's apart. */
const rowsOf = async (fake: Awaited<ReturnType<typeof world>>, asked: Words): Promise<Rows> => {
  const before = new Set(fake.rows.sqlite.keys());
  const sent = await tx(fake, ...asked);
  if (sent.code !== 0) throw new Error(sent.printed.join("\n"));
  return [...fake.rows.sqlite]
    .filter(([id]) => !before.has(id))
    .map(([, { fact }]) => fact)
    .filter(({ type }) => type.startsWith("slik") || type === "rowLabelled");
};

/** The same words sent in each of these ways, one after another. */
const sentAll = async (
  fake: Awaited<ReturnType<typeof world>>,
  ways: readonly Words[],
): Promise<readonly Rows[]> => {
  const sent: Rows[] = [];
  for (const way of ways) {
    const rows = await rowsOf(fake, [...words("the same words"), ...way]);
    sent.push(rows);
  }
  return sent;
};

const isSame = sameThingFor(TX);

/** Each of `kept`, and which of `asked` it's the same as, by their places. */
const pairsAlike = (kept: readonly Rows[], asked: readonly Rows[]) =>
  kept.map((first) =>
    [...asked.entries()].filter(([, second]) => isSame?.(first, second) === true).map(([at]) => at),
  );

describe("a message sent again", () => {
  it("has every option of the catalog's tried", () => {
    // Arrange
    const options = CATALOG.commands.filter(({ id }) => id === TX).flatMap((one) => one.options);

    // Act
    const asked = options.map(({ option }) => option).filter((one) => !NOT_OF_THE_MESSAGE.has(one));

    // Assert
    expect(Object.keys(WAYS).toSorted()).toStrictEqual(asked.toSorted());
  });

  it.each(Object.entries(WAYS))("is the same only as one with the same --%s", async (_, ways) => {
    // Arrange
    const fake = await world();
    const kept = await sentAll(fake, ways);

    // Act
    const asked = await sentAll(fake, ways);

    // Assert
    expect(pairsAlike(kept, asked)).toStrictEqual(ways.map((_way, at) => [at]));
  });

  it("isn't the same with other words", async () => {
    // Arrange
    const fake = await world();

    // Act
    const kept = await rowsOf(fake, [...words("the same words"), ...TO]);
    const asked = await rowsOf(fake, [...words("other words"), ...TO]);

    // Assert
    expect(isSame?.(kept, asked)).toBe(false);
  });
});
