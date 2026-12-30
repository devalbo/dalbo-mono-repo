import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  createAppOwner,
  createOwnerSecret,
  createRandomBytes,
  createSharedOwner,
} from "@evolu/common";
import { type Agent, filePathSchema } from "dalbo-facts";
import type { AnyTables, FactsEvolu } from "#src/evoluTables.ts";
import { appAt, type Owners } from "./app.ts";
import { platformApart } from "./evoluNode.ts";
import { tablesMade } from "./madeWhole.ts";

/** Secrets that nobody keeps, for a database that nobody does. */
const nobodysOwners = (): Owners => {
  const random = { randomBytes: createRandomBytes() };
  return {
    appOwner: createAppOwner(createOwnerSecret(random)),
    group: createSharedOwner(createOwnerSecret(random)),
  };
};

/**
 * `act` done with a database that's no store's, thrown away however it ends (slice-062h, Design 3). By a platform of its own, ended before its
 * folder goes: the one that stores share would open its file later, where it no longer is.
 */
export const madeApart = async <R>(
  tables: AnyTables,
  author: Agent,
  act: (evolu: FactsEvolu) => R,
): Promise<R> => {
  const made = await mkdtemp(join(tmpdir(), "dalbo-apart-"));
  const apart = filePathSchema.parse(made);
  try {
    await using platform = platformApart(filePathSchema.parse(join(apart, author)), apart);
    await using app = await appAt(tables, { author, owners: nobodysOwners() }, platform.deps);
    await tablesMade(tables, app);
    return act(app.evolu);
  } finally {
    await rm(apart, { recursive: true, force: true, maxRetries: 3 });
  }
};
