// Starter deck: everyday Japanese a visitor or beginner actually meets.
// Fields: [domain, kana, romaji, English, kanji (or null), tip (or null)].
// Rules: kana is the reading always; kanji is only the written form.
// Add items at the end of a domain so ids stay stable.

export const DOMAINS = [
  { id: "greetings", label: "Greetings", icon: "👋" },
  { id: "shopping", label: "Shopping", icon: "🛒" },
  { id: "restaurant", label: "Restaurant", icon: "🍜" },
  { id: "directions", label: "Directions", icon: "🧭" },
  { id: "travel", label: "Travel", icon: "🚄" },
  { id: "signs", label: "Signs & ads", icon: "🪧" },
  { id: "emergency", label: "Help & health", icon: "🩺" },
  { id: "daily", label: "Daily life", icon: "🌅" },
  { id: "numbers", label: "Numbers", icon: "🔢" },
];

const RAW = [
  ["greetings", "こんにちは", "konnichiwa", "hello / good afternoon", "今日は", "Daytime greeting. Not used in the morning or at night."],
  ["greetings", "おはよう", "ohayou", "good morning", null, null],
  ["greetings", "こんばんは", "konbanwa", "good evening", "今晩は", null],
  ["greetings", "さようなら", "sayounara", "goodbye", null, "For a real parting. Friends just say じゃあね."],
  ["greetings", "ありがとう", "arigatou", "thank you", null, "Add ございます (gozaimasu) to be polite."],
  ["greetings", "すみません", "sumimasen", "excuse me / sorry", null, "The most useful word in Japan: apology, thanks, or getting attention."],
  ["greetings", "はい", "hai", "yes", null, null],
  ["greetings", "いいえ", "iie", "no", null, null],
  ["greetings", "おねがいします", "onegaishimasu", "please", "お願いします", "Used when asking for something or starting a request."],
  ["greetings", "はじめまして", "hajimemashite", "nice to meet you", "初めまして", null],
  ["greetings", "いただきます", "itadakimasu", "said before eating", null, "Said with hands together before a meal."],
  ["greetings", "ごちそうさまでした", "gochisousama deshita", "said after eating", "ご馳走さまでした", null],
  ["greetings", "おやすみなさい", "oyasuminasai", "good night", null, null],
  ["greetings", "じゃあね", "jaa ne", "see you", null, "Casual, between friends."],
  ["greetings", "しつれいします", "shitsurei shimasu", "excuse me (leaving)", "失礼します", "Said when entering or leaving a room or office."],

  ["shopping", "いくらですか", "ikura desu ka", "how much is it?", null, null],
  ["shopping", "これをください", "kore o kudasai", "this one, please", "これを下さい", null],
  ["shopping", "カード", "kaado", "card", null, null],
  ["shopping", "げんきん", "genkin", "cash", "現金", null],
  ["shopping", "レシート", "reshiito", "receipt", null, null],
  ["shopping", "ふくろ", "fukuro", "bag", "袋", "レジ袋 (rezibukuro) at the till."],
  ["shopping", "やすい", "yasui", "cheap", "安い", null],
  ["shopping", "たかい", "takai", "expensive", "高い", "Same word also means tall."],
  ["shopping", "みせ", "mise", "shop", "店", null],
  ["shopping", "コンビニ", "konbini", "convenience store", null, "Open 24 hours, pays bills, sells food and tickets."],
  ["shopping", "スーパー", "suupaa", "supermarket", null, null],
  ["shopping", "さいふ", "saifu", "wallet", "財布", null],
  ["shopping", "おかね", "okane", "money", "お金", null],
  ["shopping", "かいます", "kaimasu", "to buy", "買います", null],

  ["restaurant", "メニュー", "menyuu", "menu", null, null],
  ["restaurant", "みず", "mizu", "water", "水", null],
  ["restaurant", "おちゃ", "ocha", "tea", "お茶", "Green tea is free with many meals."],
  ["restaurant", "コーヒー", "koohii", "coffee", null, null],
  ["restaurant", "ごはん", "gohan", "rice / meal", "ご飯", "Literally cooked rice, but also used for a meal."],
  ["restaurant", "ラーメン", "raamen", "ramen", null, null],
  ["restaurant", "すし", "sushi", "sushi", "寿司", null],
  ["restaurant", "おいしい", "oishii", "delicious", "美味しい", null],
  ["restaurant", "たべます", "tabemasu", "to eat", "食べます", null],
  ["restaurant", "のみます", "nomimasu", "to drink", "飲みます", null],
  ["restaurant", "おかいけい", "okaikei", "the bill", "お会計", "Also 勘定 (kanjou) in some shops."],
  ["restaurant", "はし", "hashi", "chopsticks", "箸", null],
  ["restaurant", "からい", "karai", "spicy", "辛い", null],
  ["restaurant", "あまい", "amai", "sweet", "甘い", null],

  ["directions", "どこですか", "doko desu ka", "where is it?", null, null],
  ["directions", "みぎ", "migi", "right", "右", null],
  ["directions", "ひだり", "hidari", "left", "左", null],
  ["directions", "まっすぐ", "massugu", "straight ahead", "真っ直ぐ", null],
  ["directions", "となり", "tonari", "next to", "隣", null],
  ["directions", "ちかい", "chikai", "near", "近い", null],
  ["directions", "とおい", "tooi", "far", "遠い", null],
  ["directions", "えき", "eki", "station", "駅", null],
  ["directions", "トイレ", "toire", "toilet", null, "Restaurants often say お手洗い (otearai)."],
  ["directions", "でぐち", "deguchi", "exit", "出口", null],
  ["directions", "いりぐち", "iriguchi", "entrance", "入口", null],
  ["directions", "こうばん", "kouban", "police box", "交番", "Small police post; good place to ask for directions."],
  ["directions", "みち", "michi", "road", "道", null],
  ["directions", "まがります", "magarimasu", "to turn", "曲がります", null],

  ["travel", "でんしゃ", "densha", "train", "電車", null],
  ["travel", "バス", "basu", "bus", null, null],
  ["travel", "ひこうき", "hikouki", "airplane", "飛行機", null],
  ["travel", "くうこう", "kuukou", "airport", "空港", null],
  ["travel", "きっぷ", "kippu", "ticket", "切符", null],
  ["travel", "ホテル", "hoteru", "hotel", null, null],
  ["travel", "よやく", "yoyaku", "reservation", "予約", null],
  ["travel", "にもつ", "nimotsu", "luggage", "荷物", null],
  ["travel", "しんかんせん", "shinkansen", "bullet train", "新幹線", null],
  ["travel", "タクシー", "takushii", "taxi", null, null],
  ["travel", "みちにまよいました", "michi ni mayoimashita", "I am lost", "道に迷いました", null],
  ["travel", "えいごをはなせますか", "eigo o hanasemasu ka", "do you speak English?", "英語を話せますか", null],

  ["signs", "きんえん", "kinen", "no smoking", "禁煙", null],
  ["signs", "えいぎょうちゅう", "eigyouchuu", "open for business", "営業中", null],
  ["signs", "ていきゅうび", "teikyuubi", "regular closing day", "定休日", null],
  ["signs", "とまれ", "tomare", "stop", "止まれ", "On the road, painted in white."],
  ["signs", "しんごう", "shingou", "traffic light", "信号", null],
  ["signs", "ちゅうしゃじょう", "chuushajou", "parking lot", "駐車場", null],
  ["signs", "エレベーター", "erebeetaa", "elevator", null, null],
  ["signs", "かいだん", "kaidan", "stairs", "階段", null],
  ["signs", "のりば", "noriba", "platform", "乗り場", null],
  ["signs", "きゅうきゅうしゃ", "kyuukyuusha", "ambulance", "救急車", null],
  ["signs", "いりません", "irimasen", "no thank you / not needed", "要りません", null],
  ["signs", "だめ", "dame", "not allowed / no good", null, "Very common on signs and from shop staff."],

  ["emergency", "いたい", "itai", "it hurts", "痛い", null],
  ["emergency", "びょういん", "byouin", "hospital", "病院", null],
  ["emergency", "くすり", "kusuri", "medicine", "薬", null],
  ["emergency", "たすけて", "tasukete", "help!", "助けて", null],
  ["emergency", "けいさつ", "keisatsu", "police", "警察", null],
  ["emergency", "でんわ", "denwa", "telephone", "電話", null],
  ["emergency", "だいじょうぶ", "daijoubu", "it's okay / no problem", "大丈夫", "Also asks “are you okay?” with a rising tone."],
  ["emergency", "きをつけて", "ki o tsukete", "take care", "気をつけて", null],
  ["emergency", "びょうき", "byouki", "sick", "病気", null],

  ["daily", "きょう", "kyou", "today", "今日", null],
  ["daily", "あした", "ashita", "tomorrow", "明日", null],
  ["daily", "きのう", "kinou", "yesterday", "昨日", null],
  ["daily", "いま", "ima", "now", "今", null],
  ["daily", "なんじ", "nanji", "what time?", "何時", null],
  ["daily", "あさ", "asa", "morning", "朝", null],
  ["daily", "よる", "yoru", "night", "夜", null],
  ["daily", "ごぜん", "gozen", "a.m.", "午前", null],
  ["daily", "ごご", "gogo", "p.m.", "午後", null],
  ["daily", "いきます", "ikimasu", "to go", "行きます", null],
  ["daily", "きます", "kimasu", "to come", "来ます", null],
  ["daily", "かえります", "kaerimasu", "to go home", "帰ります", null],
  ["daily", "わかります", "wakarimasu", "to understand", "分かります", null],
  ["daily", "たべました", "tabemashita", "ate", "食べました", null],
  ["daily", "しっています", "shitte imasu", "to know", "知っています", null],

  ["numbers", "いち", "ichi", "one", "一", null],
  ["numbers", "に", "ni", "two", "二", null],
  ["numbers", "さん", "san", "three", "三", null],
  ["numbers", "よん", "yon", "four", "四", "Also read し (shi), but よん avoids the sound of “death”."],
  ["numbers", "ご", "go", "five", "五", null],
  ["numbers", "ろく", "roku", "six", "六", null],
  ["numbers", "なな", "nana", "seven", "七", "Also しち (shichi) when counting fast."],
  ["numbers", "はち", "hachi", "eight", "八", null],
  ["numbers", "きゅう", "kyuu", "nine", "九", "Also く (ku), as in 9 o'clock."],
  ["numbers", "じゅう", "juu", "ten", "十", null],
];

// Readings accepted as alternatives when typing kana.
const KANA_ALT = { よん: ["し"], なな: ["しち"], きゅう: ["く"] };

export const VOCAB = RAW.map(([domain, kana, romaji, en, kanji, tip], index) => ({
  id: `${domain}-${extractIndex(index, domain)}`,
  kind: "vocab",
  domain,
  kana,
  romaji,
  en,
  kanji: kanji ?? null,
  tip: tip ?? null,
  kanaAlt: KANA_ALT[kana] ?? [],
  written: kanji ?? kana,
}));

// Id stabile per posizione dentro la propria area (es. shopping-1).
function extractIndex(index, domain) {
  let n = 0;
  for (let i = 0; i <= index; i += 1) if (RAW[i][0] === domain) n += 1;
  return n;
}

export const VOCAB_BY_ID = Object.fromEntries(VOCAB.map((item) => [item.id, item]));
