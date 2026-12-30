import { nonEmptyFreeText } from "dalbo-brands";
import type { RepoPath } from "dalbo-limits";
import type { CallExpression } from "ts-morph";
import { codeLineSchema, type Left } from "#src/codemod.contract.ts";
import { type Edit, edited, pieceOf } from "#src/sweeps/edits.ts";
import type { Sweep, Sweeping } from "#src/sweeps/sweep.ts";
import {
  type Default,
  type Defaulted,
  defaultedIn,
  isUndefined,
  takesUndefined,
} from "./defaults.ts";

/**
 * required-parameter: a parameter's default is dropped, and given at each call that left it out or gave `undefined`, so each does what it did (slice-064a, Design 9). It's left where a
 * call can't be seen, or is in a file it may not change, or where the default means something else elsewhere; and then so are those after it, or an argument would land in another's place.
 */

/** An edit, and the file it's in. */
interface Placed {
  readonly file: RepoPath;
  readonly edit: Edit;
}

/** A function's defaults sorted: those that go, and why each that stays does. */
interface Sorted {
  readonly going: readonly Default[];
  readonly staying: readonly (readonly [Default, Left["left"]])[];
}

const becauseSchema = nonEmptyFreeText("why not");

/** Whether `call` had the default: it gave nothing there, or `undefined`. */
const isNeeded = (call: CallExpression, { index }: Default): boolean => {
  const given = call.getArguments()[index];
  return given === undefined || isUndefined(given);
};

/** Whether `call` may have the default, by a value that's undefined only at times: whoever wrote it knows what's meant then. */
const mayBeNeeded = (call: CallExpression, { index }: Default): boolean => {
  const given = call.getArguments()[index];
  return given !== undefined && !isUndefined(given) && takesUndefined(given.getType());
};

const whyStays = (
  each: Default,
  { named, calls }: Defaulted,
  { files, pathOf }: Sweeping,
): Left["left"] | null => {
  const whole = `${named}'s ${each.parameter.getName().replaceAll(/\s+/gu, " ")}`;
  const why = calls.kind === "unseen" ? calls.why : each.why;
  if (calls.kind === "unseen" || why !== null) {
    return { why: "not-every-call", because: becauseSchema.parse(`${whole}: ${String(why)}`) };
  }
  const unsure = calls.calls.find((call) => mayBeNeeded(call, each));
  if (unsure !== undefined) {
    const at = `${pathOf(unsure.getSourceFile())}:${unsure.getStartLineNumber()}`;
    const because = `${whole}: a call gives it what may be undefined, and so its default, at ${at}`;
    return { why: "not-every-call", because: becauseSchema.parse(because) };
  }
  const outside = calls.calls
    .filter((call) => isNeeded(call, each))
    .map((call) => call.getSourceFile())
    .find((file) => !files.includes(file));
  return outside === undefined ? null : { why: "call-outside", file: pathOf(outside) };
};

const sortedOf = (defaulted: Defaulted, sweeping: Sweeping): Sorted =>
  defaulted.defaults.reduce<Sorted>(
    ({ going, staying }, each) => {
      const own = whyStays(each, defaulted, sweeping);
      const [first] = staying;
      const after = `${defaulted.named}'s ${each.parameter.getName()}: ${String(first?.[0].parameter.getName())}'s, before it, stays`;
      const why: Left["left"] | null =
        own ??
        (first === undefined
          ? null
          : { why: "not-every-call", because: becauseSchema.parse(after) });
      return why === null
        ? { going: [...going, each], staying }
        : { going, staying: [...staying, [each, why]] };
    },
    { going: [], staying: [] },
  );

/** The default dropped, its type written in where it had none. */
const droppedFrom = ({ parameter, value }: Default): Edit => {
  const type = parameter.getTypeNode();
  return {
    from: (type ?? parameter.getNameNode()).getEnd(),
    to: value.getEnd(),
    text: type === undefined ? `: ${parameter.getType().getText()}` : "",
  };
};

/** What a call that left some out is given: each default where it goes. None between had none: what's after an optional one stays. */
const givenTo = (call: CallExpression, going: readonly Default[]): readonly Edit[] => {
  const given = call.getArguments();
  const valueAt = new Map(going.map(({ index, value }) => [index, value.getText()]));
  const replaced = given.flatMap((each, at): readonly Edit[] => {
    const text = valueAt.get(at);
    return text === undefined || !isUndefined(each) ? [] : [{ ...pieceOf(each), text }];
  });
  const added = going
    .filter(({ index }) => index >= given.length)
    .map(({ value }) => value.getText());
  const at = given.at(-1)?.getEnd() ?? call.getEnd() - 1;
  const text = [...(given.length > 0 ? [""] : []), ...added].join(", ");
  return added.length === 0 ? replaced : [...replaced, { from: at, to: at, text }];
};

const placedFor = (defaulted: Defaulted, going: readonly Default[], pathOf: Sweeping["pathOf"]) => [
  ...going.map((each) => ({
    file: pathOf(each.parameter.getSourceFile()),
    edit: droppedFrom(each),
  })),
  ...(defaulted.calls.kind === "found" ? defaulted.calls.calls : []).flatMap((call) =>
    givenTo(call, going).map((edit) => ({ file: pathOf(call.getSourceFile()), edit })),
  ),
];

export const requiredParameter: Sweep = (sweeping) => {
  const { files, pathOf } = sweeping;
  const sorted = files
    .flatMap((file) => defaultedIn(file, pathOf))
    .map((defaulted) => ({ defaulted, ...sortedOf(defaulted, sweeping) }));
  const placed: readonly Placed[] = sorted.flatMap(({ defaulted, going }) =>
    placedFor(defaulted, going, pathOf),
  );
  const left = sorted.flatMap(({ staying }) =>
    staying.map(([{ parameter }, why]) => ({
      file: pathOf(parameter.getSourceFile()),
      line: codeLineSchema.parse(parameter.getStartLineNumber()),
      left: why,
    })),
  );
  for (const file of files) {
    edited(
      file,
      placed.filter((each) => each.file === pathOf(file)).map(({ edit }) => edit),
    );
  }
  return {
    places: placed.map(({ file }) => file),
    left,
    names: [],
    grown: [],
  };
};
