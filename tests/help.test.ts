// NEXUSWAVE-STUDIO - every section of the console has its help, in the eight languages.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { HELP_TEXTS, helpTopic, searchHelp, TOPICS } from "../src/help/help";
import { LANGUAGES, type Language } from "../src/locales/index";

const src = new URL("../src/", import.meta.url);
const read = (path: string): string => readFileSync(new URL(path, src), "utf8");
const languages = Object.keys(LANGUAGES) as Language[];
const sources = ["App.tsx", ...readdirSync(new URL("views/", src)).filter((name) => name.endsWith(".tsx")).map((name) => `views/${name}`)];

test("every panel of the page has a help topic and shows it", () => {
  const panels: string[] = [];
  for (const file of sources) {
    const code = read(file);
    for (const [, id] of code.matchAll(/<(?:Disclosure)?Panel\s+id="([^"]+)"/g)) {
      panels.push(id);
      assert.ok((TOPICS as readonly string[]).includes(id), `${file}: panel "${id}" has no help topic`);
      // The help panel is the help itself.
      if (id !== "help") assert.ok(code.includes(`<PanelHelp topic="${id}"`), `${file}: panel "${id}" does not show its help`);
    }
  }
  // "start" is the top of the page, which is not a panel; no topic is left without its section.
  assert.ok(read("App.tsx").includes('<PanelHelp topic="start"'), "the top of the page does not show its help");
  assert.deepEqual([...panels, "start"].sort(), [...TOPICS].sort());
});

test("every view of the page is a panel with help, or one the top of the page explains", () => {
  // The field of the read token is explained by "start"; About is the help panel.
  const explained = ["ReadToken", "About", "NAV_TEXTS", "readingOf"];
  for (const [, name, file] of read("App.tsx").matchAll(/import \{ (\w+) \} from "\.\/views\/(\w+)";/g)) {
    if (explained.includes(name)) continue;
    assert.match(read(`views/${file}.tsx`), /<(?:Disclosure)?Panel\s+id="/, `views/${file}.tsx: a view outside a panel has no help`);
  }
});

test("the eight languages have every topic, with the same paragraphs and no name left unfilled", () => {
  assert.equal(languages.length, 8);
  assert.deepEqual(Object.keys(HELP_TEXTS).sort(), [...languages].sort());
  for (const language of languages) {
    const help = HELP_TEXTS[language];
    assert.deepEqual(Object.keys(help.topics), [...TOPICS], language);
    for (const word of [help.panel, help.search, help.none, help.start]) assert.ok(word.length > 0, language);
    for (const id of TOPICS) {
      const topic = helpTopic(language, id);
      assert.equal(topic.body.length, HELP_TEXTS.en.topics[id].length, `${language} ${id}`);
      // The same controls are named, so a translation cannot leave one out.
      const named = (text: string[]): string[] => (text.join(" ").match(/\{[\w.]+\}/g) ?? []).sort();
      assert.deepEqual(named(help.topics[id]), named(HELP_TEXTS.en.topics[id]), `${language} ${id}`);
      for (const text of [topic.title, ...topic.body]) {
        assert.ok(text.length > 0, `${language} ${id}`);
        assert.doesNotMatch(text, /[{}]|undefined/, `${language} ${id}`);
      }
    }
  }
});

test("the search finds topics by all the words, whatever the capitals and accents", () => {
  for (const language of languages) assert.equal(searchHelp(language, "  ").length, TOPICS.length, language);
  assert.ok(searchHelp("en", "RECOVERY codes").some((topic) => topic.id === "accounts"));
  assert.deepEqual(searchHelp("es", "frecuencias alternativas").map((topic) => topic.id), ["rds"]);
  assert.deepEqual(searchHelp("es", "CODIGO de recuperacion").map((topic) => topic.id), ["accounts"]);
  assert.ok(searchHelp("ja", "番組表").some((topic) => topic.id === "automation"));
  assert.deepEqual(searchHelp("en", "zzzz"), []);
  assert.deepEqual(searchHelp("en", "RadioText zzzz"), []);
});
