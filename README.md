# NULLRADIX

Das Portfolio von Tristan unter [nullradix.de](https://nullradix.de). Die Startseite besteht aus einem einzigen Schwarm von Partikeln, der sich in das verwandelt, was man öffnet: Am Anfang bildet er eine Null, bei den Projekten eine Wählscheibe, bei den Skills ein Netz und beim Werdegang einen Fluss. Alles, was man liest oder anklickt, ist echtes HTML darüber. Es gibt kein Video, kein UI-Framework und nichts zu scrollen.

## Bedienung

Bei den Projekten dreht man die Null mit der Maus, dem Finger, dem Mausrad oder den Pfeiltasten. In den anderen Bereichen gehen Pfeiltasten und Mausrad durch die Einträge, beim Werdegang reicht es auch, mit der Maus auf eine Station oder ihren Arm zu zeigen. Esc geht einen Schritt zurück. Wer einfach lostippt, bekommt sein Wort aus Partikeln, auf dem Handy nach einem Tipp in die Null.

Jeder Bereich, jedes Projekt und jede Station hat eine eigene Adresse, etwa `/#skills`, `/#noose` oder `/#4sellers`.

## Lokal starten

Du brauchst Node 22 (siehe `.nvmrc`).

```bash
npm install
npx vite --host 127.0.0.1    # http://127.0.0.1:5173
npm test                     # node --test
npm run build                # nach dist/
```

## Inhalte ändern

Alle Texte stehen in [`src/data/content.js`](src/data/content.js), nur die Zeile auf der Startseite steht in `index.html`. Halte sie kurz, ein Satz je Eintrag reicht.

Ein neues Projekt braucht nur einen Eintrag dort. Seine Partikel formen dann die Anfangsbuchstaben des Namens. Eine eigene Form bekommt es, wenn du sie in `src/zero/shapes.js` unter `SHAPES` beschreibst und dem Projekt in `OF_PROJECT` zuordnest.

Welcher Skill im Netz wohin führt, liest die Seite aus den `tech`-Listen der Projekte und Stationen. Schreibt eine Liste denselben Skill anders, gehört die Schreibweise in die Tabelle `ALSO` in `src/zero/links.js`.

## Aufbau

`src/main.js` liest die Adresse, zeigt den passenden Bereich und gibt dessen Szene an das Partikelfeld weiter. Jede Datei in `src/zero/scenes/` ist eine Szene und beantwortet in `fill` für jedes Bild nur eine Frage: Wo gehört jedes Partikel gerade hin? Den Weg dorthin, den Druck des Zeigers und das Zeichnen mit WebGL2 übernimmt `src/zero/field.js`. Auf langsamen Geräten verkleinert es den Schwarm von selbst.

Die Rechnungen ohne Browser liegen getrennt davon und haben Tests: die Geometrie der Null in `dial.js`, die Formen in `shapes.js`, der Fluss in `river.js`, die Verbindungen der Skills in `links.js` und das HTML der Bereiche in `markup.js`.

Impressum, Datenschutz und die 404-Seite sind eigene HTML-Dateien. Auf dem Weg dorthin schreibt der Schwarm den Namen der nächsten Seite, die ihn als Überschrift übernimmt. Von der 404-Seite nimmt er die Null in der Mitte mit zurück auf die Startseite. Das regeln `src/modules/passage.js`, `src/legal.js` und `src/notfound.js`.

Die Startseite zeigt ihre Bewegung allen, auch wenn im System „Bewegung reduzieren“ eingeschaltet ist.

## Deploy

Die Seite läuft als Container. `.github/workflows/image.yml` baut das Image, `.github/workflows/deploy.yml` rollt einen Commit aus oder zurück. `deploy/nginx.conf` liefert unbekannte Pfade mit der eigenen 404-Seite aus und lässt Browser das HTML bei jedem Aufruf neu prüfen, damit nach einem Deploy niemand die alte Version behält. Details zum Server stehen im Betriebshandbuch.
