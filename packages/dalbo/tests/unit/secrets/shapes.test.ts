import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { scrubText } from "#src/recording/scrub.ts";
import { type PlainText, plainTextSchema, secretsIn } from "#src/secrets/shapes.ts";
import { joined, wsAt } from "dalbo-facts/shared-test";

/** What's kept of `text`, scrubbed by shape. */
const kept = (text: z.input<typeof plainTextSchema>): PlainText => scrubText(text);

describe("each kind of secret by its shape (slice-012a, Design 1's table)", () => {
  it("takes a relay address to the next space", () => {
    // Act, Assert
    expect(kept(joined("sync to w", "s://localhost:4499/ now"))).toBe(
      "sync to <withheld: a relay address> now",
    );
    expect(kept("WSS://relay.example/x")).toBe("<withheld: a relay address>");
  });

  it("takes an address with a login before its @, any scheme", () => {
    // Act, Assert
    expect(kept(joined("clone https", "://me:pw@example.com/o/r.git"))).toBe(
      "clone <withheld: a login>",
    );
    expect(kept("see https://example.com/a@b")).toBe("see https://example.com/a@b");
  });

  it("names a word two kinds match by the table's first row (C1)", () => {
    // Act, Assert
    expect(kept(wsAt(joined("someone", ":a-secret@localhost:9/")))).toBe(
      "<withheld: a relay address>",
    );
  });
});

describe("the logins, and the harmless words taken (Design 1)", () => {
  it("takes a login, never git's own address", () => {
    // Act, Assert
    expect(kept(joined("push me", ":hunter2@host.example"))).toBe("push <withheld: a login>");
    expect(kept(joined("--remote=me", ":pw@host"))).toBe("--remote=<withheld: a login>");
    expect(kept("git@github.com:o/r")).toBe("git@github.com:o/r");
  });

  it("takes the two harmless words the design accepts", () => {
    // Act, Assert
    expect(kept(joined("npm", ":foo@1.2.3"))).toBe("<withheld: a login>");
    expect(kept(joined("mailto", ":a@b.c"))).toBe("<withheld: a login>");
  });

  it("takes a private key from its BEGIN line to its END line, across words, or to the end", () => {
    // Arrange
    const key = joined(
      "-",
      "----BEGIN OPENSSH PRIVATE KEY----- b3Blbn Nza -----END OPENSSH PRIVATE KEY-----",
    );

    // Act, Assert
    expect(kept(`a ${key} b`)).toBe("a <withheld: a private key> b");
    expect(kept(joined("x -", "----BEGIN RSA PRIVATE KEY-----\nMIIE\nAAA"))).toBe(
      "x <withheld: a private key>",
    );
  });
});

describe("tokens (Design 1)", () => {
  it("takes a token by its issuer's prefix, a JWT's form, or what follows Bearer", () => {
    // Arrange
    const tokens = [
      `ghp_${"a".repeat(36)}`,
      `github_pat_${"b".repeat(30)}`,
      joined("A", "KIAIOSFODNN7EXAMPLE"),
      joined("x", "oxb-1234567890-abcdef"),
      `sk-ant-api03-${"c".repeat(20)}`,
      `sk-proj-${"d".repeat(40)}`,
      `npm_${"e".repeat(36)}`,
      joined("e", "yJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.c2lnbmF0dXJl"),
    ];

    // Act, Assert
    for (const token of tokens) {
      expect(kept(`use "${token}" here`), token).toBe('use "<withheld: a token>" here');
    }
    expect(kept(joined("Authorization: B", "earer abc.def"))).toBe(
      "Authorization: Bearer <withheld: a token>",
    );
    expect(kept(`slice-${"f".repeat(40)} ghp_short`)).toBe(`slice-${"f".repeat(40)} ghp_short`);
    // cl-rv1's V2 found a short project key kept (msg 130's checks, run over the build)
    expect(kept(joined("s", "k-proj-OpenAiK3yV4lueXyz"))).toBe("<withheld: a token>");
    expect(kept(`sk-${"g".repeat(32)} sk-learn`)).toBe("<withheld: a token> sk-learn");
  });
});

describe("named secrets (Design 1)", () => {
  it("takes a named secret's value, to its quote when it opens with one", () => {
    // Act, Assert
    expect(kept(joined("p", 'assword="hunter 2" next'))).toBe(
      'password="<withheld: a named secret>" next',
    );
    expect(kept(joined("p", "assword: hunter2 kept"))).toBe(
      "password: <withheld: a named secret> kept",
    );
    expect(kept(joined("AWS_S", "ECRET_ACCESS_KEY=abc123"))).toBe(
      "AWS_SECRET_ACCESS_KEY=<withheld: a named secret>",
    );
    expect(kept(joined("SECRET_KEY", "='xyz' --api-key", "=k1 apikey", ":k2"))).toBe(
      "SECRET_KEY='<withheld: a named secret>' --api-key=<withheld: a named secret> apikey:<withheld: a named secret>",
    );
    expect(kept('{"token": "t"}')).toBe('{"token": "t"}');
    expect(kept("token: see the docs")).toBe("token: see the docs");
    expect(kept("tokens=3 passwords=x")).toBe("tokens=3 passwords=x");
  });

  it("takes password, passwd and passphrase glued at a name's end, never token or secret (A6)", () => {
    // Act, Assert
    expect(kept(joined("PGP", "ASSWORD=hunter2 psql"))).toBe(
      "PGPASSWORD=<withheld: a named secret> psql",
    );
    expect(kept(joined("MYSQLP", "ASSWD=hunter2"))).toBe("MYSQLPASSWD=<withheld: a named secret>");
    expect(kept(joined("gpgp", "assphrase: hunter2"))).toBe(
      "gpgpassphrase: <withheld: a named secret>",
    );
    expect(kept("MYTOKEN=3 APPSECRET=x")).toBe("MYTOKEN=3 APPSECRET=x");
    expect(kept("PGPASSWORDS=x")).toBe("PGPASSWORDS=x");
  });
});

describe("what is never taken (Design 1, Done when 2)", () => {
  it("keeps what isn't a secret: ids, hashes, branches, paths, and a stray password", () => {
    // Arrange
    const plain =
      "slice-012a EBKEdC2JwXRDrxjuHYIeEg 4e0aa3604c0a2eef2a70174e9e71b7bd1e0365dd slice-012a.implementation /Users/me/x.ts hunter2";

    // Act, Assert
    expect(kept(plain)).toBe(plain);
  });

  it("leaves the words already in a secret's place, so twice is once", () => {
    // Arrange
    const once = kept(joined("ws", "://a:b@c p", "assword=x ghp_") + "a".repeat(36));

    // Act, Assert
    expect(kept(once)).toBe(once);
    expect(kept("password=<withheld>")).toBe("password=<withheld>");
    expect(secretsIn(joined("a w", "s://x b"), [{ start: 2, end: 8 }])).toStrictEqual([]);
  });
});

describe("the text looked through (slice-038d): any there is, none refused", () => {
  it("finds none in an empty text", () => {
    // Act
    const found = secretsIn(plainTextSchema.parse(""), []);

    // Assert
    expect(found).toStrictEqual([]);
  });

  it.each([
    ["a NUL", "\0"],
    ["line ends", "\r\n\n"],
    ["half of a surrogate pair", "\uD83D"],
    ["a letter and its accent apart", "e\u0301"],
    ["a mark that turns the text round", "\u202E"],
  ])("finds a secret after %s, where it is", (_what, odd) => {
    // Arrange
    const secret = `ghp_${"a".repeat(36)}`;

    // Act
    const found = secretsIn(plainTextSchema.parse(`${odd} ${secret}`), []);

    // Assert
    const start = odd.length + 1;
    expect(found).toStrictEqual([{ start, end: start + secret.length, kind: "a token" }]);
  });
});
