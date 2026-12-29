import type { CheckTold } from "./dalboCheck.contract.ts";

/** What a program told of its run (slice-003a4, Design 2), each kind of line by itself, in the order it was told. */

type ToldOf<K extends CheckTold["is"]> = Extract<CheckTold, { readonly is: K }>;

export interface ToldApart {
  readonly first: CheckTold["is"] | null;
  readonly last: CheckTold["is"] | null;
  readonly begins: readonly ToldOf<"begins">[];
  readonly stagesBegun: readonly ToldOf<"stage-began">[];
  readonly results: readonly ToldOf<"check-ended">["result"][];
  readonly stagesEnded: readonly ToldOf<"stage-ended">[];
  readonly ends: readonly ToldOf<"ended">[];
  readonly unchanged: readonly ToldOf<"nothing-changed">[];
}

export const toldApart = (told: readonly CheckTold[]): ToldApart => ({
  first: told[0]?.is ?? null,
  last: told.at(-1)?.is ?? null,
  begins: told.flatMap((line) => (line.is === "begins" ? [line] : [])),
  stagesBegun: told.flatMap((line) => (line.is === "stage-began" ? [line] : [])),
  results: told.flatMap((line) => (line.is === "check-ended" ? [line.result] : [])),
  stagesEnded: told.flatMap((line) => (line.is === "stage-ended" ? [line] : [])),
  ends: told.flatMap((line) => (line.is === "ended" ? [line] : [])),
  unchanged: told.flatMap((line) => (line.is === "nothing-changed" ? [line] : [])),
});
