export interface ChengyuWord {
  hanzi: string;
  pinyin: string;
  wadeGiles: string;
  german: string;
}

export interface ChengyuEntry {
  id: number;
  character: string;
  decoding: readonly ChengyuWord[];
  meaning: string;
  history: {
    kind: "Geschichte" | "Textbeleg";
    text: string;
    sourceTitle: string;
    sourceUrl: string;
  };
  example: {
    situation: string;
    chinese: string;
    decoding: readonly ChengyuWord[];
    german: string;
  };
  practice: {
    situation: string;
    explanation: string;
  };
}

export const chengyuCatalog: readonly ChengyuEntry[] = [
  {
    id: 1,
    character: "马马虎虎",
    decoding: [
      { hanzi: "马", pinyin: "mǎ", wadeGiles: "ma³", german: "Pferd" },
      { hanzi: "马", pinyin: "mǎ", wadeGiles: "ma³", german: "Pferd" },
      { hanzi: "虎", pinyin: "hū", wadeGiles: "hu¹", german: "Tiger" },
      { hanzi: "虎", pinyin: "hū", wadeGiles: "hu¹", german: "Tiger" },
    ],
    meaning: "Etwas oberflächlich oder nachlässig erledigen.",
    history: {
      kind: "Textbeleg",
      text: "Im Roman Nièhǎihuā beschreibt die Wendung, wie der Kaiserhof zur Unterzeichnung gedrängt wird. Das Wort vermittelt dort, dass die Angelegenheit hastig abgehandelt wird.",
      sourceTitle: "Nièhǎihuā (孽海花), Kapitel 6 · MOE-Wörterbuch",
      sourceUrl: "https://dict.revised.moe.edu.tw/dictView.jsp?ID=26869&la=0&powerMode=0",
    },
    example: {
      situation: "Du beschriftest ein Paket. Deine Mitbewohnerin erinnert dich daran, die Anschrift genau abzuschreiben.",
      chinese: "你写地址的时候，别马马虎虎。",
      decoding: [
        { hanzi: "你", pinyin: "Nǐ", wadeGiles: "ni³", german: "du" },
        { hanzi: "写", pinyin: "xiě", wadeGiles: "hsieh³", german: "schreiben" },
        { hanzi: "地址", pinyin: "dìzhǐ", wadeGiles: "ti⁴-chih³", german: "Adresse" },
        { hanzi: "的", pinyin: "de", wadeGiles: "te", german: "verbindende Partikel" },
        { hanzi: "时候，", pinyin: "shíhou", wadeGiles: "shih²-hou", german: "Zeitpunkt" },
        { hanzi: "别", pinyin: "bié", wadeGiles: "pieh²", german: "tu nicht" },
        { hanzi: "马马虎虎。", pinyin: "mǎmǎhūhū", wadeGiles: "ma³-ma³-hu¹-hu¹", german: "nachlässig sein" },
      ],
      german: "Wenn du die Adresse aufschreibst, sei sorgfältig.",
    },
    practice: {
      situation: "Paul überträgt Telefonnummern hastig und prüft sie nicht. Am Ende stimmen mehrere Ziffern nicht.",
      explanation: "Paul hat die Aufgabe erledigt, dabei aber zu wenig Sorgfalt walten lassen.",
    },
  },
  {
    id: 2,
    character: "一举两得",
    decoding: [
      { hanzi: "一", pinyin: "yī", wadeGiles: "i¹", german: "eins" },
      { hanzi: "举", pinyin: "jǔ", wadeGiles: "chü³", german: "Handlung" },
      { hanzi: "两", pinyin: "liǎng", wadeGiles: "liang³", german: "zwei" },
      { hanzi: "得", pinyin: "dé", wadeGiles: "te²", german: "gewinnen" },
    ],
    meaning: "Mit einer Handlung zwei Vorteile erzielen. Zwei Fliegen mit einer Klappe schlagen.",
    history: {
      kind: "Geschichte",
      text: "Im Zhànguó Cè erzählt ein Gesandter von zwei kämpfenden Tigern. Ein Jäger bekommt den Rat, zu warten, bis der eine Tiger tot und der andere verletzt ist. Dann kann er mit einem einzigen Angriff beide erbeuten.",
      sourceTitle: "Zhànguó Cè (戰國策), Qín cè 2 · MOE-Chengyu-Wörterbuch",
      sourceUrl: "https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=-424&la=0&webMd=2",
    },
    example: {
      situation: "Du fährst jetzt mit dem Rad zur Arbeit und merkst, dass du Fahrgeld sparst und dich mehr bewegst.",
      chinese: "骑车上班既省钱又能锻炼，真是一举两得。",
      decoding: [
        { hanzi: "骑", pinyin: "Qí", wadeGiles: "ch’i²", german: "fahren" },
        { hanzi: "车", pinyin: "chē", wadeGiles: "ch’e¹", german: "Rad" },
        { hanzi: "上班", pinyin: "shàngbān", wadeGiles: "shang⁴-pan¹", german: "zur Arbeit gehen" },
        { hanzi: "既", pinyin: "jì", wadeGiles: "chi⁴", german: "sowohl" },
        { hanzi: "省", pinyin: "shěng", wadeGiles: "sheng³", german: "sparen" },
        { hanzi: "钱", pinyin: "qián", wadeGiles: "ch’ien²", german: "Geld" },
        { hanzi: "又", pinyin: "yòu", wadeGiles: "yu⁴", german: "als auch" },
        { hanzi: "能", pinyin: "néng", wadeGiles: "neng²", german: "können" },
        { hanzi: "锻炼，", pinyin: "duànliàn", wadeGiles: "tuan⁴-lien⁴", german: "trainieren" },
        { hanzi: "真", pinyin: "zhēn", wadeGiles: "chen¹", german: "wirklich" },
        { hanzi: "是", pinyin: "shì", wadeGiles: "shih⁴", german: "sein" },
        { hanzi: "一举两得。", pinyin: "yìjǔ-liǎngdé", wadeGiles: "i⁴-chü³-liang³-te²", german: "mit einer Handlung zweierlei gewinnen" },
      ],
      german: "Wenn ich mit dem Rad zur Arbeit fahre, spare ich Geld und bleibe fit. Zwei Fliegen mit einer Klappe!",
    },
    practice: {
      situation: "Eine Schule legt einen Garten an. Die Pflanzen machen den Hof im Sommer kühler und dienen im Biologieunterricht als Anschauungsmaterial.",
      explanation: "Der eine Garten erfüllt zwei Zwecke. Er kühlt den Hof und hilft beim Lernen.",
    },
  },
  {
    id: 3,
    character: "半途而废",
    decoding: [
      { hanzi: "半", pinyin: "bàn", wadeGiles: "pan⁴", german: "halb" },
      { hanzi: "途", pinyin: "tú", wadeGiles: "t’u²", german: "Weg" },
      { hanzi: "而", pinyin: "ér", wadeGiles: "erh²", german: "und dann" },
      { hanzi: "废", pinyin: "fèi", wadeGiles: "fei⁴", german: "aufgeben" },
    ],
    meaning: "Etwas anfangen und aufgeben, bevor es beendet ist.",
    history: {
      kind: "Textbeleg",
      text: "Im Zhōngyōng, einem Kapitel des Buchs der Riten, spricht Konfuzius über den richtigen Lebensweg. Er sagt, er würde ihn auch bei Schwierigkeiten weitergehen. Der Text benutzt dabei eine ältere Schreibweise für „auf halbem Weg aufgeben“.",
      sourceTitle: "Lǐjì (禮記), Zhōngyōng · MOE-Chengyu-Wörterbuch",
      sourceUrl: "https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=152",
    },
    example: {
      situation: "Nach ein paar schwierigen Lektionen nimmst du dir vor, beim Chinesischlernen dranzubleiben.",
      chinese: "我想把中文学下去，不想半途而废。",
      decoding: [
        { hanzi: "我", pinyin: "Wǒ", wadeGiles: "wo³", german: "ich" },
        { hanzi: "想", pinyin: "xiǎng", wadeGiles: "hsiang³", german: "möchte" },
        { hanzi: "把", pinyin: "bǎ", wadeGiles: "pa³", german: "[Objekt]" },
        { hanzi: "中文", pinyin: "Zhōngwén", wadeGiles: "chung¹-wen²", german: "Chinesisch" },
        { hanzi: "学", pinyin: "xué", wadeGiles: "hsüeh²", german: "lernen" },
        { hanzi: "下去，", pinyin: "xiàqu", wadeGiles: "hsia⁴-ch’ü", german: "weiter" },
        { hanzi: "不", pinyin: "bù", wadeGiles: "pu⁴", german: "nicht" },
        { hanzi: "想", pinyin: "xiǎng", wadeGiles: "hsiang³", german: "möchte" },
        { hanzi: "半途而废。", pinyin: "bàntú’érfèi", wadeGiles: "pan⁴-t’u²-erh²-fei⁴", german: "auf halbem Weg aufgeben" },
      ],
      german: "Ich möchte weiter Chinesisch lernen und auf halbem Weg nicht aufgeben.",
    },
    practice: {
      situation: "Beim Bau eines Regals ist das Gestell schon fertig. Als die Bretter nicht gleich passen, gibt Leo das Vorhaben auf.",
      explanation: "Leo hat mit dem Bau begonnen und bricht ihn ab, bevor das Regal fertig ist.",
    },
  },
  {
    id: 4,
    character: "画蛇添足",
    decoding: [
      { hanzi: "画", pinyin: "huà", wadeGiles: "hua⁴", german: "zeichnen" },
      { hanzi: "蛇", pinyin: "shé", wadeGiles: "she²", german: "Schlange" },
      { hanzi: "添", pinyin: "tiān", wadeGiles: "t’ien¹", german: "hinzufügen" },
      { hanzi: "足", pinyin: "zú", wadeGiles: "tsu²", german: "Füße" },
    ],
    meaning: "Etwas Gelungenes durch einen überflüssigen Zusatz verschlechtern.",
    history: {
      kind: "Geschichte",
      text: "Wer zuerst eine Schlange zeichnete, sollte einen Becher Wein bekommen. Der Schnellste wollte seiner Schlange noch Füße malen. Als ein anderer fertig wurde, nahm er sich den Wein. Eine Schlange hat schließlich keine Füße.",
      sourceTitle: "Zhànguó Cè (戰國策), Qí cè 2 · MOE-Chengyu-Wörterbuch",
      sourceUrl: "https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=23&la=0&webMd=2",
    },
    example: {
      situation: "Eine Freundin will auf ein gut lesbares Veranstaltungsplakat noch mehr Erklärtext setzen.",
      chinese: "这张海报已经很清楚了，再加文字就画蛇添足了。",
      decoding: [
        { hanzi: "这", pinyin: "Zhè", wadeGiles: "che⁴", german: "dieses" },
        { hanzi: "张", pinyin: "zhāng", wadeGiles: "chang¹", german: "Zählwort für Flaches" },
        { hanzi: "海报", pinyin: "hǎibào", wadeGiles: "hai³-pao⁴", german: "Plakat" },
        { hanzi: "已经", pinyin: "yǐjīng", wadeGiles: "i³-ching¹", german: "bereits" },
        { hanzi: "很", pinyin: "hěn", wadeGiles: "hen³", german: "sehr" },
        { hanzi: "清楚", pinyin: "qīngchu", wadeGiles: "ch’ing¹-ch’u", german: "verständlich" },
        { hanzi: "了，", pinyin: "le", wadeGiles: "le", german: "markiert einen neuen Zustand" },
        { hanzi: "再", pinyin: "zài", wadeGiles: "tsai⁴", german: "noch" },
        { hanzi: "加", pinyin: "jiā", wadeGiles: "chia¹", german: "hinzufügen" },
        { hanzi: "文字", pinyin: "wénzì", wadeGiles: "wen²-tzu⁴", german: "Text" },
        { hanzi: "就", pinyin: "jiù", wadeGiles: "chiu⁴", german: "dann" },
        { hanzi: "画蛇添足", pinyin: "huàshé-tiānzú", wadeGiles: "hua⁴-she²-t’ien¹-tsu²", german: "durch einen Zusatz verschlechtern" },
        { hanzi: "了。", pinyin: "le", wadeGiles: "le", german: "markiert die Folge" },
      ],
      german: "Das Plakat ist schon verständlich. Mehr Text würde es nur unnötig überladen.",
    },
    practice: {
      situation: "Die Suppe schmeckt schon gut. Karim gibt noch drei Gewürze hinzu, und der feine Geschmack geht verloren.",
      explanation: "Die Suppe war fertig. Die zusätzlichen Gewürze machen das Ergebnis schlechter.",
    },
  },
  {
    id: 5,
    character: "守株待兔",
    decoding: [
      { hanzi: "守", pinyin: "shǒu", wadeGiles: "shou³", german: "Wache halten" },
      { hanzi: "株", pinyin: "zhū", wadeGiles: "chu¹", german: "Baumstumpf" },
      { hanzi: "待", pinyin: "dài", wadeGiles: "tai⁴", german: "warten" },
      { hanzi: "兔", pinyin: "tù", wadeGiles: "t’u⁴", german: "Hase" },
    ],
    meaning: "Untätig darauf hoffen, dass sich ein Glückstreffer wiederholt.",
    history: {
      kind: "Geschichte",
      text: "Ein Hase rennt gegen einen Baumstumpf und stirbt. Der Bauer, der ihn findet, lässt daraufhin seinen Pflug stehen und wartet am Stumpf auf den nächsten Hasen. Er wartet vergeblich.",
      sourceTitle: "Hán Fēizǐ (韓非子), Wǔ dù · MOE-Chengyu-Wörterbuch",
      sourceUrl: "https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=39&la=0&q=1&webMd=2",
    },
    example: {
      situation: "Ein Auftrag kam zufällig über eine Empfehlung herein. Jetzt schlägst du vor, selbst auf neue Kundschaft zuzugehen.",
      chinese: "不能守株待兔，我们得主动找新客户。",
      decoding: [
        { hanzi: "不", pinyin: "Bù", wadeGiles: "pu⁴", german: "nicht" },
        { hanzi: "能", pinyin: "néng", wadeGiles: "neng²", german: "können" },
        { hanzi: "守株待兔，", pinyin: "shǒuzhū-dàitù", wadeGiles: "shou³-chu¹-tai⁴-t’u⁴", german: "auf einen Glückstreffer warten" },
        { hanzi: "我们", pinyin: "wǒmen", wadeGiles: "wo³-men", german: "wir" },
        { hanzi: "得", pinyin: "děi", wadeGiles: "tei³", german: "müssen" },
        { hanzi: "主动", pinyin: "zhǔdòng", wadeGiles: "chu³-tung⁴", german: "von uns aus" },
        { hanzi: "找", pinyin: "zhǎo", wadeGiles: "chao³", german: "suchen" },
        { hanzi: "新", pinyin: "xīn", wadeGiles: "hsin¹", german: "neu" },
        { hanzi: "客户。", pinyin: "kèhù", wadeGiles: "k’o⁴-hu⁴", german: "Kunden" },
      ],
      german: "Wir können nicht auf den nächsten Glückstreffer warten. Wir müssen selbst neue Kunden suchen.",
    },
    practice: {
      situation: "Eine Nachbarin hat Mila einmal spontan einen Ferienjob angeboten. Dieses Jahr schreibt Mila keine Bewerbungen und hofft einfach auf ein weiteres Angebot.",
      explanation: "Mila wartet darauf, dass sich ein glücklicher Zufall wiederholt.",
    },
  },
  {
    id: 6,
    character: "刻舟求剑",
    decoding: [
      { hanzi: "刻", pinyin: "kè", wadeGiles: "k’o⁴", german: "einkerben" },
      { hanzi: "舟", pinyin: "zhōu", wadeGiles: "chou¹", german: "Boot" },
      { hanzi: "求", pinyin: "qiú", wadeGiles: "ch’iu²", german: "suchen" },
      { hanzi: "剑", pinyin: "jiàn", wadeGiles: "chien⁴", german: "Schwert" },
    ],
    meaning: "An einer Methode festhalten, obwohl sich die Umstände geändert haben.",
    history: {
      kind: "Geschichte",
      text: "Ein Reisender verliert sein Schwert im Fluss. Er kerbt das Boot an der Stelle ein, an der es ins Wasser fiel. Erst als das Boot anlegt, sucht er an der markierten Stelle nach dem Schwert. Das Boot ist längst weitergefahren.",
      sourceTitle: "Lǚshì Chūnqiū (呂氏春秋), Chá jīn · MOE-Chengyu-Wörterbuch",
      sourceUrl: "https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=43&webMd=2",
    },
    example: {
      situation: "Der Wanderweg wurde umgeleitet. Dein Begleiter möchte sich trotzdem an die alte Karte halten.",
      chinese: "路线早就改了，还按旧地图走，不就是刻舟求剑吗？",
      decoding: [
        { hanzi: "路线", pinyin: "Lùxiàn", wadeGiles: "lu⁴-hsien⁴", german: "Strecke" },
        { hanzi: "早就", pinyin: "zǎojiù", wadeGiles: "tsao³-chiu⁴", german: "schon längst" },
        { hanzi: "改了，", pinyin: "gǎile", wadeGiles: "kai³-le", german: "ist jetzt geändert" },
        { hanzi: "还", pinyin: "hái", wadeGiles: "hai²", german: "immer noch" },
        { hanzi: "按", pinyin: "àn", wadeGiles: "an⁴", german: "nach" },
        { hanzi: "旧", pinyin: "jiù", wadeGiles: "chiu⁴", german: "alt" },
        { hanzi: "地图", pinyin: "dìtú", wadeGiles: "ti⁴-t’u²", german: "Karte" },
        { hanzi: "走，", pinyin: "zǒu", wadeGiles: "tsou³", german: "gehen" },
        { hanzi: "不", pinyin: "bú", wadeGiles: "pu²", german: "nicht" },
        { hanzi: "就", pinyin: "jiù", wadeGiles: "chiu⁴", german: "gerade" },
        { hanzi: "是", pinyin: "shì", wadeGiles: "shih⁴", german: "sein" },
        { hanzi: "刻舟求剑", pinyin: "kèzhōu-qiújiàn", wadeGiles: "k’o⁴-chou¹-ch’iu²-chien⁴", german: "starr bei der alten Methode bleiben" },
        { hanzi: "吗？", pinyin: "ma", wadeGiles: "ma", german: "Fragepartikel" },
      ],
      german: "Der Weg wurde längst geändert. Was bringt es da, noch nach der alten Karte zu gehen?",
    },
    practice: {
      situation: "Seit ein neuer Supermarkt eröffnet hat, verkauft der kleine Laden deutlich weniger Brot. Die Inhaberin bestellt trotzdem jeden Tag genauso viel wie früher.",
      explanation: "Die Nachfrage hat sich geändert. Die bisherige Bestellmenge passt dadurch nicht mehr.",
    },
  },
  {
    id: 7,
    character: "乱七八糟",
    decoding: [
      { hanzi: "乱", pinyin: "luàn", wadeGiles: "luan⁴", german: "wirr" },
      { hanzi: "七", pinyin: "qī", wadeGiles: "ch’i¹", german: "sieben" },
      { hanzi: "八", pinyin: "bā", wadeGiles: "pa¹", german: "acht" },
      { hanzi: "糟", pinyin: "zāo", wadeGiles: "tsao¹", german: "schlecht" },
    ],
    meaning: "Völlig durcheinander oder chaotisch.",
    history: {
      kind: "Textbeleg",
      text: "Im Roman Nièhǎihuā beschreibt die Wendung das Gedankenchaos einer Figur. Sie denkt eine Weile über etwas nach und kann ihre Gedanken nicht ordnen.",
      sourceTitle: "Nièhǎihuā (孽海花), Kapitel 28 · MOE-Wörterbuch",
      sourceUrl: "https://dict.revised.moe.edu.tw/dictView.jsp?ID=66916&la=0&powerMode=0",
    },
    example: {
      situation: "Nach dem Umzug stehen Kartons, Möbel und Taschen kreuz und quer im Wohnzimmer.",
      chinese: "刚搬完家，客厅里乱七八糟的。",
      decoding: [
        { hanzi: "刚", pinyin: "Gāng", wadeGiles: "kang¹", german: "gerade erst" },
        { hanzi: "搬完", pinyin: "bānwán", wadeGiles: "pan¹-wan²", german: "Umziehen abgeschlossen" },
        { hanzi: "家，", pinyin: "jiā", wadeGiles: "chia¹", german: "Hausstand" },
        { hanzi: "客厅", pinyin: "kètīng", wadeGiles: "k’o⁴-t’ing¹", german: "Wohnzimmer" },
        { hanzi: "里", pinyin: "lǐ", wadeGiles: "li³", german: "drinnen" },
        { hanzi: "乱七八糟", pinyin: "luànqībāzāo", wadeGiles: "luan⁴-ch’i¹-pa¹-tsao¹", german: "völlig durcheinander" },
        { hanzi: "的。", pinyin: "de", wadeGiles: "te", german: "betont die Beschreibung" },
      ],
      german: "Wir sind gerade umgezogen, und im Wohnzimmer herrscht das reinste Chaos.",
    },
    practice: {
      situation: "Auf einem Schreibtisch liegen Stifte, Belege und Kabel in einem großen Haufen. Du findest darin deinen Schlüssel nicht.",
      explanation: "Die Dinge liegen ohne jede Ordnung durcheinander.",
    },
  },
  {
    id: 8,
    character: "入乡随俗",
    decoding: [
      { hanzi: "入", pinyin: "rù", wadeGiles: "ju⁴", german: "hineingehen" },
      { hanzi: "乡", pinyin: "xiāng", wadeGiles: "hsiang¹", german: "Ort" },
      { hanzi: "随", pinyin: "suí", wadeGiles: "sui²", german: "folgen" },
      { hanzi: "俗", pinyin: "sú", wadeGiles: "su²", german: "Brauch" },
    ],
    meaning: "Sich an die Gepflogenheiten des Ortes halten, an dem man zu Gast ist.",
    history: {
      kind: "Textbeleg",
      text: "In einer Sammlung von Chan-Lehrgesprächen erklärt der Meister Daokuan die Wendung am Beispiel der Sprache. Er stellt das Sanskrit Indiens der Sprache des damaligen China gegenüber.",
      sourceTitle: "Wǔdēng Huìyuán (五燈會元), Band 12 · MOE-Chengyu-Wörterbuch",
      sourceUrl: "https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=12940&la=0&q=1&webMd=2",
    },
    example: {
      situation: "Vor dem ersten Besuch bei Freunden erklärst du, dass man dort die Schuhe an der Tür auszieht.",
      chinese: "入乡随俗，在这里进门前要脱鞋。",
      decoding: [
        { hanzi: "入乡随俗，", pinyin: "Rùxiāng-suísú", wadeGiles: "ju⁴-hsiang¹-sui²-su²", german: "sich an lokale Bräuche halten" },
        { hanzi: "在", pinyin: "zài", wadeGiles: "tsai⁴", german: "an" },
        { hanzi: "这里", pinyin: "zhèlǐ", wadeGiles: "che⁴-li³", german: "diesem Ort" },
        { hanzi: "进", pinyin: "jìn", wadeGiles: "chin⁴", german: "hineingehen" },
        { hanzi: "门", pinyin: "mén", wadeGiles: "men²", german: "Tür" },
        { hanzi: "前", pinyin: "qián", wadeGiles: "ch’ien²", german: "davor" },
        { hanzi: "要", pinyin: "yào", wadeGiles: "yao⁴", german: "müssen" },
        { hanzi: "脱", pinyin: "tuō", wadeGiles: "t’o¹", german: "ausziehen" },
        { hanzi: "鞋。", pinyin: "xié", wadeGiles: "hsieh²", german: "Schuhe" },
      ],
      german: "Andere Länder, andere Sitten. Hier zieht man die Schuhe aus, bevor man reingeht.",
    },
    practice: {
      situation: "Auf einer Reise merkst du, dass sich die Menschen zur Begrüßung leicht verbeugen. Du übernimmst ihre Geste.",
      explanation: "Du richtest dich am Ort deines Besuchs nach der üblichen Begrüßung.",
    },
  },
  {
    id: 9,
    character: "井底之蛙",
    decoding: [
      { hanzi: "井", pinyin: "jǐng", wadeGiles: "ching³", german: "Brunnen" },
      { hanzi: "底", pinyin: "dǐ", wadeGiles: "ti³", german: "Grund" },
      { hanzi: "之", pinyin: "zhī", wadeGiles: "chih¹", german: "verbindende Partikel" },
      { hanzi: "蛙", pinyin: "wā", wadeGiles: "wa¹", german: "Frosch" },
    ],
    meaning: "Jemand, der nur einen kleinen Ausschnitt kennt und ihn für die ganze Welt hält.",
    history: {
      kind: "Geschichte",
      text: "Im Zhuāngzǐ staunt der Gott des Gelben Flusses über die Weite des Meeres. Das Meer erklärt ihm, dass ein Frosch im Brunnen sich diese Weite kaum vorstellen kann. Der Frosch kennt nur seinen Brunnen.",
      sourceTitle: "Zhuāngzǐ (莊子), Qiūshuǐ · MOE-Chengyu-Wörterbuch",
      sourceUrl: "https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=380&powerMode=1",
    },
    example: {
      situation: "Nach deiner ersten längeren Reise fällt dir auf, wie sehr du von deiner Heimatstadt auf alle anderen Orte geschlossen hast.",
      chinese: "以前我以为别的城市都一样，真是井底之蛙。",
      decoding: [
        { hanzi: "以前", pinyin: "Yǐqián", wadeGiles: "i³-ch’ien²", german: "früher" },
        { hanzi: "我", pinyin: "wǒ", wadeGiles: "wo³", german: "ich" },
        { hanzi: "以为", pinyin: "yǐwéi", wadeGiles: "i³-wei²", german: "glauben" },
        { hanzi: "别的", pinyin: "biéde", wadeGiles: "pieh²-te", german: "andere" },
        { hanzi: "城市", pinyin: "chéngshì", wadeGiles: "ch’eng²-shih⁴", german: "Städte" },
        { hanzi: "都", pinyin: "dōu", wadeGiles: "tou¹", german: "alle" },
        { hanzi: "一样，", pinyin: "yíyàng", wadeGiles: "i²-yang⁴", german: "gleich" },
        { hanzi: "真", pinyin: "zhēn", wadeGiles: "chen¹", german: "wirklich" },
        { hanzi: "是", pinyin: "shì", wadeGiles: "shih⁴", german: "sein" },
        { hanzi: "井底之蛙。", pinyin: "jǐngdǐzhīwā", wadeGiles: "ching³-ti³-chih¹-wa¹", german: "jemand mit engem Horizont" },
      ],
      german: "Früher dachte ich, andere Städte seien alle gleich. Ich habe wirklich nur meinen eigenen kleinen Ausschnitt gesehen.",
    },
    practice: {
      situation: "Nora kennt nur die Regeln ihres eigenen Schachvereins. Sie ist überzeugt, dass alle Vereine dieselben Regeln haben, und wundert sich beim ersten Besuch eines anderen Vereins.",
      explanation: "Nora hält das, was sie aus ihrem kleinen Umfeld kennt, für allgemein gültig.",
    },
  },
  {
    id: 10,
    character: "雪中送炭",
    decoding: [
      { hanzi: "雪", pinyin: "xuě", wadeGiles: "hsüeh³", german: "Schnee" },
      { hanzi: "中", pinyin: "zhōng", wadeGiles: "chung¹", german: "inmitten" },
      { hanzi: "送", pinyin: "sòng", wadeGiles: "sung⁴", german: "bringen" },
      { hanzi: "炭", pinyin: "tàn", wadeGiles: "t’an⁴", german: "Holzkohle" },
    ],
    meaning: "Jemandem genau dann helfen, wenn die Hilfe dringend gebraucht wird.",
    history: {
      kind: "Textbeleg",
      text: "Die Geschichte der Song-Dynastie berichtet von anhaltendem Schnee und ungewöhnlicher Kälte. Kaiser Taizong ließ armen Menschen Geld, Reis und Holzkohle bringen. Eine ältere Form der Wendung ist bereits im Vierzeichenbuch Sìzìjīng belegt.",
      sourceTitle: "Sòngshǐ (宋史), Band 5 und Sìzìjīng (四字經) · MOE-Chengyu-Wörterbuch",
      sourceUrl: "https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=135&la=0&webMd=2",
    },
    example: {
      situation: "Du bist krank und der Kühlschrank ist leer. Ein Nachbar bringt dir Lebensmittel vorbei.",
      chinese: "我最着急的时候，你的帮忙真是雪中送炭。",
      decoding: [
        { hanzi: "我", pinyin: "Wǒ", wadeGiles: "wo³", german: "ich" },
        { hanzi: "最", pinyin: "zuì", wadeGiles: "tsui⁴", german: "am meisten" },
        { hanzi: "着急", pinyin: "zháojí", wadeGiles: "chao²-chi²", german: "besorgt sein" },
        { hanzi: "的", pinyin: "de", wadeGiles: "te", german: "verbindende Partikel" },
        { hanzi: "时候，", pinyin: "shíhou", wadeGiles: "shih²-hou", german: "Zeitpunkt" },
        { hanzi: "你", pinyin: "nǐ", wadeGiles: "ni³", german: "du" },
        { hanzi: "的", pinyin: "de", wadeGiles: "te", german: "zeigt Zugehörigkeit" },
        { hanzi: "帮忙", pinyin: "bāngmáng", wadeGiles: "pang¹-mang²", german: "Hilfe" },
        { hanzi: "真", pinyin: "zhēn", wadeGiles: "chen¹", german: "wirklich" },
        { hanzi: "是", pinyin: "shì", wadeGiles: "shih⁴", german: "sein" },
        { hanzi: "雪中送炭。", pinyin: "xuězhōng-sòngtàn", wadeGiles: "hsüeh³-chung¹-sung⁴-t’an⁴", german: "Hilfe im richtigen Moment" },
      ],
      german: "Als ich mir am meisten Sorgen machte, kam deine Hilfe genau im richtigen Moment.",
    },
    practice: {
      situation: "Kurz vor der Abgabe einer Hausarbeit geht Laras Laptop kaputt. Eine Freundin leiht ihr sofort einen Ersatz.",
      explanation: "Die Freundin hilft genau dann, als Lara dringend einen Laptop braucht.",
    },
  },
];
