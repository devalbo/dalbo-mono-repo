import type { Signing } from "../../../src/commands/signing.ts";

/**
 * What making a run's rows needs (answer 68): who writes them, when, the repo's id, and the rows there to list: a
 * store's, under its held write, or a staged folder's, with no store opened.
 */
export interface Making {
  readonly me: Signing["me"];
  readonly at: Signing["at"];
  readonly repoId: Signing["repoId"];
  readonly store: Pick<Signing["store"], "list">;
}
