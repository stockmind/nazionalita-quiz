// Builds data/kanji-strokes.json from KanjiVG (CC BY-SA 3.0).
// Run: node nihongo/tools/build-kanji-strokes.mjs
// Network only at build time; the app loads the JSON once and caches it.
import { writeFile, mkdir } from "node:fs/promises";
import { VOCAB } from "../js/vocab.js";
import { KANA } from "../js/kana.js";

const BASE = "https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji";
const chars = [...new Set([
  ...KANA.map((item) => item.glyph),
  ...VOCAB.flatMap((item) => [...(item.kanji ?? "")]),
])].sort((a, b) => a.localeCompare(b, "ja"));

const out = {};
const missing = [];

for (const char of chars) {
  const name = char.codePointAt(0).toString(16).padStart(5, "0");
  const response = await fetch(`${BASE}/${name}.svg`);
  if (!response.ok) {
    missing.push(`${char} (${name})`);
    continue;
  }
  const svg = await response.text();
  const paths = [...svg.matchAll(/<path[^>]*\sd="([^"]+)"/g)].map((m) => m[1]);
  if (!paths.length) {
    missing.push(`${char} (no paths)`);
    continue;
  }
  out[char] = { viewBox: 109, paths };
  process.stdout.write(`${char} `);
}

await mkdir(new URL("../data/", import.meta.url), { recursive: true });
await writeFile(new URL("../data/kanji-strokes.json", import.meta.url), `${JSON.stringify(out)}\n`);
console.log(`\nwrote ${Object.keys(out).length} kanji, missing ${missing.length}`);
if (missing.length) console.log("missing:", missing.join(", "));
