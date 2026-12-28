import { countsOf, shownWords } from "dalbo-brands";
import type { FileText } from "dalbo-limits";
import { type Argument, type Expression, parseSync, type Span, Visitor } from "oxc-parser";
import {
  type BrandFound,
  type BrandNamesSaid,
  brandNameWrittenSchema,
  type BrandPlace,
  brandPlaceSchema,
  type BrandsIn,
  type BrandsTwice,
} from "./brandNames.contract.ts";

/** Each brand's name, where it's defined, and those defined in two files (slice-047c). */

const DEFINES = "defaultBranded";

/** The text an argument is, written out; undefined for anything worked out as it runs. */
const writtenOut = (argument: Argument | undefined) => {
  if (argument?.type === "Literal") return argument.value;
  return argument?.type === "TemplateLiteral" && argument.expressions.length === 0
    ? argument.quasis[0]?.value.cooked
    : undefined;
};

/** What a call calls, by its last name: `defaultBranded` in `brands.defaultBranded` too. */
const calledBy = (callee: Expression) => {
  if (callee.type === "Identifier") return callee.name;
  return callee.type === "MemberExpression" && callee.property.type === "Identifier"
    ? callee.property.name
    : null;
};

export const brandsIn: BrandsIn = (file, text) => {
  const { program, errors } = parseSync(file, text);
  if (errors.length > 0) return null;
  const names = new Set([DEFINES]);
  const found: BrandFound[] = [];
  const unnamed: BrandPlace[] = [];
  const placeAt = (offset: Span["start"]): BrandPlace =>
    brandPlaceSchema.parse({ file, line: lineAt(text, offset) });
  new Visitor({
    // Imported by another name, it's the same one.
    ImportSpecifier: ({ imported, local }) => {
      if (imported.type === "Identifier" && imported.name === DEFINES) names.add(local.name);
    },
    CallExpression: ({ callee, arguments: given, start }) => {
      const called = calledBy(callee);
      if (called === null || !names.has(called)) return;
      const name = brandNameWrittenSchema.safeParse(writtenOut(given[0]));
      if (name.success) found.push({ name: name.data, at: placeAt(start) });
      else unnamed.push(placeAt(start));
    },
  }).visit(program);
  return { found, unnamed };
};

const lineAt = (text: FileText, offset: Span["start"]) => text.slice(0, offset).split("\n").length;

const inOrder = (one: BrandPlace, other: BrandPlace) =>
  one.file.localeCompare(other.file, "en") || one.line - other.line;

export const brandsTwice: BrandsTwice = (found) =>
  [...Map.groupBy(found, ({ name }) => name)]
    .map(([name, all]) => ({ name, places: all.map(({ at }) => at).toSorted(inOrder) }))
    .filter(({ places }) => new Set(places.map(({ file }) => file)).size > 1)
    .toSorted((one, other) => one.name.localeCompare(other.name, "en"));

const shown = ({ file, line }: BrandPlace) => `${file}:${String(line)}`;

export const brandNamesSaid: BrandNamesSaid = (twice, { found, unnamed }) => {
  const wrong = [
    ...twice.map(
      ({ name, places }) =>
        `✗ ${name} is defined in ${places.map((place) => shown(place)).join(" and ")}`,
    ),
    ...unnamed.map(
      (place) => `✗ ${shown(place)} gives a brand's name as a variable: write it out there`,
    ),
  ];
  const many = String(new Set(found.map(({ name }) => name)).size);
  const passed = wrong.length === 0;
  const end = passed
    ? `brand-names ✓: ${many} names, each defined in one file`
    : `brand-names ✗: ${String(twice.length)} defined in two files or more, ${String(unnamed.length)} not written out`;
  return {
    exit: passed ? 0 : 1,
    lines: [...wrong, end].map((line) => shownWords(line)),
    counts: countsOf(
      [
        ...twice.flatMap(({ places }) =>
          places.map(({ file }) => ({ of: "defined-twice", in: file })),
        ),
        ...unnamed.map(({ file }) => ({ of: "name-not-written", in: file })),
      ],
      false,
    ),
  };
};
