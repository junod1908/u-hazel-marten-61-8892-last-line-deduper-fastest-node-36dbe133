# Backward walk, bitmap short lines, verified table

[![make.fun](https://make.fun/badge/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133/junod1908/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133/leaderboard)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133/junod1908/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133)

Entry for the make.fun bounty: keep the last copy of every distinct line, in order of last occurrence, byte-exactly, as fast as possible in Node 22.

Backward byte walk over the whole file, a direct bitmap for one- and two-byte lines, an open-addressing hash table in typed arrays for the rest, full byte verification on every candidate hit, and the kept lines compacted in place from the end.

## Run

```bash
node main.ts
```
