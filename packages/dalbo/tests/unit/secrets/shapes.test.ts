import { describe, expect, it } from "vitest";
import { scrubText } from "../../../src/recording/scrub.ts";
import { secretsIn } from "../../../src/secrets/shapes.ts";

/** What's kept of `text`, scrubbed by shape. */
const kept = (text: string): string => scrubText(text);

describe("each kind of secret by its shape (slice-012a, Design 1's table)", () => {
  it("takes a relay address to the next space", () => {
    expect(kept("sync to ws://localhost:4499/ now")).toBe(
      "sync to ***redacted: a relay address*** now",
    );
    expect(kept("WSS://relay.example/x")).toBe("***redacted: a relay address***");
  });

  it("takes an address with a login before its @, any scheme", () => {
    expect(kept("clone https://me:pw@example.com/o/r.git")).toBe(
      "clone ***redacted: a login in an address***",
    );
    expect(kept("see https://example.com/a@b")).toBe("see https://example.com/a@b");
  });

  it("names a word two kinds match by the table's first row (C1)", () => {
    expect(kept("ws://someone:a-secret@localhost:9/")).toBe("***redacted: a relay address***");
  });
});

describe("the logins, and the harmless words taken (Design 1)", () => {
  it("takes a login with no scheme, never git's own address", () => {
    expect(kept("push me:hunter2@host.example")).toBe(
      "push ***redacted: a login with no scheme***",
    );
    expect(kept("--remote=me:pw@host")).toBe("--remote=***redacted: a login with no scheme***");
    expect(kept("git@github.com:o/r")).toBe("git@github.com:o/r");
  });

  it("takes the two harmless words the design accepts", () => {
    expect(kept("npm:foo@1.2.3")).toBe("***redacted: a login with no scheme***");
    expect(kept("mailto:a@b.c")).toBe("***redacted: a login with no scheme***");
  });

  it("takes a private key from its BEGIN line to its END line, across words, or to the end", () => {
    const key = "-----BEGIN OPENSSH PRIVATE KEY----- b3Blbn Nza -----END OPENSSH PRIVATE KEY-----";
    expect(kept(`a ${key} b`)).toBe("a ***redacted: a private key*** b");
    expect(kept("x -----BEGIN RSA PRIVATE KEY-----\nMIIE\nAAA")).toBe(
      "x ***redacted: a private key***",
    );
  });
});

describe("tokens and named secrets (Design 1)", () => {
  it("takes a token by its issuer's prefix, a JWT's form, or what follows Bearer", () => {
    const tokens = [
      `ghp_${"a".repeat(36)}`,
      `github_pat_${"b".repeat(30)}`,
      "AKIAIOSFODNN7EXAMPLE",
      "xoxb-1234567890-abcdef",
      `sk-ant-api03-${"c".repeat(20)}`,
      `sk-proj-${"d".repeat(40)}`,
      `npm_${"e".repeat(36)}`,
      "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.c2lnbmF0dXJl",
    ];
    for (const token of tokens) {
      expect(kept(`use "${token}" here`), token).toBe('use "***redacted: a token***" here');
    }
    expect(kept("Authorization: Bearer abc.def")).toBe(
      "Authorization: Bearer ***redacted: a token***",
    );
    expect(kept(`slice-${"f".repeat(40)} ghp_short`)).toBe(`slice-${"f".repeat(40)} ghp_short`);
    // cl-rv1's V2 found a short project key kept (msg 130's checks, run over the build)
    expect(kept("sk-proj-OpenAiK3yV4lueXyz")).toBe("***redacted: a token***");
    expect(kept(`sk-${"g".repeat(32)} sk-learn`)).toBe("***redacted: a token*** sk-learn");
  });

  it("takes a named secret's value, to its quote when it opens with one", () => {
    expect(kept('password="hunter 2" next')).toBe('password="***redacted: a named secret***" next');
    expect(kept("password: hunter2 kept")).toBe("password: ***redacted: a named secret*** kept");
    expect(kept("AWS_SECRET_ACCESS_KEY=abc123")).toBe(
      "AWS_SECRET_ACCESS_KEY=***redacted: a named secret***",
    );
    expect(kept("SECRET_KEY='xyz' --api-key=k1 apikey:k2")).toBe(
      "SECRET_KEY='***redacted: a named secret***' --api-key=***redacted: a named secret*** apikey:***redacted: a named secret***",
    );
    expect(kept('{"token": "t"}')).toBe('{"token": "t"}');
    expect(kept("token: see the docs")).toBe("token: see the docs");
    expect(kept("tokens=3 passwords=x")).toBe("tokens=3 passwords=x");
  });
});

describe("what is never taken (Design 1, Done when 2)", () => {
  it("keeps what isn't a secret: ids, hashes, branches, paths, and a stray password", () => {
    const plain =
      "slice-012a EBKEdC2JwXRDrxjuHYIeEg 4e0aa3604c0a2eef2a70174e9e71b7bd1e0365dd slice-012a.implementation /Users/me/x.ts hunter2";
    expect(kept(plain)).toBe(plain);
  });

  it("leaves the words already in a secret's place, so twice is once", () => {
    const once = kept("ws://a:b@c password=x ghp_" + "a".repeat(36));
    expect(kept(once)).toBe(once);
    expect(kept("password=<withheld>")).toBe("password=<withheld>");
    expect(secretsIn("a ws://x b", [{ start: 2, end: 8 }])).toEqual([]);
  });
});
