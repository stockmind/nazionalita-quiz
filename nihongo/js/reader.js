// Graded reading: short passages whose kanji all appear in the word deck.
// A unit test enforces that, so the reader cannot outrun what is taught.

export const PASSAGES = [
  {
    id: "reader-1",
    title: "At the konbini",
    level: "N5 · first week",
    sentences: [
      { jp: "わたしはまいにちコンビニにいきます。", kana: "わたしはまいにちコンビニにいきます。", en: "I go to the convenience store every day." },
      { jp: "みずとたまごをかいます。", kana: "みずとたまごをかいます。", en: "I buy water and eggs." },
      { jp: "カードでかいます。", kana: "カードでかいます。", en: "I pay by card." },
      { jp: "レジはここです。", kana: "レジはここです。", en: "The till is here." },
    ],
  },
  {
    id: "reader-2",
    title: "At the station",
    level: "N5 · signs",
    sentences: [
      { jp: "駅はどこですか。", kana: "えきはどこですか。", en: "Where is the station?" },
      { jp: "南口はみぎです。", kana: "みなみぐちはみぎです。", en: "The south exit is on the right." },
      { jp: "切符をかいます。", kana: "きっぷをかいます。", en: "I buy a ticket." },
      { jp: "電車はなんじですか。", kana: "でんしゃはなんじですか。", en: "What time is the train?" },
    ],
  },
  {
    id: "reader-3",
    title: "Lunch",
    level: "N5 · restaurant",
    sentences: [
      { jp: "これは定食です。", kana: "これはていしょくです。", en: "This is a set meal." },
      { jp: "ご飯と味噌汁です。", kana: "ごはんとみそしるです。", en: "It is rice and miso soup." },
      { jp: "寿司はおいしいです。", kana: "すしはおいしいです。", en: "Sushi is delicious." },
      { jp: "お会計をおねがいします。", kana: "おかいけいをおねがいします。", en: "The bill, please." },
    ],
  },
  {
    id: "reader-4",
    title: "Lost",
    level: "N5 · directions",
    sentences: [
      { jp: "道に迷いました。", kana: "みちにまよいました。", en: "I am lost." },
      { jp: "交番はどこですか。", kana: "こうばんはどこですか。", en: "Where is the police box?" },
      { jp: "駅までいきたいです。", kana: "えきまでいきたいです。", en: "I want to go to the station." },
      { jp: "まっすぐいって、みぎです。", kana: "まっすぐいって、みぎです。", en: "Go straight, then right." },
    ],
  },
  {
    id: "reader-5",
    title: "Weather",
    level: "N5 · everyday",
    sentences: [
      { jp: "きょうはあついです。", kana: "きょうはあついです。", en: "Today it is hot." },
      { jp: "あしたはさむいです。", kana: "あしたはさむいです。", en: "Tomorrow it will be cold." },
      { jp: "きのうはあめでした。", kana: "きのうはあめでした。", en: "Yesterday it rained." },
      { jp: "あしたはゆきです。", kana: "あしたはゆきです。", en: "Tomorrow it will snow." },
    ],
  },
  {
    id: "reader-6",
    title: "Hotel",
    level: "N5 · travel",
    sentences: [
      { jp: "ホテルを予約しました。", kana: "ホテルをよやくしました。", en: "I reserved a hotel." },
      { jp: "チェックインはごごさんじです。", kana: "チェックインはごごさんじです。", en: "Check-in is at 3 p.m." },
      { jp: "荷物はここです。", kana: "にもつはここです。", en: "The luggage is here." },
      { jp: "あしたはかえります。", kana: "あしたはかえります。", en: "Tomorrow I go home." },
    ],
  },
  {
    id: "reader-7",
    title: "Reading the signs",
    level: "N5 · street",
    sentences: [
      { jp: "ここは駐車禁止です。", kana: "ここはちゅうしゃきんしです。", en: "No parking here." },
      { jp: "あの信号をわたります。", kana: "あのしんごうをわたります。", en: "I cross at that traffic light." },
      { jp: "この店は営業中です。", kana: "このみせはえいぎょうちゅうです。", en: "This shop is open." },
      { jp: "定休日はあしたです。", kana: "ていきゅうびはあしたです。", en: "The regular closing day is tomorrow." },
    ],
  },
  {
    id: "reader-8",
    title: "Not feeling well",
    level: "N5 · help",
    sentences: [
      { jp: "頭がいたいです。", kana: "あたまがいたいです。", en: "My head hurts." },
      { jp: "熱があります。", kana: "ねつがあります。", en: "I have a fever." },
      { jp: "病院にいきます。", kana: "びょういんにいきます。", en: "I go to the hospital." },
      { jp: "薬をかいます。", kana: "くすりをかいます。", en: "I buy medicine." },
    ],
  },
];

export const PASSAGE_BY_ID = Object.fromEntries(PASSAGES.map((p) => [p.id, p]));
