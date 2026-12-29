import { shownWords } from "dalbo-brands";
import { filePathSchema, timestampSchema } from "dalbo-facts";
import type { z } from "zod";
import type {
  CheckOpen,
  CheckPlace,
  ChecksLooked,
  ChecksSeen,
  ContextChecksNow,
  SuiteOpen,
} from "#src/pages/views/checks/checks.contract.ts";
import { type Fake, fakeContext } from "#tests/helpers/fakeContext.ts";

/** Checks as a look gives them, for the view's tests (slice-046f1). */

export type Raw = z.input<typeof filePathSchema>;
/** 24 December 2026, at `hour`. */
export const at = (hour: Raw): CheckOpen["since"] =>
  timestampSchema.parse(`2026-12-24T${hour}:00.000Z`);
export const TEN = at("10:00");

export const waitingSince = (askedAt: SuiteOpen["askedAt"]): SuiteOpen => ({
  name: shownWords("dalbo:unit"),
  workers: 0,
  askedAt,
});
export const suiteWith = (workers: SuiteOpen["workers"]): SuiteOpen => ({
  ...waitingSince(TEN),
  workers,
});

export const placeAt = (folder: Raw, branch: Raw | null): CheckPlace => ({
  folder: filePathSchema.parse(folder),
  branch: branch === null ? null : shownWords(branch),
});

export const checkOf = (given: Partial<CheckOpen>): CheckOpen => ({
  ...placeAt("/repos/one", "slice-001-one"),
  command: shownWords("check"),
  whose: null,
  runFor: null,
  since: TEN,
  suites: [],
  ...given,
});

export const seenWith = (given: Partial<ChecksSeen>): ChecksSeen => {
  const checks = [...(given.there ?? []), ...(given.gone ?? [])];
  return { is: "seen", there: [], gone: [], workersInAll: 13, everIn: checks, ...given };
};

export type BranchesNow = ReadonlyMap<Raw, Raw>;
export const NO_BRANCHES: BranchesNow = new Map<Raw, Raw>();

/** A fake, and each folder git was asked the branch of. */
export interface Computer {
  readonly fake: Fake;
  readonly asked: ReadonlySet<Raw>;
}

/** The fake, whose computer's checks are `looked`, at 10:00, each folder on the branch `branches` has for it. */
export const computerOn = (looked: ChecksLooked, branches: BranchesNow): Computer => {
  const asked = new Set<Raw>();
  const fake = fakeContext({ clock: [Date.parse(TEN)], author: "cl-rp1" });
  const checksNow: ContextChecksNow["checksNow"] = {
    look: () => Promise.resolve(looked),
    branchNow: (folder) => {
      asked.add(folder);
      const branch = branches.get(folder);
      return Promise.resolve(branch === undefined ? null : shownWords(branch));
    },
  };
  return { fake: { ...fake, ctx: { ...fake.ctx, checksNow } }, asked };
};
export const computerWith = (looked: ChecksLooked): Computer => computerOn(looked, NO_BRANCHES);
