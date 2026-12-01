// Dati del quiz: paese, nazionalità, abitanti e un consiglio per memorizzare.
// Ogni voce è autosufficiente: per aggiungere un paese basta aggiungere un oggetto.
// Fonti di verifica: Wikipedia "List of adjectival and demonymic forms for countries
// and nations", Wiktionary (EN/IT) e Treccani per gli aggettivi italiani.

export const CONTINENTS = ["Europa", "America", "Asia", "Africa", "Oceania"];

export const COUNTRIES = [
  // ---------------------------------------------------------------- Europa
  {
    id: "italia", it: "Italia", en: "Italy", natIt: "italiano", natEn: "Italian",
    peopleEn: "Italians", flag: "🇮🇹", continent: "Europa",
    tip: "Italy → Italian: la Y diventa I e si aggiunge -an. «Italian» è anche la lingua e la cucina.",
  },
  {
    id: "francia", it: "Francia", en: "France", natIt: "francese", natEn: "French",
    peopleEn: "the French", flag: "🇫🇷", continent: "Europa",
    tip: "France → French: la nazionalità ha una forma tutta sua. Per gli abitanti si dice the French.",
  },
  {
    id: "germania", it: "Germania", en: "Germany", natIt: "tedesco", natEn: "German",
    peopleEn: "Germans", flag: "🇩🇪", continent: "Europa",
    tip: "Germany → German: basta ricordare la coppia. «Dutch» vuol dire olandese, non tedesco.",
  },
  {
    id: "spagna", it: "Spagna", en: "Spain", natIt: "spagnolo", natEn: "Spanish",
    peopleEn: "the Spanish", flag: "🇪🇸", continent: "Europa",
    tip: "Spain → Spanish: la nazionalità cambia forma. «Spanish» è anche il nome della lingua.",
  },
  {
    id: "portogallo", it: "Portogallo", en: "Portugal", natIt: "portoghese", natEn: "Portuguese",
    peopleEn: "the Portuguese", flag: "🇵🇹", continent: "Europa",
    tip: "Portugal → Portuguese: ricorda la finale -ese. «Portuguese» vale sia per una persona sia per gli abitanti.",
  },
  {
    id: "regno-unito", it: "Regno Unito", en: "United Kingdom", natIt: "britannico", natEn: "British",
    enAlt: ["UK"], peopleEn: "the British", flag: "🇬🇧", continent: "Europa",
    tip: "Il Regno Unito è British; «English» vale solo per l'Inghilterra. «The British», mai «the Britishes».",
  },
  {
    id: "gran-bretagna", it: "Gran Bretagna", en: "Great Britain", natIt: "britannico", natEn: "British",
    peopleEn: "the British", flag: "🇬🇧", continent: "Europa",
    tip: "Great Britain è British. La Gran Bretagna comprende Inghilterra, Scozia e Galles.",
  },
  {
    id: "irlanda-del-nord", it: "Irlanda del Nord", en: "Northern Ireland", natIt: "nordirlandese", natEn: "Northern Irish",
    peopleEn: "Northern Irish people", flag: "🇬🇧", continent: "Europa",
    tip: "Northern Ireland → Northern Irish: la nazionalità ha due parole, come il nome del posto.",
  },
  {
    id: "scozia", it: "Scozia", en: "Scotland", natIt: "scozzese", natEn: "Scottish",
    peopleEn: "the Scots", flag: "\u{1F3F4}\u{E0067}\u{E0062}\u{E0073}\u{E0063}\u{E0074}\u{E007F}", continent: "Europa",
    tip: "Scotland → Scottish; una persona è Scottish e gli abitanti sono the Scots.",
  },
  {
    id: "galles", it: "Galles", en: "Wales", natIt: "gallese", natEn: "Welsh",
    peopleEn: "the Welsh", flag: "\u{1F3F4}\u{E0067}\u{E0062}\u{E0077}\u{E006C}\u{E0073}\u{E007F}", continent: "Europa",
    tip: "Wales → Welsh: ricorda questa forma breve e diversa dal nome del paese.",
  },
  {
    id: "inghilterra", it: "Inghilterra", en: "England", natIt: "inglese", natEn: "English",
    peopleEn: "the English", flag: "\u{1F3F4}\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}", continent: "Europa",
    tip: "England → English: vale per l'Inghilterra; per tutto il Regno Unito si dice British.",
  },
  {
    id: "irlanda", it: "Irlanda", en: "Ireland", natIt: "irlandese", natEn: "Irish",
    peopleEn: "the Irish", flag: "🇮🇪", continent: "Europa",
    tip: "Ireland → Irish: è una forma speciale da ricordare. «The Irish» vuol dire gli irlandesi.",
  },
  {
    id: "paesi-bassi", it: "Paesi Bassi", en: "Netherlands", natIt: "olandese", natEn: "Dutch",
    natItAlt: ["neerlandese"], peopleEn: "the Dutch", flag: "🇳🇱", continent: "Europa",
    tip: "Netherlands → Dutch: è una forma speciale da imparare. «The Dutch» vuol dire gli olandesi.",
  },
  {
    id: "belgio", it: "Belgio", en: "Belgium", natIt: "belga", natEn: "Belgian",
    peopleEn: "Belgians", flag: "🇧🇪", continent: "Europa",
    tip: "Belgium → Belgian: togli -ium e aggiungi -ian.",
  },
  {
    id: "svizzera", it: "Svizzera", en: "Switzerland", natIt: "svizzero", natEn: "Swiss",
    peopleEn: "the Swiss", flag: "🇨🇭", continent: "Europa",
    tip: "Swiss è corto e non cambia: the Swiss, Swiss chocolate. Niente «Swisser»!",
  },
  {
    id: "austria", it: "Austria", en: "Austria", natIt: "austriaco", natEn: "Austrian",
    peopleEn: "Austrians", flag: "🇦🇹", continent: "Europa",
    tip: "Austria → Austrian, ma non confonderla con Australia → Australian: sono agli antipodi!",
  },
  {
    id: "danimarca", it: "Danimarca", en: "Denmark", natIt: "danese", natEn: "Danish",
    peopleEn: "the Danes", flag: "🇩🇰", continent: "Europa",
    tip: "Denmark → Danish; una persona è a Dane e gli abitanti sono the Danes.",
  },
  {
    id: "svezia", it: "Svezia", en: "Sweden", natIt: "svedese", natEn: "Swedish",
    peopleEn: "the Swedes", flag: "🇸🇪", continent: "Europa",
    tip: "Sweden → Swedish; una persona è a Swede. Il paese finisce in -en, la nazionalità in -ish.",
  },
  {
    id: "norvegia", it: "Norvegia", en: "Norway", natIt: "norvegese", natEn: "Norwegian",
    peopleEn: "Norwegians", flag: "🇳🇴", continent: "Europa",
    tip: "Norway → Norwegian: ricorda la parte finale -wegian, diversa dal nome del paese.",
  },
  {
    id: "finlandia", it: "Finlandia", en: "Finland", natIt: "finlandese", natEn: "Finnish",
    peopleEn: "the Finns", flag: "🇫🇮", continent: "Europa",
    tip: "Finland → Finnish con due N; una persona è a Finn, plurale Finns.",
  },
  {
    id: "islanda", it: "Islanda", en: "Iceland", natIt: "islandese", natEn: "Icelandic",
    peopleEn: "Icelanders", flag: "🇮🇸", continent: "Europa",
    tip: "Iceland → Icelandic: -land + -ic. Attenzione all'ordine delle lettere: I-C-E.",
  },
  {
    id: "polonia", it: "Polonia", en: "Poland", natIt: "polacco", natEn: "Polish",
    peopleEn: "the Poles", flag: "🇵🇱", continent: "Europa",
    tip: "Poland → Polish; una persona è a Pole e gli abitanti sono the Poles.",
  },
  {
    id: "repubblica-ceca", it: "Repubblica Ceca", en: "Czech Republic", natIt: "ceco", natEn: "Czech",
    enAlt: ["Czechia"], peopleEn: "Czechs", flag: "🇨🇿", continent: "Europa",
    tip: "Czech si pronuncia «cek»: la -ch suona K. Czechia è il nome corto del paese.",
  },
  {
    id: "slovacchia", it: "Slovacchia", en: "Slovakia", natIt: "slovacco", natEn: "Slovak",
    peopleEn: "Slovaks", flag: "🇸🇰", continent: "Europa",
    tip: "Slovakia → Slovak: si toglie -ia. Non confonderlo con Slovenia → Slovenian!",
  },
  {
    id: "ungheria", it: "Ungheria", en: "Hungary", natIt: "ungherese", natEn: "Hungarian",
    peopleEn: "Hungarians", flag: "🇭🇺", continent: "Europa",
    tip: "Hungary → Hungarian: ricorda la finale -arian. La H iniziale si sente.",
  },
  {
    id: "romania", it: "Romania", en: "Romania", natIt: "rumeno", natEn: "Romanian",
    natItAlt: ["romeno"], peopleEn: "Romanians", flag: "🇷🇴", continent: "Europa",
    tip: "Romania → Romanian: -ia → -ian. Non «Roman», che significa di Roma.",
  },
  {
    id: "bulgaria", it: "Bulgaria", en: "Bulgaria", natIt: "bulgaro", natEn: "Bulgarian",
    peopleEn: "Bulgarians", flag: "🇧🇬", continent: "Europa",
    tip: "Bulgaria → Bulgarian: -ia → -ian, esattamente come Romania → Romanian.",
  },
  {
    id: "grecia", it: "Grecia", en: "Greece", natIt: "greco", natEn: "Greek",
    peopleEn: "the Greeks", flag: "🇬🇷", continent: "Europa",
    tip: "Greece → Greek: la -ce diventa -k. «Greek» è anche la lingua.",
  },
  {
    id: "croazia", it: "Croazia", en: "Croatia", natIt: "croato", natEn: "Croatian",
    peopleEn: "Croats", peopleEnAlt: ["Croatians"], flag: "🇭🇷", continent: "Europa",
    tip: "Croatia → Croatian; una persona è a Croat. La C si legge come una K.",
  },
  {
    id: "slovenia", it: "Slovenia", en: "Slovenia", natIt: "sloveno", natEn: "Slovenian",
    peopleEn: "Slovenians", flag: "🇸🇮", continent: "Europa",
    natEnAlt: ["Slovene"], peopleEnAlt: ["Slovenes"],
    tip: "Slovenia → Slovenian. Occhio: Slovacchia → Slovak, non Slovenian!",
  },
  {
    id: "serbia", it: "Serbia", en: "Serbia", natIt: "serbo", natEn: "Serbian",
    peopleEn: "Serbs", peopleEnAlt: ["Serbians"], flag: "🇷🇸", continent: "Europa",
    tip: "Serbia → Serbian; una persona è a Serb.",
  },
  {
    id: "bosnia", it: "Bosnia ed Erzegovina", en: "Bosnia and Herzegovina", natIt: "bosniaco", natEn: "Bosnian",
    peopleEn: "Bosnians", flag: "🇧🇦", continent: "Europa",
    tip: "Bosnia → Bosnian: -ia → -ian. In inglese il paese è «Bosnia and Herzegovina».",
  },
  {
    id: "montenegro", it: "Montenegro", en: "Montenegro", natIt: "montenegrino", natEn: "Montenegrin",
    peopleEn: "Montenegrins", flag: "🇲🇪", continent: "Europa",
    tip: "Montenegro → Montenegrin: la -o finale diventa -in.",
  },
  {
    id: "macedonia-nord", it: "Macedonia del Nord", en: "North Macedonia", natIt: "macedone", natEn: "Macedonian",
    peopleEn: "Macedonians", flag: "🇲🇰", continent: "Europa",
    tip: "Macedonia → Macedonian: -ia → -ian, come Romania → Romanian.",
  },
  {
    id: "albania", it: "Albania", en: "Albania", natIt: "albanese", natEn: "Albanian",
    peopleEn: "Albanians", flag: "🇦🇱", continent: "Europa",
    tip: "Albania → Albanian: -ia → -ian. In inglese si pronuncia «al-BEI-nia».",
  },
  {
    id: "ucraina", it: "Ucraina", en: "Ukraine", natIt: "ucraino", natEn: "Ukrainian",
    peopleEn: "Ukrainians", flag: "🇺🇦", continent: "Europa",
    tip: "Ukraine → Ukrainian: -e → -ian. Si dice «Ukraine», non «the Ukraine».",
  },
  {
    id: "bielorussia", it: "Bielorussia", en: "Belarus", natIt: "bielorusso", natEn: "Belarusian",
    peopleEn: "Belarusians", flag: "🇧🇾", continent: "Europa",
    tip: "Belarus → Belarusian: si aggiunge -ian alla fine.",
  },
  {
    id: "russia", it: "Russia", en: "Russia", natIt: "russo", natEn: "Russian",
    peopleEn: "Russians", flag: "🇷🇺", continent: "Europa",
    tip: "Russia → Russian: doppia S e finale -ian.",
  },
  {
    id: "estonia", it: "Estonia", en: "Estonia", natIt: "estone", natEn: "Estonian",
    peopleEn: "Estonians", flag: "🇪🇪", continent: "Europa",
    tip: "Estonia → Estonian: -ia → -ian, con una sola N.",
  },
  {
    id: "lettonia", it: "Lettonia", en: "Latvia", natIt: "lettone", natEn: "Latvian",
    peopleEn: "Latvians", flag: "🇱🇻", continent: "Europa",
    tip: "Latvia → Latvian. In italiano il paese è Lettonia, in inglese Latvia.",
  },
  {
    id: "lituania", it: "Lituania", en: "Lithuania", natIt: "lituano", natEn: "Lithuanian",
    peopleEn: "Lithuanians", flag: "🇱🇹", continent: "Europa",
    tip: "Lithuania → Lithuanian: -ia → -ian. Nota la «th» dopo Li-.",
  },
  {
    id: "malta", it: "Malta", en: "Malta", natIt: "maltese", natEn: "Maltese",
    peopleEn: "the Maltese", flag: "🇲🇹", continent: "Europa",
    tip: "Malta → Maltese: finale -ese, uguale al singolare e al plurale.",
  },
  {
    id: "cipro", it: "Cipro", en: "Cyprus", natIt: "cipriota", natEn: "Cypriot",
    peopleEn: "Cypriots", flag: "🇨🇾", continent: "Europa",
    tip: "Cyprus → Cypriot: -us → -iot. È un'eccezione da memorizzare!",
  },
  {
    id: "turchia", it: "Turchia", en: "Turkey", natIt: "turco", natEn: "Turkish",
    peopleEn: "the Turks", flag: "🇹🇷", continent: "Europa",
    tip: "Turkey → Turkish; una persona è a Turk. Minuscolo «turkey» però è il tacchino!",
  },
  {
    id: "moldavia", it: "Moldavia", en: "Moldova", natIt: "moldavo", natEn: "Moldovan",
    peopleEn: "Moldovans", flag: "🇲🇩", continent: "Europa",
    tip: "Moldova → Moldovan. In italiano il paese si chiama Moldavia.",
  },
  {
    id: "kosovo", it: "Kosovo", en: "Kosovo", natIt: "kosovaro", natEn: "Kosovar",
    peopleEn: "Kosovars", flag: "🇽🇰", continent: "Europa",
    natEnAlt: ["Kosovan"], natItAlt: ["del Kosovo"],
    tip: "Kosovo → Kosovar (o Kosovan): si aggiunge -ar.",
  },
  {
    id: "lussemburgo", it: "Lussemburgo", en: "Luxembourg", natIt: "lussemburghese", natEn: "Luxembourgish",
    peopleEn: "Luxembourgers", flag: "🇱🇺", continent: "Europa",
    natEnAlt: ["Luxembourg"], natItAlt: ["del Lussemburgo"],
    tip: "Luxembourg → Luxembourgish: si aggiunge -ish. Una persona è a Luxembourger.",
  },
  {
    id: "andorra", it: "Andorra", en: "Andorra", natIt: "andorrano", natEn: "Andorran",
    peopleEn: "Andorrans", flag: "🇦🇩", continent: "Europa",
    tip: "Andorra → Andorran: aggiungi -n; la doppia R resta.",
  },
  {
    id: "san-marino", it: "San Marino", en: "San Marino", natIt: "sammarinese", natEn: "Sammarinese",
    peopleEn: "the Sammarinese", flag: "🇸🇲", continent: "Europa",
    natItAlt: ["di San Marino"],
    tip: "San Marino → Sammarinese: -ese non cambia mai. Attento alla doppia M.",
  },
  {
    id: "monaco", it: "Monaco", en: "Monaco", natIt: "monegasco", natEn: "Monegasque",
    peopleEn: "Monegasques", flag: "🇲🇨", continent: "Europa",
    natItAlt: ["di Monaco"],
    tip: "Monaco → Monegasque: finale -esque, non «Monacan». La S si legge «sk».",
  },

  // --------------------------------------------------------------- America
  {
    id: "stati-uniti", it: "Stati Uniti", en: "United States", natIt: "americano", natEn: "American",
    enAlt: ["United States of America", "USA", "US"], natItAlt: ["statunitense"], peopleEn: "Americans", flag: "🇺🇸", continent: "America",
    tip: "American = degli Stati Uniti. Nel continente americano ci sono anche canadesi, brasiliani, messicani…",
  },
  {
    id: "canada", it: "Canada", en: "Canada", natIt: "canadese", natEn: "Canadian",
    peopleEn: "Canadians", flag: "🇨🇦", continent: "America",
    tip: "Canada → Canadian: togli la -a finale e aggiungi -ian. «Canadians» sono gli abitanti.",
  },
  {
    id: "messico", it: "Messico", en: "Mexico", natIt: "messicano", natEn: "Mexican",
    peopleEn: "Mexicans", flag: "🇲🇽", continent: "America",
    tip: "Mexico → Mexican: cambia la parte finale; pensa alla N che compare in Mexican.",
  },
  {
    id: "brasile", it: "Brasile", en: "Brazil", natIt: "brasiliano", natEn: "Brazilian",
    peopleEn: "Brazilians", flag: "🇧🇷", continent: "America",
    tip: "Il paese è Brazil con la Z, ma Brazilian con la S! Brazil → Brazilian.",
  },
  {
    id: "argentina", it: "Argentina", en: "Argentina", natIt: "argentino", natEn: "Argentinian",
    peopleEn: "Argentinians", peopleEnAlt: ["Argentines"], flag: "🇦🇷", continent: "America",
    natEnAlt: ["Argentine"],
    tip: "Argentina → Argentinian (o Argentine): vanno bene entrambi.",
  },
  {
    id: "cile", it: "Cile", en: "Chile", natIt: "cileno", natEn: "Chilean",
    peopleEn: "Chileans", flag: "🇨🇱", continent: "America",
    tip: "Chile → Chilean: Chile + an = Chilean.",
  },
  {
    id: "peru", it: "Perù", en: "Peru", natIt: "peruviano", natEn: "Peruvian",
    peopleEn: "Peruvians", flag: "🇵🇪", continent: "America",
    tip: "Peru → Peruvian: nella nazionalità compare la V. In italiano il paese si scrive Perù, con l'accento.",
  },
  {
    id: "colombia", it: "Colombia", en: "Colombia", natIt: "colombiano", natEn: "Colombian",
    peopleEn: "Colombians", flag: "🇨🇴", continent: "America",
    tip: "Colombia → Colombian: togli -ia e aggiungi -ian.",
  },
  {
    id: "venezuela", it: "Venezuela", en: "Venezuela", natIt: "venezuelano", natEn: "Venezuelan",
    peopleEn: "Venezuelans", flag: "🇻🇪", continent: "America",
    tip: "Venezuela → Venezuelan: aggiungi -an alla fine; una persona è Venezuelan.",
  },
  {
    id: "ecuador", it: "Ecuador", en: "Ecuador", natIt: "ecuadoriano", natEn: "Ecuadorian",
    peopleEn: "Ecuadorians", flag: "🇪🇨", continent: "America",
    natEnAlt: ["Ecuadoran"],
    tip: "Ecuador → Ecuadorian: si aggiunge -ian. In italiano l'accento è su -DOR.",
  },
  {
    id: "bolivia", it: "Bolivia", en: "Bolivia", natIt: "boliviano", natEn: "Bolivian",
    peopleEn: "Bolivians", flag: "🇧🇴", continent: "America",
    tip: "Bolivia → Bolivian: -ia → -ian, senza doppie.",
  },
  {
    id: "paraguay", it: "Paraguay", en: "Paraguay", natIt: "paraguaiano", natEn: "Paraguayan",
    peopleEn: "Paraguayans", flag: "🇵🇾", continent: "America",
    tip: "Paraguay → Paraguayan: la Y resta e si aggiunge -an.",
  },
  {
    id: "uruguay", it: "Uruguay", en: "Uruguay", natIt: "uruguaiano", natEn: "Uruguayan",
    peopleEn: "Uruguayans", flag: "🇺🇾", continent: "America",
    tip: "Uruguay → Uruguayan, stessa regola del Paraguay: Y + -an.",
  },
  {
    id: "cuba", it: "Cuba", en: "Cuba", natIt: "cubano", natEn: "Cuban",
    peopleEn: "Cubans", flag: "🇨🇺", continent: "America",
    tip: "Cuba → Cuban: si aggiunge una sola N.",
  },
  {
    id: "giamaica", it: "Giamaica", en: "Jamaica", natIt: "giamaicano", natEn: "Jamaican",
    peopleEn: "Jamaicans", flag: "🇯🇲", continent: "America",
    tip: "Jamaica → Jamaican: in italiano diventa Giamaica con la G.",
  },
  {
    id: "haiti", it: "Haiti", en: "Haiti", natIt: "haitiano", natEn: "Haitian",
    peopleEn: "Haitians", flag: "🇭🇹", continent: "America",
    tip: "Haiti → Haitian: la nazionalità perde una I. La H iniziale si sente.",
  },
  {
    id: "repubblica-dominicana", it: "Repubblica Dominicana", en: "Dominican Republic", natIt: "dominicano", natEn: "Dominican",
    peopleEn: "Dominicans", flag: "🇩🇴", continent: "America",
    tip: "Dominican Republic → Dominican. Attenzione: anche Dominica (isola) ha «Dominican»!",
  },
  {
    id: "panama", it: "Panama", en: "Panama", natIt: "panamense", natEn: "Panamanian",
    peopleEn: "Panamanians", flag: "🇵🇦", continent: "America",
    tip: "Panama → Panamanian: nota la doppia N nella nazionalità.",
  },
  {
    id: "costa-rica", it: "Costa Rica", en: "Costa Rica", natIt: "costaricano", natEn: "Costa Rican",
    peopleEn: "Costa Ricans", flag: "🇨🇷", continent: "America",
    tip: "Costa Rica → Costa Rican: resta in due parole; cambia solo la fine di Rica.",
  },
  {
    id: "guatemala", it: "Guatemala", en: "Guatemala", natIt: "guatemalteco", natEn: "Guatemalan",
    peopleEn: "Guatemalans", flag: "🇬🇹", continent: "America",
    tip: "Guatemala → Guatemalan: si aggiunge -n. In italiano «guatemalteco».",
  },
  {
    id: "honduras", it: "Honduras", en: "Honduras", natIt: "honduregno", natEn: "Honduran",
    peopleEn: "Hondurans", flag: "🇭🇳", continent: "America",
    tip: "Honduras → Honduran: la nazionalità è più corta del nome del paese.",
  },
  {
    id: "nicaragua", it: "Nicaragua", en: "Nicaragua", natIt: "nicaraguense", natEn: "Nicaraguan",
    peopleEn: "Nicaraguans", flag: "🇳🇮", continent: "America",
    tip: "Nicaragua → Nicaraguan: -a → -an. In italiano «nicaraguense».",
  },
  {
    id: "el-salvador", it: "El Salvador", en: "El Salvador", natIt: "salvadoregno", natEn: "Salvadoran",
    peopleEn: "Salvadorans", flag: "🇸🇻", continent: "America",
    natEnAlt: ["Salvadorean"],
    tip: "El Salvador → Salvadoran: -or → -oran. Il paese mantiene «El» anche in inglese.",
  },
  {
    id: "bahamas", it: "Bahamas", en: "Bahamas", natIt: "bahamense", natEn: "Bahamian",
    peopleEn: "Bahamians", flag: "🇧🇸", continent: "America",
    tip: "Bahamas → Bahamian: togli -as e aggiungi -ian. Non «Bahaman».",
  },
  {
    id: "porto-rico", it: "Porto Rico", en: "Puerto Rico", natIt: "portoricano", natEn: "Puerto Rican",
    peopleEn: "Puerto Ricans", flag: "🇵🇷", continent: "America",
    natItAlt: ["di Porto Rico"],
    tip: "Puerto Rico → Puerto Rican: due parole, si toglie la -o e si aggiunge -an.",
  },

  // ----------------------------------------------------------------- Asia
  {
    id: "cina", it: "Cina", en: "China", natIt: "cinese", natEn: "Chinese",
    peopleEn: "the Chinese", flag: "🇨🇳", continent: "Asia",
    tip: "China → Chinese: -ese non cambia mai. «The Chinese» sono i cinesi.",
  },
  {
    id: "giappone", it: "Giappone", en: "Japan", natIt: "giapponese", natEn: "Japanese",
    peopleEn: "the Japanese", flag: "🇯🇵", continent: "Asia",
    tip: "Japan → Japanese: -ese non cambia mai. «The Japanese» sono i giapponesi.",
  },
  {
    id: "corea-sud", it: "Corea del Sud", en: "South Korea", natIt: "sudcoreano", natEn: "South Korean",
    enAlt: ["Korea"],
    peopleEn: "South Koreans", flag: "🇰🇷", continent: "Asia",
    natEnAlt: ["Korean"],
    tip: "South Korea → South Korean. «Korean» da solo vale per tutta la Corea.",
  },
  {
    id: "india", it: "India", en: "India", natIt: "indiano", natEn: "Indian",
    peopleEn: "Indians", flag: "🇮🇳", continent: "Asia",
    tip: "India → Indian. In inglese «Indian» può anche indicare un nativo americano.",
  },
  {
    id: "pakistan", it: "Pakistan", en: "Pakistan", natIt: "pakistano", natEn: "Pakistani",
    peopleEn: "Pakistanis", flag: "🇵🇰", continent: "Asia",
    tip: "Pakistan → Pakistani: togli -stan e aggiungi -stani. Il plurale è Pakistanis.",
  },
  {
    id: "bangladesh", it: "Bangladesh", en: "Bangladesh", natIt: "bangladese", natEn: "Bangladeshi",
    peopleEn: "Bangladeshis", flag: "🇧🇩", continent: "Asia",
    natItAlt: ["del Bangladesh", "bengalese"],
    tip: "Bangladesh → Bangladeshi: alla fine aggiungi una I.",
  },
  {
    id: "sri-lanka", it: "Sri Lanka", en: "Sri Lanka", natIt: "srilankese", natEn: "Sri Lankan",
    peopleEn: "Sri Lankans", flag: "🇱🇰", continent: "Asia",
    natItAlt: ["dello Sri Lanka"],
    tip: "Sri Lanka → Sri Lankan: due parole, si aggiunge -n.",
  },
  {
    id: "nepal", it: "Nepal", en: "Nepal", natIt: "nepalese", natEn: "Nepali",
    peopleEn: "Nepalis", flag: "🇳🇵", continent: "Asia",
    natEnAlt: ["Nepalese"], peopleEnAlt: ["Nepalese"],
    tip: "Nepal → Nepali (o Nepalese): entrambi corretti.",
  },
  {
    id: "thailandia", it: "Thailandia", en: "Thailand", natIt: "thailandese", natEn: "Thai",
    peopleEn: "the Thais", flag: "🇹🇭", continent: "Asia",
    tip: "Thailand → Thai: si toglie -land! the Thais.",
  },
  {
    id: "vietnam", it: "Vietnam", en: "Vietnam", natIt: "vietnamita", natEn: "Vietnamese",
    peopleEn: "the Vietnamese", flag: "🇻🇳", continent: "Asia",
    tip: "Vietnam → Vietnamese: -ese non cambia mai. «The Vietnamese» sono i vietnamiti.",
  },
  {
    id: "cambogia", it: "Cambogia", en: "Cambodia", natIt: "cambogiano", natEn: "Cambodian",
    peopleEn: "Cambodians", flag: "🇰🇭", continent: "Asia",
    tip: "Cambodia → Cambodian: -ia → -ian. In italiano «Cambogia» con la G.",
  },
  {
    id: "malaysia", it: "Malesia", en: "Malaysia", natIt: "malese", natEn: "Malaysian",
    peopleEn: "Malaysians", flag: "🇲🇾", continent: "Asia",
    tip: "Malesia in inglese è Malaysia; la nazionalità è Malaysian. In italiano si dice malese.",
  },
  {
    id: "singapore", it: "Singapore", en: "Singapore", natIt: "singaporiano", natEn: "Singaporean",
    peopleEn: "Singaporeans", flag: "🇸🇬", continent: "Asia",
    tip: "Singapore → Singaporean: si aggiunge -an. La G di Singapore è dura.",
  },
  {
    id: "indonesia", it: "Indonesia", en: "Indonesia", natIt: "indonesiano", natEn: "Indonesian",
    peopleEn: "Indonesians", flag: "🇮🇩", continent: "Asia",
    tip: "Indonesia → Indonesian: togli -ia e aggiungi -ian.",
  },
  {
    id: "filippine", it: "Filippine", en: "Philippines", natIt: "filippino", natEn: "Filipino",
    peopleEn: "Filipinos", flag: "🇵🇭", continent: "Asia",
    tip: "Philippines → Filipino: eccezione! Niente «Philippinian». «The Filipinos» sono i filippini.",
  },
  {
    id: "mongolia", it: "Mongolia", en: "Mongolia", natIt: "mongolo", natEn: "Mongolian",
    peopleEn: "Mongolians", flag: "🇲🇳", continent: "Asia",
    tip: "Mongolia → Mongolian: -ia → -ian. Non «Mongolese».",
  },
  {
    id: "israele", it: "Israele", en: "Israel", natIt: "israeliano", natEn: "Israeli",
    peopleEn: "Israelis", flag: "🇮🇱", continent: "Asia",
    tip: "Israel → Israeli: aggiungi una I alla fine. Per gli abitanti si dice Israelis.",
  },
  {
    id: "libano", it: "Libano", en: "Lebanon", natIt: "libanese", natEn: "Lebanese",
    peopleEn: "the Lebanese", flag: "🇱🇧", continent: "Asia",
    tip: "Lebanon → Lebanese: -ese non cambia mai. «The Lebanese» sono i libanesi.",
  },
  {
    id: "iraq", it: "Iraq", en: "Iraq", natIt: "iracheno", natEn: "Iraqi",
    peopleEn: "Iraqis", flag: "🇮🇶", continent: "Asia",
    tip: "Iraq → Iraqi: la Q resta, si aggiunge -i. Si pronuncia «i-RAK».",
  },
  {
    id: "iran", it: "Iran", en: "Iran", natIt: "iraniano", natEn: "Iranian",
    peopleEn: "Iranians", flag: "🇮🇷", continent: "Asia",
    tip: "Iran → Iranian: si aggiunge -ian. La pronuncia è «i-RAN».",
  },
  {
    id: "arabia-saudita", it: "Arabia Saudita", en: "Saudi Arabia", natIt: "saudita", natEn: "Saudi",
    peopleEn: "Saudis", flag: "🇸🇦", continent: "Asia",
    natEnAlt: ["Saudi Arabian"],
    tip: "Saudi Arabia → Saudi (o Saudi Arabian). Il paese ha due parole anche in inglese.",
  },
  {
    id: "emirati", it: "Emirati Arabi Uniti", en: "United Arab Emirates", natIt: "emiratino", natEn: "Emirati",
    enAlt: ["UAE"], peopleEn: "Emiratis", flag: "🇦🇪", continent: "Asia",
    tip: "United Arab Emirates → Emirati: parola corta, non «Emiratian».",
  },
  {
    id: "qatar", it: "Qatar", en: "Qatar", natIt: "qatariano", natEn: "Qatari",
    peopleEn: "Qataris", flag: "🇶🇦", continent: "Asia",
    natItAlt: ["qatariota", "del Qatar"],
    tip: "Qatar → Qatari: la Q si pronuncia «k». Si scrive con una sola T.",
  },
  {
    id: "afghanistan", it: "Afghanistan", en: "Afghanistan", natIt: "afghano", natEn: "Afghan",
    peopleEn: "Afghans", flag: "🇦🇫", continent: "Asia", natItAlt: ["afgano"],
    tip: "Afghanistan → Afghan: la nazionalità è molto più corta del paese. La G è dura, come in «ghiro».",
  },
  {
    id: "siria", it: "Siria", en: "Syria", natIt: "siriano", natEn: "Syrian",
    peopleEn: "Syrians", flag: "🇸🇾", continent: "Asia",
    tip: "Syria → Syrian: -ia → -ian. In inglese la S iniziale si pronuncia «s», non «z».",
  },
  {
    id: "giordania", it: "Giordania", en: "Jordan", natIt: "giordano", natEn: "Jordanian",
    peopleEn: "Jordanians", flag: "🇯🇴", continent: "Asia",
    tip: "Jordan → Jordanian: si aggiunge -ian. In italiano il paese è Giordania.",
  },
  {
    id: "kuwait", it: "Kuwait", en: "Kuwait", natIt: "kuwaitiano", natEn: "Kuwaiti",
    peopleEn: "Kuwaitis", flag: "🇰🇼", continent: "Asia",
    tip: "Kuwait → Kuwaiti: si aggiunge -i. Il plurale è Kuwaitis.",
  },
  {
    id: "myanmar", it: "Myanmar", en: "Myanmar", natIt: "birmano", natEn: "Burmese",
    peopleEn: "the Burmese", flag: "🇲🇲", continent: "Asia",
    natItAlt: ["del Myanmar"],
    tip: "Myanmar → Burmese: è una forma speciale da imparare. «The Burmese» vuol dire gli abitanti.",
  },
  {
    id: "laos", it: "Laos", en: "Laos", natIt: "laotiano", natEn: "Lao",
    peopleEn: "the Lao", flag: "🇱🇦", continent: "Asia",
    natEnAlt: ["Laotian"], peopleEnAlt: ["Laotians"],
    tip: "Laos → Lao: la nazionalità è più corta del paese. Si può dire anche Laotian.",
  },

  // --------------------------------------------------------------- Africa
  {
    id: "egitto", it: "Egitto", en: "Egypt", natIt: "egiziano", natEn: "Egyptian",
    peopleEn: "Egyptians", flag: "🇪🇬", continent: "Africa",
    tip: "Egypt → Egyptian: nella nazionalità compare una I in più. Attenzione: la G si legge come in «gatto».",
  },
  {
    id: "marocco", it: "Marocco", en: "Morocco", natIt: "marocchino", natEn: "Moroccan",
    peopleEn: "Moroccans", flag: "🇲🇦", continent: "Africa",
    tip: "Morocco → Moroccan: togli -o e aggiungi -an. La doppia C resta.",
  },
  {
    id: "algeria", it: "Algeria", en: "Algeria", natIt: "algerino", natEn: "Algerian",
    peopleEn: "Algerians", flag: "🇩🇿", continent: "Africa",
    tip: "Algeria → Algerian: -ia → -ian, senza doppie.",
  },
  {
    id: "tunisia", it: "Tunisia", en: "Tunisia", natIt: "tunisino", natEn: "Tunisian",
    peopleEn: "Tunisians", flag: "🇹🇳", continent: "Africa",
    tip: "Tunisia → Tunisian: -ia → -ian. Nota la I dopo la S.",
  },
  {
    id: "libia", it: "Libia", en: "Libya", natIt: "libico", natEn: "Libyan",
    peopleEn: "Libyans", flag: "🇱🇾", continent: "Africa",
    tip: "Libya → Libyan: la -a diventa -an. In italiano «libico» con la C.",
  },
  {
    id: "nigeria", it: "Nigeria", en: "Nigeria", natIt: "nigeriano", natEn: "Nigerian",
    peopleEn: "Nigerians", flag: "🇳🇬", continent: "Africa",
    tip: "Nigeria → Nigerian. Occhio: il Niger (paese) dà «Nigerien», sono diversi!",
  },
  {
    id: "ghana", it: "Ghana", en: "Ghana", natIt: "ghanese", natEn: "Ghanaian",
    peopleEn: "Ghanaians", flag: "🇬🇭", continent: "Africa",
    tip: "Ghana → Ghanaian: Ghana + ian = Ghanaian. La H si pronuncia.",
  },
  {
    id: "kenya", it: "Kenya", en: "Kenya", natIt: "keniota", natEn: "Kenyan",
    peopleEn: "Kenyans", flag: "🇰🇪", continent: "Africa",
    tip: "Kenya → Kenyan: si aggiunge -n. In italiano però si dice «keniota».",
  },
  {
    id: "etiopia", it: "Etiopia", en: "Ethiopia", natIt: "etiope", natEn: "Ethiopian",
    peopleEn: "Ethiopians", flag: "🇪🇹", continent: "Africa",
    tip: "Ethiopia → Ethiopian: -ia → -ian. In italiano l'aggettivo è «etiope».",
  },
  {
    id: "sudafrica", it: "Sudafrica", en: "South Africa", natIt: "sudafricano", natEn: "South African",
    peopleEn: "South Africans", flag: "🇿🇦", continent: "Africa",
    tip: "South Africa → South African: due parole anche in inglese.",
  },
  {
    id: "senegal", it: "Senegal", en: "Senegal", natIt: "senegalese", natEn: "Senegalese",
    peopleEn: "the Senegalese", flag: "🇸🇳", continent: "Africa",
    tip: "Senegal → Senegalese: -ese non cambia mai.",
  },
  {
    id: "tanzania", it: "Tanzania", en: "Tanzania", natIt: "tanzaniano", natEn: "Tanzanian",
    peopleEn: "Tanzanians", flag: "🇹🇿", continent: "Africa",
    tip: "Tanzania → Tanzanian: togli -ia e aggiungi -ian.",
  },
  {
    id: "uganda", it: "Uganda", en: "Uganda", natIt: "ugandese", natEn: "Ugandan",
    peopleEn: "Ugandans", flag: "🇺🇬", continent: "Africa",
    tip: "Uganda → Ugandan: si aggiunge -n. In italiano «ugandese».",
  },
  {
    id: "camerun", it: "Camerun", en: "Cameroon", natIt: "camerunense", natEn: "Cameroonian",
    peopleEn: "Cameroonians", flag: "🇨🇲", continent: "Africa",
    tip: "Cameroon → Cameroonian: si aggiunge -ian. In italiano il paese è Camerun.",
  },
  {
    id: "costa-avorio", it: "Costa d'Avorio", en: "Ivory Coast", natIt: "ivoriano", natEn: "Ivorian",
    enAlt: ["Côte d'Ivoire"], peopleEn: "Ivorians", flag: "🇨🇮", continent: "Africa",
    tip: "Ivory Coast → Ivorian: la nazionalità ha una forma tutta sua, più corta del nome del paese.",
  },
  {
    id: "madagascar", it: "Madagascar", en: "Madagascar", natIt: "malgascio", natEn: "Malagasy",
    peopleEn: "the Malagasy", flag: "🇲🇬", continent: "Africa",
    tip: "Madagascar → Malagasy: eccezione, non «Madagascarian».",
  },
  {
    id: "angola", it: "Angola", en: "Angola", natIt: "angolano", natEn: "Angolan",
    peopleEn: "Angolans", flag: "🇦🇴", continent: "Africa",
    tip: "Angola → Angolan: si aggiunge -n, senza doppie.",
  },
  {
    id: "zimbabwe", it: "Zimbabwe", en: "Zimbabwe", natIt: "zimbabwese", natEn: "Zimbabwean",
    peopleEn: "Zimbabweans", flag: "🇿🇼", continent: "Africa",
    tip: "Zimbabwe → Zimbabwean: si aggiunge -an. La E finale si pronuncia.",
  },
  {
    id: "mozambico", it: "Mozambico", en: "Mozambique", natIt: "mozambicano", natEn: "Mozambican",
    peopleEn: "Mozambicans", flag: "🇲🇿", continent: "Africa",
    tip: "Mozambique → Mozambican: togli -que e aggiungi -can. Si pronuncia «mo-zam-BIK».",
  },
  {
    id: "ruanda", it: "Ruanda", en: "Rwanda", natIt: "ruandese", natEn: "Rwandan",
    peopleEn: "Rwandans", flag: "🇷🇼", continent: "Africa",
    tip: "Rwanda → Rwandan: si aggiunge -n. In inglese si pronuncia «ru-AN-da».",
  },
  {
    id: "sudan", it: "Sudan", en: "Sudan", natIt: "sudanese", natEn: "Sudanese",
    peopleEn: "the Sudanese", flag: "🇸🇩", continent: "Africa",
    tip: "Sudan → Sudanese: -ese non cambia mai.",
  },
  {
    id: "somalia", it: "Somalia", en: "Somalia", natIt: "somalo", natEn: "Somali",
    peopleEn: "the Somalis", flag: "🇸🇴", continent: "Africa",
    tip: "Somalia → Somali: togli -ia e aggiungi -i. «The Somalis» sono i somali.",
  },
  {
    id: "eritrea", it: "Eritrea", en: "Eritrea", natIt: "eritreo", natEn: "Eritrean",
    peopleEn: "Eritreans", flag: "🇪🇷", continent: "Africa",
    tip: "Eritrea → Eritrean: togli -ea e aggiungi -ean.",
  },
  {
    id: "zambia", it: "Zambia", en: "Zambia", natIt: "zambiano", natEn: "Zambian",
    peopleEn: "Zambians", flag: "🇿🇲", continent: "Africa",
    tip: "Zambia → Zambian: -ia → -ian, con una sola B.",
  },
  {
    id: "namibia", it: "Namibia", en: "Namibia", natIt: "namibiano", natEn: "Namibian",
    peopleEn: "Namibians", flag: "🇳🇦", continent: "Africa",
    tip: "Namibia → Namibian: -ia → -ian. Il deserto del Namib dà il nome al paese.",
  },
  {
    id: "botswana", it: "Botswana", en: "Botswana", natIt: "botswano", natEn: "Botswanan",
    peopleEn: "Batswana", flag: "🇧🇼", continent: "Africa",
    peopleEnAlt: ["Botswanans"],
    tip: "Botswana → Botswanan: aggiungi -n. Gli abitanti sono i Batswana.",
  },
  {
    id: "mauritius", it: "Mauritius", en: "Mauritius", natIt: "mauriziano", natEn: "Mauritian",
    peopleEn: "Mauritians", flag: "🇲🇺", continent: "Africa",
    tip: "Mauritius → Mauritian: togli -ius e aggiungi -ian. In italiano «mauriziano».",
  },
  {
    id: "capo-verde", it: "Capo Verde", en: "Cape Verde", natIt: "capoverdiano", natEn: "Cape Verdean",
    peopleEn: "Cape Verdeans", flag: "🇨🇻", continent: "Africa",
    enAlt: ["Cabo Verde"], natItAlt: ["di Capo Verde"],
    tip: "Cape Verde → Cape Verdean: due parole in inglese, si aggiunge -an.",
  },
  {
    id: "burkina-faso", it: "Burkina Faso", en: "Burkina Faso", natIt: "burkinabé", natEn: "Burkinabé",
    peopleEn: "Burkinabé", flag: "🇧🇫", continent: "Africa",
    natItAlt: ["del Burkina Faso"],
    tip: "Burkina Faso → Burkinabé: finisce in -é e non cambia mai. Puoi scrivere anche Burkinabe.",
  },
  {
    id: "ciad", it: "Ciad", en: "Chad", natIt: "ciadiano", natEn: "Chadian",
    peopleEn: "Chadians", flag: "🇹🇩", continent: "Africa",
    tip: "Chad → Chadian: si aggiunge -ian. In italiano il paese è Ciad, con la C dolce.",
  },

  // -------------------------------------------------------------- Oceania
  {
    id: "australia", it: "Australia", en: "Australia", natIt: "australiano", natEn: "Australian",
    peopleEn: "Australians", flag: "🇦🇺", continent: "Oceania",
    tip: "Australia → Australian: -ia → -ian. Non confonderla con Austria → Austrian!",
  },
  {
    id: "nuova-zelanda", it: "Nuova Zelanda", en: "New Zealand", natIt: "neozelandese", natEn: "New Zealander",
    peopleEn: "New Zealanders", flag: "🇳🇿", continent: "Oceania",
    tip: "New Zealand → New Zealander: due parole, ma la persona aggiunge -er.",
  },
  {
    id: "figi", it: "Figi", en: "Fiji", natIt: "figiano", natEn: "Fijian",
    peopleEn: "Fijians", flag: "🇫🇯", continent: "Oceania",
    tip: "Fiji → Fijian: si aggiunge -an. In italiano il paese è Figi, con la G.",
  },
  {
    id: "papua-nuova-guinea", it: "Papua Nuova Guinea", en: "Papua New Guinea", natIt: "papuano", natEn: "Papua New Guinean",
    peopleEn: "Papua New Guineans", flag: "🇵🇬", continent: "Oceania",
    natItAlt: ["della Papua Nuova Guinea"],
    tip: "Papua New Guinea → Papua New Guinean: aggiungi -n.",
  },
  {
    id: "samoa", it: "Samoa", en: "Samoa", natIt: "samoano", natEn: "Samoan",
    peopleEn: "Samoans", flag: "🇼🇸", continent: "Oceania",
    tip: "Samoa → Samoan: -a → -an. Non «Samoese».",
  },
  {
    id: "tonga", it: "Tonga", en: "Tonga", natIt: "tongano", natEn: "Tongan",
    peopleEn: "Tongans", flag: "🇹🇴", continent: "Oceania",
    tip: "Tonga → Tongan: si aggiunge -n, come Samoa → Samoan.",
  },
];

/** Indice per id, utile per test e lookup rapidi. */
export const COUNTRY_BY_ID = Object.fromEntries(COUNTRIES.map((c) => [c.id, c]));

export const STUDY_LIST_COUNTRY_IDS = [
  "italia", "francia", "germania", "ucraina", "spagna", "regno-unito", "gran-bretagna",
  "irlanda-del-nord", "scozia", "galles", "inghilterra", "russia", "portogallo", "turchia",
  "polonia", "irlanda", "romania", "albania", "grecia", "norvegia", "svezia", "finlandia",
  "danimarca", "paesi-bassi", "svizzera", "austria", "islanda", "repubblica-ceca", "croazia",
  "belgio", "marocco", "tunisia", "egitto", "sudafrica", "libia", "nigeria", "madagascar",
  "libano", "cina", "giappone", "india", "corea-sud", "arabia-saudita", "stati-uniti", "canada",
  "brasile", "messico", "argentina", "peru", "australia", "nuova-zelanda",
];

export const STUDY_LIST_COUNTRIES = STUDY_LIST_COUNTRY_IDS.map((id) => COUNTRY_BY_ID[id]);
