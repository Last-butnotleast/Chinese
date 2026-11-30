# Chinese

Deutschsprachige Lernkarten für die 214 Kangxi-Radikale. Du kannst dieselben Karten in drei Reihenfolgen durchgehen: nach deutscher Bedeutung, nach Pinyin oder klassisch nach Strichzahl. Jede Karte zeigt zuerst das Schriftzeichen. Mit **Anhören** spielst du die Mandarin-Aussprache ab. Beim Aufdecken siehst du die Bedeutung, die Umschriften, gegebenenfalls Schriftvarianten sowie die Strichzahl und den Radikalindex.

Die drei Lernreihenfolgen sind an *Von Null Ahnung zu etwas Chinesisch* angelehnt. Der [Radikalkatalog](spacetimedb/src/domains/radicals/domain/catalog.ts) verwendet die Kangxi-Nummerierung. Die beiden alphabetischen Reihenfolgen richten sich nach den Pinyin-Lesungen und deutschen Bedeutungen des App-Katalogs. Der Stand eines Durchgangs gilt für die geöffnete Seite.

## Lernsession

Wähle die Reihenfolge und übe alle Karten, einen Bereich von der ersten bis zur letzten gewählten Position oder eine feste Anzahl zufällig gezogener Karten. In der Session gibst du die deutsche Bedeutung ein. Nach jeder Antwort siehst du die Lösung und den Stand der bearbeiteten, richtigen und falschen Karten.

Die App spielt synthetisch erzeugte Mandarin-Aussprache als MP3-Dateien ab. Die Clips wurden über OpenRouter mit Gemini 3.8 Flash TTS und der Stimme Kore erzeugt. Karten mit gleicher Pinyin-Lesung verwenden denselben Clip. [Audioquelle](web/public/audio/radicals/ATTRIBUTION.txt)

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
