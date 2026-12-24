// NEXUSWAVE-STUDIO - the ways of showing the programme name (PS), turned into the names a node sends in turn.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { Frame } from "./config";

export const PRESENTATIONS = ["static", "dynamic", "scroll", "word", "page"] as const;
export type Presentation = (typeof PRESENTATIONS)[number];
export const ALIGNMENTS = ["left", "center", "right"] as const;
export type Alignment = (typeof ALIGNMENTS)[number];

/** About one and a half complete names are sent each second. */
export const NAMES_PER_S = 1.4;
export const repeatOf = (seconds: number): number => Math.max(2, Math.min(99, Math.round(seconds * NAMES_PER_S)));
export const secondsOf = (repeat: number): number => Math.round(repeat / NAMES_PER_S);

/** A name in its eight places; what does not fit is cut. */
export function aligned(text: string, align: Alignment): string {
  const letters = [...text].slice(0, 8).join("").trim();
  const free = 8 - [...letters].length;
  const before = align === "left" ? 0 : align === "right" ? free : Math.floor(free / 2);
  return `${" ".repeat(before)}${letters}`;
}

/** Words cut to eight characters, one for each name. */
const words = (text: string): string[] =>
  text.split(" ").filter((word) => word !== "").flatMap((word) => [...word].join("").match(/.{1,8}/gu) ?? []);

/** Words packed into blocks of at most eight characters. */
export function packWords(text: string): string[] {
  const blocks: string[] = [];
  let open = false;
  for (const word of text.split(" ").filter((part) => part !== "")) {
    const letters = [...word];
    const last = blocks.at(-1);
    if (open && last !== undefined && [...last].length + 1 + letters.length <= 8) {
      blocks[blocks.length - 1] = `${last} ${word}`;
      continue;
    }
    for (let at = 0; at < letters.length; at += 8) blocks.push(letters.slice(at, at + 8).join(""));
    open = letters.length <= 8;
  }
  return blocks;
}

/** The names of a message shown word by word or in blocks. */
export const messageFrames = (mode: "word" | "page", text: string, seconds: number, align: Alignment): Frame[] =>
  (mode === "word" ? words(text) : packWords(text)).slice(0, 40).map((block) => ({ repeat: String(repeatOf(seconds)), text: aligned(block, align) }));

/** Which presentation a list of names was made with, so that a file read back shows the same choice. */
export function presentationOf(mode: string, message: string, frames: Frame[]): Presentation {
  if (mode === "static" || mode === "scroll") return mode;
  const same = (made: Frame[]): boolean => made.length === frames.length && made.every((frame, index) => frame.text.trim() === frames[index].text.trim());
  if (message !== "" && same(messageFrames("page", message, 3, "left"))) return "page";
  if (message !== "" && same(messageFrames("word", message, 3, "left"))) return "word";
  return "dynamic";
}
