// Graded reading: short passages whose kanji all appear in the word deck.
// A unit test enforces that, so the reader cannot outrun what is taught.

export const PASSAGES = [
  {
    id: "reader-1",
    title: "At the konbini",
    level: "N5 · first week",
    sentences: [
      { jp: "わたしはまいにちコンビニにいきます。", kana: "わたしはまいにちコンビニにいきます。", en: "I go to the convenience store every day.", romaji: "watashi wa mainichi konbini ni ikimasu" },
      { jp: "みずとたまごをかいます。", kana: "みずとたまごをかいます。", en: "I buy water and eggs.", romaji: "mizu to tamago o kaimasu" },
      { jp: "カードでかいます。", kana: "カードでかいます。", en: "I pay by card.", romaji: "kaado de kaimasu" },
      { jp: "レジはここです。", kana: "レジはここです。", en: "The till is here.", romaji: "reji wa koko desu" },
    ],
  },
  {
    id: "reader-2",
    title: "At the station",
    level: "N5 · signs",
    sentences: [
      { jp: "駅はどこですか。", kana: "えきはどこですか。", en: "Where is the station?", romaji: "eki wa doko desu ka" },
      { jp: "南口はみぎです。", kana: "みなみぐちはみぎです。", en: "The south exit is on the right.", romaji: "minamiguchi wa migi desu" },
      { jp: "切符をかいます。", kana: "きっぷをかいます。", en: "I buy a ticket.", romaji: "kippu o kaimasu" },
      { jp: "電車はなんじですか。", kana: "でんしゃはなんじですか。", en: "What time is the train?", romaji: "densha wa nanji desu ka" },
    ],
  },
  {
    id: "reader-3",
    title: "Lunch",
    level: "N5 · restaurant",
    sentences: [
      { jp: "これは定食です。", kana: "これはていしょくです。", en: "This is a set meal.", romaji: "kore wa teishoku desu" },
      { jp: "ご飯と味噌汁です。", kana: "ごはんとみそしるです。", en: "It is rice and miso soup.", romaji: "gohan to misoshiru desu" },
      { jp: "寿司はおいしいです。", kana: "すしはおいしいです。", en: "Sushi is delicious.", romaji: "sushi wa oishii desu" },
      { jp: "お会計をおねがいします。", kana: "おかいけいをおねがいします。", en: "The bill, please.", romaji: "okaikei o onegaishimasu" },
    ],
  },
  {
    id: "reader-4",
    title: "Lost",
    level: "N5 · directions",
    sentences: [
      { jp: "道に迷いました。", kana: "みちにまよいました。", en: "I am lost.", romaji: "michi ni mayoimashita" },
      { jp: "交番はどこですか。", kana: "こうばんはどこですか。", en: "Where is the police box?", romaji: "kouban wa doko desu ka" },
      { jp: "駅までいきたいです。", kana: "えきまでいきたいです。", en: "I want to go to the station.", romaji: "eki made ikitai desu" },
      { jp: "まっすぐいって、みぎです。", kana: "まっすぐいって、みぎです。", en: "Go straight, then right.", romaji: "massugu itte, migi desu" },
    ],
  },
  {
    id: "reader-5",
    title: "Weather",
    level: "N5 · everyday",
    sentences: [
      { jp: "きょうはあついです。", kana: "きょうはあついです。", en: "Today it is hot.", romaji: "kyou wa atsui desu" },
      { jp: "あしたはさむいです。", kana: "あしたはさむいです。", en: "Tomorrow it will be cold.", romaji: "ashita wa samui desu" },
      { jp: "きのうはあめでした。", kana: "きのうはあめでした。", en: "Yesterday it rained.", romaji: "kinou wa ame deshita" },
      { jp: "あしたはゆきです。", kana: "あしたはゆきです。", en: "Tomorrow it will snow.", romaji: "ashita wa yuki desu" },
    ],
  },
  {
    id: "reader-6",
    title: "Hotel",
    level: "N5 · travel",
    sentences: [
      { jp: "ホテルを予約しました。", kana: "ホテルをよやくしました。", en: "I reserved a hotel.", romaji: "hoteru o yoyaku shimashita" },
      { jp: "チェックインはごごさんじです。", kana: "チェックインはごごさんじです。", en: "Check-in is at 3 p.m.", romaji: "chekku in wa gogo sanji desu" },
      { jp: "荷物はここです。", kana: "にもつはここです。", en: "The luggage is here.", romaji: "nimotsu wa koko desu" },
      { jp: "あしたはかえります。", kana: "あしたはかえります。", en: "Tomorrow I go home.", romaji: "ashita wa kaerimasu" },
    ],
  },
  {
    id: "reader-7",
    title: "Reading the signs",
    level: "N5 · street",
    sentences: [
      { jp: "ここは駐車禁止です。", kana: "ここはちゅうしゃきんしです。", en: "No parking here.", romaji: "koko wa chuusha kinshi desu" },
      { jp: "あの信号をわたります。", kana: "あのしんごうをわたります。", en: "I cross at that traffic light.", romaji: "ano shingou o watarimasu" },
      { jp: "この店は営業中です。", kana: "このみせはえいぎょうちゅうです。", en: "This shop is open.", romaji: "kono mise wa eigyouchuu desu" },
      { jp: "定休日はあしたです。", kana: "ていきゅうびはあしたです。", en: "The regular closing day is tomorrow.", romaji: "teikyuu bi wa ashita desu" },
    ],
  },
  {
    id: "reader-8",
    title: "Not feeling well",
    level: "N5 · help",
    sentences: [
      { jp: "頭がいたいです。", kana: "あたまがいたいです。", en: "My head hurts.", romaji: "atama ga itai desu" },
      { jp: "熱があります。", kana: "ねつがあります。", en: "I have a fever.", romaji: "netsu ga arimasu" },
      { jp: "病院にいきます。", kana: "びょういんにいきます。", en: "I go to the hospital.", romaji: "byouin ni ikimasu" },
      { jp: "薬をかいます。", kana: "くすりをかいます。", en: "I buy medicine.", romaji: "kusuri o kaimasu" },
    ],
  },
];

export const PASSAGE_BY_ID = Object.fromEntries(PASSAGES.map((p) => [p.id, p]));
