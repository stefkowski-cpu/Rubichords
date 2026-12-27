# RubiChord: native Entwicklungsvorbereitung (Kategorie C)

Das Web-Frontend bleibt die gemeinsame Codebasis. `researchOpenBrowser()`
verwendet bei einer nativen Capacitor-Installation das registrierte Browser-Plugin;
im Web wird ein separater Browser-Tab geöffnet. Der Einfügedialog ist schon
dahinter vorbereitet. Kein Zugriff auf den Browserinhalt. Das Plugin nutzt
SFSafariViewController (iOS) beziehungsweise AndroidX Custom Tabs (Android).

Die Konfiguration ist ein **Entwicklungsgerüst**, keine signierte App.
`de.rubichord.dev` ist eine vorläufige Entwicklungs-ID, nicht die endgültige
Store-ID. Vor einem Release verbindliche App-ID, Marken-/Anbieterangaben,
Plugin-Versionen und Plattformanforderungen bestätigen.

1. Im Ordner `native/` mit passendem Node, Android Studio bzw. macOS/Xcode:
   `npm install` (Lockfile nach erfolgreicher Installation prüfen und einchecken).
2. `npm run android` bzw. auf macOS `npm run ios` einmalig, anschließend
   `npm run sync`. Android Studio bzw. Xcode mit `npx cap open android`
   / `npx cap open ios` öffnen. Keine Store-Veröffentlichung.
3. Auf echten Geräten testen: Systembrowser, Rückkehr, native Zwischenablage,
   Offline, Datenhaltung, Backups, Mikrofon, Audio, Pedale/MIDI.
   Der aktuelle JS-Einfügebutton verwendet die bestehende Clipboard API.
   Falls WebView-Berechtigungen einschränken, nativen iOS UIPasteControl und
   Android-Clipboard-Adapter nur nach ausdrücklichem Tippen ergänzen; System-Paste
   im Textfeld ist bereits vorhanden.
4. App-Daten im nativen WebView liegen getrennt von Safari/Chrome-PWA-Daten.
   Bestehende Bibliotheken über reguläres Backup übertragen, keine automatische
   Migration zwischen Browser und Store-App.
5. Share Extension (iOS) / ACTION_SEND (Android), OS-Aufräumen nach einem
   Prozessabbruch, Berechtigungsdialoge und finales Signing gesondert testen.

Offizielle Dokumentation: https://capacitorjs.com/docs/v8/getting-started
und https://capacitorjs.com/docs/apis/browser

Die Webasset-Kopie wurde lokal getestet; native Abhängigkeiten und Build-SDKs
wurden in dieser Umgebung nicht installiert, iOS/Android-Binaries nicht erzeugt.
