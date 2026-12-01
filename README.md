# Chinese

Deutschsprachige Lernkarten für die 214 Kangxi-Radikale, die Zahlen von 1 bis 100 und zehn Chengyu. Die Radikalkarten zeigen Bedeutung, Umschriften, vorhandene Schriftvarianten, Strichzahl und Radikalindex direkt an. Die Zahlenlektion zeigt die chinesische Schreibweise, Pinyin, Wade–Giles und den deutschen Zahlenwert. Mit **Anhören** spielst du die Mandarin-Aussprache ab.

In der Chengyu-Lektion kannst du sowohl die Redewendung als auch ihren Alltagsbeispielsatz Wort für Wort lesen. Unter jedem chinesischen Abschnitt stehen die zugehörigen Pinyin- und Wade–Giles-Umschriften sowie die wörtliche deutsche Übersetzung in chinesischer Reihenfolge. Darunter folgt die übertragene Bedeutung beziehungsweise die natürliche deutsche Übersetzung. Die Geschichte oder Belegstelle lässt sich aufklappen. [Birkenbihl zum Dekodieren](https://www.birkenbihl.com/birkenbihl-denkt/abc-listen/sprachen-lernen-leicht-gemacht-gehirn-gerecht-fuer-autodidakten/)

Unter [`/experimente/dekodierung`](http://127.0.0.1:5174/experimente/dekodierung) kannst du dieselben Beispielsätze im Raster, im Lesefluss mit zuschaltbaren Umschriften und im Wortfokus vergleichen. Dort gibt es auch eine schmale Vorschau und drei Vergleichsaufgaben.

Die drei Radikalsortierungen sind an *Von Null Ahnung zu etwas Chinesisch* angelehnt. Der [Radikalkatalog](spacetimedb/src/domains/radicals/domain/catalog.ts) verwendet die Kangxi-Nummerierung. Die beiden alphabetischen Reihenfolgen richten sich nach den Pinyin-Lesungen und deutschen Bedeutungen des App-Katalogs. Die Zahlen werden aufsteigend gezeigt. Der Stand eines Durchgangs gilt für die geöffnete Seite.

Im Menü wählst du die Lektion oder startest eine Lernsession. Mit dem Wahlrad wechselst du die Karte. Auf schmalen Displays sitzt das Rad waagerecht am unteren Bildschirmrand, auf breiten Displays seitlich neben der Karte. Das gewählte Zeichen rastet mittig ein und erscheint groß auf der Karte. Du kannst ziehen, wischen oder die Pfeiltasten verwenden. Mit dem Mausrad wechselst du in einzelnen Rastschritten.

## Sätze lernen

Mit **Diesen Satz lernen** öffnest du die Lernübersicht für den aktuellen Chengyu-Beispielsatz. Hanzi, Pinyin, Wade–Giles und die deutsche Wortglosse stehen untereinander. Während der Satzaufnahme zeigt eine Markierung das aktuelle Wort. Tippe auf eine Wortgruppe, um ihre eigene Aufnahme zu hören. Mit **Startpunkt wählen** legst du fest, ab welchem Wort der ganze Satz abgespielt wird. Markierung und Startpunkt verwenden geschätzte Positionen in der Satzaufnahme. Du kannst im Normaltempo oder mit 0,8× hören.

Markiere verständliche Sätze als **vertraut**. Unter **Passiv hören** wiederholt die App diese Auswahl für den geöffneten Browsertab. Über **Stoppen** in der Kopfzeile lässt sie sich aus jeder Lektion anhalten. Das Chengyu-Situationsquiz ist über das Menü erreichbar.

## Lernsession

Übe alle Karten einer Lektion, einen Bereich mit beiden gewählten Grenzen oder eine feste Anzahl zufällig gezogener Karten. Bei Radikalen gibst du die deutsche Bedeutung ein. Bei Zahlen kannst du mit Ziffern oder dem deutschen Zahlwort antworten. Bei Chengyu wählst du zu einer Alltagssituation aus drei Redewendungen. Nach jeder Antwort siehst du die Lösung und den Stand der bearbeiteten, richtigen und falschen Karten.

Die App spielt synthetisch erzeugte Mandarin-Aussprache als MP3-Dateien ab. Die Clips wurden über OpenRouter mit Gemini 3.8 Flash TTS und der Stimme Kore erzeugt. Radikale mit gleicher Pinyin-Lesung verwenden denselben Clip. Jede Zahl, jede Redewendung und jeder Chengyu-Beispielsatz wird am Stück gesprochen. Für die Wortvorschau wurden die Wortgruppen zusätzlich einzeln eingesprochen. [Radikalaudio](web/public/audio/radicals/ATTRIBUTION.txt) · [Zahlenaudio](web/public/audio/numbers/ATTRIBUTION.txt) · [Chengyu-Audio](web/public/audio/chengyu/ATTRIBUTION.txt) · [Satzaufnahmen](web/public/audio/chengyu/sentences/ATTRIBUTION.txt) · [Wortaufnahmen](web/public/audio/chengyu/words/ATTRIBUTION.txt)

## Lokal starten

Du brauchst [Node.js](https://nodejs.org/) 22.23.4+, 24.22.1+ oder 26.12.1+ sowie die [SpacetimeDB CLI](https://spacetimedb.com/install) 2.16.3.

```sh
npm ci
npm start
```

Öffne [127.0.0.1:5174](http://127.0.0.1:5174/). Der Startbefehl startet SpacetimeDB auf Port 3001, veröffentlicht dort das Modul, erzeugt die Client-Bindings und startet Vite. Der Katalog wird beim Anlegen der Datenbank geladen.

Die Standarddatenbank heißt `chinese-radicals`. Ihr lokales Datenverzeichnis ist `.spacetime/data`. Für einen zweiten Stack verwende eigene Ports und ein separates Datenverzeichnis.

```sh
SPACETIME_DATA_DIR=.spacetime/radicals-preview \
  SPACETIME_DEV_PORT=3002 VITE_PORT=5175 npm start
```

## Entwicklung

Der [Layout-Leitfaden](docs/layout.md) beschreibt die Grenzen zwischen Katalog, SpacetimeDB und Lernansicht.

| Befehl | Zweck |
| --- | --- |
| `npm start` oder `npm run dev` | Lokalen Stack mit Dateiüberwachung starten |
| `npm run generate` | Typisierte Client-Bindings neu erzeugen |
| `npm run check` | TypeScript-Prüfung für beide Workspaces |
| `npm run verify` | Bindings, Build und Modultests prüfen |
| `npm run test:e2e` | Isolierten lokalen Stack und Chromium-Browsertests starten |

Installiere Chromium für Playwright einmalig mit `npx playwright install chromium`. Läuft bereits ein Dev-Stack aus diesem Checkout, verwende für die Browsertests eine separate Kopie.
