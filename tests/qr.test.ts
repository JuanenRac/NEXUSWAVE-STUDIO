// NEXUSWAVE-STUDIO - the QR encoder. The symbol of the digest was read back by an independent decoder when it was
// recorded, as were all lengths from 1 to 213 bytes.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { checkWords, qrMatrix } from "../src/qr";

const ADDRESS = "otpauth://totp/NEXUSWAVE:eva?secret=JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP&issuer=NEXUSWAVE";
const picture = (matrix: boolean[][]) => matrix.map((row) => row.map(Number).join("")).join("\n");

test("the check codewords are those of the published example", () => {
  const data = [32, 91, 11, 120, 209, 114, 220, 77, 67, 64, 236, 17, 236, 17, 236, 17];
  assert.deepEqual(checkWords(data, 10), [196, 35, 39, 119, 235, 215, 231, 226, 93, 23]);
});

test("the address of a secret is drawn", () => {
  const matrix = qrMatrix(ADDRESS);
  assert.equal(matrix.length, 41);
  assert.equal(createHash("sha256").update(picture(matrix)).digest("hex"), "488d322306dcf27cb1099637918e5b4082a5b362adb4541a928a721ebf0a1356");
});

test("the symbol has its finder patterns and grows with the text up to its limit", () => {
  for (const length of [1, 60, 213]) {
    const matrix = qrMatrix("a".repeat(length));
    const size = matrix.length;
    for (const [x, y] of [[0, 0], [size - 7, 0], [0, size - 7]]) {
      assert.equal(picture(matrix.slice(y, y + 7).map((row) => row.slice(x, x + 7))), "1111111\n1000001\n1011101\n1011101\n1011101\n1000001\n1111111");
    }
  }
  assert.equal(qrMatrix("a").length, 21);
  assert.equal(qrMatrix("a".repeat(213)).length, 57);
  assert.throws(() => qrMatrix("a".repeat(214)), RangeError);
});
