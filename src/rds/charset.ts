// NEXUSWAVE-STUDIO - the basic RDS character set (IEC 62106, code table E.1), the same as the node's.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

// Characters of the codes 0x80 to 0xFE, sixteen to a line.
const UPPER =
  "áàéèíìóòúùÑÇŞß¡Ĳ" +
  "âäêëîïôöûüñçşǧıĳ" +
  "ªα©‰Ǧěňőπ€£$←↑→↓" +
  "º¹²³±İńűµ¿÷°¼½¾§" +
  "ÁÀÉÈÍÌÓÒÚÙŘČŠŽÐĿ" +
  "ÂÄÊËÎÏÔÖÛÜřčšžđŀ" +
  "ÃÅÆŒŷÝÕØÞŊŔĆŚŹŦð" +
  "ãåæœŵýõøþŋŕćśźŧ";

// Below 0x80 the table is ASCII except at four positions.
const LOWER: Record<number, string> = { 0x24: "¤", 0x5e: "―", 0x60: "‖", 0x7e: "¯" };

const codes = new Map<string, number>();
for (let code = 0x20; code < 0x7f; code += 1) codes.set(LOWER[code] ?? String.fromCharCode(code), code);
[...UPPER].forEach((character, index) => codes.set(character, 0x80 + index));
// The sharp s is drawn like a Greek beta and some decoders read it as one.
codes.set("β", 0x8d);

/** One code per character, or null when a character is not in the table: nothing is ever replaced. */
export function rdsCodes(text: string): number[] | null {
  const result: number[] = [];
  for (const character of text) {
    const code = codes.get(character);
    if (code === undefined) return null;
    result.push(code);
  }
  return result;
}
