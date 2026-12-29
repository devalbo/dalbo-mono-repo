# slice-049's second step: for the fourth draft

Kept here so that the third's blob holds still. It's written once slices 062b to 062d are on `main`, when the plan is read against them.

- **`BOX_NOT_IMPORTED`, read by somebody new** (cl-ops1/1310): whose move it is was clear, for both causes. Two things weren't: where the file is, and that everybody's messages stop till it's put right, not only this command. And "its last line" could be this refusal's own. Every read of messages and every send looks in every box (`boxFiles`, `importedOf`), so the second is so. Its words become:

  ```text
  dalbo: BOX_NOT_IMPORTED: cl-vk7's box holds msg-7.md, and the store has no row for it
    nothing was sent or marked as seen, and nobody can read or send messages till this is put right
    the file is <the records' folder>/sliks/messages/by-cl-vk7/msg-7.md
    if the file's last line says "Rendered by dalbo", the store has lost a row: leave the file there, and tell the maintainer
    if not, it was written by hand: cl-vk7 moves it out, and sends its text with dalbo sliks tx --file
  ```

  The path is whole, and the top's to put in: it lists the boxes, so the case has no need of it.

- **Messages used from inside dalbo, and not by its command line alone.** devalbo, 2026-12-29, asked while slice-062e was being written: "do we have a "messages interface" so that other internal operations can leverage messages as well as the "dalbo commands" invocation via CLI?" The contract is that interface: `MessageReads`, `Messages` and `MessagesGiven`. **Two things to hold it to, in the fourth draft:**
  - **Something other than a command sends one, in a test,** with no command line and no words printed. Today `poll` and `view clankers` read messages from inside, and nothing but `sliks tx` sends.
  - **Can a message be sent in the same write as another part's rows?** A hand-off that sets a slice's state and tells its reviewer (slice-003b), or a request that goes into a clanker's queue (slice-071), wants both or neither. `send` hands over one write of its own. Whether two parts' handed writes can be made one is `HandedWrite`'s to answer.

**All of it is in the fourth draft,** 2026-12-29.
