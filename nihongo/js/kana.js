// Dati kana. Fonte unica: hiragana. Il katakana si deriva (+0x60), così le due
// serie non possono divergere. Contratto verificato da tests/unit/nihongo.test.js.

const HIRAGANA_ROWS = [
  // gojūon
  { group: "base", row: "a i u e o", glyphs: "あ い う え お" },
  { group: "base", row: "ka ki ku ke ko", glyphs: "か き く け こ" },
  { group: "base", row: "sa shi su se so", glyphs: "さ し す せ そ" },
  { group: "base", row: "ta chi tsu te to", glyphs: "た ち つ て と" },
  { group: "base", row: "na ni nu ne no", glyphs: "な に ぬ ね の" },
  { group: "base", row: "ha hi fu he ho", glyphs: "は ひ ふ へ ほ" },
  { group: "base", row: "ma mi mu me mo", glyphs: "ま み む め も" },
  { group: "base", row: "ya yu yo", glyphs: "や ゆ よ" },
  { group: "base", row: "ra ri ru re ro", glyphs: "ら り る れ ろ" },
  { group: "base", row: "wa wo n", glyphs: "わ を ん" },
  // dakuten / handakuten
  { group: "voiced", row: "ga gi gu ge go", glyphs: "が ぎ ぐ げ ご" },
  { group: "voiced", row: "za ji zu ze zo", glyphs: "ざ じ ず ぜ ぞ" },
  { group: "voiced", row: "da di du de do", glyphs: "だ ぢ づ で ど" },
  { group: "voiced", row: "ba bi bu be bo", glyphs: "ば び ぶ べ ぼ" },
  { group: "voiced", row: "pa pi pu pe po", glyphs: "ぱ ぴ ぷ ぺ ぽ" },
  // yōon: consonant + small ya/yu/yo
  { group: "combo", row: "kya kyu kyo", glyphs: "きゃ きゅ きょ" },
  { group: "combo", row: "sha shu sho", glyphs: "しゃ しゅ しょ" },
  { group: "combo", row: "cha chu cho", glyphs: "ちゃ ちゅ ちょ" },
  { group: "combo", row: "nya nyu nyo", glyphs: "にゃ にゅ にょ" },
  { group: "combo", row: "hya hyu hyo", glyphs: "ひゃ ひゅ ひょ" },
  { group: "combo", row: "mya myu myo", glyphs: "みゃ みゅ みょ" },
  { group: "combo", row: "rya ryu ryo", glyphs: "りゃ りゅ りょ" },
  { group: "combo", row: "gya gyu gyo", glyphs: "ぎゃ ぎゅ ぎょ" },
  { group: "combo", row: "ja ju jo", glyphs: "じゃ じゅ じょ" },
  { group: "combo", row: "bya byu byo", glyphs: "びゃ びゅ びょ" },
  { group: "combo", row: "pya pyu pyo", glyphs: "ぴゃ ぴゅ ぴょ" },
];

// Varianti di romanizzazione accettate in input (Hepburn + kunrei).
const ROMAJI_ALT = {
  shi: ["si"], chi: ["ti"], tsu: ["tu"], fu: ["hu"], ji: ["zi"], di: ["ji"],
  du: ["zu"], wo: ["o"], n: ["nn"], sha: ["sya"], shu: ["syu"], sho: ["syo"],
  cha: ["tya"], chu: ["tyu"], cho: ["tyo"], ja: ["jya", "zya"], ju: ["jyu", "zyu"],
  jo: ["jyo", "zyo"],
};

/** Katakana ha la stessa sequenza del hiragana, spostata di 0x60. */
function toKatakana(text) {
  return [...text].map((ch) => String.fromCodePoint(ch.codePointAt(0) + 0x60)).join("");
}

function buildScript(script) {
  const items = [];
  for (const { group, row, glyphs } of HIRAGANA_ROWS) {
    const romaji = row.split(" ");
    glyphs.split(" ").forEach((glyph, index) => {
      items.push({
        id: `${script}-${items.length + 1}`,
        kind: "kana",
        script,
        group,
        row,
        glyph: script === "katakana" ? toKatakana(glyph) : glyph,
        romaji: romaji[index],
        accepted: [romaji[index], ...(ROMAJI_ALT[romaji[index]] ?? [])],
      });
    });
  }
  return items;
}

export const HIRAGANA = buildScript("hiragana");
export const KATAKANA = buildScript("katakana");
export const KANA = [...HIRAGANA, ...KATAKANA];
export const KANA_BY_ID = Object.fromEntries(KANA.map((item) => [item.id, item]));
export const KANA_GROUPS = [...new Set(HIRAGANA_ROWS.map((r) => r.group))];
