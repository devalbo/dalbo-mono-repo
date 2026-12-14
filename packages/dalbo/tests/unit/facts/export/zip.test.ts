import { describe, expect, it } from "vitest";
import {
  crc32,
  filesOf,
  type ZipFile,
  zipNameSchema,
  zipOf,
} from "../../../../src/facts/export/zip.ts";

const text = (words: string) => new TextEncoder().encode(words);
const file = (name: string, words: string): ZipFile => ({
  name: zipNameSchema.parse(name),
  bytes: text(words),
});
/** `/` and `X`, as bytes. */
const SLASH = 0x2f;
const LETTER_X = 0x58;
const TWO = [file("slice.csv", "id,author\r\n"), file("manifest.json", '{"rows":0}')];

/** The zip with `bytes` written at `at`, little-endian. */
const patched = (zip: Uint8Array, at: number, ...bytes: number[]): Uint8Array => {
  const copy = zip.slice();
  copy.set(bytes, at);
  return copy;
};

/** Where the zip's list of files starts, as its end says. */
const centralAt = (zip: Uint8Array): number =>
  new DataView(zip.buffer).getUint32(zip.length - 22 + 16, true);

describe("crc32", () => {
  it("is the check value of ISO 3309's CRC-32", () => {
    expect(crc32(text("123456789"))).toBe(0xcb_f4_39_26);
    expect(crc32(new Uint8Array())).toBe(0);
  });
});

describe("a zip", () => {
  it("reads back as the files written, in their order", () => {
    expect(filesOf(zipOf(TWO))).toEqual({ is: "read", files: TWO });
  });

  it("is the same bytes for the same files, every time", () => {
    expect(zipOf(TWO)).toEqual(zipOf(TWO.map((each) => ({ ...each }))));
  });

  it("dates every file 1980-01-01 00:00, so no time of writing is in it", () => {
    const view = new DataView(zipOf(TWO).buffer);
    expect([view.getUint16(10, true), view.getUint16(12, true)]).toEqual([0, 0x21]);
  });

  it("holds no file when given none, and reads back empty", () => {
    expect(zipOf([]).length).toBe(22);
    expect(filesOf(zipOf([]))).toEqual({ is: "read", files: [] });
  });
});

const zip = zipOf(TWO);

describe("a zip refused as a whole", () => {
  it("too short to be one", () => {
    expect(filesOf(text("PK"))).toEqual({
      is: "refused",
      why: "it isn't a zip, or it has a comment",
    });
  });

  it("with a comment, or not a zip at its end", () => {
    expect(filesOf(patched(zip, zip.length - 22, 0))).toMatchObject({ is: "refused" });
  });

  it("listing more files than it holds", () => {
    expect(filesOf(patched(zip, zip.length - 22 + 10, 3))).toEqual({
      is: "refused",
      why: "its list of files is broken",
    });
  });

  it("with its list's start wrong", () => {
    expect(filesOf(patched(zip, centralAt(zip), 0))).toMatchObject({
      why: "its list of files is broken",
    });
  });
});

describe("a zip refused for a file in it", () => {
  it("with a file compressed", () => {
    expect(filesOf(patched(zip, centralAt(zip) + 10, 8))).toEqual({
      is: "refused",
      why: "a file in it is compressed, or named as dalbo never names one",
    });
  });

  it("with extra fields", () => {
    expect(filesOf(patched(zip, centralAt(zip) + 30, 1))).toMatchObject({
      why: "a file in it is compressed, or named as dalbo never names one",
    });
  });

  it("with a name dalbo never gives, a folder's", () => {
    expect(filesOf(patched(zip, centralAt(zip) + 46, SLASH))).toMatchObject({
      why: "a file in it is compressed, or named as dalbo never names one",
    });
  });

  it("with a file's bytes changed", () => {
    expect(filesOf(patched(zip, 30 + "slice.csv".length, LETTER_X))).toEqual({
      is: "refused",
      why: "slice.csv isn't whole",
    });
  });

  it("with a file's header not where its list says", () => {
    expect(filesOf(patched(zip, 0, 0))).toMatchObject({ why: "slice.csv isn't whole" });
  });

  it("with a file's header past its end", () => {
    expect(filesOf(patched(zip, centralAt(zip) + 42, 0xff, 0xff))).toMatchObject({
      why: "slice.csv isn't whole",
    });
  });

  it("with a file shorter than its list says", () => {
    expect(filesOf(patched(zip, centralAt(zip) + 24, 0xff))).toMatchObject({
      why: "slice.csv isn't whole",
    });
  });
});
