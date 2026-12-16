// Made from catalog/commands.json by `pnpm --filter dalbo schemas:generate`: never by hand.
export const OPTION_WORD = {
  because: "--because",
  "prompted-by": "--prompted-by",
  "asked-by": "--asked-by",
  "keep-output": "--keep-output",
  author: "--author",
  relay: "--relay",
  name: "--name",
  parent: "--parent",
  purpose: "--purpose",
  plan: "--plan",
  note: "--note",
  owner: "--owner",
  state: "--state",
  short: "--short",
  onto: "--onto",
  "plan-from": "--plan-from",
  title: "--title",
  reviewed: "--reviewed",
  store: "--store",
  root: "--root",
  port: "--port",
  command: "--command",
  agent: "--agent",
  since: "--since",
  block: "--block",
} as const;

export const ARGUMENT_WORD = {
  agent: "AGENT",
  block: "BLOCK",
  line: "LINE",
  slice: "SLICE",
  zip: "ZIP",
} as const;

export const COMMAND_WORD = {
  "slice add": "add",
  "slice assign": "assign",
  "slice set": "set",
  "slice start": "start",
  slices: "slices",
  "facts copy": "copy",
  "facts migrate": "migrate",
  "facts export": "export",
  "facts import": "import",
  init: "init",
  relay: "relay",
  usage: "usage",
  cmd: "cmd",
  help: "help",
} as const;

export const GROUP_WORD = { slice: "slice", facts: "facts" } as const;
