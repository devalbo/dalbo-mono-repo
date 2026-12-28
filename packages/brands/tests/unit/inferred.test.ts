import { counted, defaultBranded, freeText } from "dalbo-brands";
import type { DeepReadonly, FreeText, Inferred } from "dalbo-brands";
import { describe, expectTypeOf, it } from "vitest";
import { z } from "zod";

/** A schema's value, readonly all the way down (src/inferred.ts). */

const name = freeText("a seat's name");
const score = counted("a seat's score", z.number());
const roomIdSchema = defaultBranded("InferredTestRoomId", freeText("a room's id")).schema();

const roomSchema = z.object({
  id: roomIdSchema,
  seats: z.array(z.object({ name, scores: z.array(score) })),
  pair: z.tuple([score, name]),
  kind: z.discriminatedUnion("kind", [
    z.object({ kind: z.literal("open") }),
    z.object({ kind: z.literal("full"), by: z.array(name) }),
  ]),
});

type Room = Inferred<typeof roomSchema>;

/** What zod's plain number, text and unknown parse into. */
type Num = z.output<z.ZodNumber>;
type Text = z.output<z.ZodString>;
type Anything = z.output<z.ZodUnknown>;

/** An immutable class, its order kept in a private field. */
class Kept {
  declare readonly "~immutable": true;
  readonly #order: Num;

  constructor(order: Num) {
    this.#order = order;
  }

  get order(): Num {
    return this.#order;
  }
}

/** Two values whose field can be written, before they're made readonly. */
type Value = z.output<z.ZodObject<{ readonly value: z.ZodUnknown }>>;
type Keeping = z.output<z.ZodObject<{ readonly kept: z.ZodType<Kept> }>>;

describe("a schema's value, readonly all the way down", () => {
  it("makes every field and list readonly, nested ones and each case of a union too", () => {
    // Assert
    expectTypeOf<Room["seats"]>().toEqualTypeOf<
      readonly { readonly name: FreeText; readonly scores: readonly Num[] }[]
    >();
    expectTypeOf<Room["pair"]>().toEqualTypeOf<readonly [Num, FreeText]>();
    expectTypeOf<Extract<Room["kind"], { readonly kind: "full" }>>().toEqualTypeOf<{
      readonly kind: "full";
      readonly by: readonly FreeText[];
    }>();
  });

  it("keeps branded text, functions, bytes, dates, unknown and immutable classes as they are", () => {
    // Assert
    expectTypeOf<Room["id"]>().toEqualTypeOf<z.output<typeof roomSchema>["id"]>();
    expectTypeOf<DeepReadonly<() => Num>>().toEqualTypeOf<() => Num>();
    expectTypeOf<DeepReadonly<Uint8Array>>().toEqualTypeOf<Uint8Array>();
    expectTypeOf<DeepReadonly<Date>>().toEqualTypeOf<Date>();
    expectTypeOf<DeepReadonly<Value>>().toEqualTypeOf<{
      readonly value: Anything;
    }>();
    expectTypeOf<DeepReadonly<Map<Text, Num[]>>>().toEqualTypeOf<
      ReadonlyMap<Text, readonly Num[]>
    >();
    expectTypeOf<DeepReadonly<Set<Text>>>().toEqualTypeOf<ReadonlySet<Text>>();
    expectTypeOf<DeepReadonly<Keeping>>().toEqualTypeOf<{
      readonly kept: Kept;
    }>();
  });
});
