import { kindWithFolderSchema } from "dalbo-vitest-preset";
import { FENCE, rows, whole } from "./planted.ts";
import type { PlantedCode } from "./planted.ts";

/** Each kind of test from every other's folder, and what they share from each (slice-031d, KINDS-1). */
const KINDS = kindWithFolderSchema.options;
const otherKinds = (
  kind: (typeof KINDS)[number] | "helpers",
  path: `${"../" | "../../" | "#tests/"}<kind>/${"planted" | "a/b"}.ts`,
): readonly PlantedCode[] =>
  whole(...KINDS.filter((other) => other !== kind).map((other) => path.replace("<kind>", other)));
export const KIND_ROWS = ["dalbo", "store-tests", "facts"].flatMap((name) => [
  ...rows(
    [`${name}/tests/helpers/planted.ts`],
    [
      ...otherKinds("helpers", "../<kind>/planted.ts"),
      ...otherKinds("helpers", "#tests/<kind>/planted.ts"),
    ],
    FENCE["from another kind's folder"],
  ),
  ...KINDS.flatMap((kind) => [
    ...rows(
      [`${name}/tests/${kind}/planted.ts`],
      [
        ...otherKinds(kind, "../<kind>/planted.ts"),
        ...otherKinds(kind, "#tests/<kind>/planted.ts"),
      ],
      FENCE["from another kind's folder"],
    ),
    ...rows(
      [`${name}/tests/${kind}/deeper/planted.ts`],
      otherKinds(kind, "../../<kind>/a/b.ts"),
      FENCE["from another kind's folder"],
    ),
    ...rows(
      [`${name}/tests/${kind}/deeper/planted.ts`],
      whole(
        `../../${kind}/planted.ts`,
        "../../helpers/planted.ts",
        "../planted.ts",
        `#tests/${kind}/planted.ts`,
        "#tests/helpers/planted.ts",
      ),
      null,
    ),
  ]),
]);
