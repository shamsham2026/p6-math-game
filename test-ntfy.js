// ntfy transport tests for js/ntfy-bus.js + js/live.js wiring.
// Spins up a LOCAL fake ntfy server (no network to ntfy.sh needed) and runs
// full host+player flows through the REAL ntfy bus (no mock bus).
// Covers: polling path (Node has no EventSource), SSE path (fake EventSource),
// late joiner getting the current question, duplicate-message dedup.
// Usage: node test-ntfy.js   (run from ~/workspace/p6-ntfy)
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
require('./js/generators/index.js');
require('./js/ntfy-bus.js');
require('./js/live.js');

var http = require('http');
var Live = globalThis.Live;
var bad = [];
function check(cond, msg) { if (!cond) bad.push(msg); }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function almostEq(a, b) { return Math.abs(a - b) < 0.001; }
function valuesEqual(a, b) {
  if (typeof a === 'number' && typeof b === 'number') return almostEq(a, b);
  return String(a) === String(b);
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

// ---------- fake ntfy server (minimal API used by the bus) ----------
function createFakeNtfy() {
  var seq = 0;
  var store = {}; // ntfy topic -> [ {id, time, topic, message} ]
  var sseClients = {}; // ntfy topic -> [ res ]
  function topicOf(pathname) {
    var p = pathname.replace(/^\//, '');
    if (p.slice(-5) === '/json') p = p.slice(0, -5);
    else if (p.slice(-4) === '/sse') p = p.slice(0, -4);
    return decodeURIComponent(p);
  }
  function sinceFilter(list, since) {
    if (since == null || since === '') return [];
    if (/^\d+$/.test(since)) {
      var ts = parseInt(since, 10);
      return list.filter(function (m) { return m.time > ts; });
    }
    for (var i = 0; i < list.length; i++) if (list[i].id === since) return list.slice(i + 1);
    return list.slice();
  }
  var server = http.createServer(function (req, res) {
    var u = new URL(req.url, 'http://127.0.0.1');
    var topic = topicOf(u.pathname);
    if (req.method === 'POST') {
      var body = '';
      req.on('data', function (c) { body += c; });
      req.on('end', function () {
        seq++;
        var msg = { id: 'm' + seq, time: Math.floor(Date.now() / 1000), event: 'message', topic: topic, message: body };
        (store[topic] = store[topic] || []).push(msg);
        (sseClients[topic] || []).forEach(function (r) {
          try { r.write('data: ' + JSON.stringify(msg) + '\n\n'); } catch (e) {}
        });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ id: msg.id, time: msg.time, topic: topic }));
      });
      return;
    }
    if (req.method === 'GET' && u.pathname.slice(-4) === '/sse') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', 'Connection': 'keep-alive' });
      var list = store[topic] || [];
      sinceFilter(list, u.searchParams.get('since')).forEach(function (m) {
        res.write('data: ' + JSON.stringify(m) + '\n\n');
      });
      (sseClients[topic] = sseClients[topic] || []).push(res);
      req.on('close', function () {
        var arr = sseClients[topic] || [];
        var i = arr.indexOf(res);
        if (i !== -1) arr.splice(i, 1);
      });
      return;
    }
    if (req.method === 'GET' && u.pathname.slice(-5) === '/json') {
      var out = sinceFilter(store[topic] || [], u.searchParams.get('since'));
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(out));
      return;
    }
    res.writeHead(404);
    res.end('not found');
  });
  return {
    listen: function () {
      return new Promise(function (resolve) {
        server.listen(0, '127.0.0.1', function () { resolve(server.address().port); });
      });
    },
    close: function () { try { server.close(); } catch (e) {} },
    lastId: function (topic) {
      var list = store[topic] || [];
      return list.length ? list[list.length - 1].id : null;
    },
    // 測試用：將一則舊訊息再經 SSE 派一次（模擬重連重播），bus 應該去重。
    redeliver: function (topic, id) {
      var list = store[topic] || [];
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === id) {
          (sseClients[topic] || []).forEach(function (r) {
            try { r.write('data: ' + JSON.stringify(list[i]) + '\n\n'); } catch (e) {}
          });
          return true;
        }
      }
      return false;
    }
  };
}

// ---------- fake EventSource (for the SSE path; Node has none) ----------
function FakeEventSource(url) {
  var self = this;
  this.url = url;
  this.readyState = 0;
  this.onopen = null; this.onmessage = null; this.onerror = null;
  var req = http.get(url, { headers: { Accept: 'text/event-stream' } }, function (res) {
    self.readyState = 1;
    if (self.onopen) self.onopen();
    var buf = '';
    res.on('data', function (chunk) {
      buf += chunk.toString();
      var idx;
      while ((idx = buf.indexOf('\n\n')) !== -1) {
        var raw = buf.slice(0, idx);
        buf = buf.slice(idx + 2);
        raw.split('\n').forEach(function (line) {
          if (line.indexOf('data: ') === 0 && self.onmessage) self.onmessage({ data: line.slice(6) });
        });
      }
    });
    res.on('end', function () { self.readyState = 2; if (self.onerror) self.onerror(); });
  });
  req.on('error', function () { self.readyState = 2; if (self.onerror) self.onerror(); });
  this._req = req;
}
FakeEventSource.prototype.close = function () {
  try { this._req.destroy(); } catch (e) {}
  this.readyState = 2;
};

// ---------- Phase A: polling path, full flow + late joiner ----------
async function runPollingFlow() {
  var hostEvents = [], p1Events = [], p2Events = [], p3Events = [];
  var host = Live.createHost({
    topic: 'frac4', difficulty: 'easy', count: 2, timeLimit: 20,
    onEvent: function (t) { hostEvents.push(t); }
  });
  var p1 = Live.createPlayer({
    room: host.room, name: '阿明',
    onEvent: function (t, d) { p1Events.push([t, d]); }
  });
  var p2 = Live.createPlayer({
    room: host.room, name: '阿明',
    onEvent: function (t, d) { p2Events.push([t, d]); }
  });
  await waitFor(function () {
    return p1Events.some(function (e) { return e[0] === 'welcome'; }) &&
      p2Events.some(function (e) { return e[0] === 'welcome'; });
  }, 25000, 'polling welcomes');
  check(hostEvents.indexOf('connected') !== -1, 'polling: host should get connected event');
  check(p1Events.some(function (e) { return e[0] === 'connected'; }), 'polling: p1 should get connected event');
  check(p1.getName() === '阿明', 'polling: p1 name should stay 阿明, got ' + p1.getName());
  check(p2.getName() === '阿明 2', 'polling: p2 same name should dedupe to 阿明 2, got ' + p2.getName());
  check(host.getPlayers().length === 2, 'polling: host should see 2 players, got ' + host.getPlayers().length);

  check(host.start() === true, 'polling: host.start should return true');
  var qs = host.getQuestions();
  check(qs.length === 2, 'polling: host should have 2 questions, got ' + qs.length);
  await waitFor(function () { return p1Events.some(function (e) { return e[0] === 'question'; }); }, 25000, 'polling p1 Q1');
  var q1 = p1Events.filter(function (e) { return e[0] === 'question'; }).pop()[1];
  var correctCh = q1.choices.find(function (ch) { return valuesEqual(ch.v, qs[0].answer); });
  var wrongCh = q1.choices.find(function (ch) { return !valuesEqual(ch.v, qs[0].answer); });
  check(!!correctCh && !!wrongCh, 'polling: Q1 choices should contain correct + wrong values');
  check(p1.answer(correctCh.v) === true, 'polling: p1 first answer should be accepted');

  // 遲入場：p2 未答，p3 喺 Q1 進行中加入，應該收到 welcome + 而家嗰題。
  var p3 = Live.createPlayer({
    room: host.room, name: '阿樂',
    onEvent: function (t, d) { p3Events.push([t, d]); }
  });
  await waitFor(function () {
    return p3Events.some(function (e) { return e[0] === 'welcome'; }) &&
      p3Events.some(function (e) { return e[0] === 'question'; });
  }, 25000, 'polling p3 late join (welcome + current question)');
  var q1p3 = p3Events.filter(function (e) { return e[0] === 'question'; }).pop()[1];
  check(q1p3.n === 0, 'polling: late joiner should get current question n=0, got ' + q1p3.n);
  var correctCh3 = q1p3.choices.find(function (ch) { return valuesEqual(ch.v, qs[0].answer); });
  check(p3.answer(correctCh3.v) === true, 'polling: p3 late answer should be accepted');
  check(p2.answer(wrongCh.v) === true, 'polling: p2 answer should be accepted');
  await waitFor(function () { return p1Events.some(function (e) { return e[0] === 'reveal'; }); }, 25000, 'polling Q1 reveal');
  await waitFor(function () { return p3Events.some(function (e) { return e[0] === 'reveal'; }); }, 25000, 'polling p3 Q1 reveal');
  var r1 = p1Events.filter(function (e) { return e[0] === 'reveal'; }).pop()[1];
  check(r1.myCorrect === true, 'polling: p1 Q1 should be correct');
  check(r1.me && r1.me.points >= 900 && r1.me.points <= 1000, 'polling: p1 Q1 fast-correct points should be 900-1000, got ' + (r1.me && r1.me.points));
  var r1p3 = p3Events.filter(function (e) { return e[0] === 'reveal'; }).pop()[1];
  check(r1p3.me && r1p3.me.points >= 900, 'polling: p3 late Q1 fast-correct points should be >=900, got ' + (r1p3.me && r1p3.me.points));
  check(r1.board[0].name === '阿明' || r1.board[0].name === '阿樂', 'polling: board leader after Q1 should be a fast-correct player');

  // Q2：p1 答錯、p2 同 p3 答啱。（注意：遲入場嗰陣 host 會重發 Q1，所以要認 n===1 先係 Q2。）
  check(host.next() === true, 'polling: host.next should advance to Q2');
  await waitFor(function () { return p1Events.some(function (e) { return e[0] === 'question' && e[1].n === 1; }); }, 25000, 'polling p1 Q2');
  var q2 = p1Events.filter(function (e) { return e[0] === 'question' && e[1].n === 1; }).pop()[1];
  var correctCh2 = q2.choices.find(function (ch) { return valuesEqual(ch.v, qs[1].answer); });
  var wrongCh2 = q2.choices.find(function (ch) { return !valuesEqual(ch.v, qs[1].answer); });
  check(!!correctCh2 && !!wrongCh2, 'polling: Q2 choices should contain correct + wrong values');
  // 等埋 p2、p3 收到 Q2 先至答，否則佢哋仲喺 reveal 狀態，answer() 會被拒。
  await waitFor(function () {
    return p2Events.some(function (e) { return e[0] === 'question' && e[1].n === 1; }) &&
      p3Events.some(function (e) { return e[0] === 'question' && e[1].n === 1; });
  }, 25000, 'polling p2/p3 Q2');
  p1.answer(wrongCh2.v);
  p2.answer(correctCh2.v);
  p3.answer(correctCh2.v);
  await waitFor(function () { return p1Events.some(function (e) { return e[0] === 'reveal' && e[1].n === 1; }); }, 25000, 'polling Q2 reveal');
  check(host.next() === false, 'polling: host.next after last question should return false (game ends)');
  await waitFor(function () {
    return p1Events.some(function (e) { return e[0] === 'end'; }) &&
      p2Events.some(function (e) { return e[0] === 'end'; }) &&
      p3Events.some(function (e) { return e[0] === 'end'; });
  }, 25000, 'polling end events');
  var end1 = p1Events.filter(function (e) { return e[0] === 'end'; }).pop()[1];
  check(end1.board && end1.board.length === 3, 'polling: final board should have 3 players, got ' + (end1.board && end1.board.length));
  check(end1.board[0].name === '阿樂', 'polling: final board leader should be 阿樂 (2 fast-correct), got ' + (end1.board[0] && end1.board[0].name));
  check(end1.board[0].points > end1.board[1].points, 'polling: final board should be sorted by points desc');
  host.close(); p1.close(); p2.close(); p3.close();
}

// ---------- Phase B: SSE path, short flow ----------
async function runSseFlow() {
  var hostEvents = [], p1Events = [];
  var host = Live.createHost({
    topic: 'avg', difficulty: 'easy', count: 1, timeLimit: 20,
    onEvent: function (t) { hostEvents.push(t); }
  });
  var p1 = Live.createPlayer({
    room: host.room, name: '阿明',
    onEvent: function (t, d) { p1Events.push([t, d]); }
  });
  await waitFor(function () { return p1Events.some(function (e) { return e[0] === 'welcome'; }); }, 15000, 'SSE welcome');
  check(hostEvents.indexOf('connected') !== -1, 'SSE: host should get connected event (via EventSource open)');
  check(p1Events.some(function (e) { return e[0] === 'connected'; }), 'SSE: p1 should get connected event');
  check(host.start() === true, 'SSE: host.start should return true');
  var qs = host.getQuestions();
  await waitFor(function () { return p1Events.some(function (e) { return e[0] === 'question'; }); }, 15000, 'SSE question');
  var q = p1Events.filter(function (e) { return e[0] === 'question'; }).pop()[1];
  var correctCh = q.choices.find(function (ch) { return valuesEqual(ch.v, qs[0].answer); });
  check(!!correctCh, 'SSE: question choices should contain the correct value');
  p1.answer(correctCh.v);
  await waitFor(function () { return p1Events.some(function (e) { return e[0] === 'reveal'; }); }, 15000, 'SSE reveal');
  var r = p1Events.filter(function (e) { return e[0] === 'reveal'; }).pop()[1];
  check(r.myCorrect === true, 'SSE: p1 should be correct');
  check(r.me && r.me.points >= 900 && r.me.points <= 1000, 'SSE: p1 fast-correct points should be 900-1000, got ' + (r.me && r.me.points));
  host.close(); p1.close();
}

// ---------- Phase C: dedup — same ntfy id delivered twice over SSE ----------
async function runDedup(fake) {
  var got = [];
  var bus = Live.createNtfyBus('TEST01', {});
  bus.subscribe('p6arena/TEST01/host');
  bus.onMessage(function (t, m) { got.push(m); });
  await sleep(1500); // 等 SSE 連上
  bus.publish('p6arena/TEST01/host', { t: 'ping', n: 1 });
  await waitFor(function () { return got.length >= 1; }, 10000, 'dedup first delivery');
  check(got.length === 1, 'dedup: first delivery should arrive once, got ' + got.length);
  var id = fake.lastId('p6-arena-TEST01');
  check(!!id, 'dedup: fake server should have stored the message');
  check(fake.redeliver('p6-arena-TEST01', id) === true, 'dedup: fake server should redeliver by id');
  await sleep(1500);
  check(got.length === 1, 'dedup: same ntfy id redelivered should be ignored, got ' + got.length);
  bus.publish('p6arena/TEST01/host', { t: 'ping', n: 2 });
  await waitFor(function () { return got.length >= 2; }, 10000, 'dedup second delivery');
  check(got.length === 2 && got[1].n === 2, 'dedup: a different message should still arrive, got ' + JSON.stringify(got));
  bus.end();
}

(async function main() {
  var fake = createFakeNtfy();
  var port = await fake.listen();
  Live.NTFY_BASE = 'http://127.0.0.1:' + port;
  try {
    await runPollingFlow();
    global.EventSource = FakeEventSource;
    try {
      await runSseFlow();
      await runDedup(fake);
    } finally {
      delete global.EventSource;
    }
  } catch (e) {
    bad.push('ntfy flow threw: ' + (e && e.stack ? e.stack : e));
  }
  fake.close();
  if (bad.length) {
    console.log('=== NTFY BAD (' + bad.length + ') ===');
    bad.forEach(function (b) { console.log('  - ' + b); });
    process.exit(1);
  }
  console.log('=== NTFY OK === polling full flow + late joiner, SSE full flow, duplicate-id dedup all pass (fake server on 127.0.0.1:' + port + ')');
  process.exit(0);
})().catch(function (e) { console.error('harness crashed:', e); process.exit(2); });
