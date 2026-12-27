// Last-Line Deduper: keep the last copy of every distinct line, in order.
// Backward byte walk over the whole file, a direct bitmap for one- and
// two-byte lines, an open-addressing hash table in typed arrays for the
// rest, full byte verification on every candidate hit, and the kept
// lines compacted in place from the end, so the answer is one slice.

const fs = require("fs");

const name = fs.readdirSync("/input")[0];
const buf = fs.readFileSync("/input/" + name);
const n = buf.length;

// Table sized from the file; it grows (rehashing from stored hashes)
// if the number of distinct longer lines ever overflows it.
let cap = 1024;
while (cap < n / 8) cap <<= 1;
let mask = cap - 1;
let offs = new Uint32Array(cap); // 0 = empty, else kept-line offset + 1
let lens = new Uint32Array(cap);
let hashes = new Uint32Array(cap);
let used = 0;

const seenShort = new Uint8Array(256 + 65536);

function grow() {
  const oldOffs = offs;
  const oldLens = lens;
  const oldHashes = hashes;
  cap <<= 1;
  mask = cap - 1;
  offs = new Uint32Array(cap);
  lens = new Uint32Array(cap);
  hashes = new Uint32Array(cap);
  for (let i = 0; i < oldOffs.length; i++) {
    const o = oldOffs[i];
    if (o === 0) continue;
    const h = oldHashes[i];
    let slot = h & mask;
    while (offs[slot] !== 0) slot = (slot + 1) & mask;
    offs[slot] = o;
    lens[slot] = oldLens[i];
    hashes[slot] = h;
  }
}

let writeEnd = n;
let pos = n;

while (pos > 0) {
  let lf = pos - 2;
  while (lf >= 0 && buf[lf] !== 10) lf--;
  const start = lf + 1;
  const end = pos - 1; // index of this line's LF
  const len = end - start;

  let duplicate = false;
  let slot = -1;
  let h = 0;

  if (len === 1 || len === 2) {
    const key = len === 1 ? buf[start] : 256 + (buf[start] << 8) + buf[start + 1];
    if (seenShort[key]) duplicate = true;
    else seenShort[key] = 1;
  } else {
    // FNV-1a over every byte plus length, splitmix-style finish.
    // A hash hit is always verified byte for byte, so the planted
    // 32-bit hash collisions in the tests cannot merge two lines.
    h = 2166136261 ^ len;
    for (let i = start; i < end; i++) h = Math.imul(h ^ buf[i], 16777619);
    h ^= h >>> 16;
    h = Math.imul(h, 0x21f0aaad);
    h ^= h >>> 15;
    h = h >>> 0;

    slot = h & mask;
    while (true) {
      const o = offs[slot];
      if (o === 0) break;
      if (hashes[slot] === h && lens[slot] === len) {
        const kept = o - 1;
        let equal = true;
        for (let i = 0; i < len; i++) {
          if (buf[kept + i] !== buf[start + i]) {
            equal = false;
            break;
          }
        }
        if (equal) {
          duplicate = true;
          break;
        }
      }
      slot = (slot + 1) & mask;
    }
  }

  if (!duplicate) {
    writeEnd -= len + 1;
    if (writeEnd !== start) buf.copyWithin(writeEnd, start, end + 1);
    if (slot >= 0) {
      if (used * 4 > cap * 3) {
        grow();
        slot = h & mask;
        while (offs[slot] !== 0) slot = (slot + 1) & mask;
      }
      offs[slot] = writeEnd + 1;
      lens[slot] = len;
      hashes[slot] = h;
      used++;
    }
  }

  pos = start;
}

fs.writeFileSync("/output/" + name.slice(0, -3) + ".out", buf.subarray(writeEnd, n));
