# RubiChord · 0.12.0 (interne Entwicklungsversion)

Ein eigenständiges Local-first-Musikwerkzeug für eigene oder berechtigt bereitgestellte Songtexte und Akkorde.

## Starten
Im Projektordner einen lokalen Webserver starten, z. B. `python -m http.server 8080`,
und http://localhost:8080 öffnen. Für Mikrofon und PWA außerhalb von localhost
ist ein sicherer HTTPS-Kontext erforderlich. Keine externe Veröffentlichung eingerichtet.

## Funktionsumfang
Songkatalog, Akkordfarben-Cover, manuelle Eingabe, Zwischenablageimport,
TXT/ChordPro/JSON-Import mit bearbeitbarer Vorschau, Songeditor, Transposition,
Gitarren- und Klaviergriffe, Jam Board, Chord Player, Teleprompter, lokale
Akkordanalyse im Recorder und explizites Speichern von Audioaufnahmen.

Weiter, Zurück und Start/Pause im Player lassen sich ohne Hände auslösen: per
Bluetooth-Umblätterpedal im Tastatur-Modus oder per MIDI (Looper, Pedal,
Keyboard-Taste). Andere Signale werden unter Einstellungen → „Pedal & Fernbedienung“
angelernt und getestet. MIDI nutzt die Web-MIDI-API des Browsers und fehlt in Safari.

Keine KI- oder Webseitenimporte, kein Server-Backend, keine Gerätefreigabe,
keine Benutzerkonten, keine Cloud, keine automatischen Songseiten- oder Cover-Abfragen. Optionale Online-Metadaten aus Wikidata (CC0) und bewusste externe DuckDuckGo-Recherche; keine Übertragung kopierter Inhalte.
Die bisherige externe Sprachmodell-Abhängigkeit ist entfernt; Recordertexte werden
manuell ergänzt. Die Oberfläche nutzt Systemschriften.

## Daten
Songs, Ordner, Griffe, Farben, Einstellungen und gespeichertes Audio liegen
in der RubiChord-eigenen IndexedDB. Beim ersten Start werden vorhandene
RubiChord-localStorage-Daten nach vollständigem Rückvergleich migriert (Song-, Ordner-, Griff- und Bildanzahl sowie sämtliche gespeicherten Werte). Der Altbestand bleibt bis mindestens Version 0.4.0 unverändert erhalten und wird separat als migriert markiert. Bei Abbruch wird die Migration vollständig neu versucht. Andere
Apps bleiben unverändert. Änderungen werden automatisch gespeichert; bei
Speicherfehlern erscheint ein Warnhinweis mit Notfall-Export. Im Notfallmodus wird mit dem letzten lesbaren Bestand weitergearbeitet; jeder Tab führt eine getrennte Arbeitskopie. Bei voller localStorage-Quote bleiben Änderungen nur im Arbeitsspeicher, bis sie extern exportiert werden. Arbeitskopien können bewusst in die Hauptbibliothek importiert werden, nicht automatisch. Audioänderungen sind im Notfallmodus gesperrt. Vor dem Update alte App-Fenster schließen.

Einstellungen → Speicher & Backup zeigt Bibliotheksgröße, Aufnahmen,
Speicherschutz und Backup-Erinnerung. Vollbackups (.rubichord, Format 2)
enthalten die Bibliothek, eigene Griffe, Einstellungen und optional Audio.
Nach dem Vorbereiten kann die Datei über Systemdialog, Teilen oder Download
extern abgelegt werden (z. B. Dateien-App, iCloud Drive oder eigener Cloudanbieter).
Keine automatische Synchronisation und keine RubiChord-Cloud.
Einzelne Songs lassen sich als .rubisong exportieren; ältere JSON-Dateien
und Format-1-Backups bleiben importierbar. Wiederherstellung erfolgt
transaktional, mit Vorschau der Anzahl und Auswahl Zusammenführen/Ersetzen.
Doppelte Song-IDs: behalten, ersetzen oder Kopie. Ohne enthaltenes Audio
bleiben vorhandene Aufnahmen erhalten. Beim Zusammenführen bleiben lokale
Einstellungen erhalten. Audio über 120 MB separat sichern; Backup max. 180 MB.
Browserdaten können trotz Speicherschutz gelöscht werden: extern sichern.
Die PWA verwendet einen eigenen Cache und relative App-Identität.

## Tests
`for t in tests/*.test.js; do node "$t" || exit 1; done`
Die Tests verwenden neutrale, eigene Testtexte und isolierte Akkorde.

## Versionen
- **0.5.0** – Klangdauer in der Wiedergabe: vom kurzen Anschlag bis „Bis zum nächsten
  Akkord“, wahlweise in Schlägen und Takten oder in Sekunden.
- **0.4.0** – Neue Startseite: letzter Song groß, darunter alle Songs als Stapel mit
  ihren ersten vier Akkorden; Sortierung als Auswahl, „Kann ich“ als Filter, Wechsel
  zwischen Akkordfarben und eigenen Bildern als Icon (entspricht SongChord v74).
- **0.3.0** – IndexedDB-Bibliothek, Speicherstatus, externe Backups, atomarer Restore, einzelne Songdateien und Erinnerungen.
- **0.2.0** – Player per Pedal, Fernbedienung und MIDI steuern, mit Anlernen
  (entspricht SongChord v73). Angelernte Signale sind im Backup enthalten.
- **0.1.0** – Eigenständige Local-first-Edition.

## Herkunft und Rechte
Abgespalten vom geprüften Quellstand v72, Commit
`0d2bab6c696b1fdeddfc23106042865476d8a2aa`, ohne dessen Git-Historie.
Die 46 vorhandenen isolierten Instrumentaufnahmen wurden gegen das mitgelieferte
Manifest geprüft. Quellen und Lizenzhinweise: [audio/ATTRIBUTION.md](audio/ATTRIBUTION.md).
Kommerzielle Weiterverbreitung sämtlicher Assets ist vor dem Release abschließend
zu verifizieren. Kein öffentliches Release. [Checkliste](COMMERCIAL_CHECKLIST.md)
und [rechtliche Entwürfe](LEGAL.md).


### 0.6.0 – Starter-Katalog, Ordner und Credits
Songs können in beliebig vielen Ordnern oder ohne Ordner abgelegt werden. Eigene wird einmalig leer eingerichtet und kann umbenannt oder entfernt werden. Neue Songs werden dort zugeordnet, sofern der Ordner existiert. Das Löschen eines Ordners löscht keine Songs. Alte Einzelordner bleiben kompatibel. Strukturierte optionale Credits (inklusive ChordPro-Metadaten).
20 historische Beispielvorlagen bei frischer Einrichtung, in vier Ordnern, Quellen in SONG_LICENSES.md. Bestehende Bibliotheken bleiben erhalten; fehlende Vorlagen können bewusst über Einstellungen ergänzt werden. Vorlagen-Credits sind schreibgeschützt, Editieren erzeugt eine eigene Kopie.

### 0.7.0 – Einführung, Hilfe und Credits-Blatt
Beim allerersten Start bietet RubiChord einmalig eine kurze Einführung an (Instrument wählen, dann neun Schritte an der echten Oberfläche). Sie lässt sich jederzeit beenden und über Fragezeichen, Hauptmenü oder Einstellungen wieder starten. Jede Seite hat oben ein Fragezeichen mit der passenden Hilfe, einzelne Funktionen ein eigenes; diese lassen sich in den Einstellungen ausblenden. Texte und Ablauf liegen in `help.js`, alles funktioniert offline und ohne Nutzungsdaten. Bestehende Bibliotheken und wiederhergestellte Backups bekommen kein Willkommen.
Credits öffnen als Blatt zum Lesen und werden erst auf Wunsch bearbeitet (entspricht SongChord v77). Die Backup-Erinnerung zählt nur eigene Songs, nicht die Vorlagen.

### 0.8.0 – Ein Weg für alle Dateien
„Datei öffnen“ ist der einzige Weg für Dateien, unter „Neuer Song“ und unter „Sichern und laden“. Die App erkennt selbst Text, ChordPro, Songdatei, Songbook-Export und RubiChord-Backup (mit Auswahl Zusammenführen oder Ersetzen). Alles wird vorher geprüft; bei einem Fehler bleibt die Bibliothek unverändert. Gibt es Songs schon in anderer Fassung, wird einmal für die ganze Datei gefragt, gleiche Songs werden übersprungen. Danach erscheint eine Zusammenfassung. Unter „Speicher & Backup“ steht Sichern und Laden jetzt oben; die Audio-Auswahl erscheint nur, wenn es Aufnahmen gibt. Entspricht SongChord v78.

### 0.8.1 – Speicherschutz verständlich
„Auf diesem Gerät“ sagt in einem Satz, ob der Browser die Songs bei knappem Platz löschen darf. Der Knopf „Songs davor schützen“ erscheint nur, solange der Schutz fehlt. Speichergrößen sind in lesbaren Einheiten angegeben.

### 0.9.0 – Griffe vor der Auswahl ansehen
In „Kann ich“ lassen sich die Griffe vor der Auswahl ansehen: „Griffe zeigen“ macht aus den Akkorden Kacheln mit Griffbild (wird gemerkt), sonst erscheint der Griff beim Darüberfahren mit der Maus oder beim Halten mit dem Finger. Ein Tipp oder Klick wählt weiterhin sofort aus. Gezeigt wird Gitarre oder Klavier wie im Editor, umschaltbar direkt über den Kacheln. Entspricht SongChord v79.

### 0.11.1 – Akkorde überall gleich editieren
- **Ein Akkord-Editor von überall:** Songseite und Vorschau: Akkord antippen. Player: Akkord gedrückt halten, Rechtsklick oder das große Akkordfeld mit dem Stift antippen (Blatt, Bühne, Akkordspur). „Fertig“ und „Abbrechen“ führen an dieselbe Stelle zurück. Im Auftritt gesperrt.
- **Länge direkt am Akkord:** steht im Editor immer beim gewählten Akkord, mit Plus und Minus. Wer sie ändert, schaltet die Akkordlängen für diesen Song ein.
- **Editieren überall erreichbar:** auch im Songmenü, in der Vorschau und in den Player-Einstellungen, überall mit demselben Wort.
- **Kleine Displays:** niedrigere Akkordleiste, damit der gewählte Akkord sichtbar bleibt. Hinweise erscheinen beim Editieren oben.

### 0.11.0 – Akkordlängen, Taktleiste und Metronom
- **Akkordlängen (Schalter pro Song, anfangs aus):** Jeder Akkord kann eine eigene Länge bekommen: ½, 1, 2 oder 4 Takte oder einzelne Schläge. Gespeichert werden nur Abweichungen (`len`, `newBar`, `wait` am Akkord, `meter` am Abschnitt, `chordLengths` am Song). Ausgeschaltet läuft alles wie bisher, die Werte bleiben erhalten.
- **Editor:** Knopf „Länge“ mit „Danach neuer Takt“, „Hier warten“ und Übertragen auf gleiche Abschnitte. Hinweise bei unvollständigen Takten und Zeilen ohne Akkord. Taktart pro Abschnitt.
- **Mittippen:** Der Song läuft mit Klick, jeder Tipp (auch Pedal oder Leertaste) holt den nächsten Akkord und speichert die Länge. Rückgängig möglich.
- **Eine Uhr für alles:** Ton, Text, Taktleiste und Metronom laufen auf demselben Schlag, ohne Verzug über den Song. Mit Akkordlängen folgt auch „Nur Text“ den Akkorden.
- **Taktleiste:** vier Takte des Abschnitts mit Schlägen, antippbar. Taktstriche im Text zuschaltbar.
- **Metronom:** Klick, Holzblock, Rimshot, Shaker, Triangel, Schlagzeug oder stumm, eigene Lautstärke, 0 bis 2 Takte Einzählen. Alle Klänge werden im Gerät erzeugt.
- **Taktarten:** zusätzlich 12/8, 5/4 (3 + 2) und 7/8 (2 + 2 + 3).

### 0.10.3 – Korrekturen aus der Prüfung vom 27.12.2026
- **Dateien und Backup:** Vergleich berücksichtigt Taktart, Zwischenzeilen, Credits, Griffe und Bild. „Ersetzen“ ersetzt ganz. Mitgebrachte Setlists zeigen nach dem Kopieren auf die Kopie, auch beim Zusammenführen eines Backups.
- **Vorlagen:** Tonart und Kapo sind Spieleinstellungen, eine umgestimmte Vorlage bleibt nach der Wiederherstellung geschützt. 2/4-Vorlagen laufen im 2/4-Takt. Abbrechen verwirft die gerade angelegte Kopie.
- **Notfallkopien:** Nach dem bewussten Wechsel zur Hauptbibliothek öffnen sich alte Arbeitskopien nicht mehr von selbst, bleiben aber sicherbar.
- **Recorder, Bedienung:** wie SongChord v83 (Mikrofonstart, Entwürfe, Rückgängig, Tempo, Tastatur, Dialoge, schmale Displays, Credits auf dem Ausdruck).

### 0.10.2 – Wischen für Setlists und am Computer, Kapodaster im Editor
- **Kapodaster im Editor:** eigene Kachel neben der Tonart, solange Gitarrengriffe gezeigt werden. Die Tonart ist auch hier die klingende.
- **Wischen überall:** auch bei den Setlists (Löschen mit Rückgängig, Bearbeiten, Kopieren) und den Einträgen einer Setlist (Entfernen mit Rückgängig, Song bearbeiten; Zurück führt wieder in die Setlist). Am Computer mit gedrückter Maustaste ziehen oder mit zwei Fingern auf dem Trackpad.
- Entspricht SongChord v82.

### 0.10.1 – Neue Farbwelten und Feinarbeit am Player
- **Aktueller Akkord bleibt sichtbar:** Bei „Nur Text“ liegt die Leselinie fast in der Bildmitte statt am oberen Rand, mit Ton bleibt die Zeile davor länger stehen. Am Songende läuft der Schlussakkord nicht mehr aus dem Bild.
- **Instrument wechseln** geht in den Wiedergabe-Einstellungen auch bei „Nur Text“.
- **Fünf Farbwelten** in den Einstellungen: Dunkel, Abend, Warmgrau, Papier und Hell. Sonne/Mond oben wechselt zwischen der zuletzt gewählten hellen und dunklen.
- **Kapodaster** erscheint nur, wenn Gitarrengriffe gezeigt werden, nicht bei Klavier.
- Entspricht SongChord v81.

### 0.10.0 – Setlists, Bühne und Akkorde einspielen
- **Setlists** neben den Songs: Songs der Reihe nach antippen, Reihenfolge durch Ziehen oder mit Pfeilen ändern, Pausen, Notiz und Tonart nur für diesen Auftritt, freiwillig Datum und Uhrzeit. Am Auftrittstag steht die Setlist oben auf der Startseite. Eine Setlist verweist auf Songs und kopiert sie nicht.
- **Bühne:** Plan der ganzen Setlist, Player mit „2 von 6“ und dem nächsten Song, danach ein Übergang mit dem nächsten Titel und seinen Akkorden. Weiter per Tipp oder Pedal, nichts startet von selbst. Der Stand bleibt 12 Stunden erhalten, falls die App neu lädt.
- **Bildschirm bleibt an** auf der Bühne, im Player, im Jam Board und im Recorder, soweit das Gerät es erlaubt (Wake Lock). Der Bühnenplan zeigt, ob es klappt.
- **Tonart und Kapodaster** in den Wiedergabe-Einstellungen, im Player und auf der Songseite. Die Tonart ist immer die klingende; mit Kapo stehen die Griffe hinter dem Bund im Text und der Ton passt dazu. Klavier zeigt die klingenden Akkorde. Auf der Bühne gilt beides nur für diesen Auftritt. Neues Songfeld `capo` (0–11).
- **Wischen in der Songliste** (Touch): nach links Papierkorb mit sofortigem Löschen und 6 Sekunden „Rückgängig“, nach rechts Bearbeiten und Setlist.
- **Akkorde einspielen:** Im Editor hört „Spielen“ über das Mikrofon zu und setzt den erkannten Akkord ans gewählte Wort; ähnliche Akkorde stehen zur Korrektur daneben. Auswertung nur auf dem Gerät, keine Aufnahme.
- Setlists sind im Backup enthalten. Entspricht SongChord v80.


### 0.12.0 – Songrecherche und direkter Einstieg in die Importvorschau
- Lokale Songvorschläge plus optionale, debounced Wikidata-Metadatensuche (nur Titel und Interpret, keine Cover, kein Songmaterial). Die direkte Eingabe bleibt immer möglich.
- Quellen suchen öffnet DuckDuckGo in einem Browser-Tab; im vorbereiteten Dialog stehen Titel, Interpret, Einfügen und Weitersuchen. Nur nach Nutzertipp wird die Zwischenablage gelesen. Kein automatischer Webseitenabruf.
- Recherchekontext überlebt Neuladen im selben Tab (sessionStorage, 24 Stunden), nicht garantiert einen vollständigen Verlust der Browsersitzung. Kein leeres Songobjekt bei Abbruch. Mehrfenster-Datenhaltung bleibt unverändert.
- Aktueller Stand der eigenen DDG-Linkliste: nicht implementiert, da kein freigegebener verlässlicher Zugang zur regulären Trefferliste bestätigt ist.
- Native Entwicklungsbasis unter native/ (Capacitor 8, Browser-Plugin); native Builds und Gerätetests offen.
- Wikidata-Daten: https://www.wikidata.org/wiki/Wikidata:Licensing; API-Nutzung: https://foundation.wikimedia.org/wiki/Policy:Wikimedia_Foundation_API_Usage_Guidelines. Live-Dienst und CORS vor Freigabe auf Zielgeräten prüfen; keine SLA.
