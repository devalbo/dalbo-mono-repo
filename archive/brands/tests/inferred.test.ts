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

/** An immutable class, its order kept in a private field. */
class Kept {
  declare readonly "~immutable": true;
  readonly #order: number;

  constructor(order: number) {
    this.#order = order;
  }

  get order(): number {
    return this.#order;
  }
}

describe("a schema's value, readonly all the way down", () => {
  it("makes every field and list readonly, nested ones and each case of a union too", () => {
    // Assert
    expectTypeOf<Room["seats"]>().toEqualTypeOf<
      readonly { readonly name: FreeText; readonly scores: readonly number[] }[]
    >();
    expectTypeOf<Room["pair"]>().toEqualTypeOf<readonly [number, FreeText]>();
    expectTypeOf<Extract<Room["kind"], { kind: "full" }>>().toEqualTypeOf<{
      readonly kind: "full";
      readonly by: readonly FreeText[];
    }>();
  });

  it("keeps branded text, functions, bytes, dates, unknown and immutable classes as they are", () => {
    // Assert
    expectTypeOf<Room["id"]>().toEqualTypeOf<z.output<typeof roomSchema>["id"]>();
    expectTypeOf<DeepReadonly<() => number>>().toEqualTypeOf<() => number>();
    expectTypeOf<DeepReadonly<Uint8Array>>().toEqualTypeOf<Uint8Array>();
    expectTypeOf<DeepReadonly<Date>>().toEqualTypeOf<Date>();
    expectTypeOf<DeepReadonly<{ value: unknown }>>().toEqualTypeOf<{ readonly value: unknown }>();
    expectTypeOf<DeepReadonly<Map<string, number[]>>>().toEqualTypeOf<
      ReadonlyMap<string, readonly number[]>
    >();
    expectTypeOf<DeepReadonly<Set<string>>>().toEqualTypeOf<ReadonlySet<string>>();
    expectTypeOf<DeepReadonly<{ kept: Kept }>>().toEqualTypeOf<{ readonly kept: Kept }>();
  });
});
