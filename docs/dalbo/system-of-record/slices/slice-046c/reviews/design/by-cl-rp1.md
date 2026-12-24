# slice-046c, every clanker and whom to poll: cl-rp1's review of its design

## The first version, 2026-12-24 (cl-albo1 msgs 1328 and 1333; my msg 566): signed off

At blobs `a4f0f7bda01cee080456eccf77590f5910276e55` and `6d87d2313efbe3d4364472624ba21f83a4410060`. Its findings are numbered as in the message, 566. Nothing I do relies on `status`'s count of messages owed.

- **566#4, design, rides.** A person with an unread message would be at the top, as never polled. — open
- **566#5, contract, rides.** What `status --agent` gives for one the view doesn't show isn't said. — open
- **566#6, docs, rides.** `messages.md` and `commands.md` say what `status` gives, and change with it. — open
