# RubiChord – verbindliche Produkt- und Release-Checkliste

Stand: 0.12.0, interne Abspaltung. Keine öffentliche Veröffentlichung.

## Technik
- [x] Eigenständiger, bereinigter Quellstand ohne private Infrastruktur.
- [x] Einheitliche Marke RubiChord, eigene App-Identität, Cache- und Speicherpräfixe.
- [x] KI-/automatisierte Web-/URL-Importe, Server- und Synchronisationsmodule entfernt.
- [x] Drei lokale Einstiege: manuell, Zwischenablage, Datei.
- [x] Akkordfarben-Cover als Standard; eigene Bilder optional.
- [x] Musikalische Module aus v72 übernommen; 17 bisherige lokale Regressionstests laufen.
- [x] Recorder mit lokalem DSP; explizite lokale Audiospeicherung.
- [ ] Recorder-Sprachtranskription: optionales, vollständig offline paketiertes Modell prüfen,
  inklusive Rechte, Dateigröße und Performance; zunächst nur manueller Text.
- [x] Versioniertes lokales Backup inkl. Aufnahmen und Einstellungen; explizite Wiederherstellung.
- [ ] Vollständiger Browser-Rundlauftest für Backup inkl. Audio, iPhone/iPad/Android/Desktop.
- [x] Player per Bluetooth-Pedal (Tastatur-Signale) und Web-MIDI steuerbar; Signale anlernbar, im Backup enthalten.
- [ ] Pedal und MIDI mit echten Geräten testen (Umblätterpedal, Looper, Keyboard; iPhone/iPad/Android/Desktop).
- [ ] Akkorderkennung im Editor und Bildschirmsperre (Wake Lock) mit echten Instrumenten und Geräten testen.
- [ ] MIDI auf iOS/iPadOS: Safari bietet kein Web-MIDI; für eine native App-Store-Version Core MIDI prüfen.
- [x] Songdaten auf IndexedDB migrieren (vollständiger Rückvergleich, Altbestand bis mindestens 0.4.0 unverändert, getrennte Notfall-Arbeitskopien, Mehrfensterschutz); externe Backup-Dateien, atomare Wiederherstellung, Duplikatwahl, Speicherstatus und Erinnerung.
- [ ] Größere Bibliotheken und tatsächlichen Quota-/Speicherausfall auf Zielgeräten testen.
- [ ] Native Dateiauswahl/Teilen (iCloud Drive, Google Drive, OneDrive) auf Zielgeräten prüfen.
- [ ] TXT/ChordPro-/PDF-Export als eigenständige Dateifunktion prüfen.
- [ ] Echte iOS-PWA-Navigation, Offline-Modus, Audio, Mikrofon und App-Updates testen.
- [ ] UX-Prüfung aller übernommenen Funktionen, insbesondere Bibliothek, Jam, Editor, Player und bevorzugte Songs.
- [ ] Sicherheitsaudit des Importers, Schema/Größenlimits, Restore-Abbruch und Speicherausfall testen.

- [x] Songrecherche: lokale und optionale Wikidata-Metadatensuche (CC0), externe DuckDuckGo-Suche ohne Webseitenabruf, vorausgefüllter Einfügedialog und Rückkehrkontext im selben Tab.
- [ ] Wikidata Live-Antworten, CORS, API-Nutzungsbedingungen, Rate-Limits, Datenschutz und Dienstverfügbarkeit auf echten Geräten prüfen; kein SLA.
- [ ] Eigene Top-5-DuckDuckGo-Linkliste nur mit zulässigem, verlässlichem Zugang; aktuell direkter Browser.
- [x] Capacitor-Entwicklungsgerüst mit Browser-Adapter; Webassets-Aufbereitung lokal geprüft.
- [ ] Android/iOS-Builds, Systembrowser, Rückkehr nach Betriebssystem-Prozessabbruch und native Zwischenablage (UIPasteControl/Android), Geräte- und Store-Tests.
- [ ] iOS Share Extension / Android ACTION_SEND (Mit RubiChord teilen).

## Rechte, Datenschutz und Marke
- [x] 20 historische Beispielsongs mit strukturierten Credits und Quellenliste (SONG_LICENSES.md); keine privaten Nutzerdaten.
- [ ] Historische Editionen, Textvarianten, Akkordvereinfachungen und Credits vor Verkauf unabhängig abschließend prüfen.
- [x] 46 isolierte Sample-Dateien gegen vorhandenes Manifest verifiziert; Herkunft und CC-BY-Hinweise erhalten.
- [ ] Originalquellen, genaue Urheberangaben, sämtliche Sample-/Code-/Icon-Lizenzen
  und kommerzielle Weiterverbreitungsrechte separat prüfen; unklare Assets ersetzen.
- [ ] DPMA-Markenstatus und Freigabe RubiChord, Domain und App-Store-Namenskonflikte prüfen.
- [ ] Mikrofon im Editor (nur Auswertung auf dem Gerät, keine Aufnahme) in Datenschutzinformationen und Store-Angaben aufnehmen.
- [ ] MIDI-Zugriff in Datenschutzinformationen und Store-Angaben aufnehmen (nur nach Zustimmung, Verarbeitung ausschließlich lokal).
- [ ] Datenschutz-, Impressums- und Nutzungsbedingungen mit echten Anbieterangaben fertigstellen.
- [ ] Juristische Schlussprüfung, Verbraucherinformationen und Rechtehinweise vor Release.

## Vertrieb
- [ ] Geschäftsmodell und Preisstrategie.
- [ ] Native Verpackung, Apple-/Android-Richtlinien und Store-Tests.
- [ ] Hosting und App-Update-Konzept entscheiden, keine automatische Veröffentlichung.
- [x] Einführung beim ersten Start und kontextbezogene Hilfe in der App, offline und ohne Nutzungsdaten.
- [ ] Einführung mit 3 bis 5 Personen testen, die die App nicht kennen.
- [ ] Produktwebsite, Marketing, Support und Fehlerkanal.
- [ ] Release-Freigabe durch den Projektinhaber.

## Offene Risiken
Browser-Speicher kann verloren gehen; lokale Backups regelmäßig extern sichern.
Keine automatische Geräte-Synchronisation. Browser-/Plattformtests und Lizenzfreigabe ausstehend.
Die Recorder-Transkription ist bewusst nicht enthalten, da das Vorgängermodul externe Modelle lud.
