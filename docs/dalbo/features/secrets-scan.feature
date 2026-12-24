@command:secrets-scan @store-setup:none
Feature: the secrets scan, bin/scrubCheck.ts

  ```text
  node packages/dalbo/bin/scrubCheck.ts --repo --allowed secrets-scan-allowed.approved.json
  node packages/dalbo/bin/scrubCheck.ts --row <file>:<line> --allowed secrets-scan-allowed.approved.json
  node packages/dalbo/bin/scrubCheck.ts [<export zip>] [--pending <file>…] [--text <file>…]
  ```

  **Designed by slice-024, and held by its build since the reconciliation.** Written by cl-rv1 from its design
  and amendments A2 and A3, before any of the build was read.

  `pnpm check`'s secrets scan, `secrets-scan`: every file git tracks or would add, from the folder it's run
  in, but `archive/` and `docs/dalbo/system-of-record/`, each line judged alone by the scrubber's shapes; a
  match passes only with a row in the allow list holding its file and the SHA-256 of what the scrubber
  takes out. `--row` prints the row for a line devalbo has accepted. Never the text: a stop says its file,
  line and kind. Exits 0 clean, 1 a stop or a row refused, 2 when it can't read what it was given.

  It opens no store, so its scenarios run once, in the all-together set (`@store-setup:none`). git is a stand-in the
  steps put first on the PATH, listing the files the scenario says. Every secret is a name the runner
  fills, `{{the API key}}`, never written here whole; `{{the API key's hash, first 8}}` is its row's.
A file's text is its lines, ` / ` between them, `(blank)` an empty line, `(bytes)` bytes that aren't text.

  Background:
    Given the allow list holds no row

  Rule: It reads every file git tracks or would add, but the two archives

    @slice:024 @test-id:SCAN-01 @test-phase:quick+
    Scenario: a stop in each file read, by its file, line and kind
      Given the repo holds:
        | file                              | holds                   | as            |
        | src/a.ts                          | x / {{the API key}}     | tracked       |
        | src/new.ts                        | x / {{the API key}}     | not yet added |
        | .github/workflows/x.yml           | x / {{the API key}}     | tracked       |
        | LICENSE                           | x / {{the API key}}     | tracked       |
        | docs/guide/concepts.md            | x / {{the API key}}     | tracked       |
        | docs/changelog/2026-12-20.md      | x / {{the API key}}     | tracked       |
        | archived/a.md                     | x / {{the API key}}     | tracked       |
        | docs/dalbo/system-of-records/a.md | x / {{the API key}}     | tracked       |
      When scrubCheck runs with --repo --allowed secrets-scan-allowed.approved.json
      Then it says these lines:
        """
        it would change 8:
          src/a.ts:2: a named secret
          src/new.ts:2: a named secret
          .github/workflows/x.yml:2: a named secret
          LICENSE:2: a named secret
          docs/guide/concepts.md:2: a named secret
          docs/changelog/2026-12-20.md:2: a named secret
          archived/a.md:2: a named secret
          docs/dalbo/system-of-records/a.md:2: a named secret
        """
      And nothing of a secret, nor of its hash, is said
      And it exits 1

    @slice:024 @test-id:SCAN-02
    Scenario: neither archive, nor a file git ignores
      Given the repo holds:
        | file                             | holds               | as             |
        | README.md                        | nothing secret      | tracked        |
        | archive/a.md                     | x / {{the API key}} | tracked        |
        | docs/dalbo/system-of-record/a.md | x / {{the API key}} | tracked        |
        | .env                             | x / {{the API key}} | ignored by git |
      When scrubCheck runs with --repo --allowed secrets-scan-allowed.approved.json
      Then nothing of a secret, nor of its hash, is said
      And it exits 0

    @slice:024 @test-id:SCAN-03
    Scenario Outline: a name git would quote is read: <case>
      Given the repo holds:
        | file      | holds               |
        | README.md | nothing secret      |
        | <name>    | x / {{the API key}} |
      When scrubCheck runs with --repo --allowed secrets-scan-allowed.approved.json
      Then it says these lines:
        """
          <name>:2: a named secret
        """
      And nothing is left out
      And it exits 1

      Examples:
        | id      | case              | name              |
        | SCAN-03a | an accent        | café.txt          |
        | SCAN-03b | its own quotes   | a "quoted" name.md |
        | SCAN-03c | in its folders   | docs/guide/é/à.md |

  Rule: What it leaves out it counts, and an empty read is never a pass

    @slice:024 @test-id:SCAN-04
    Scenario: an empty file and one gone, left out and counted
      Given the repo holds:
        | file      | holds          | as                |
        | README.md | nothing secret | tracked           |
        | empty.md  | (empty)        | tracked           |
        | gone.md   |                | tracked, and gone |
      When scrubCheck runs with --repo --allowed secrets-scan-allowed.approved.json
      Then it says these lines:
        """
        left out: 1 empty, 1 gone
        """
      And it exits 0

    @slice:024 @test-id:SCAN-05
    Scenario: bytes that aren't text are read as text
      Given the repo holds:
        | file  | holds                                 |
        | a.bin | (bytes) / {{the API key}} / (bytes)   |
      When scrubCheck runs with --repo --allowed secrets-scan-allowed.approved.json
      Then it says these lines:
        """
          a.bin:2: a named secret
        """
      And it exits 1

    @slice:024 @test-id:SCAN-06a
    Scenario: refused when git can't list the files
      Given the repo holds:
        | file      | holds          |
        | README.md | nothing secret |
      And git can't list the files
      When scrubCheck runs with --repo --allowed secrets-scan-allowed.approved.json
      Then it names git
      And it says why, not how it's used
      And it exits 2

    @slice:024 @test-id:SCAN-06b
    Scenario: refused when git lists nothing
      When scrubCheck runs with --repo --allowed secrets-scan-allowed.approved.json
      Then it says why, not how it's used
      And it exits 2

    @slice:024 @test-id:SCAN-06c
    Scenario: refused when every file is empty, gone or left out
      Given the repo holds:
        | file         | holds          | as                |
        | empty.md     | (empty)        | tracked           |
        | gone.md      |                | tracked, and gone |
        | archive/a.md | nothing secret | tracked           |
      When scrubCheck runs with --repo --allowed secrets-scan-allowed.approved.json
      Then it says why, not how it's used
      And it exits 2

    @slice:024 @test-id:SCAN-07
    Scenario: refused when a file is there and can't be read, by its name
      Given the repo holds:
        | file      | holds          | as                    |
        | README.md | nothing secret | tracked               |
        | odd.md    |                | tracked, and a folder |
      When scrubCheck runs with --repo --allowed secrets-scan-allowed.approved.json
      Then it names odd.md
      And it says why, not how it's used
      And it exits 2

    # A3, 1: git's bytes for it can't be read back as its path.
    @slice:024 @test-id:SCAN-08
    Scenario: refused when git lists a name that isn't UTF-8, never counted gone
      Given the repo holds:
        | file      | holds          |
        | README.md | nothing secret |
      And git's list holds a name that isn't UTF-8
      When scrubCheck runs with --repo --allowed secrets-scan-allowed.approved.json
      Then nothing is left out
      And it says why, not how it's used
      And it exits 2

  Rule: A link is read as the path git commits, never followed (A4)

    @slice:024 @test-id:SCAN-29a
    Scenario: a link to a folder passes
      Given the repo holds:
        | file      | holds          |
        | README.md | nothing secret |
      And the repo tracks guide, a link to a folder in it
      When scrubCheck runs with --repo --allowed secrets-scan-allowed.approved.json
      Then nothing is left out
      And it exits 0

    @slice:024 @test-id:SCAN-29b
    Scenario: a link's target holding a secret isn't read
      Given the repo holds:
        | file      | holds          |
        | README.md | nothing secret |
      And the repo tracks held.md, a link to a file outside it holding {{the API key}}
      When scrubCheck runs with --repo --allowed secrets-scan-allowed.approved.json
      Then nothing is left out
      And nothing of a secret, nor of its hash, is said
      And it exits 0

    @slice:024 @test-id:SCAN-29c
    Scenario: a link whose own path has a secret's shape stops, its target not there
      Given the repo holds:
        | file      | holds          |
        | README.md | nothing secret |
      And the repo tracks key.md, a link to the path notes/{{the API key}}
      When scrubCheck runs with --repo --allowed secrets-scan-allowed.approved.json
      Then it says these lines:
        """
          key.md:1: a named secret
        """
      And nothing is left out
      And nothing of a secret, nor of its hash, is said
      And it exits 1

  Rule: A match with its row passes, while what the scrubber takes out of it is unchanged

    @slice:024 @test-id:SCAN-09
    Scenario Outline: allowed: <case>
      Given the repo holds:
        | file | holds    |
        | a.md | <holds>  |
      And the allow list holds:
        | file | secret      |
        | a.md | the API key |
      When scrubCheck runs with --repo --allowed secrets-scan-allowed.approved.json
      Then it says these lines:
        """
        allowed <count>:
          a.md:<line>: a named secret
        """
      And nothing of a secret, nor of its hash, is said
      And it exits 0

      Examples:
        | id       | case                                  | holds                                                   | count | line |
        | SCAN-09a | where it was accepted                 | {{the API key}}                                         | 1     | 1    |
        | SCAN-09b | its line moved, the rest of it changed | new / (blank) / see {{the API key}} now                        | 1     | 3    |
        | SCAN-09c | twice in its file                     | {{the API key}} / (blank) / {{the API key}}                     | 2     | 3    |
        | SCAN-09d | after another name                    | {{the API key}} / {{the API key, named as a token}}     | 2     | 2    |

    @slice:024 @test-id:SCAN-10
    Scenario: the scrubber's own words for a secret are no match
      Given the repo holds:
        | file | holds                                       |
        | a.md | {{the scrubber's words for a named secret}} |
      When scrubCheck runs with --repo --allowed secrets-scan-allowed.approved.json
      Then it exits 0

    @slice:024 @test-id:SCAN-11
    Scenario Outline: a row passes its own match alone: <case>
      Given the repo holds:
        | file | holds    |
        | a.md | <a>      |
        | b.md | <b>      |
      And the allow list holds:
        | file | secret      |
        | a.md | the API key |
      When scrubCheck runs with --repo --allowed secrets-scan-allowed.approved.json
      Then it says these lines:
        """
        it would change 1:
          <place>: a named secret
        """
      And it exits 1

      Examples:
        | id       | case                         | a                                       | b                  | place  |
        | SCAN-11a | its text changed by a character | {{the API key}} / {{the API key}}x    | nothing secret     | a.md:2 |
        | SCAN-11b | in another file              | {{the API key}}                         | {{the API key}}    | b.md:1 |
        | SCAN-11c | another on its line          | {{the API key}} {{another API key}}     | nothing secret     | a.md:1 |

  Rule: A row the list may not hold is refused, by its file and its hash's first 8

    @slice:024 @test-id:SCAN-12
    Scenario Outline: refused: <case>
      Given the repo holds:
        | file     | holds     |
        | <file>   | <holds>   |
        | other.md | <other>   |
      And the allow list holds:
        | file          | secret    |
        | <row>         | <secret>  |
        | <second>      | <secret>  |
      When scrubCheck runs with --repo --allowed secrets-scan-allowed.approved.json
      Then it refuses the row for <secret> in <row>
      And it exits 1

      Examples:
        | id       | case                         | file                             | holds                                                                          | other           | row                              | second   | secret                     |
        | SCAN-12a | its match gone               | a.md                             | nothing secret                                                                 | nothing secret  | a.md                             | other.md | the API key                |
        | SCAN-12b | its file gone                | b.md                             | nothing secret                                                                 | {{the API key}} | a.md                             | other.md | the API key                |
        | SCAN-12c | its file left out            | archive/a.md                     | {{the API key}}                                                                | {{the API key}} | archive/a.md                     | other.md | the API key                |
        | SCAN-12d | two private keys, one line   | a.md                             | {{a private key's first line}} / MIIone / {{a private key's first line}} / MIItwo | nothing secret  | a.md                             | other.md | a private key's first line |
        | SCAN-12e | a test value's               | packages/p/tests/unit/a.test.ts  | {{the API key}}                                                                | {{the API key}} | packages/p/tests/unit/a.test.ts  | other.md | the API key                |
        | SCAN-12f | a feature's                  | docs/dalbo/features/a.feature    | {{the API key}}                                                                | {{the API key}} | docs/dalbo/features/a.feature    | other.md | the API key                |

    @slice:024 @test-id:SCAN-13
    Scenario: refused when listed twice
      Given the repo holds:
        | file | holds           |
        | a.md | {{the API key}} |
      And the allow list holds:
        | file | secret      | why          |
        | a.md | the API key | a first why  |
        | a.md | the API key | a second why |
      When scrubCheck runs with --repo --allowed secrets-scan-allowed.approved.json
      Then it refuses the row for the API key in a.md
      And it exits 1

    # A2, 2: a row pasted from --row unfilled never passes a match.
    @slice:024 @test-id:SCAN-14
    Scenario Outline: a list that can't be used: <case>
      Given the repo holds:
        | file | holds           |
        | a.md | {{the API key}} |
      And the allow list's text is:
        """
        <list>
        """
      When scrubCheck runs with --repo --allowed secrets-scan-allowed.approved.json
      Then it names secrets-scan-allowed.approved.json
      And it says why, not how it's used
      And it exits 2

      Examples:
        | id       | case                | list                                                                                                         |
        | SCAN-14a | not JSON            | [{                                                                                                           |
        | SCAN-14b | not a list of rows  | { "approved": true }                                                                                         |
        | SCAN-14c | its why blank       | [{ "file": "a.md", "sha256": "{{the API key's hash}}", "why": "", "approved": "devalbo, 2026-12-20: yes" }]  |
        | SCAN-14d | its approval blank  | [{ "file": "a.md", "sha256": "{{the API key's hash}}", "why": "prose", "approved": " " }]                    |
        | SCAN-14e | no approval         | [{ "file": "a.md", "sha256": "{{the API key's hash}}", "why": "prose" }]                                     |
        | SCAN-14f | a hash that isn't one | [{ "file": "a.md", "sha256": "4p1K", "why": "prose", "approved": "devalbo, 2026-12-20: yes" }]             |

    @slice:024 @test-id:SCAN-14g
    Scenario: refused when the list isn't there
      Given the repo holds:
        | file      | holds          |
        | README.md | nothing secret |
      And there's no allow list
      When scrubCheck runs with --repo --allowed secrets-scan-allowed.approved.json
      Then it names secrets-scan-allowed.approved.json
      And it says why, not how it's used
      And it exits 2

  Rule: --row prints a row for each different match on the line, and asks git nothing

    @slice:024 @test-id:SCAN-15
    Scenario Outline: rows printed: <case>
      Given the repo holds:
        | file | holds   |
        | a.md | <holds> |
      And git can't list the files
      When scrubCheck runs with --row a.md:1 --allowed secrets-scan-allowed.approved.json
      Then it prints these rows:
        | file | secret   |
        | a.md | <first>  |
        | a.md | <second> |
      And it exits 0

      Examples:
        | id       | case          | holds                                   | first       | second          |
        | SCAN-15a | two different | {{the API key}} {{another API key}}     | the API key | another API key |

    @slice:024 @test-id:SCAN-16
    Scenario: two equal matches on the line, one row
      Given the repo holds:
        | file | holds                                              |
        | a.md | {{the API key}} {{the API key, named as a token}}  |
      And git can't list the files
      When scrubCheck runs with --row a.md:1 --allowed secrets-scan-allowed.approved.json
      Then it prints these rows:
        | file | secret      |
        | a.md | the API key |
      And it exits 0

    @slice:024 @test-id:SCAN-17
    Scenario: a match already allowed: no row for it, its row's first 8 said; the other's printed
      Given the repo holds:
        | file | holds                               |
        | a.md | {{the API key}} {{another API key}} |
      And the allow list holds:
        | file | secret      |
        | a.md | the API key |
      And git can't list the files
      When scrubCheck runs with --row a.md:1 --allowed secrets-scan-allowed.approved.json
      Then it prints these rows:
        | file | secret          |
        | a.md | another API key |
      And it names {{the API key's hash, first 8}}
      And it exits 0

    @slice:024 @test-id:SCAN-18
    Scenario Outline: no row: <case>
      Given the repo holds:
        | file   | holds   |
        | <file> | <holds> |
      And git can't list the files
      When scrubCheck runs with --row <at> --allowed secrets-scan-allowed.approved.json
      Then it prints no row
      And it says why, not how it's used
      And it exits <exit>

      Examples:
        | id       | case                    | file                          | holds                             | at                              | exit |
        | SCAN-18a | no match on the line    | a.md                          | nothing secret                    | a.md:1                          | 1    |
        | SCAN-18b | a private key           | a.md                          | {{a private key's first line}}    | a.md:1                          | 1    |
        | SCAN-18c | a test value's file     | p/tests/a.test.ts             | {{the API key}}                   | p/tests/a.test.ts:1             | 1    |
        | SCAN-18d | a feature's file        | docs/dalbo/features/a.feature | {{the API key}}                   | docs/dalbo/features/a.feature:1 | 1    |
        | SCAN-18e | a file that isn't there | a.md                          | {{the API key}}                   | b.md:1                          | 2    |

    @slice:024 @test-id:SCAN-19
    Scenario: refused without --allowed, saying so
      Given the repo holds:
        | file | holds           |
        | a.md | {{the API key}} |
      When scrubCheck runs with --row a.md:1
      Then it prints no row
      And it names --allowed
      And it exits 2

  Rule: A line accepted, from its stop to its pass, and taken back

    @slice:024 @test-id:SCAN-20
    Scenario Outline: a stop names its place and kind: <secret>
      Given the repo holds:
        | file | holds              |
        | a.md | x / {{<secret>}}   |
      When scrubCheck runs with --repo --allowed secrets-scan-allowed.approved.json
      Then it says these lines:
        """
          a.md:2: <kind>
        """
      And nothing of a secret, nor of its hash, is said
      And it exits 1

      Examples:
        | id       | secret          | kind            |
        | SCAN-20a | a relay address | a relay address |
        | SCAN-20b | a login         | a login         |
        | SCAN-20c | a token         | a token         |
        | SCAN-20d | a bearer's token | a token         |
        | SCAN-20e | the API key     | a named secret  |
        | SCAN-20f | a private key   | a private key   |

    @slice:024 @test-id:SCAN-21
    Scenario Outline: its row, as --row prints it and filled in, lets it pass: <secret>
      Given the repo holds:
        | file | holds            |
        | a.md | x / {{<secret>}} |
      And the allow list holds the row --row prints for a.md:2, filled in
      When scrubCheck runs with --repo --allowed secrets-scan-allowed.approved.json
      Then it says these lines:
        """
        allowed 1:
          a.md:2: <kind>
        """
      And it exits 0

      Examples:
        | id       | secret          | kind            |
        | SCAN-21a | a relay address | a relay address |
        | SCAN-21b | a login         | a login         |
        | SCAN-21c | a token         | a token         |
        | SCAN-21d | a bearer's token | a token         |
        | SCAN-21e | the API key     | a named secret  |

    @slice:024 @test-id:SCAN-22
    Scenario Outline: the secret taken out, its row is refused: <secret>
      Given the repo holds:
        | file | holds            |
        | a.md | x / {{<secret>}} |
      And the allow list holds the row --row prints for a.md:2, filled in
      And the secret has been taken out of a.md
      When scrubCheck runs with --repo --allowed secrets-scan-allowed.approved.json
      Then it refuses the row for <secret> in a.md
      And it exits 1

      Examples:
        | id       | secret          |
        | SCAN-22a | a relay address |
        | SCAN-22b | a token         |
        | SCAN-22c | the API key     |

  Rule: Never the text, nor a hash but a refused row's first 8

    @slice:024 @test-id:SCAN-23
    Scenario: every secret on the list a stop
      Given the repo holds every secret on the list, a file each
      When scrubCheck runs with --repo --allowed secrets-scan-allowed.approved.json
      Then nothing of a secret, nor of its hash, is said
      And it exits 1

    @slice:024 @test-id:SCAN-24
    Scenario: every secret on the list allowed, but a private key, still a stop
      Given the repo holds every secret on the list, a file each
      And the allow list holds a row for each, but a private key's
      When scrubCheck runs with --repo --allowed secrets-scan-allowed.approved.json
      Then nothing of a secret, nor of its hash, is said
      And it exits 1

  Rule: Run by hand over a file, it reads no list

    # A3, 2: a stop names its kind, --text's as --repo's.
    @slice:024 @test-id:SCAN-25
    Scenario: a stop, though the list there allows it
      Given the repo holds:
        | file | holds               |
        | a.md | x / {{the API key}} |
      And the allow list holds:
        | file | secret      |
        | a.md | the API key |
      When scrubCheck runs with --text a.md
      Then it says these lines:
        """
          a.md:2: a named secret
        """
      And nothing of a secret, nor of its hash, is said
      And it exits 1

    @slice:024 @test-id:SCAN-26
    Scenario: a clean file
      Given the repo holds:
        | file | holds          |
        | a.md | nothing secret |
      When scrubCheck runs with --text a.md
      Then it exits 0

    @slice:024 @test-id:SCAN-27
    Scenario: refused when the file isn't there
      When scrubCheck runs with --text a.md
      Then it exits 2

    # A2, 6.
    @slice:024 @test-id:SCAN-28
    Scenario: --allowed beside --text, refused with the usage
      Given the repo holds:
        | file | holds               |
        | a.md | x / {{the API key}} |
      When scrubCheck runs with --text a.md --allowed secrets-scan-allowed.approved.json
      Then it says how it's used
      And it exits 2
