import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";

/**
 * The zip `facts export` writes and `facts import` reads (slice-003a2d, Design 1): every file
 * stored, not compressed, with one fixed time and no attributes, so the same files give the same
 * bytes on any machine and runtime (the builder's alignment: Node has no zip writer, and the
 * shared store's zip is a few kB). Written with web APIs alone, so it runs in a browser too. It
 * reads back only zips of its own kind: stored, one disk, no comment, no extra fields.
 */

/** A file's name in the zip: `slice.csv`, `manifest.json`; no folders. */
export const zipNameSchema = defaultBranded(
  "ZipName",
  z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._-]*$/u, "a zip file's name is letters, digits and ._-"),
).schema();
export type ZipName = Inferred<typeof zipNameSchema>;

/** One file of a zip: its name and its bytes. */
export interface ZipFile {
  readonly name: ZipName;
  readonly bytes: Uint8Array;
}

const LOCAL = 0x04_03_4b_50;
const CENTRAL = 0x02_01_4b_50;
const END = 0x06_05_4b_50;
const LOCAL_SIZE = 30;
const CENTRAL_SIZE = 46;
const END_SIZE = 22;
/** Version 1.0, as a stored file needs. */
const VERSION = 10;
/** 1980-01-01, the first day a zip can say, in DOS's form; the time is 00:00. */
const DAY = 0x00_21;

/** CRC-32 (ISO 3309), as a zip checks each file's bytes: a bit at a time, the files being small. */
export const crc32 = (bytes: Uint8Array): number => {
  let crc = 0xff_ff_ff_ff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ (0xed_b8_83_20 & -(crc & 1));
    }
  }
  return (crc ^ 0xff_ff_ff_ff) >>> 0;
};

/** Little-endian fields, as a zip's headers are. */
const fields = (sizes: readonly (readonly [bytes: 2 | 4, value: number])[]): Uint8Array => {
  const out = new Uint8Array(sizes.reduce((sum, [bytes]) => sum + bytes, 0));
  const view = new DataView(out.buffer);
  let at = 0;
  for (const [bytes, value] of sizes) {
    if (bytes === 2) view.setUint16(at, value, true);
    else view.setUint32(at, value, true);
    at += bytes;
  }
  return out;
};

const joined = (parts: readonly Uint8Array[]): Uint8Array => {
  const out = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
};

/** What a file's local and central headers share: version, flags, method, time, day, crc, sizes, name's length. */
const common = (file: ZipFile, name: Uint8Array) =>
  [
    [2, VERSION],
    [2, 0],
    [2, 0],
    [2, 0],
    [2, DAY],
    [4, crc32(file.bytes)],
    [4, file.bytes.length],
    [4, file.bytes.length],
    [2, name.length],
    [2, 0],
  ] as const;

/** The files in one zip, in the order given. */
export const zipOf = (files: readonly ZipFile[]): Uint8Array => {
  const encoder = new TextEncoder();
  const locals: Uint8Array[] = [];
  const centrals: Uint8Array[] = [];
  let offset = 0;
  for (const file of files) {
    const name = encoder.encode(file.name);
    const local = joined([fields([[4, LOCAL], ...common(file, name)]), name, file.bytes]);
    centrals.push(
      joined([
        fields([
          [4, CENTRAL],
          [2, VERSION],
          ...common(file, name),
          [2, 0],
          [2, 0],
          [2, 0],
          [4, 0],
          [4, offset],
        ]),
        name,
      ]),
    );
    locals.push(local);
    offset += local.length;
  }
  const central = joined(centrals);
  const end = fields([
    [4, END],
    [2, 0],
    [2, 0],
    [2, files.length],
    [2, files.length],
    [4, central.length],
    [4, offset],
    [2, 0],
  ]);
  return joined([...locals, central, end]);
};

/** A zip read back: its files, or why it isn't one of dalbo's. */
export type ZipRead =
  | { readonly is: "read"; readonly files: readonly ZipFile[] }
  | { readonly is: "refused"; readonly why: string };

const refused = (why: string): ZipRead => ({ is: "refused", why });

/** The files of a zip `zipOf` wrote, each checked against its CRC; any other zip refused. */
export const filesOf = (zip: Uint8Array): ZipRead => {
  const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  const endAt = zip.length - END_SIZE;
  if (endAt < 0 || view.getUint32(endAt, true) !== END) {
    return refused("it isn't a zip, or it has a comment");
  }
  const count = view.getUint16(endAt + 10, true);
  let at = view.getUint32(endAt + 16, true);
  const decoder = new TextDecoder("utf-8", { fatal: true });
  const files: ZipFile[] = [];
  for (let index = 0; index < count; index += 1) {
    if (at + CENTRAL_SIZE > endAt || view.getUint32(at, true) !== CENTRAL) {
      return refused("its list of files is broken");
    }
    const method = view.getUint16(at + 10, true);
    const crc = view.getUint32(at + 16, true);
    const size = view.getUint32(at + 24, true);
    const nameLength = view.getUint16(at + 28, true);
    const extra = view.getUint16(at + 30, true) + view.getUint16(at + 32, true);
    const local = view.getUint32(at + 42, true);
    const name = zipNameSchema.safeParse(
      decoder.decode(zip.subarray(at + CENTRAL_SIZE, at + CENTRAL_SIZE + nameLength)),
    );
    if (method !== 0 || extra !== 0 || !name.success) {
      return refused("a file in it is compressed, or named as dalbo never names one");
    }
    const start = local + LOCAL_SIZE + nameLength;
    const bytes = zip.subarray(start, start + size);
    const whole = local + LOCAL_SIZE <= endAt && view.getUint32(local, true) === LOCAL;
    if (!whole || bytes.length !== size || crc32(bytes) !== crc) {
      return refused(`${name.data} isn't whole`);
    }
    files.push({ name: name.data, bytes: bytes.slice() });
    at += CENTRAL_SIZE + nameLength;
  }
  return { is: "read", files };
};
