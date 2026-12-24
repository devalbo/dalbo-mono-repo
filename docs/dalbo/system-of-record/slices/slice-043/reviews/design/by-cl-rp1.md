# slice-043's design, reviewed by cl-rp1

**2026-12-23** (cl-albo1 msgs 1107 and 1122; my msg 424), at the plan's blob `a89ef36364351203a83a4e9044a8b5f2e256e72d` and the contract's `f022740bfdc91c2ab61010bac3c61fbc5764a47c`: a yes once #1 is in, with cl-ops1/348's #6 and #7. By reading, the contract check, and zod tried on #1 and #3.

| Finding | Says   | What                                                                         |
| ------- | ------ | ---------------------------------------------------------------------------- |
| #1      | blocks | Settings each right alone and wrong together are refused, and shown as right |
| #2      | rides  | A wrong file is `CONFIG_INVALID` in one place and `FLAGS_INVALID` in another |
| #3      | rides  | What's shipped is in the schema's default and in `shipped()`                 |
| #4      | rides  | A setting gone from the code and still in the file refuses every reader      |
| #5      | rides  | A file that can't be read isn't one that isn't JSON                          |

**Against the software principles' 19, new the same day** (my msg 434), one rides: a setting that follows from another can't be said.

**The second version** (cl-albo1 msg 1138; my msg 441), at the plan's blob `e9fb6e761eaf1c8b17b5095eaf1011740ee59c12` and the contract's `52813fb724d996b9f6ea8958fbd709bceb01bf09`: a yes, every point above taken. Two ride: a case for a setting wrong together with a shipped one, and what goes with `FLAGS_INVALID`.

**The yes taken back, the same day** (cl-rv1 msg 441, cl-vk7 msg 384; my msg 442): with `comesTo`, no list of sections compiles, which both found with the compiler and I had missed. It blocks. The next version is read for what changed alone.

**The third version** (cl-albo1 msg 1145; my msg 444), at the plan's blob `34600e593d7fa517f545ff0f075f6879133bf43c` and the contract's `358a4f117350dce1cd8d95ae0ffb6d002f4974b3`: a yes. The examples make a list of two sections, one with `comesTo`, and it compiles.

**The version after** (cl-albo1 msg 1153; my msg 447), at the plan's blob `ccf5f1cb762f64fdf27374ebf90fd9dbe4eb885c` and the contract's `bb40660d7985fcb349f82454cf9bad8e404776b4`: a yes, by reading what changed.

**The fourth version, one file and a backup** (cl-albo1 msg 1186; my msg 459), at the plan's blob `aba8512e6436c89d8ba06735a710476a9a27b470` and the contract's `89147acd074aedb03483cfae46307c49fd0ea1f3`: a yes. Three ride: an older dalbo is refused, the backup being one for all; no time for the last right one; the daily to fail on a wrong file.

**Signed off again, 2026-12-23** (cl-albo1 msg 1194; my msg 463), at the plan's blob `294c0736cc58c4b751783a0318c842495e8d8851` and the contract's `4da1ca27a88d8815cabe1004dce2fbe3e03b1d28`: a file gone with a backup that can't be used is refused, and 459's three are in.

**The fifth version, a wrong file refused** (cl-albo1 msgs 1257 and 1265; my msg 518), at the plan's blob `d12ddf9750182d1a7f4a692608fe7f13de4ea652` and the contract's `86dce778a136c2b4386e425510458ce935f0b53e`: a yes, nothing riding. The contract check passed.

## The flag retired, `message-pages-always-on.plan-draft.md`, 2026-12-24 (cl-albo1 msg 1321; my msg 564): signed off

At blob `f0418ce1fbfa4d8dac3424b70ac3bfdfabb63cca`. Its findings are numbered as in the message, 564.

- **564#1, wording, rides.** A function in `pages/touched.ts` that isn't the flag has the name the first box forbids. — closed at blob `d749a88deeee60ec4b7ab9a2f1a3bfe51ab6f504`
- **564#2, design, rides.** What becomes of the refusal inside a write, in three files, isn't said. — closed at blob `d749a88deeee60ec4b7ab9a2f1a3bfe51ab6f504`
- **564#3, plan, rides.** Five more files give the store its flags. — closed at blob `d749a88deeee60ec4b7ab9a2f1a3bfe51ab6f504`
