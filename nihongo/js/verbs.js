// Verb forms. The table is authored, not generated: godan/ichidan rules have
// enough exceptions that a table is the honest source of truth. Unit-tested.
// group: godan (う-verbs), ichidan (る-verbs), irregular.

export const VERBS = [
  { id: "verb-1", dict: "たべる", en: "to eat", group: "ichidan", masu: "たべます", neg: "たべません", te: "たべて", ta: "たべた" },
  { id: "verb-2", dict: "のむ", en: "to drink", group: "godan", masu: "のみます", neg: "のみません", te: "のんで", ta: "のんだ" },
  { id: "verb-3", dict: "いく", en: "to go", group: "irregular", masu: "いきます", neg: "いきません", te: "いって", ta: "いった" },
  { id: "verb-4", dict: "くる", en: "to come", group: "irregular", masu: "きます", neg: "きません", te: "きて", ta: "きた" },
  { id: "verb-5", dict: "する", en: "to do", group: "irregular", masu: "します", neg: "しません", te: "して", ta: "した" },
  { id: "verb-6", dict: "みる", en: "to see", group: "ichidan", masu: "みます", neg: "みません", te: "みて", ta: "みた" },
  { id: "verb-7", dict: "きく", en: "to listen", group: "godan", masu: "ききます", neg: "ききません", te: "きいて", ta: "きいた" },
  { id: "verb-8", dict: "はなす", en: "to speak", group: "godan", masu: "はなします", neg: "はなしません", te: "はなして", ta: "はなした" },
  { id: "verb-9", dict: "よむ", en: "to read", group: "godan", masu: "よみます", neg: "よみません", te: "よんで", ta: "よんだ" },
  { id: "verb-10", dict: "かく", en: "to write", group: "godan", masu: "かきます", neg: "かきません", te: "かいて", ta: "かいた" },
  { id: "verb-11", dict: "かう", en: "to buy", group: "godan", masu: "かいます", neg: "かいません", te: "かって", ta: "かった" },
  { id: "verb-12", dict: "まつ", en: "to wait", group: "godan", masu: "まちます", neg: "まちません", te: "まって", ta: "まった" },
  { id: "verb-13", dict: "かえる", en: "to go home", group: "godan", masu: "かえります", neg: "かえりません", te: "かえって", ta: "かえった" },
  { id: "verb-14", dict: "わかる", en: "to understand", group: "godan", masu: "わかります", neg: "わかりません", te: "わかって", ta: "わかった" },
  { id: "verb-15", dict: "ねる", en: "to sleep", group: "ichidan", masu: "ねます", neg: "ねません", te: "ねて", ta: "ねた" },
  { id: "verb-16", dict: "おきる", en: "to wake up", group: "ichidan", masu: "おきます", neg: "おきません", te: "おきて", ta: "おきた" },
  { id: "verb-17", dict: "はたらく", en: "to work", group: "godan", masu: "はたらきます", neg: "はたらきません", te: "はたらいて", ta: "はたらいた" },
  { id: "verb-18", dict: "あう", en: "to meet", group: "godan", masu: "あいます", neg: "あいません", te: "あって", ta: "あった" },
  { id: "verb-19", dict: "いう", en: "to say", group: "godan", masu: "いいます", neg: "いいません", te: "いって", ta: "いった" },
  { id: "verb-20", dict: "のる", en: "to ride", group: "godan", masu: "のります", neg: "のりません", te: "のって", ta: "のった" },
  { id: "verb-21", dict: "とまる", en: "to stay overnight", group: "godan", masu: "とまります", neg: "とまりません", te: "とまって", ta: "とまった" },
  { id: "verb-22", dict: "まがる", en: "to turn", group: "godan", masu: "まがります", neg: "まがりません", te: "まがって", ta: "まがった" },
  { id: "verb-23", dict: "わたる", en: "to cross", group: "godan", masu: "わたります", neg: "わたりません", te: "わたって", ta: "わたった" },
  { id: "verb-24", dict: "うる", en: "to sell", group: "godan", masu: "うります", neg: "うりません", te: "うって", ta: "うった" },
  { id: "verb-25", dict: "あく", en: "to open (a shop)", group: "godan", masu: "あきます", neg: "あきません", te: "あいて", ta: "あいた" },
  { id: "verb-26", dict: "しまる", en: "to close", group: "godan", masu: "しまります", neg: "しまりません", te: "しまって", ta: "しまった" },
  { id: "verb-27", dict: "ある", en: "to exist (things)", group: "godan", masu: "あります", neg: "ありません", te: "あって", ta: "あった" },
  { id: "verb-28", dict: "でる", en: "to go out", group: "ichidan", masu: "でます", neg: "でません", te: "でて", ta: "でた" },
  { id: "verb-29", dict: "おしえる", en: "to teach", group: "ichidan", masu: "おしえます", neg: "おしえません", te: "おしえて", ta: "おしえた" },
  { id: "verb-30", dict: "あける", en: "to open (something)", group: "ichidan", masu: "あけます", neg: "あけません", te: "あけて", ta: "あけた" },
].map((verb) => ({ ...verb, kind: "verb", written: verb.dict }));

export const VERB_BY_ID = Object.fromEntries(VERBS.map((verb) => [verb.id, verb]));

export const VERB_GROUP_RULE = {
  godan: "Godan (う-verb): the ます form ends in -imasu; て/た change the last sound (って, んで, いて, いで, して).",
  ichidan: "Ichidan (る-verb): drop る and add ます, て, た.",
  irregular: "Irregular: する, くる and いく have their own て/た forms.",
};
