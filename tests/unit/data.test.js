import test from "node:test";
import assert from "node:assert/strict";
import { COUNTRIES, COUNTRY_BY_ID, CONTINENTS, STUDY_LIST_COUNTRIES, STUDY_LIST_COUNTRY_IDS } from "../../js/data.js";
import { normalizeAnswer } from "../../js/engine.js";

const REQUIRED = ["id", "it", "en", "natIt", "natEn", "peopleEn", "flag", "continent", "tip"];

test("il dataset è ampio e copre tutti i continenti", () => {
  assert.ok(COUNTRIES.length >= 100, `attesi almeno 100 paesi, trovati ${COUNTRIES.length}`);
  for (const continent of CONTINENTS) {
    const count = COUNTRIES.filter((c) => c.continent === continent).length;
    assert.ok(count >= 4, `${continent} ha solo ${count} paesi`);
  }
});

test("la lista della verifica contiene voci valide e senza duplicati", () => {
  assert.equal(STUDY_LIST_COUNTRIES.length, 51);
  assert.equal(new Set(STUDY_LIST_COUNTRY_IDS).size, STUDY_LIST_COUNTRY_IDS.length);
  assert.ok(STUDY_LIST_COUNTRIES.every(Boolean));
});

test("ogni paese ha tutti i campi, tip compreso", () => {
  for (const country of COUNTRIES) {
    for (const field of REQUIRED) {
      assert.ok(country[field], `${country.id}: manca ${field}`);
      assert.equal(String(country[field]).trim(), String(country[field]), `${country.id}: ${field} ha spazi ai bordi`);
    }
    assert.ok(country.tip.length >= 30, `${country.id}: tip troppo corto`);
    assert.ok(CONTINENTS.includes(country.continent), `${country.id}: continente sconosciuto`);
    assert.match(country.id, /^[a-z0-9-]+$/, `${country.id}: id non valido`);
  }
});

test("id, nomi italiani e inglesi sono unici", () => {
  assert.equal(new Set(COUNTRIES.map((c) => c.id)).size, COUNTRIES.length);
  assert.equal(new Set(COUNTRIES.map((c) => c.it.toLowerCase())).size, COUNTRIES.length);
  assert.equal(new Set(COUNTRIES.map((c) => c.en.toLowerCase())).size, COUNTRIES.length);
});

test("gli aggettivi inglesi sono puliti (ASCII, maiuscola, senza 'the')", () => {
  for (const country of COUNTRIES) {
    assert.match(country.natEn, /^[A-Z][\p{L}' -]*$/u, `${country.id}: natEn "${country.natEn}"`);
    assert.doesNotMatch(country.natEn, /^the /i, `${country.id}: natEn non deve iniziare con the`);
    assert.match(country.en, /^[\x20-\x7E]+$/, `${country.id}: en "${country.en}" non ASCII`);
    assert.ok(
      country.peopleEn.startsWith("the ") || /^[A-Z]/.test(country.peopleEn),
      `${country.id}: peopleEn "${country.peopleEn}"`,
    );
  }
});

test("i consigli sono brevi, in italiano semplice e senza gergo", () => {
  for (const country of COUNTRIES) {
    assert.ok(country.tip.length <= 130, `${country.id}: tip troppo lungo (${country.tip.length})`);
    assert.ok(!/invariabile/i.test(country.tip), `${country.id}: usa «invariabile»`);
    assert.ok(!/\s{2,}/.test(country.tip), `${country.id}: doppio spazio nel tip`);
    assert.equal(country.tip, country.tip.trim(), `${country.id}: spazi ai bordi del tip`);
  }
});

test("le nazionalità italiane sono minuscole e senza barre", () => {
  for (const country of COUNTRIES) {
    assert.match(country.natIt, /^[\p{Ll}]+$/u, `${country.id}: natIt "${country.natIt}"`);
    assert.ok(country.natIt !== country.it.toLowerCase(), `${country.id}: natIt uguale al paese`);
  }
});

test("le varianti non duplicano la risposta principale", () => {
  const groups = [
    ["en", "enAlt"],
    ["natEn", "natEnAlt"],
    ["natIt", "natItAlt"],
    ["peopleEn", "peopleEnAlt"],
  ];
  for (const country of COUNTRIES) {
    for (const [primaryField, altField] of groups) {
      const primary = normalizeAnswer(country[primaryField]);
      const variants = country[altField] ?? [];
      for (const alt of variants) {
        assert.ok(alt.trim(), `${country.id}: variante vuota in ${altField}`);
        assert.notEqual(normalizeAnswer(alt), primary, `${country.id}: variante inutile "${alt}"`);
      }
      const normalized = variants.map(normalizeAnswer);
      assert.equal(new Set(normalized).size, normalized.length, `${country.id}: varianti duplicate in ${altField}`);
    }
  }
});

test("le nazionalità difficili sono tradotte correttamente", () => {
  const expected = {
    Netherlands: "Dutch",
    Denmark: "Danish",
    Sweden: "Swedish",
    Finland: "Finnish",
    Poland: "Polish",
    Turkey: "Turkish",
    Greece: "Greek",
    Cyprus: "Cypriot",
    Switzerland: "Swiss",
    France: "French",
    Philippines: "Filipino",
    Thailand: "Thai",
    Nepal: "Nepali",
    "Czech Republic": "Czech",
    "Ivory Coast": "Ivorian",
    Madagascar: "Malagasy",
    Argentina: "Argentinian",
    Qatar: "Qatari",
    "United Arab Emirates": "Emirati",
    Brazil: "Brazilian",
    Iceland: "Icelandic",
    "New Zealand": "New Zealander",
    "Papua New Guinea": "Papua New Guinean",
  };
  for (const [countryName, nationality] of Object.entries(expected)) {
    const country = COUNTRIES.find((c) => c.en === countryName);
    assert.ok(country, `paese mancante: ${countryName}`);
    assert.equal(country.natEn, nationality, `${countryName} → ${nationality}`);
  }
});

test("i nomi italiani Malesia e Bangladesh hanno le forme corrette", () => {
  assert.equal(COUNTRY_BY_ID.malaysia.it, "Malesia");
  assert.equal(COUNTRY_BY_ID.bangladesh.natIt, "bangladese");
});

test("gli abitanti irregolari usano la forma corretta", () => {
  const expected = {
    France: "the French",
    Netherlands: "the Dutch",
    Switzerland: "the Swiss",
    "United Kingdom": "the British",
    "Denmark": "the Danes",
    "Poland": "the Poles",
    "Finland": "the Finns",
    "Greece": "the Greeks",
    "Philippines": "Filipinos",
    "Italy": "Italians",
  };
  for (const [countryName, people] of Object.entries(expected)) {
    const country = COUNTRIES.find((c) => c.en === countryName);
    assert.equal(country.peopleEn, people, `${countryName}: ${people}`);
  }
});

test("l'indice per id contiene ogni paese", () => {
  assert.equal(Object.keys(COUNTRY_BY_ID).length, COUNTRIES.length);
  for (const country of COUNTRIES) assert.equal(COUNTRY_BY_ID[country.id], country);
});
