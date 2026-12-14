# Glimmertief

**[🇬🇧 English instructions → README.md](README.md)**

Ein düsteres, atmosphärisches 2D-Action-Jump'n'Run im Metroidvania-Stil, gebaut als Desktop-App für Windows. Du spielst **Funke**, die letzte wandernde Glut. Deine Reise führt durch zwölf unterirdische Reiche, um das erloschene **Urlicht** neu zu entzünden.

## Was drin ist

- **12 Gebiete mit 240 Räumen:** Aschenhain, Uhrwerkgießerei, Sternenarchiv, Glasblütengarten, Spiegelsee, Frostgewölbe, Versunkene Dünen, Herz der Tiefe, Wolkenhöhen, Nebelmoor, Obsidianfeste und Echolabyrinth. Jedes hat eigenen Look, eigene Partikel, Gegner und Musik.
- **40 Bosse:** 8 auf dem Hauptweg, darunter der Endboss der Geschichte, und 32 optionale. Der schwerste ist ein geheimer Boss im Echolabyrinth.
- **4 Bewegungsfähigkeiten, die neue Wege öffnen:** Glutsprint, Rankengriff (Wandsprung), Aschenschwinge (Doppelsprung) und Lichtschlag.
- **24 Talismane:** Du setzt sie an Rastschreinen in eine begrenzte Zahl von Fassungen ein.
- **Händlerin und Kartografin:** Mit Glimmer kaufst du Talismane, Glutsplitter und Fassungen. Die Karte jedes Gebiets musst du erst kaufen, bevor sie auf dem Kartenbildschirm erscheint.
- **Herzglut:** 3 gesammelte Glutsplitter ergeben mehr Gesundheit.
- **Schwierigkeitsgrade:** Leicht, Normal und Hardcore. Bei Hardcore hast du ein Leben, und der Spielstand wird beim Tod gelöscht.
- **Echohalle:** Kämpfe erneut gegen jeden besiegten Boss und jage Bestzeiten, oder bestreite den Echo-Marathon gegen alle 40 Bosse hintereinander.
- **Kreaturenbuch:** Jeder Gegner und jeder Boss bekommt einen Eintrag mit Bild, Beschreibung und Zahl der Besiegten. Nach 10 Siegen über eine Gegnerart wird ein Kampftipp freigeschaltet.
- **Handgezeichneter Look:** Tusche-Konturen, Feder-Schraffuren, Papierstruktur und von Hand gestaltete Requisiten wie Laternen, Statuen, Bücherregale, Zahnräder und Knochen.
- **Eigene Musik:** Lege MP3-Dateien in `src/music/`, dann spielt das Spiel sie mit weichen Übergängen ab. Fertige Suno-Prompts für jedes Gebiet stehen in [`src/music/README.md`](src/music/README.md). Ohne Dateien läuft die eingebaute Musik.
- **Spielstände:** 3 Speicherplätze, jeder einzeln löschbar.
- **Geschichte:** Ein animierter Prolog und ein filmisches Ending mit 3D-Kameraflug durch alle Reiche.
- **Anpassbarer Startbildschirm:** Du wählst das Hintergrund-Gebiet und die Farbe deines Funken.
- **Sprachen:** Deutsch und Englisch, jederzeit umschaltbar.
- **Steuerung:** Volle Controller-Unterstützung mit Vibration, dazu Tastatur.
- **Grafik bis 4K:** Alles wird in der vollen Auflösung deines Bildschirms gezeichnet, bis 3840×2160. Felsen haben weiche, organische Formen, es gibt Tiefenunschärfe, Lichtstrahlen und unscharfe Vordergrund-Silhouetten. In den Einstellungen wählst du die Qualität: Niedrig, Mittel oder Hoch.
- **Neue Spielfigur:** Funke trägt eine Kapuze mit Glut an der Spitze und einen Umhang und Schal mit Stoff-Physik. Dazu kommen Laufanimation, sichtbare Glutklinge und ein pulsierender Glutkern.
- **Frei belegbare Steuerung:** Unter Einstellungen → Tastenbelegung legst du jede Aktion auf zwei Tasten und einen Controller-Knopf.
- **Fähigkeiten zum Freischalten:** Du startest ohne Sprint, Wandsprung, Doppelsprung und Lichtschlag. Jede Fähigkeit erhältst du von einem Wächter, mit eigener Freischalt-Sequenz. Im Pausenmenü unter „Fähigkeiten“ siehst du, was noch fehlt und wo du es findest.
- **Sound:** Musik und Soundeffekte werden live synthetisiert, es braucht also keine Audiodateien.

## Was du installieren musst

Du brauchst nur eines: **Node.js** (LTS-Version, 18 oder neuer).

1. Lade es von **https://nodejs.org** herunter und nimm den Button „LTS“.
2. Starte den Installer und lass alle Standard-Optionen aktiviert.
3. Starte den PC neu oder öffne zumindest ein neues Eingabefenster.

Git ist optional. Du kannst das Repository auch als ZIP herunterladen („Code“ → „Download ZIP“) und entpacken.

## Sofort spielen (ohne Build)

Doppelklick auf **`start.bat`**.

Beim ersten Start werden die Abhängigkeiten installiert, das dauert ein paar Minuten. Danach öffnet sich das Spiel direkt.

## Eine echte .exe bauen

Doppelklick auf **`build.bat`**. Wenn der Build fertig ist, öffnet sich der Ordner `dist` mit diesen Dateien:

| Datei | Was es ist |
|---|---|
| `Glimmertief Setup 1.0.0.exe` | Installer, legt Verknüpfungen auf dem Desktop und im Startmenü an |
| `Glimmertief-Portable.exe` | Einzelne Datei, läuft ohne Installation, zum Beispiel vom USB-Stick |

Du kannst beide Dateien weitergeben. Wer sie bekommt, braucht kein Node.js.

### Von Hand bauen (Eingabeaufforderung)

```bat
npm install
npm start          :: im Entwicklungsmodus spielen
npm run build      :: Installer + Portable-exe nach dist\ bauen
```

## Steuerung

| Aktion | Tastatur | Controller |
|---|---|---|
| Bewegen | Pfeiltasten / WASD | Linker Stick / Steuerkreuz |
| Springen (halten = höher) | Leertaste / Z | A |
| Schlagen (+ ▲/▼ zum Zielen) | X / J | X |
| Glutsprint | C / Shift | B / RB / RT |
| Lichtschlag | V | Y |
| Heilen (halten, kostet Glut) | F | LB / LT |
| Rasten / Lesen / Reden | ▲ | Stick nach oben |
| Karte | M / Tab | Select / View |
| Pause | Esc / P | Start / Menu |
| Vollbild | F11 / Alt+Enter | |

## Tipps

- **Rastschreine:** Rasten speichert das Spiel, füllt deine Gesundheit auf und lässt dich Talismane wechseln.
- **Glut:** Treffer auf Gegner füllen die Glut-Kugel. Du gibst sie für Heilen oder den Lichtschlag aus.
- **Schlag nach unten:** Ein Schlag nach unten auf einen Gegner lässt dich abprallen.
- **Karten:** Die Kartografin **Mira** verkauft die Karte jedes Gebiets. Ohne den Talisman *Kartenkompass* siehst du deine eigene Position darauf nicht.
- **Hindernisse:** Rissiges Gestein, glatte Schächte, breite Abgründe und Dornenranken brauchen jeweils eine bestimmte Fähigkeit. Siegel verlangen eine bestimmte Anzahl Glutkerne.

## Projektaufbau

```
main.js / preload.js   Electron-Desktop-Hülle
build.bat / start.bat  Ein-Klick-Build und -Start für Windows
build/icon.png         App-Symbol
src/index.html         Spielseite
src/js/                Spielcode (Welt, Grafik, Figuren, Bosse, Menüs, Klang, Eingabe, Übersetzungen)
```

## Probleme

**„self-signed certificate in certificate chain“ bei `npm install`**
Dein Netzwerk (Schule, Firma oder ein Antivirenprogramm) prüft verschlüsselte Verbindungen mit einem eigenen Zertifikat, und Node.js lehnt den Download von Electron ab. Baue das Spiel in einem anderen Netz, zum Beispiel zu Hause oder über einen Handy-Hotspot. Die fertige `.exe` braucht danach kein Internet mehr.

**„EPERM: operation not permitted“**
Lösche den Ordner `node_modules` von Hand und starte `build.bat` erneut. Hilft das nicht, verschiebe das Projekt aus „Downloads“ in einen einfachen Ordner wie `C:\Spiele\Glimmerdeep`.

**Das Spiel ruckelt**
Stelle in den Einstellungen die Grafikqualität auf „Mittel“ oder „Niedrig“.

## Spielstände

Spielstände und Einstellungen liegen im App-eigenen Speicher unter `%APPDATA%\Glimmertief`. Einzelne Spielstände löschst du im Speicherplatz-Menü mit Entf oder der Y-Taste.
