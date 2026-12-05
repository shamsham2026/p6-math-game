// Live (Kahoot-style) mode tests for js/live.js.
// Part A: pure logic — scoring, room codes, toMC conversion, QR render.
// Part B: full host+player game flow over an in-memory mock MQTT bus.
// Part C (best effort): same flow over the REAL public broker (npm mqtt client,
// same topics/payloads as the browser bundle). Needs network; reported separately.
// Usage: node test-live.js   (run from ~/workspace/p6-math-game-build)
require('./js/fractions.js');
require('./js/utils.js');
require('./js/generators/helpers.js');
require('./js/diagrams.js');
require('./js/generators/dec4.js');
require('./js/generators/frac4.js');
require('./js/generators/conv.js');
require('./js/generators/avg.js');
require('./js/generators/pct.js');
require('./js/generators/ratio.js');
require('./js/generators/speed.js');
require('./js/generators/circle.js');
require('./js/generators/stats.js');
require('./js/generators/capvol.js');
require('./js/generators/alg.js');
require('./js/generators/solids.js');
require('./js/generators/nets.js');
require('./js/generators/sym.js');
require('./js/generators/mixper.js');
require('./js/generators/cross.js');
require('./js/generators/index.js');
require('./js/live.js');

var fs = require('fs');
var vm = require('vm');
var Live = globalThis.Live;
var bad = [];
var notes = [];

function check(cond, msg) { if (!cond) bad.push(msg); }

function almostEq(a, b) { return Math.abs(a - b) < 0.001; }
function valuesEqual(a, b) {
  if (typeof a === 'number' && typeof b === 'number') return almostEq(a, b);
  return String(a) === String(b);
}

// ---------- Part A1: scoring ----------
check(Live.scoreFor(true, 0, 30000) === 1000, 'score 0ms should be 1000, got ' + Live.scoreFor(true, 0, 30000));
check(Live.scoreFor(true, 15000, 30000) === 750, 'score half-time should be 750, got ' + Live.scoreFor(true, 15000, 30000));
check(Live.scoreFor(true, 30000, 30000) === 500, 'score full-time should be 500, got ' + Live.scoreFor(true, 30000, 30000));
check(Live.scoreFor(true, 99999, 30000) === 500, 'score over-time should clamp to 500');
check(Live.scoreFor(true, null, 30000) === 500, 'score no-time should be 500');
check(Live.scoreFor(false, 0, 30000) === 0, 'score wrong should be 0');
check(Live.scoreFor(false, 15000, 30000) === 0, 'score wrong half-time should be 0');
check(Live.scoreFor(true, 1000, 20000) === 975, 'score 1s/20s should be 975, got ' + Live.scoreFor(true, 1000, 20000));

// ---------- Part A2: room codes ----------
var codes = {};
for (var ci = 0; ci < 100; ci++) {
  var c = Live.makeRoomCode();
  check(/^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}$/.test(c), 'bad room code format: ' + c);
  check(!codes[c], 'duplicate room code: ' + c);
  codes[c] = true;
}
check(Live.joinUrl('ABC123').indexOf('?room=ABC123') !== -1, 'joinUrl should contain ?room=ABC123');

// ---------- Part A3: toMC across all 16 topics x 4 difficulties ----------
var TOPIC_IDS = ['dec4', 'frac4', 'conv', 'avg', 'pct', 'ratio', 'speed', 'circle', 'stats', 'capvol', 'alg', 'solids', 'nets', 'sym', 'mixper', 'cross'];
var DIFFS = ['easy', 'normal', 'hard', 'expert'];
var mcReport = {};
TOPIC_IDS.forEach(function (tid) {
  DIFFS.forEach(function (diff) {
    var total = 0, converted = 0, badConv = 0;
    for (var i = 0; i < 100; i++) {
      var q;
      try { q = globalThis.Topics.generateOne(tid, diff); } catch (e) { bad.push('generateOne threw ' + tid + '/' + diff + ': ' + e.message); break; }
      total++;
      var mc = Live.toMC(q);
      if (!mc) continue;
      converted++;
      var vals = mc.choices.map(function (ch) { return JSON.stringify(ch.v); });
      var uniq = {};
      vals.forEach(function (v) { uniq[v] = true; });
      var hasAns = mc.choices.some(function (ch) { return valuesEqual(ch.v, mc.answer); });
      var allLabelled = mc.choices.every(function (ch) { return (ch.label != null && String(ch.label) !== '') || (ch.labelHtml != null && String(ch.labelHtml) !== ''); });
      if (mc.choices.length !== 4 && mc.choices.length !== 3 && mc.choices.length !== 2) { badConv++; bad.push('toMC ' + tid + '/' + diff + ': ' + mc.choices.length + ' choices (want 2, 3 or 4)'); }
      if (Object.keys(uniq).length !== vals.length) { badConv++; bad.push('toMC ' + tid + '/' + diff + ': duplicate choice values ' + vals.join(',')); }
      if (!hasAns) { badConv++; bad.push('toMC ' + tid + '/' + diff + ': answer ' + JSON.stringify(mc.answer) + ' not among choices ' + vals.join(',')); }
      if (!allLabelled) { badConv++; bad.push('toMC ' + tid + '/' + diff + ': choice missing label/labelHtml'); }
      if (!mc.answerHtml || String(mc.answerHtml) === 'undefined') { badConv++; bad.push('toMC ' + tid + '/' + diff + ': bad answerHtml'); }
      if (badConv > 3) break;
    }
    mcReport[tid + '/' + diff] = converted + '/' + total;
    if (total && converted / total < 0.5) bad.push('toMC ' + tid + '/' + diff + ': only ' + converted + '/' + total + ' converted (want >=50%)');
  });
});

// ---------- Part A4: fracParts + QR ----------
var fp = Live.fracParts(0.75);
check(fp && fp.whole === 0 && fp.n === 3 && fp.d === 4, 'fracParts(0.75) should be 3/4, got ' + JSON.stringify(fp));
var fp2 = Live.fracParts(1.2);
check(fp2 && fp2.whole === 1 && fp2.n === 1 && fp2.d === 5, 'fracParts(1.2) should be 1+1/5, got ' + JSON.stringify(fp2));
vm.runInThisContext(fs.readFileSync('./js/qrcode.js', 'utf8'));
var rects = [];
var fakeCanvas = {
  width: 290,
  getContext: function () {
    return { fillRect: function (x, y, w, h) { rects.push([x, y, w, h]); } };
  }
};
check(Live.drawQr(fakeCanvas, 'https://example.com/?room=ABC123') === true, 'drawQr should return true');
check(rects.length > 100, 'drawQr should paint >100 dark modules, got ' + rects.length);

// ---------- Part B: mock bus full flow ----------
function createMockHub() {
  var subs = []; // { topic, bus }
  function match(sub, topic) {
    var sp = sub.split('/'), tp = topic.split('/');
    if (sp.length !== tp.length) return false;
    for (var i = 0; i < sp.length; i++) if (sp[i] !== '+' && sp[i] !== tp[i]) return false;
    return true;
  }
  return {
    createBus: function () {
      var handler = null;
      var bus = {
        publish: function (topic, obj) {
          subs.forEach(function (s) {
            if (match(s.topic, topic) && s.bus._handler) {
              setTimeout(function () { s.bus._handler(topic, obj); }, 0);
            }
          });
        },
        subscribe: function (topic) { subs.push({ topic: topic, bus: bus }); },
        onMessage: function (fn) { bus._handler = fn; },
        end: function () {}
      };
      return bus;
    }
  };
}

function waitFor(cond, timeoutMs, label) {
  return new Promise(function (resolve, reject) {
    var start = Date.now();
    (function poll() {
      if (cond()) return resolve();
      if (Date.now() - start > timeoutMs) return reject(new Error('timeout waiting for ' + label));
      setTimeout(poll, 20);
    })();
  });
}

async function runMockFlow() {
  var hub = createMockHub();
  var hostEvents = [], p1Events = [], p2Events = [];
  var host = Live.createHost({
    topic: 'frac4', difficulty: 'easy', count: 2, timeLimit: 20,
    busFactory: function () { return hub.createBus(); },
    onEvent: function (t, d) { hostEvents.push(t); }
  });
  var p1 = Live.createPlayer({
    room: host.room, name: '阿明',
    busFactory: function () { return hub.createBus(); },
    onEvent: function (t, d) { p1Events.push([t, d]); }
  });
  var p2 = Live.createPlayer({
    room: host.room, name: '阿明', // 同名：應該變「阿明 2」
    busFactory: function () { return hub.createBus(); },
    onEvent: function (t, d) { p2Events.push([t, d]); }
  });
  await waitFor(function () { return p1Events.some(function (e) { return e[0] === 'welcome'; }) && p2Events.some(function (e) { return e[0] === 'welcome'; }); }, 5000, 'both welcomes');
  check(p1.getName() === '阿明', 'p1 name should stay 阿明, got ' + p1.getName());
  check(p2.getName() === '阿明 2', 'p2 same name should dedupe to 阿明 2, got ' + p2.getName());
  check(host.getPlayers().length === 2, 'host should see 2 players, got ' + host.getPlayers().length);

  check(host.start() === true, 'host.start should return true');
  var qs = host.getQuestions();
  check(qs.length === 2, 'host should have 2 questions, got ' + qs.length);

  // Q1: p1 答啱（快）、p2 答錯；p1 再答一次應該被拒。
  await waitFor(function () { return p1Events.some(function (e) { return e[0] === 'question'; }); }, 5000, 'p1 Q1');
  var q1 = p1Events.filter(function (e) { return e[0] === 'question'; }).pop()[1];
  var correctCh = q1.choices.find(function (ch) { return valuesEqual(ch.v, qs[0].answer); });
  var wrongCh = q1.choices.find(function (ch) { return !valuesEqual(ch.v, qs[0].answer); });
  check(!!correctCh, 'Q1 choices should contain the correct value');
  check(!!wrongCh, 'Q1 choices should contain a wrong value');
  check(p1.answer(correctCh.v) === true, 'p1 first answer should be accepted');
  check(p1.answer(correctCh.v) === false, 'p1 duplicate answer should be rejected');
  check(p2.answer(wrongCh.v) === true, 'p2 answer should be accepted');
  await waitFor(function () { return p1Events.some(function (e) { return e[0] === 'reveal'; }); }, 5000, 'Q1 reveal');
  var r1 = p1Events.filter(function (e) { return e[0] === 'reveal'; }).pop()[1];
  check(r1.myCorrect === true, 'p1 Q1 should be correct');
  check(r1.me && r1.me.points >= 900 && r1.me.points <= 1000, 'p1 Q1 fast-correct points should be 900-1000, got ' + (r1.me && r1.me.points));
  var r1p2 = p2Events.filter(function (e) { return e[0] === 'reveal'; }).pop()[1];
  check(r1p2.me && r1p2.me.points === 0, 'p2 Q1 wrong should be 0 points, got ' + (r1p2.me && r1p2.me.points));
  check(r1.board[0].name === '阿明' && r1.board[0].rank === 1, 'board leader after Q1 should be 阿明 rank 1');

  // Q2: p1 答錯、p2 答啱。
  check(host.next() === true, 'host.next should advance to Q2');
  await waitFor(function () { return p1Events.filter(function (e) { return e[0] === 'question'; }).length >= 2; }, 5000, 'p1 Q2');
  var q2 = p1Events.filter(function (e) { return e[0] === 'question'; }).pop()[1];
  var correctCh2 = q2.choices.find(function (ch) { return valuesEqual(ch.v, qs[1].answer); });
  var wrongCh2 = q2.choices.find(function (ch) { return !valuesEqual(ch.v, qs[1].answer); });
  p1.answer(wrongCh2.v);
  p2.answer(correctCh2.v);
  await waitFor(function () { return p1Events.filter(function (e) { return e[0] === 'reveal'; }).length >= 2; }, 5000, 'Q2 reveal');
  check(host.next() === false, 'host.next after last question should return false (game ends)');
  await waitFor(function () { return p1Events.some(function (e) { return e[0] === 'end'; }) && p2Events.some(function (e) { return e[0] === 'end'; }); }, 5000, 'end events');
  var end1 = p1Events.filter(function (e) { return e[0] === 'end'; }).pop()[1];
  check(end1.board && end1.board.length === 2, 'final board should have 2 players');
  check(end1.board[0].points >= end1.board[1].points, 'final board should be sorted by points desc');
  // 兩人各答啱一題快答（各 ~1000 分），應打和，兩人同為第 1 名。
  check(end1.board[0].points === end1.board[1].points, 'final board should be a tie (both one fast-correct), got ' + end1.board[0].points + ' vs ' + end1.board[1].points);
  check(end1.me && end1.me.rank === 1, 'p1 should finish rank 1 (tied), got rank ' + (end1.me && end1.me.rank));
  host.close(); p1.close(); p2.close();
}

// ---------- Part C: real broker flow (best effort) ----------
async function runRealBrokerFlow() {
  var mqttLib;
  try { mqttLib = require('/tmp/p6-live-test/node_modules/mqtt'); } catch (e) { return 'SKIP (npm mqtt not installed: ' + e.message + ')'; }
  var hub = null;
  var host = Live.createHost({
    topic: 'avg', difficulty: 'easy', count: 1, timeLimit: 20,
    mqttLib: mqttLib, brokers: ['wss://broker.emqx.io:8084/mqtt'],
    onEvent: function () {}
  });
  var p1Events = [];
  var p1 = Live.createPlayer({
    room: host.room, name: '阿明',
    mqttLib: mqttLib, brokers: ['wss://broker.emqx.io:8084/mqtt'],
    onEvent: function (t, d) { p1Events.push([t, d]); }
  });
  try {
    await waitFor(function () { return p1Events.some(function (e) { return e[0] === 'welcome'; }); }, 20000, 'real-broker welcome');
    host.start();
    await waitFor(function () { return p1Events.some(function (e) { return e[0] === 'question'; }); }, 20000, 'real-broker question');
    var q = p1Events.filter(function (e) { return e[0] === 'question'; }).pop()[1];
    var qs = host.getQuestions();
    var correctCh = q.choices.find(function (ch) { return valuesEqual(ch.v, qs[0].answer); });
    if (!correctCh) return 'FAIL (correct choice missing in real-broker question)';
    p1.answer(correctCh.v);
    await waitFor(function () { return p1Events.some(function (e) { return e[0] === 'reveal'; }); }, 20000, 'real-broker reveal');
    var r = p1Events.filter(function (e) { return e[0] === 'reveal'; }).pop()[1];
    host.close(); p1.close();
    if (r.myCorrect !== true) return 'FAIL (real-broker answer judged wrong)';
    if (!r.me || r.me.points < 900) return 'FAIL (real-broker points ' + (r.me && r.me.points) + ')';
    return 'PASS (host+player round-tripped via wss://broker.emqx.io:8084/mqtt, points ' + r.me.points + ')';
  } catch (e) {
    try { host.close(); p1.close(); } catch (e2) {}
    // VM 出街要經 egress proxy，Node 的 MQTT 直連 TLS 會被擋（wrong version number）；
    // 用 curl 經 proxy 睇下 broker 本身係咪 alive（400 = 正常，佢唔食 plain HTTP）。
    var alive = false;
    try {
      var cp = require('child_process');
      var out = cp.execSync('curl -s -o /dev/null -w "%{http_code}" --max-time 8 https://broker.emqx.io:8084/mqtt', { encoding: 'utf8' });
      alive = (out.trim() === '400');
    } catch (e2) {}
    return 'UNVERIFIED (' + e.message + ' — this VM routes egress via an HTTP proxy; direct TLS from Node is blocked. Broker itself is ' + (alive ? 'ALIVE (curl via proxy gets HTTP 400 as expected)' : 'NOT REACHABLE even via curl') + '. Needs the real two-device check.)';
  }
}

(async function main() {
  try { await runMockFlow(); } catch (e) { bad.push('mock flow: ' + e.message); }
  var realResult = 'SKIP';
  try { realResult = await runRealBrokerFlow(); } catch (e) { realResult = 'UNVERIFIED (' + e.message + ')'; }
  if (realResult.indexOf('FAIL') === 0) bad.push('real broker flow: ' + realResult);
  console.log('=== toMC conversion (converted/total per topic/difficulty) ===');
  Object.keys(mcReport).forEach(function (k) { console.log('  ' + k + ': ' + mcReport[k]); });
  console.log('=== real broker ===');
  console.log('  ' + realResult);
  if (notes.length) { console.log('=== notes ==='); notes.forEach(function (n) { console.log('  ' + n); }); }
  if (bad.length) {
    console.log('=== BAD (' + bad.length + ') ===');
    bad.forEach(function (b) { console.log('  - ' + b); });
    process.exit(1);
  }
  console.log('=== LIVE OK === scoring, room codes, toMC, QR, mock host+player flow all pass');
  process.exit(0);
})().catch(function (e) { console.error('harness crashed:', e); process.exit(2); });
