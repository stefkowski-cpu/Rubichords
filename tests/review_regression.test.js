const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
let id=0;
const ctx={uid:()=>String(++id)};
vm.createContext(ctx);
const parser=html.slice(html.indexOf('const CHORD_RE ='),html.indexOf('function createImportedSong('));
const doubts=html.slice(html.indexOf('function markDoubts('),html.indexOf('function renderReview()'));
vm.runInContext(parser+doubts,ctx);
const original='Intro: / Am - - - / x8\n\n[Verse]\nAm\nAn original line\n\n\nWe watch the moon\n\n\nA short phrase\n\n\nF\nThe wind is warm\nStill here';
{
  const cleaned=ctx.cleanChordSource(original);
  assert.equal(Object.keys(cleaned.adsAt).length,0,'short isolated lyrics must not be deleted');
  const items=ctx.markDoubts(ctx.itemizeSong(cleaned.text,cleaned.adsAt));
  assert.equal(items.filter(it=>it.ad!==undefined||it.doubt).length,0);
  const sections=ctx.sectionsFromItems(items);
  assert.equal(sections[0].label,'Intro');
  assert.equal(sections[0].lines[0].chords[0].chord,'Am');
  assert.match(sections[0].lines[0].text,/x8/);
  const lyrics=sections.flatMap(sec=>sec.lines.map(line=>line.text)).join('\n');
  for(const line of ['We watch the moon','A short phrase','Still here']) assert(lyrics.includes(line));
}
const manual=ctx.cleanChordSource('Am F\nOriginal text\nAdvertisement\nG C\nMore original text');
assert(Object.values(manual.adsAt).flat().includes('Advertisement'));

// Local import back returns to the editable clipboard; discard returns to the creation choices.
const actions=[];
const nav={rv:{},document:{body:{dataset:{view:'reviewView'}}},
  showNewSongMenu(){actions.push('new');},reviewToText(){actions.push('text');},confirm(){return true;}};
vm.createContext(nav);
vm.runInContext(html.slice(html.indexOf('function navigateBack()'),html.indexOf('// Zentrale Stelle fuer Ansichtswechsel'))+
  html.slice(html.indexOf('function discardReview()'),html.indexOf('function saveReview(')),nav);
nav.navigateBack();nav.discardReview();
assert.deepEqual(actions,['text','new']);assert.equal(nav.rv,null);
console.log('Local review: correct intro, short text, back and discard.');
