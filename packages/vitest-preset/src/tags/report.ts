import { cut, groupOf, isTestId, retiredBy } from "./faults.ts";
import { placeOf } from "./places.ts";
import {
  countSchema,
  reportLineSchema,
  RETIRED,
  type RetiredTag,
  TAG_GROUPS,
  type TagFault,
  tagGroupSchema,
  type TagsReport,
  type TestPlace,
  testPlaceSchema,
} from "./tags.contract.ts";

/** What the check of the tags says, and its exit (slice-031f, TAG-11). */

const FOLDER = {
  features: "docs/dalbo/features/",
  tests: "tests/",
  "shared-test": "shared-test/",
} as const satisfies Record<TestPlace, string>;

const oneOf = (words: readonly string[]): string =>
  `${words.slice(0, -1).join(", ")} or ${words.at(-1)}`;

/** What a tag not in the list might have been: its group's values, or the groups. */
const whatThereIs = (tag: NonNullable<TagFault["tag"]>): string => {
  const group = groupOf(tag);
  if (group === undefined)
    return `a tag is group:value, and the groups are ${oneOf(tagGroupSchema.options)}`;
  const values = TAG_GROUPS[group];
  if ("options" in values) return oneOf(values.options);
  return (
    values
      .safeParse(cut(tag).value)
      .error?.issues.map(({ message }) => message)
      .join("; ") ?? ""
  );
};

/** What each fault says after its code and its tag, but for the two that depend on the tag. */
const SAYS: Readonly<Record<TagFault["code"], string>> = {
  TAG_NOT_KNOWN: "",
  TAG_RETIRED: "",
  TAG_SAID_TWICE: "",
  TAG_NOT_READ: "a test's tags are a list of plain strings, written in its own options",
  FILE_NOT_PARSED: "it doesn't parse, so its tags aren't read",
  ID_TWICE: "",
  ID_OF_ANOTHER_TYPE: ": not the form of its type's IDs",
  TYPE_IN_UNIT_FOLDER: ": what's in tests/unit/ is a unit test",
  TYPE_IN_SHARED_TEST: ": a shared test is of the type of each run that has it",
  COMMAND_NOT_KNOWN: ": no such command in the catalog",
};
const saysOf = ({ code, tag }: TagFault, retired: readonly RetiredTag[]): string => {
  if (tag === null) return SAYS[code];
  if (code === "TAG_NOT_KNOWN") return `: ${whatThereIs(tag)}`;
  const row = code === "TAG_RETIRED" ? retiredBy(tag, retired) : undefined;
  return row === undefined ? SAYS[code] : `: ended by ${row.endedBy}; ${row.instead}`;
};
const faultLine = (fault: TagFault, retired: readonly RetiredTag[]): string => {
  const { file, line, code, tag, also } = fault;
  const other = also === null ? "" : `, also at ${also.file}:${also.line}`;
  return `  ${file}:${line}  ${code}  ${tag ?? ""}${saysOf(fault, retired)}${other}`;
};

const said = (count: number): string => count.toLocaleString("en-US");

/** What a place gave: its files, its tests or scenarios, and those with no ID. */
const givenBy = (files: Parameters<TagsReport>[0], place: TestPlace) => {
  const read = [...files].filter(([file]) => placeOf(file) === place);
  const tests = read.flatMap(([, one]) => {
    const tagged = one.is === "read" ? one.tagged : [];
    return tagged
      .filter(({ on }) => on === "test" || on === "scenario")
      .map((test) => [
        test,
        ...tagged.filter(({ on, under }) => on === "examples" && under.includes(test.line)),
      ]);
  });
  const noId = tests.filter(
    (carriers) => !carriers.some(({ tags }) => tags.some((written) => isTestId(written))),
  );
  return { files: read.length, tests: tests.length, noId: noId.length };
};

/** `retired` is the list the faults were found by. */
export const tagsReport = (
  files: Parameters<TagsReport>[0],
  faults: Parameters<TagsReport>[1],
  retired: readonly RetiredTag[] = RETIRED,
): ReturnType<TagsReport> => {
  const given = {
    features: givenBy(files, "features"),
    tests: givenBy(files, "tests"),
    "shared-test": givenBy(files, "shared-test"),
  };
  const { features, tests, "shared-test": shared } = given;
  const nothing = testPlaceSchema.options.filter((place) => given[place].tests === 0);
  const wrong = faults.length + nothing.length;
  const lines = [
    `test tags: ${wrong === 0 ? "none wrong" : `${said(wrong)} to put right`}`,
    ...faults.map((fault) => faultLine(fault, retired)),
    ...nothing.map((place) => `  nothing read in ${FOLDER[place]}`),
    `read: ${said(features.files)} features, ${said(features.tests)} scenarios; ` +
      `${said(tests.files)} files in tests/, ${said(tests.tests)} tests; ` +
      `${said(shared.files)} in shared-test/, ${said(shared.tests)} tests`,
    `no test-id: ${said(features.noId)} of ${said(features.tests)} scenarios, ` +
      `${said(tests.noId + shared.noId)} of ${said(tests.tests + shared.tests)} tests`,
  ];
  return {
    lines: lines.map((line) => reportLineSchema.parse(line)),
    exit: wrong === 0 ? 0 : 1,
    read: {
      features: countSchema.parse(features.tests),
      tests: countSchema.parse(tests.tests),
      "shared-test": countSchema.parse(shared.tests),
    },
  };
};
