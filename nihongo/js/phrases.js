// Sentence deck. Tokens are the chunks the learner reorders; joining them must
// equal `kana`. Particles are separate tokens so word order is the exercise.

export const PHRASES = [
  { id: "phrase-1", en: "I am a student.", tokens: ["わたし", "は", "がくせい", "です"], romaji: "watashi wa gakusei desu", tip: "A は B です is the basic “A is B”." },
  { id: "phrase-2", en: "How much is this?", tokens: ["これ", "は", "いくら", "です", "か"], romaji: "kore wa ikura desu ka", tip: "か at the end turns a statement into a question." },
  { id: "phrase-3", en: "Water, please.", tokens: ["みず", "を", "ください"], romaji: "mizu o kudasai", tip: "を marks what you want; ください asks for it." },
  { id: "phrase-4", en: "Where is the toilet?", tokens: ["トイレ", "は", "どこ", "です", "か"], romaji: "toire wa doko desu ka", tip: "どこ means where; は topic marker, not “is”." },
  { id: "phrase-5", en: "I want to go to the station.", tokens: ["えき", "まで", "いきたい", "です"], romaji: "eki made ikitai desu", tip: "まで = as far as; たい turns a verb into “want to”." },
  { id: "phrase-6", en: "Do you speak English?", tokens: ["えいご", "を", "はなせます", "か"], romaji: "eigo o hanasemasu ka", tip: "はなせます is the polite potential of はなします." },
  { id: "phrase-7", en: "I like sushi.", tokens: ["すし", "が", "すき", "です"], romaji: "sushi ga suki desu", tip: "すき takes が, not を." },
  { id: "phrase-8", en: "I have no money.", tokens: ["おかね", "が", "ありません"], romaji: "okane ga arimasen", tip: "ありません is the polite negative of あります." },
  { id: "phrase-9", en: "Please help me.", tokens: ["たすけて", "ください"], romaji: "tasukete kudasai", tip: "て-form + ください = please do it." },
  { id: "phrase-10", en: "Where is the hospital?", tokens: ["びょういん", "は", "どこ", "です", "か"], romaji: "byouin wa doko desu ka", tip: "Swap トイレ for any place." },
  { id: "phrase-11", en: "Two tickets, please.", tokens: ["きっぷ", "を", "にまい", "ください"], romaji: "kippu o nimai kudasai", tip: "にまい is the counter for flat things, including tickets." },
  { id: "phrase-12", en: "What time is the train?", tokens: ["でんしゃ", "は", "なんじ", "です", "か"], romaji: "densha wa nanji desu ka", tip: "なんじ = what time." },
  { id: "phrase-13", en: "The price is high.", tokens: ["ねだん", "が", "たかい", "です"], romaji: "nedan ga takai desu", tip: "たかい means both expensive and tall." },
  { id: "phrase-14", en: "I want to go home.", tokens: ["かえりたい", "です"], romaji: "kaeritai desu", tip: "かえります (to return) → かえりたい (want to return)." },
  { id: "phrase-15", en: "I understand a little Japanese.", tokens: ["にほんご", "が", "すこし", "わかります"], romaji: "nihongo ga sukoshi wakarimasu", tip: "すこし = a little." },
  { id: "phrase-16", en: "Does this bus go to the station?", tokens: ["この", "バス", "は", "えき", "に", "いきます", "か"], romaji: "kono basu wa eki ni ikimasu ka", tip: "に marks the destination of いきます." },
].map((phrase) => ({
  ...phrase,
  kind: "phrase",
  kana: phrase.tokens.join(""),
  written: phrase.tokens.join(""),
}));

export const PHRASE_BY_ID = Object.fromEntries(PHRASES.map((p) => [p.id, p]));
