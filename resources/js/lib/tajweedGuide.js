// The Tajweed guide: plain-words explanations, English and Hausa side by side so one person can review both.
// NOTE FOR REVIEW: written for clarity; the ustaz should read it through, and a Hausa speaker should check the Hausa.
// No Quran text is typed here. Examples are references (surah, verse) that open in the reader, where the verified text is.
// Every example below was checked against the Quran text in the app. Letters shown are just the Arabic letters of each rule.

// ex: [surah, verse]
export const GUIDE = {
    intro: {
        en: 'A short guide to the rules you hear when someone recites. It helps you learn. Your teacher and the printed mushaf are the reference.',
        ha: "Taƙaitaccen jagora ga ƙa'idojin da ake ji a lokacin karatu. Yana taimaka maka koyo. Malaminka da Mushaf ɗin da aka buga su ne ma'auni.",
    },
    counts: {
        en: 'A count (harakah) is about the time it takes to open or close a finger.',
        ha: "Ƙidaya (haraka) tana kama da lokacin da yatsa ke ɗauka wajen buɗewa ko rufewa.",
    },
    topics: [
        {
            id: 'noon', ar: 'ن', title: { en: 'Noon sakinah and tanween', ha: 'Nun sakina da tanwini' },
            about: { en: 'What to do when a noon with no vowel (or a tanween) meets the next letter.', ha: 'Abin da ake yi idan nun maras wasali (ko tanwini) ya haɗu da harafin da ke bayansa.' },
            rules: [
                { name: { en: 'Izhaar (clear)', ha: "Izhaar (a fili)" }, body: { en: 'Say the noon clearly, with no blending and no hum.', ha: 'Ka faɗi nun a fili, ba tare da haɗawa ko ƙara ghunna ba.' },
                  letters: 'ء ه ع ح غ خ', letterNote: { en: 'The throat letters', ha: 'Haruffan maƙogwaro' }, ex: [[2, 62]] },
                { name: { en: 'Idghaam (merge)', ha: 'Idghaam (haɗawa)' }, body: { en: 'The noon blends into the next letter. With a nasal hum (ghunnah) for ي ن م و, and without it for ل ر. This only happens when the two meet across two words.', ha: "Nun yana shiga cikin harafin da ke bayansa. Da ghunna a ي ن م و, ba tare da ita ba a ل ر. Wannan yana faruwa ne kawai idan haruffan biyu suna cikin kalmomi daban-daban." },
                  letters: 'ي ر م ل و ن', letterNote: { en: 'The six letters', ha: 'Haruffa shida' }, ex: [[2, 8], [2, 5]] },
                { name: { en: 'Iqlab (switch)', ha: 'Iqlab (juyawa)' }, body: { en: 'Before ب the noon sound turns into a meem sound, with a nasal hum. A small meem is written above it.', ha: "Kafin ب, sautin nun yana komawa na mim, tare da ghunna. Ana rubuta ƙaramin mim a samansa." },
                  letters: 'ب', letterNote: { en: 'One letter', ha: 'Harafi ɗaya' }, ex: [[2, 27]] },
                { name: { en: 'Ikhfa (hide)', ha: "Ikhfa'i (ɓoyewa)" }, body: { en: 'The noon is half hidden, with a nasal hum.', ha: 'Ana ɓoye nun rabi-da-rabi, tare da ghunna.' },
                  letters: 'ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك', letterNote: { en: 'The other fifteen letters', ha: "Sauran haruffa goma sha biyar" }, ex: [[2, 4]] },
            ],
        },
        {
            id: 'meem', ar: 'م', title: { en: 'Meem sakinah', ha: 'Mim sakina' },
            about: { en: 'What to do when a meem with no vowel meets the next letter.', ha: 'Abin da ake yi idan mim maras wasali ya haɗu da harafin da ke bayansa.' },
            rules: [
                { name: { en: 'Ikhfa shafawi (hide at the lips)', ha: "Ikhfa'i shafawi" }, body: { en: 'Before ب the meem is half hidden, with a nasal hum and the lips only lightly together.', ha: 'Kafin ب, ana ɓoye mim rabi-da-rabi, tare da ghunna, leɓɓa kuma a ɗan haɗe su kaɗan.' },
                  letters: 'ب', ex: [[105, 4]] },
                { name: { en: 'Idghaam shafawi (merge at the lips)', ha: 'Idghaam shafawi' }, body: { en: 'Before another م the two meems blend into one, with a nasal hum.', ha: 'Kafin wani م, mim biyu suna haɗewa zuwa ɗaya, tare da ghunna.' }, letters: 'م' },
                { name: { en: 'Izhaar shafawi (clear)', ha: 'Izhaar shafawi (a fili)' }, body: { en: 'Before every other letter, say the meem clearly. Take extra care before و and ف, so the lips do not join.', ha: 'Kafin sauran haruffa duka, ka faɗi mim a fili. Ka kula musamman kafin و da ف, kada leɓɓa su haɗe.' } },
            ],
        },
        {
            id: 'ghunnah', ar: 'غ', title: { en: 'Ghunnah (the nasal hum)', ha: 'Ghunna (sautin hanci)' },
            about: { en: 'A hum from the nose.', ha: 'Sauti ne da ke fita ta hanci.' },
            rules: [
                { name: { en: 'Noon and meem with a shaddah', ha: 'Nun da mim masu shaddah' }, body: { en: 'Hold the hum for two counts on a noon or a meem that has a shaddah.', ha: 'Ka riƙe ghunna tsawon ƙidaya biyu a kan nun ko mim mai shaddah.' }, ex: [[114, 6]] },
            ],
        },
        {
            id: 'qalqalah', ar: 'ق', title: { en: 'Qalqalah (the echo)', ha: 'Ƙalƙala (amsa-kuwwa)' },
            about: { en: 'A small bounce on five letters.', ha: 'Ɗan sauti mai kama da billa a kan haruffa biyar.' },
            rules: [
                { name: { en: 'Five letters with no vowel', ha: 'Haruffa biyar marasa wasali' }, body: { en: 'When one of these letters has a sukoon, or you stop on it, let a light echo come out. It is strongest when you stop on it at the end of a verse.', ha: 'Idan ɗaya daga cikin waɗannan haruffa yana da sukun, ko ka tsaya a kansa, bari wani ɗan amsa-kuwwa mai sauƙi ya fito. Ya fi ƙarfi idan ka tsaya a ƙarshen aya.' },
                  letters: 'ق ط ب ج د', letterNote: { en: 'Remember: قطب جد', ha: 'Ka tuna: قطب جد' }, ex: [[112, 1], [113, 1]] },
            ],
        },
        {
            id: 'madd', ar: 'ا', title: { en: 'Madd (lengthening)', ha: 'Madd (tsawaitawa)' },
            about: { en: 'Stretching a long vowel (aa, ee or oo). How long depends on what comes after it.', ha: 'Tsawaita doguwar wasali (aa, ii ko uu). Tsawonsa ya dogara ne ga abin da ke bayansa.' },
            rules: [
                { name: { en: 'Natural madd', ha: "Madd na asali" }, body: { en: 'Two counts. A long vowel with nothing after it that makes it longer.', ha: 'Ƙidaya biyu. Doguwar wasali ba tare da abin da zai ƙara masa tsawo a bayansa ba.' }, ex: [[1, 2]] },
                { name: { en: 'Connected madd (muttasil)', ha: 'Madd muttasil (mai haɗe)' }, body: { en: 'Four or five counts. A long vowel followed by a hamzah in the same word.', ha: 'Ƙidaya huɗu ko biyar. Doguwar wasali da hamza ke biye da ita a cikin kalma ɗaya.' }, ex: [[110, 1]] },
                { name: { en: 'Separated madd (munfasil)', ha: 'Madd munfasil (mai rabe)' }, body: { en: 'Four or five counts. A long vowel at the end of one word, and a hamzah at the start of the next.', ha: 'Ƙidaya huɗu ko biyar. Doguwar wasali a ƙarshen kalma, hamza kuma a farkon kalma ta gaba.' }, ex: [[2, 4]] },
                { name: { en: 'Necessary madd (laazim)', ha: 'Madd laazim (wajibi)' }, body: { en: 'Six counts. A long vowel followed, in the same word, by a letter with a shaddah or a sukoon.', ha: 'Ƙidaya shida. Doguwar wasali da harafi mai shaddah ko sukun ke biye da ita a cikin kalma ɗaya.' }, ex: [[1, 7]] },
                { name: { en: 'When you stop', ha: 'Idan ka tsaya' }, body: { en: 'If you stop on a word with a long vowel before its last letter, you may hold it for two, four or six counts. Keep the same length for the whole stop.', ha: 'Idan ka tsaya a kan kalma mai doguwar wasali kafin harafinta na ƙarshe, za ka iya riƙe ta ƙidaya biyu, huɗu ko shida. Ka kiyaye tsawo ɗaya a duk lokacin tsayawar.' } },
            ],
        },
        {
            id: 'lam', ar: 'ل', title: { en: 'The lam of "al" (ال)', ha: 'Lam ɗin "al" (ال)' },
            about: { en: 'Is the lam said, or does it disappear?', ha: 'Ana faɗin lam ɗin, ko kuwa yana ɓacewa?' },
            rules: [
                { name: { en: 'Sun letters (shamsiyyah)', ha: 'Haruffan rana (shamsiyya)' }, body: { en: 'The lam is not said, and the next letter is doubled.', ha: 'Ba a faɗin lam, ana kuma ninka harafin da ke bayansa.' },
                  letters: 'ت ث د ذ ر ز س ش ص ض ط ظ ل ن', letterNote: { en: 'Fourteen letters', ha: 'Haruffa goma sha huɗu' }, ex: [[1, 3]] },
                { name: { en: 'Moon letters (qamariyyah)', ha: 'Haruffan wata (qamariyya)' }, body: { en: 'The lam is said clearly.', ha: 'Ana faɗin lam a fili.' },
                  letters: 'ء ب ج ح خ ع غ ف ق ك م ه و ي', letterNote: { en: 'Fourteen letters', ha: 'Haruffa goma sha huɗu' }, ex: [[1, 2]] },
            ],
        },
        {
            id: 'wasl', ar: 'ٱ', title: { en: 'Hamzat al-wasl', ha: "Hamzat al-wasl" },
            about: { en: 'The joining alif at the start of a word, written with a small sign on top.', ha: 'Alif ɗin haɗawa a farkon kalma, wanda ake rubutawa da ƙaramar alama a samansa.' },
            rules: [
                { name: { en: 'Said only when you start with it', ha: 'Ana faɗinsa ne kawai idan ka fara da shi' }, body: { en: 'If you begin with that word, say it. If you join it to the word before, it is not said.', ha: 'Idan ka fara da wannan kalmar, ka faɗi shi. Idan ka haɗa ta da kalmar da ke gabanta, ba a faɗinsa.' }, ex: [[96, 1]] },
            ],
        },
        {
            id: 'heavy', ar: 'ص', title: { en: 'Heavy letters', ha: 'Haruffa masu nauyi' },
            about: { en: 'Letters said with a full, deep mouth.', ha: 'Haruffan da ake faɗa da cikakken baki mai zurfi.' },
            rules: [
                { name: { en: 'Seven heavy letters', ha: 'Haruffa bakwai masu nauyi' }, body: { en: 'Raise the back of the tongue toward the roof of the mouth, and keep the sound full. The other letters are mostly light.', ha: 'Ɗaga bayan harshe zuwa rufin baki, ka kuma bar sautin ya cika. Sauran haruffa galibi masu sauƙi ne.' },
                  letters: 'خ ص ض غ ط ق ظ', letterNote: { en: 'Remember: خص ضغط قظ', ha: 'Ka tuna: خص ضغط قظ' } },
            ],
        },
    ],
};
