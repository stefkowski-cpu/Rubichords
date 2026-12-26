# RubiChord · 0.2.0 (interne Entwicklungsversion)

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
keine Benutzerkonten, keine Cloud, keine Online-Metadaten oder Cover-Abfragen.
Die bisherige externe Sprachmodell-Abhängigkeit ist entfernt; Recordertexte werden
manuell ergänzt. Die Oberfläche nutzt Systemschriften.

## Daten
Songs, Ordner, Griffe, Farben und Einstellungen verwenden ausschließlich
RubiChord-eigene localStorage-Schlüssel. Audioaufnahmen werden explizit in IndexedDB
gespeichert. Backup-Dateien des Typs rubichord-backup, Version 1, enthalten
diese lokalen Daten und gespeicherten Audioaufnahmen. Wiederherstellung ersetzt nach
Bestätigung den lokalen RubiChord-Bestand; die Vorgänger-App wird nicht verändert.
Beim Löschen von Browserdaten können Daten verloren gehen. Größere Bibliotheken
benötigen einen späteren Ausbau der Song-Datenbank auf IndexedDB.
Die PWA verwendet einen eigenen Cache und relative App-Identität; keine automatische
Datenübernahme aus anderen Apps.

## Tests
`for t in tests/*.test.js; do node "$t" || exit 1; done`
Die Tests verwenden neutrale, eigene Testtexte und isolierte Akkorde.

## Versionen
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
