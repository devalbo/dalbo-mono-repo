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

type Raw = z.input<typeof filePathSchema>;
/** 24 December 2026, at `hour`. */
export const at = (hour: Raw): CheckOpen["since"] =>
  timestampSchema.parse(`2026-12-24T${hour}:00.000Z`);
export const TEN = at("10:00");

export const suiteWith = (
  workers: SuiteOpen["workers"],
  askedAt: SuiteOpen["askedAt"] = TEN,
): SuiteOpen => ({ name: shownWords("dalbo:unit"), workers, askedAt });

export const placeAt = (folder: Raw, branch: Raw | null = null): CheckPlace => ({
  folder: filePathSchema.parse(folder),
  branch: branch === null ? null : shownWords(branch),
});

export const checkOf = (given: Partial<CheckOpen> = {}): CheckOpen => ({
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

/** The fake, whose computer's checks are `looked`, at 10:00, each folder on the branch `branches` has for it. */
export const computerWith = (
  looked: ChecksLooked,
  branches: ReadonlyMap<Raw, Raw> = new Map<Raw, Raw>(),
): { readonly fake: Fake; readonly asked: Raw[] } => {
  const asked: Raw[] = [];
  const fake = fakeContext({ clock: [Date.parse(TEN)], author: "cl-rp1" });
  const checksNow: ContextChecksNow["checksNow"] = {
    look: () => Promise.resolve(looked),
    branchNow: (folder) => {
      asked.push(folder);
      const branch = branches.get(folder);
      return Promise.resolve(branch === undefined ? null : shownWords(branch));
    },
  };
  return { fake: { ...fake, ctx: { ...fake.ctx, checksNow } }, asked };
};
