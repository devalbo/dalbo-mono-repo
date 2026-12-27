@command:relay
Feature: dalbo relay

  ```text
  dalbo relay [--port 4398]
  ```

  **On `main`:** built by slice-001; its port read as digits by slice-012b.

  A relay the stores sync through, until stopped, on the port given, or 4398. The port is read as
  digits, with no leading zero, from 1 to 65535, and anything else is refused in dalbo's words, so
  `0x50` and `1e3` aren't taken as 80 and 1000 (slice-012b, Design 5). [Every command](common.feature)
  holds too.

  Background:
    Given the store is the set's

  Rule: Its port, read as digits

    @slice:012b @test-id:RELAY-01
    Scenario Outline: refused: <case>
      When I run:
        """
        pnpm dalbo relay --port <port>
        """
      Then it prints:
        """
        dalbo: VALUE_INVALID: --port: <shown> can't be read as PORT
          a port is a whole number from 1 to 65535
        """
      And it exits 2

      Examples:
        | id        | case              | port | shown |
        | RELAY-01a | a port in hex     | 0x50 | 0x50  |
        | RELAY-01b | a port as a power | 1e3  | 1e3   |

    # On its own, as an Examples cell is trimmed of the spaces it shows.
    # For `pnpm quick`, a refusal: a relay started runs until it's stopped, and no scenario starts one.
    @slice:012b @test-id:RELAY-01c @test-phase:quick+
    Scenario: refused: a port with spaces
      When I run:
        """
        pnpm dalbo relay --port " 80 "
        """
      Then it prints:
        """
        dalbo: VALUE_INVALID: --port:  80  can't be read as PORT
          a port is a whole number from 1 to 65535
        """
      And it exits 2
