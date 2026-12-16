import type { z } from "zod";
import type { CatalogShape as Refined } from "./schema.ts";

/**
 * What the catalog's shape can't say (slice-016's Design 2): each word once among its siblings, a
 * named option there, an argument never withheld (slice-016a, Design 8), a withheld option's kind
 * of secret, and a built command's concept and contract, or what brings one that isn't. Each issue
 * says where, by its path, and names the entry.
 */

type Path = readonly (string | number)[];

type Say = (path: Path, message: string) => void;

/** Each value given twice in `values`, said at its second place under `at`. */
const once = (say: Say, at: Path, values: readonly string[], what: string): void => {
  const seen = new Set<string>();
  values.forEach((value, index) => {
    if (seen.has(value)) say([...at, index], `${what} ${value} is given twice`);
    seen.add(value);
  });
};

/** Options: ids and words once; a withheld one names its secret, a safe one none. */
const optionsHeld = (say: Say, { options }: Refined): void => {
  once(
    say,
    ["options"],
    options.map(({ id }) => id),
    "the option",
  );
  once(
    say,
    ["options"],
    options.map(({ word }) => word),
    "the option's word",
  );
  options.forEach(({ word, mark, secret }, index) => {
    if (mark === "withheld" && secret === undefined)
      say(["options", index, "secret"], `${word} is withheld: name its kind of secret`);
    if (mark === "safe" && secret !== undefined)
      say(["options", index, "secret"], `${word} is safe: it has no kind of secret`);
  });
};

/** Every word a command or group is typed by, at the top or in a group: each once there. */
const wordsHeld = (say: Say, { groups, commands }: Refined): void => {
  once(
    say,
    ["groups"],
    groups.map(({ id }) => id),
    "the group",
  );
  once(
    say,
    ["commands"],
    commands.map(({ id }) => id),
    "the command",
  );
  const places = new Map<string, { path: Path; word: string }[]>();
  const put = (place: string, path: Path, word: string): void => {
    places.set(place, [...(places.get(place) ?? []), { path, word }]);
  };
  groups.forEach(({ word }, index) => {
    put("", ["groups", index, "word"], word);
  });
  commands.forEach(({ group, word, aliases }, index) => {
    put(group ?? "", ["commands", index, "word"], word);
    aliases.forEach((alias, at) => {
      put(group ?? "", ["commands", index, "aliases", at, "word"], alias.word);
    });
  });
  for (const [place, words] of places) {
    const seen = new Set<string>();
    for (const { path, word } of words) {
      if (seen.has(word))
        say(path, `${word} is taken twice ${place === "" ? "at the top" : `in ${place}`}`);
      seen.add(word);
    }
  }
};

/** A command's group, options and arguments: each named one there, each once, no argument withheld. */
const commandsHeld = (say: Say, catalog: Refined): void => {
  const groups = new Set(catalog.groups.map(({ id }) => id));
  const options = new Set(catalog.options.map(({ id }) => id));
  const every = new Set(catalog.everyCommand);
  catalog.everyCommand.forEach((id, index) => {
    if (!options.has(id)) say(["everyCommand", index], `${id} isn't an option`);
  });
  catalog.commands.forEach((command, index) => {
    const at: Path = ["commands", index];
    if (command.group !== undefined && !groups.has(command.group))
      say([...at, "group"], `${command.id}'s group ${command.group} isn't a group`);
    const uses = command.options.map(({ option }) => option);
    once(say, [...at, "options"], uses, `${command.id}'s option`);
    uses.forEach((id, use) => {
      if (!options.has(id))
        say([...at, "options", use], `${command.id} takes ${id}, which isn't an option`);
      if (every.has(id))
        say([...at, "options", use], `${id} is taken by every command: not named again`);
    });
    once(
      say,
      [...at, "arguments"],
      command.arguments.map(({ id }) => id),
      `${command.id}'s argument`,
    );
    command.arguments.forEach(({ id, mark }, argument) => {
      if (mark === "withheld")
        say(
          [...at, "arguments", argument, "mark"],
          `${id} is an argument, and only an option's value is withheld`,
        );
    });
  });
};

/** Where each command stands: built with its concept and contract, otherwise what brings it. */
const statusHeld = (say: Say, { commands }: Refined): void => {
  commands.forEach((command, index) => {
    const at: Path = ["commands", index];
    const built = command.status === "built";
    if (built && command.concept === undefined)
      say([...at, "concept"], `${command.id} is built: name its concept`);
    if (built && command.contract === undefined)
      say([...at, "contract"], `${command.id} is built: name its contract`);
    if (!built && command.brings === undefined)
      say([...at, "brings"], `${command.id} isn't built: name the slice or item that brings it`);
    if (built && command.byHand.length > 0)
      say([...at, "byHand"], `${command.id} is built: it isn't done by hand`);
    if (!built && command.differs.length > 0)
      say(
        [...at, "differs"],
        `${command.id} isn't built: only a built command differs from its words`,
      );
  });
};

/** The catalog's refinements, each issue at its path. */
export const refineCatalog = (catalog: Refined, ctx: z.RefinementCtx): void => {
  const say: Say = (path, message) => {
    ctx.addIssue({ code: "custom", path: [...path], message });
  };
  optionsHeld(say, catalog);
  wordsHeld(say, catalog);
  commandsHeld(say, catalog);
  statusHeld(say, catalog);
};
