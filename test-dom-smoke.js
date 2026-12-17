// DOM-stub smoke test: load every arena script in browser order, fire
// DOMContentLoaded, and check the live-mode wiring (no real browser available).
// Verifies: no load errors, topic select gets 16 options, ?room= deep link
// prefills the join form, host-create shows lobby + room code.
var fs = require('fs');
var vm = require('vm');

function makeEl(tag) {
  var el = {
    tagName: (tag || 'div').toUpperCase(),
    children: [], _handlers: {}, _cls: {},
    hidden: false, value: '', textContent: '', innerHTML: '',
    style: {},
    classList: {
      toggle: function (c, f) { el._cls[c] = !!f; },
      add: function (c) { el._cls[c] = true; },
      remove: function (c) { delete el._cls[c]; },
      contains: function (c) { return !!el._cls[c]; }
    },
    addEventListener: function (ev, fn) { (el._handlers[ev] = el._handlers[ev] || []).push(fn); },
    removeEventListener: function () {},
    setAttribute: function () {},
    getAttribute: function (n) { return el._attrs ? el._attrs[n] : null; },
    appendChild: function (child) { el.children.push(child); return child; },
    querySelector: function () { return makeEl('div'); },
    querySelectorAll: function () { return []; },
    focus: function () {},
    click: function () { (el._handlers.click || []).forEach(function (fn) { fn.call(el, { preventDefault: function () {} }); }); }
  };
  return el;
}

var els = {};
function bySel(sel) {
  if (!els[sel]) els[sel] = makeEl(sel[0] === '#' ? sel.slice(1) : 'div');
  return els[sel];
}
var listeners = {};
global.window = globalThis;
globalThis.matchMedia = function () { return { matches: false, media: '', addEventListener: function () {}, removeEventListener: function () {}, addListener: function () {}, removeListener: function () {} }; };
globalThis.addEventListener = function () {};
globalThis.requestAnimationFrame = function (fn) { return setTimeout(fn, 0); };
globalThis.cancelAnimationFrame = function (id) { clearTimeout(id); };
globalThis.removeEventListener = function () {};
global.document = {
  addEventListener: function (ev, fn) { (listeners[ev] = listeners[ev] || []).push(fn); },
  removeEventListener: function () {},
  querySelector: function (sel) { return bySel(sel); },
  querySelectorAll: function () { return []; },
  getElementById: function (id) { return bySel('#' + id); },
  createElement: function (tag) { return makeEl(tag); },
  body: makeEl('body')
};
global.location = { origin: 'https://example.com', pathname: '/index.html', search: '?room=ABC123' };
global.localStorage = { _d: {}, getItem: function (k) { return this._d[k] || null; }, setItem: function (k, v) { this._d[k] = String(v); }, removeItem: function (k) { delete this._d[k]; } };
global.sessionStorage = { _d: {}, getItem: function (k) { return this._d[k] || null; }, setItem: function (k, v) { this._d[k] = String(v); }, removeItem: function (k) { delete this._d[k]; } };
global.navigator = { userAgent: 'node-smoke' };

var bad = [];
function check(c, m) { if (!c) bad.push(m); }

var files = [
  'js/utils.js', 'js/fractions.js', 'js/audio.js', 'js/storage.js',
  'js/diagrams.js', 'js/adventure.js', 'js/scratchpad.js',
  'js/generators/helpers.js',
  'js/generators/dec4.js', 'js/generators/frac4.js', 'js/generators/conv.js',
  'js/generators/avg.js', 'js/generators/pct.js', 'js/generators/ratio.js',
  'js/generators/speed.js', 'js/generators/circle.js', 'js/generators/stats.js',
  'js/generators/capvol.js', 'js/generators/alg.js', 'js/generators/solids.js',
  'js/generators/nets.js', 'js/generators/sym.js', 'js/generators/mixper.js',
  'js/generators/index.js', 'js/game.js',
  'js/mqtt.min.js', 'js/qrcode.js', 'js/ntfy-bus.js', 'js/live.js', 'js/app.js', 'js/team.js'
];
files.forEach(function (f) {
  try { vm.runInThisContext(fs.readFileSync(f, 'utf8'), { filename: f }); }
  catch (e) { bad.push('load ' + f + ': ' + e.message); }
});
check(typeof globalThis.Live === 'object', 'Live global should exist');
check(typeof globalThis.Topics === 'object', 'Topics global should exist');
check(typeof globalThis.Game === 'object', 'Game global should exist');

(listeners.DOMContentLoaded || []).forEach(function (fn) {
  try { fn(); } catch (e) { bad.push('DOMContentLoaded: ' + e.stack.split('\n')[0]); }
});

// topic select populated with 16 options
var topicSel = bySel('#live-topic');
check(topicSel.children.length === 16, 'live-topic should have 16 options, got ' + topicSel.children.length);
// ?room= deep link prefills the join form
check(bySel('#live-player-room').value === 'ABC123', 'room input should be prefilled ABC123, got "' + bySel('#live-player-room').value + '"');
check(bySel('#live-player-join').hidden === false, 'player join panel should be visible after deep link');
check(bySel('#live-player-lobby').hidden === true, 'player lobby panel should be hidden after deep link');

// click 教師開場 -> setup panel visible
bySel('#btn-live-host').click();
check(bySel('#live-host-setup').hidden === false, 'host setup panel should show after clicking 教師開場');
// click 開場 -> lobby visible + room code set (6 chars)
// QR 唔等 broker 連線：用假 canvas 記低畫咗幾多格深色模組
var qrDark = 0;
bySel('#live-qr').getContext = function () {
  return { fillStyle: '', fillRect: function () { if (this.fillStyle === '#292524') qrDark++; } };
};
bySel('#btn-live-create').click();
check(bySel('#live-host-lobby').hidden === false, 'host lobby panel should show after clicking 開場');
var code = bySel('#live-room-code').textContent;
check(/^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}$/.test(code), 'room code should be 6 chars, got "' + code + '"');
// 加入連結同 QR 碼要即刻有，唔等 broker 連線（呢度係無連線嘅環境）
check(bySel('#live-join-url').textContent.indexOf(code) !== -1, 'join URL should contain room code, got "' + bySel('#live-join-url').textContent + '"');
check(qrDark > 100, 'QR should have drawn >100 dark modules without a broker connection, got ' + qrDark);
// click 學生加入場次 -> player join panel visible
bySel('#btn-live-join').click();
check(bySel('#live-player-join').hidden === false, 'player join panel should show after clicking 學生加入場次');

if (bad.length) { console.log('=== DOM SMOKE BAD (' + bad.length + ') ==='); bad.forEach(function (b) { console.log('  - ' + b); }); process.exit(1); }
console.log('=== DOM SMOKE OK === all scripts load, live wiring works (topic select 16, deep link ABC123, host create -> lobby + room code ' + code + ')');
process.exit(0);
