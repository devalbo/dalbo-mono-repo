import type { HeldStore } from "dalbo-facts";
import type { MigrationName } from "dalbo-store-interface";
import { type RunDone, wholeRun } from "#src/commands/store/migrating/whole/wholeRun.ts";
import type { FakeOptions } from "#tests/helpers/fakeContext.ts";
import { errorOf, plainError } from "#tests/helpers/plainError.ts";
import type { FolderSeen } from "#tests/helpers/storeConfigs.ts";
import { type Stepped, underOf } from "./underOf.ts";

/** A run of `facts migrate` over every store of a fake folder, for its tests (slice-062h, Design 3). */

type Ran = Stepped<RunDone>;

export const ran = (seen: FolderSeen, more: FakeOptions): Promise<Ran> =>
  underOf(seen, more, (under) => wholeRun(under, null));

type Versions = readonly (readonly [HeldStore, MigrationName])[];

/** Each config written, by its stores' versions. */
export const versionsIn = ({ fake }: Pick<Ran, "fake">): readonly Versions[] =>
  fake.layout.written.map(({ stores }) =>
    stores.flatMap((entry): Versions =>
      entry.type === "parity" ? [] : [[entry.type, entry.version.name]],
    ),
  );

interface RefusedBy {
  readonly layout: Ran["fake"]["layout"];
  readonly said: ReturnType<typeof plainError>;
}

/** What it was refused with, and what the folder had done to it. */
export const refusedBy = async (seen: FolderSeen, more: FakeOptions): Promise<RefusedBy> => {
  const { fake, result } = await ran(seen, more);
  return { layout: fake.layout, said: plainError(errorOf(result)) };
};
