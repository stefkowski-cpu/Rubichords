// RubiChord – Hilfe, Fragezeichen und Einfuehrung. Nur in der kommerziellen Edition.
// Alle Texte stehen in HELP_TOPICS und TOUR_STEPS; es werden keine Nutzungsdaten erfasst.
const HELP_SEEN_KEY = 'rubichord_help_seen', HELP_MARKS_KEY = 'rubichord_help_marks';

// Thema: [Titel, [[Kurz, Erklaerung], …]]
const HELP_TOPICS = {
  home: ['Deine Songs', [
    ['Weiterspielen', 'Oben steht der Song, den du zuletzt offen hattest. Der runde Knopf spielt ihn sofort.'],
    ['Song öffnen', 'Tippe auf den Titel. Der Pfeil rechts in der Zeile startet den Song direkt.'],
    ['Wischen', 'Nach links: löschen, mit „Rückgängig“ gleich danach. Nach rechts: bearbeiten oder in eine Setlist aufnehmen. Am Computer: mit gedrückter Maustaste ziehen.'],
    ['Sortieren', 'Hinter „Zuletzt“ stecken auch A–Z, Interpret und Ordner.'],
    ['Kann ich', 'Zeigt nur Songs mit Akkorden, die du ausgewählt hast – oder bewusst die anderen. „Griffe zeigen“ blendet dort die Griffbilder ein.'],
    ['Suchen', 'Findet Titel, Interpreten und Zeilen aus dem Text.'],
    ['Neuer Song', 'Das Plus legt einen eigenen Song an oder importiert einen.']]],
  folders: ['Ordner', [
    ['Mehrere Ordner', 'Ein Song kann in beliebig vielen Ordnern liegen. Er wird dabei nicht kopiert.'],
    ['Zuordnen', 'Öffne beim Song das Menü „…“ und wähle „Ordner zuordnen“.'],
    ['Ordner löschen', 'Entfernt nur den Ordner. Die Songs bleiben erhalten.']]],
  sets: ['Setlists', [
    ['Zusammenstellen', 'Tippe die Songs in der Reihenfolge an, in der du sie spielst.'],
    ['Wischen', 'Nach links nimmt den Eintrag heraus, nach rechts bearbeitest du den Song. Bei den Setlists selbst: löschen, bearbeiten, kopieren.'],
    ['Umordnen', 'Zieh am Griff rechts. Oder tippe auf den Song und nimm die Pfeile.'],
    ['Nur für den Auftritt', 'Notiz und Tonart gelten nur in dieser Setlist. Der Song selbst bleibt gleich.'],
    ['Datum', 'Freiwillig. Am Auftrittstag steht die Setlist oben auf der Startseite.'],
    ['Auf die Bühne', 'Nach jedem Song siehst du groß, was als Nächstes kommt. Ein Tipp oder das Pedal öffnet ihn.'],
    ['Bildschirm', 'Er bleibt auf der Bühne an, wenn dein Gerät es erlaubt. Der Bühnenplan zeigt es dir.']]],
  mic: ['Akkorde einspielen', [
    ['So geht es', 'Tippe auf ein Wort und dann auf „Spielen“. Der Akkord, den du anschlägst, wird dort eingesetzt.'],
    ['Falsch erkannt?', 'Spiel ihn noch einmal oder wähle einen der ähnlichen Akkorde.'],
    ['Weiter', 'Tippe aufs nächste Wort und spiel den nächsten Akkord.'],
    ['Am besten klappt es', 'mit einem Instrument, ruhiger Umgebung und dem Gerät in der Nähe.'],
    ['Privat', 'Der Ton wird nur auf deinem Gerät ausgewertet und nicht aufgenommen.']]],
  add: ['Neuer Song', [
    ['Quellen suchen', 'Tippe Titel oder Interpret ein. Optional liefert Wikidata reine Metadaten; die Websuche öffnet DuckDuckGo im Browser. Nach dem Kopieren zulässiger Inhalte kommst du direkt zu „Song erstellen“ zurück. Titel und Interpret sind schon gesetzt.'],
    ['Selbst schreiben', 'Text eingeben und Akkorde auf die Wörter setzen.'],
    ['Text einfügen', 'Kopierten Text mit Akkorden einfügen. RubiChord erkennt die Akkorde, du prüfst sie danach.'],
    ['Datei öffnen', 'Textdatei, ChordPro, Songdatei oder Backup. RubiChord erkennt selbst, was es ist.'],
    ['Rechte', 'Verwende nur Inhalte, die du nutzen darfst.']]],
  review: ['Import prüfen', [
    ['Zeile ändern', 'Tippe auf eine Zeile, um Text oder Akkorde zu korrigieren.'],
    ['Unsichere Stellen', '„Nächste Stelle“ springt zu Zeilen, bei denen die Erkennung unsicher ist.'],
    ['Tonart', 'Die Ausgangstonart ist die des Originals. Mit der Zieltonart transponierst du gleich beim Speichern.']]],
  song: ['Songseite', [
    ['Abspielen', 'Öffnet den Player mit Ton oder als reinen Textlauf.'],
    ['Einstellungen', 'Die Zeile über „Abspielen“ klappt auf: Instrument, Klangdauer, Tempo und Tonart.'],
    ['Editieren', 'Bei mitgelieferten Songs heißt der Knopf „Kopie bearbeiten“. Die Vorlage bleibt unverändert.'],
    ['Mehr', 'Unter „…“ findest du Credits, Ordner, Duplizieren, Drucken und Export.']]],
  edit: ['Text und Akkorde bearbeiten', [
    ['Akkord setzen', 'Tippe auf ein Wort und wähle unten den Akkord.'],
    ['Verschieben', 'Ziehe einen Akkord an eine andere Stelle.'],
    ['Ändern oder löschen', 'Tippe auf den Akkord. Unten erscheinen Länge, Varianten und Löschen.'],
    ['Von überall', 'Auf der Songseite genügt ein Tipp auf den Akkord. Im Player hältst du ihn gedrückt oder tippst auf das große Akkordfeld.'],
    ['Text schreiben', 'Die Akkorde wandern mit ihrem Wort mit.'],
    ['Vertippt?', 'Der Pfeil oben nimmt Schritte zurück. „Abbrechen“ verwirft alles seit dem Öffnen.']]],
  credits: ['Credits', [
    ['Wozu?', 'Hier hältst du fest, von wem Musik und Text stammen und ob du sie nutzen darfst. Alles ist freiwillig.'],
    ['Rechte', 'Gemeinfrei ist ein Werk in Deutschland in der Regel, wenn alle Urheber seit über 70 Jahren tot sind.'],
    ['Weitere Angaben', 'Bearbeitung, Quelle und Copyright-Hinweis ergänzt du bei Bedarf über das Plus.']]],
  play: ['Player', [
    ['Start und Pause', 'Der große Knopf in der Mitte.'],
    ['Selbst weiterschalten', 'Mit den Pfeilen links und rechts daneben, Akkord für Akkord.'],
    ['Akkord ändern', 'Akkord gedrückt halten oder auf das große Akkordfeld tippen. „Fertig“ bringt dich zurück.'],
    ['Tempo', 'Regler ziehen oder mit Plus und Minus fein einstellen.'],
    ['Tonart und Kapo', 'Hinter dem Regler-Symbol. Mit Kapo siehst du die leichteren Griffe, die Tonart bleibt gleich.'],
    ['Freihändig', 'Ein Bluetooth-Pedal oder eine MIDI-Taste kann „Weiter“ auslösen.'],
    ['Alles Weitere', 'Klang, Ansicht und Griffbild liegen hinter dem Regler-Symbol.']]],
  mode: ['Mit Ton oder nur Text', [
    ['Mit Ton', 'Die Akkorde erklingen im Takt und du siehst, welcher als Nächstes kommt.'],
    ['Nur Text', 'Der Text läuft von selbst, ohne Klang. Gut, wenn du selbst spielst.']]],
  views: ['Drei Ansichten', [
    ['Blatt', 'Der ganze Text mit Akkorden, wie auf Papier.'],
    ['Bühne', 'Groß und aus der Entfernung lesbar.'],
    ['Akkordspur', 'Die kommenden Akkorde als laufende Reihe.']]],
  length: ['Klangdauer', [
    ['Kurz bis lang', 'Links klingt der Akkord nur kurz an, ganz rechts bis zum nächsten Akkord.'],
    ['Takt', 'Die Länge richtet sich nach dem Tempo des Songs.'],
    ['Sek.', 'Die Länge bleibt immer gleich.'],
    ['Gut zu wissen', 'Wann der Akkord wechselt, ändert sich dadurch nicht.']]],
  bars: ['Takt, Akkordlängen und Metronom', [
    ['Taktart', 'Sagt, wie gezählt wird. Die meisten Songs stehen im 4/4.'],
    ['Akkordlängen', 'Jeder Akkord kann eigene Takte bekommen. Öffne den Akkord und stelle unter „Länge“ ein, wie lange er dauert.'],
    ['Mittippen', 'Der Song läuft mit Klick. Tippe, sobald der Akkord wechselt, und die Längen sind gespeichert.'],
    ['Taktleiste', 'Zeigt vier Takte. Der umrandete läuft gerade, die Punkte sind die Schläge.'],
    ['Metronom', 'Klickt im Tempo des Songs, mit oder ohne Akkordtöne. Einzählen kannst du ein oder zwei Takte.']]],
  pedal: ['Pedal und Fernbedienung', [
    ['Verbinden', 'Pedal im Tastatur-Modus per Bluetooth koppeln. Bild- und Pfeiltasten funktionieren sofort.'],
    ['Anlernen', 'Aktion wählen, dann einmal treten oder die Taste drücken.'],
    ['MIDI', 'Looper und Keyboards gehen in Browsern mit Web-MIDI. Safari auf iPhone und iPad gehört nicht dazu.']]],
  grips: ['Akkorde und Griffe', [
    ['Nachschlagen', 'Alle Griffe für Gitarre und Klavier, mit Klangprobe.'],
    ['Eigener Griff', 'Über „Neuer Griff“ setzt du Töne selbst und speicherst sie.'],
    ['Farben', 'Jeder Akkord behält überall dieselbe Farbe. Ändern kannst du sie in den Einstellungen.']]],
  jam: ['Jam Board', [
    ['Ausprobieren', 'Wähle eine Tonart und tippe Akkorde an. Jeder erklingt sofort.'],
    ['Farbige Rahmen', 'Grün passt als Nächstes besonders gut, Gelb gut, Orange ist eine Ausweichmöglichkeit.'],
    ['Pivot', 'Dieser Akkord gehört zu mehreren deiner Tonarten. Gut für einen Wechsel.'],
    ['Song daraus machen', 'Deine Folge steht oben. „Song erstellen“ übernimmt sie.']]],
  recorder: ['Jam Recorder', [
    ['Aufnehmen', 'Der runde Knopf startet und stoppt. Dein Gerät fragt vorher nach dem Mikrofon.'],
    ['Am besten klappt es', 'mit einem einzelnen Instrument, klar und gut hörbar. Mehrere gleichzeitig machen die Erkennung ungenau.'],
    ['Mindestdauer', 'Kurz erkennt schnelle Wechsel, lang glättet Fehler.'],
    ['Danach', 'Akkorde korrigieren, eigenen Text ergänzen und als Song speichern.'],
    ['Privat', 'Die Aufnahme wird nur auf deinem Gerät ausgewertet.']]],
  prefs: ['Einstellungen', [
    ['Darstellung', 'Fünf Farbwelten von dunkel bis hell, dazu die Farben der Akkorde.'],
    ['Pedal', 'Hier lernst du Pedal, Looper oder Keyboard-Taste an.'],
    ['Beispielsongs', 'Gelöschte Vorlagen lassen sich wiederherstellen. Deine Songs bleiben dabei unverändert.'],
    ['Fragezeichen', 'Wenn du sie nicht mehr brauchst, schalte sie unter „Hilfe“ aus.']]],
  backup: ['Speicher und Backup', [
    ['Wo sind meine Songs?', 'Nur auf diesem Gerät. RubiChord hat keine Cloud.'],
    ['Backup erstellen', 'Sichert alles in eine Datei, zum Beispiel in iCloud Drive oder auf deinem Computer.'],
    ['Neues Gerät', 'Dort unter „Speicher & Backup“ auf „Datei öffnen“ tippen.'],
    ['Schutz vor dem Löschen', 'Der Browser räumt deine Songs dann nicht weg, wenn der Platz knapp wird. Ein Backup ersetzt das nicht.'],
    ['Wichtig', 'Löschst du die Browserdaten selbst, sind die Songs ohne Backup verloren.']]],
};
const HELP_ORDER = [['Songs', ['home', 'sets', 'folders', 'add', 'review', 'song', 'edit', 'mic', 'credits']], ['Spielen', ['play', 'mode', 'views', 'length', 'bars', 'pedal']], ['Akkorde und Ideen', ['grips', 'jam', 'recorder']], ['App', ['backup', 'prefs']]];
const HELP_VIEWS = { setlistView: 'sets', stageView: 'sets', songView: 'song', viewPlay: 'play', viewChords: 'grips', viewJam: 'jam', jamRecorderView: 'recorder', prefsSheet: 'prefs', storageView: 'backup', reviewView: 'review' };

const helpPref = key => { try { return rcStore.getItem(key); } catch (_) { return null; } };
const helpSave = (key, value) => { try { rcStore.setItem(key, value); } catch (_) {} };
const helpEl = id => document.getElementById(id);

function helpMark(topic) {
  return '<button type="button" class="help-mark" data-help="' + topic + '" aria-label="Hilfe: ' + HELP_TOPICS[topic][0] + '">?</button>';
}
// Thema passend zu der Stelle, an der man gerade ist
function helpTopicHere() {
  const view = document.body.dataset.view;
  if (view === 'listView') return !helpEl('newSongPanel').hidden ? 'add' : homeTab === 'sets' ? 'sets' : 'home';
  if (view === 'songView' && document.body.classList.contains('song-editing')) return 'edit';
  return HELP_VIEWS[view] || 'home';
}

// --- Hilfeblatt ---
let helpReturn = null;
function helpSheet(title, html) {
  const modal = helpEl('helpModal');
  if (!modal.classList.contains('visible')) helpReturn = document.activeElement;
  helpEl('helpTitle').textContent = title;
  helpEl('helpBody').innerHTML = html;
  modal.classList.add('visible');
  const box = modal.querySelector('.modal-box');
  box.scrollTop = 0;
  box.focus({ preventScroll: true });
  tourPaint();
}
function openHelp(topic) {
  const [title, points] = HELP_TOPICS[topic] || HELP_TOPICS.home;
  helpSheet(title, '<dl class="help-points">' + points.map(([k, v]) => '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>').join('') + '</dl>' +
    '<button type="button" class="btn quiet help-wide" onclick="openHelpOverview()">Alle Hilfethemen</button>');
}
function openHelpOverview() {
  helpSheet('Hilfe', '<button type="button" class="btn help-wide first" onclick="startTour()">' + ic('play') + 'Einführung starten</button>' +
    '<p class="help-note">Etwa zwei Minuten, jederzeit abbrechbar.</p>' +
    HELP_ORDER.map(([name, keys]) => '<h4>' + name + '</h4><div class="help-list">' + keys.map(k => '<button type="button" onclick="openHelp(\'' + k + '\')"><span>' + HELP_TOPICS[k][0] + '</span>' + ic('next') + '</button>').join('') + '</div>').join(''));
}
function closeHelp() {
  helpEl('helpModal').classList.remove('visible');
  if (helpReturn && helpReturn.isConnected) helpReturn.focus({ preventScroll: true });
  helpReturn = null;
  tourPaint();
}
function setHelpMarks(on) {
  helpSave(HELP_MARKS_KEY, on ? '1' : '0');
  document.body.classList.toggle('help-off', !on);
}

// --- Willkommen: wird nur beim allerersten Start von selbst angeboten ---
function openWelcome() {
  helpSave(HELP_SEEN_KEY, '1');
  helpSheet('Willkommen!', '<p class="help-lead">RubiChord zeigt dir Text und Akkorde deiner Songs und spielt sie dir vor. 20 Songs sind schon da.</p>' +
    '<h4 id="welcomeAsk">Was spielst du?</h4><div class="pl-tiles" role="group" aria-labelledby="welcomeAsk" id="welcomeInst"></div>' +
    '<button type="button" class="btn help-wide" onclick="startTour()">Zeig mir, wie es geht</button>' +
    '<button type="button" class="btn quiet help-wide" onclick="closeHelp()">Ohne Einführung loslegen</button>' +
    '<p class="help-note">Dauert etwa zwei Minuten. Die Hilfe findest du jederzeit unter dem Fragezeichen. Deine Songs bleiben auf diesem Gerät.</p>');
  renderWelcomeInstruments();
}
function renderWelcomeInstruments() {
  const now = playerInstrumentGroup(selectedStudioInstrument());
  helpEl('welcomeInst').innerHTML = PLAYER_INSTRUMENTS.map((g, i) => '<button type="button" aria-pressed="' + (g === now) + '" onclick="pickWelcomeInstrument(' + i + ')"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="' + g[2] + '"/></svg>' + g[0] + '</button>').join('');
}
function pickWelcomeInstrument(i) {
  setInstrument(PLAYER_INSTRUMENTS[i][1][0][0]);
  renderWelcomeInstruments();
  helpEl('welcomeInst').children[i].focus({ preventScroll: true });
}

// --- Einfuehrung: hebt echte Bedienelemente hervor, die App bleibt dabei bedienbar ---
const tourView = () => document.body.dataset.view;
const tourSheetOpen = () => helpEl('playerSheet').classList.contains('visible');
function tourToList() { if (tourView() === 'viewPlay') exitPlayScreen(); homeTab = 'songs'; showSongList(); }
function tourToSong() { if (tourView() === 'viewPlay') exitPlayScreen(); if (tourView() !== 'songView' && songs.length) showSong(heroSong()?.id || songs[0].id); }
function tourToPlayer() { if (tourView() !== 'viewPlay') { tourToSong(); showPlayScreen(); } }
const TOUR_STEPS = [
  { views: ['listView'], at: '.band:not(.is-hero) .band-main, .band:not(.is-hero), .band', title: 'Such dir einen Song aus', get text() { return helpEl('catalogPreview')?.offsetWidth ? 'Wähle links einen Song. Rechts öffnest du ihn.' : 'Tippe in der Liste auf einen Titel.'; }, go: tourToList, done: () => ['songView', 'viewPlay'].includes(tourView()) },
  { views: ['songView'], at: '#songDock .dock-cta .btn', title: 'Ab in den Player', text: 'Hier siehst du Text und Akkorde. Tippe auf „Abspielen“.', go: tourToSong, done: () => tourView() === 'viewPlay' },
  { views: ['viewPlay'], at: '#plPlay', title: 'Los geht’s', text: 'Tippe auf Play. Die Akkorde wechseln von selbst im Takt.', go: tourToPlayer, done: () => cpIsPlaying || autoScroll.on },
  { views: ['viewPlay'], at: '#plNextBtn', title: 'In deinem eigenen Takt', text: 'Mit den Pfeilen springst du selbst zum nächsten oder vorigen Akkord.', go: tourToPlayer, click: true },
  { views: ['viewPlay'], at: '.pl-tempo', title: 'Zu schnell?', text: 'Zieh den Regler oder tippe auf Minus. Das Tempo merkt sich der Song.', go: tourToPlayer },
  { views: ['viewPlay'], at: '.pl-opt, .pl-opt2', title: 'Klang und Ansicht', text: 'Hinter diesem Symbol stellst du Instrument, Klangdauer und Ansicht ein. Tippe darauf.', go: tourToPlayer, done: tourSheetOpen },
  { views: ['viewPlay'], sheet: true, at: '#playerSheetBody .pl-tiles:not(.two)', title: 'Drei Ansichten', text: 'Blatt zeigt den ganzen Text, Bühne alles groß, Akkordspur die kommenden Akkorde. Probier sie aus.', go() { tourToPlayer(); if (!tourSheetOpen()) openPlayerSheet(); } },
  { views: ['listView'], at: '.search-add, #addSongBtn', title: 'Dein eigener Song', text: 'Über das Plus schreibst du selbst, fügst Text ein oder öffnest eine Datei. Die mitgelieferten Songs bleiben als Vorlage erhalten.', go: tourToList },
  { views: ['listView'], at: '#helpBtn', title: 'Hilfe ist immer da', text: 'Das Fragezeichen erklärt die Stelle, an der du gerade bist. Auch diese Einführung startest du dort wieder.', go: tourToList },
];
let tour = null;
function startTour() {
  closeHelp();
  endTour(true);
  if (!songs.length) { toast('Für die Einführung brauchst du mindestens einen Song.'); return; }
  document.body.insertAdjacentHTML('beforeend', '<div id="tourRing" aria-hidden="true" hidden></div><section id="tourCard" role="region" aria-label="Einführung" tabindex="-1"></section>');
  tour = { i: -1, was: false, timer: setInterval(tourTick, 200) };
  tourGo(0);
}
function endTour(silent) {
  if (!tour) return;
  clearInterval(tour.timer);
  const last = tour.i === TOUR_STEPS.length - 1;
  tour = null;
  helpEl('tourRing').remove(); helpEl('tourCard').remove();
  if (!silent) toast(last ? 'Viel Spaß beim Spielen!' : 'Beendet. Unter ? startest du sie wieder.');
}
function tourGo(i) {
  if (i >= TOUR_STEPS.length) { endTour(); return; }
  if (!TOUR_STEPS[i].sheet && tourSheetOpen()) closePlayerSheet();
  tour.i = i; tour.away = null;
  const step = TOUR_STEPS[i];
  if (!step.views.includes(tourView()) || step.sheet || (tourView() === 'listView' && !helpEl('newSongPanel').hidden)) step.go();
  tour.was = step.done ? !!step.done() : false; // nur ein Wechsel zaehlt, kein Zustand von vorher
  const target = tourTarget();
  if (target && step.sheet && window.innerHeight <= 480) target.scrollIntoView({ block: 'start' });
  else if (target && tourView() !== 'viewPlay') target.scrollIntoView({ block: 'center' });
  tourCard();
  tourPaint();
}
function tourTarget() {
  const step = TOUR_STEPS[tour.i];
  return [...document.querySelectorAll(step.at)].find(el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; });
}
function tourCard() {
  const step = TOUR_STEPS[tour.i], last = tour.i === TOUR_STEPS.length - 1, away = tour.away;
  helpEl('tourCard').innerHTML = '<div class="tour-head"><span>' + (tour.i + 1) + ' von ' + TOUR_STEPS.length + '</span><button type="button" class="tour-end" onclick="endTour()">Beenden</button></div>' +
    '<div aria-live="polite"><h3>' + (away ? 'Kurz woanders?' : step.title) + '</h3><p>' + (away ? 'Schau dich ruhig um. Die Einführung wartet hier auf dich.' : step.text) + '</p></div>' +
    '<div class="tour-nav">' + (away ? '<button type="button" class="btn" onclick="tourGo(' + tour.i + ')">Weitermachen</button>'
      : (tour.i ? '<button type="button" class="btn quiet" onclick="tourGo(' + (tour.i - 1) + ')">Zurück</button>' : '') + '<button type="button" class="btn" onclick="tourGo(' + (tour.i + 1) + ')">' + (last ? 'Fertig' : 'Weiter') + '</button>') + '</div>';
}
function tourTick() {
  if (!tour) return;
  const step = TOUR_STEPS[tour.i];
  if (step.done && !tour.next) {
    const now = !!step.done();
    if (now && !tour.was) { tourAdvance(); return; }
    tour.was = now;
  }
  const away = !step.views.includes(tourView()) || (step.sheet && !tourSheetOpen()) || (tourView() === 'listView' && !helpEl('newSongPanel').hidden);
  if (!tour.next && away !== !!tour.away) { tour.away = away; tourCard(); }
  tourPaint();
}
function tourAdvance() {
  if (tour.next) return;
  const i = tour.i;
  tour.next = setTimeout(() => { if (!tour) return; tour.next = null; if (tour.i === i) tourGo(i + 1); }, 450);
}
// Rahmen und Karte an die echte Stelle setzen
function tourPaint() {
  if (!tour) return;
  const ring = helpEl('tourRing'), card = helpEl('tourCard'), step = TOUR_STEPS[tour.i];
  const covered = [...document.querySelectorAll('.modal-overlay.visible')].some(m => !(step.sheet && m.id === 'playerSheet'));
  const target = tour.away || covered ? null : tourTarget();
  card.hidden = covered;
  ring.hidden = !target;
  if (covered) return;
  const vh = window.innerHeight, vw = window.innerWidth, h = card.offsetHeight, w = card.offsetWidth, safe = parseFloat(getComputedStyle(helpEl('header')).paddingTop) || 0;
  let top = vh - h - 96, left = (vw - w) / 2;
  if (target) {
    const r = target.getBoundingClientRect(), pad = 6;
    Object.assign(ring.style, { left: r.left - pad + 'px', top: r.top - pad + 'px', width: r.width + 2 * pad + 'px', height: r.height + 2 * pad + 'px', borderRadius: Math.min((r.height + 2 * pad) / 2, 24) + 'px' });
    const gap = 16;
    if (r.top - gap - h > safe + 8) top = r.top - gap - h;
    else if (r.bottom + gap + h < vh - 8) top = r.bottom + gap;
    else top = r.top > vh / 2 ? safe + 8 : vh - h - 4;
    left = Math.min(Math.max(12, r.left + r.width / 2 - w / 2), vw - w - 12);
    // Reicht oben und unten der Platz nicht (Querformat): neben die Stelle
    if (top < r.bottom && top + h > r.top) left = r.left > vw / 2 ? Math.max(12, r.left - gap - w) : Math.min(vw - w - 12, r.right + gap);
  }
  card.style.top = Math.max(safe + 8, top) + 'px';
  card.style.left = left + 'px';
}

document.addEventListener('click', event => {
  const mark = event.target.closest?.('[data-help]');
  if (mark) { event.preventDefault(); event.stopPropagation(); openHelp(mark.dataset.help === 'here' ? helpTopicHere() : mark.dataset.help); return; }
  if (tour && TOUR_STEPS[tour.i].click && event.target.closest?.(TOUR_STEPS[tour.i].at)) tourAdvance();
}, true);
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (helpEl('helpModal')?.classList.contains('visible')) closeHelp();
  else if (tour && ![...document.querySelectorAll('.modal-overlay.visible')].some(m => m.id !== 'playerSheet')) endTour();
  else return;
  event.preventDefault(); event.stopImmediatePropagation();
}, true);
window.addEventListener('resize', tourPaint);

// Wird am Ende des App-Starts aufgerufen
function helpInit() {
  const marks = helpPref(HELP_MARKS_KEY) !== '0';
  document.body.classList.toggle('help-off', !marks);
  if (helpEl('helpMarksToggle')) helpEl('helpMarksToggle').checked = marks;
  // 'auto' setzt die Ersteinrichtung nur bei leerer Bibliothek; Backups und bestehende Nutzer nicht
  if (helpPref(HELP_SEEN_KEY) || helpPref(STARTER_KEY) !== 'auto') return;
  setTimeout(() => { if (!document.querySelector('.modal-overlay.visible') && document.body.dataset.view === 'listView') openWelcome(); }, 350);
}
