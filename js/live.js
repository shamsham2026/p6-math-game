/**
 * 小六數學競技場 — Kahoot 式即時搶答（教師開場 / 學生掃碼加入）。
 * 技術：預設用 Cloudflare 中轉（純 HTTPS 短輪詢，js/cf-bus.js）；網址加
 * ?bus=ntfy 先至用 ntfy（js/ntfy-bus.js），?bus=mqtt 先至用免費公開 MQTT
 * broker（broker.emqx.io 為主，hivemq / mosquitto 後備）。每場一個房間碼，
 * 房間主題 p6arena/<room>/host 及 p6arena/<room>/player/<id>。沒有伺服器、
 * 沒有登入、沒有帳戶。題目由教師端（host）出，學生各自用自己裝置搶答。
 * 計分（Kahoot 式）：答啱 500–1000 分，愈快愈多；答錯 / 唔答 = 0 分。
 * 計時以學生裝置收到題目一刻起計（避免兩邊時鐘唔同步）。
 * 依賴：全域 createCfBus（js/cf-bus.js）、createNtfyBus（js/ntfy-bus.js，
 * 後備）、mqtt（js/mqtt.min.js，後備）、qrcode（js/qrcode.js）、Topics、
 * U、Frac。
 */
(function (global) {
  'use strict';

  // 排頭係 443 埠（標準 HTTPS 埠，學校防火牆通常唔擋）；其餘三個係後備。
  var BROKERS = [
    'wss://mqtt.eclipseprojects.io:443/mqtt',
    'wss://broker.emqx.io:8084/mqtt',
    'wss://broker.hivemq.com:8884/mqtt',
    'wss://test.mosquitto.org:8081/mqtt'
  ];
  // 房間碼：6 個字元，剔走易撈亂的 I、L、O、0、1。
  var CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  var TIME_LIMITS = [20, 30, 60];
  var DEFAULT_TIME_LIMIT = 30;

  function hostTopic(room) { return 'p6arena/' + room + '/host'; }
  function playerTopic(room, pid) { return 'p6arena/' + room + '/player/' + pid; }
  function playerWild(room) { return 'p6arena/' + room + '/player/+'; }

  function makeRoomCode() {
    var s = '';
    for (var i = 0; i < 6; i++) s += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    return s;
  }

  function makePlayerId() {
    return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function joinUrl(code) {
    var base = '';
    if (global.location) base = global.location.origin + global.location.pathname;
    return base + '?room=' + code;
  }

  function roomFromUrl() {
    if (!global.location || !global.location.search) return '';
    var m = global.location.search.match(/[?&]room=([A-Za-z0-9]{6})/);
    return m ? m[1].toUpperCase() : '';
  }

  // Kahoot 式計分：答啱即刻 500 分，剩低 500 分按速度遞減；答錯 / 唔答 0 分。
  function scoreFor(correct, ms, limitMs) {
    if (!correct) return 0;
    if (ms == null || isNaN(ms) || ms < 0) ms = limitMs;
    if (ms > limitMs) ms = limitMs;
    return 500 + Math.round(500 * (1 - ms / limitMs));
  }

  function isNum(v) { return typeof v === 'number' && isFinite(v); }

  function almostEq(a, b) {
    if (typeof global.U !== 'undefined' && U.almostEqual) return U.almostEqual(a, b, 0.001);
    return Math.abs(a - b) < 0.001;
  }

  // 數字答案的干擾項：±1、±2、×2、÷2、±10%，去重、保持正數（除非答案本身係 0 或負數）。
  function numDistractors(ans, count) {
    var cands = [];
    var push = function (v) {
      if (!isNum(v)) return;
      v = Math.round(v * 100) / 100;
      if (v < 0 && ans >= 0) return;
      if (almostEq(v, ans)) return;
      for (var i = 0; i < cands.length; i++) if (almostEq(cands[i], v)) return;
      cands.push(v);
    };
    push(ans + 1); push(ans - 1); push(ans + 2); push(ans - 2);
    push(ans * 2); push(ans / 2); push(ans + 10); push(ans - 10);
    push(ans * 1.1); push(ans * 0.9); push(ans + 0.5); push(ans - 0.5);
    push(ans + 5); push(ans - 5); push(ans + 100); push(ans - 100);
    return cands.slice(0, count);
  }

  function fmtNum(v) {
    if (Math.round(v * 100) / 100 === Math.round(v)) return String(Math.round(v));
    return String(Math.round(v * 100) / 100);
  }

  // 由小數值還原最簡分數（conv / frac4 的分數題答案本身係 whole + n/d 的數字）。
  function fracParts(value) {
    var whole = Math.floor(value);
    var frac = value - whole;
    if (frac < 0.001) return { whole: whole, n: 0, d: 1 };
    for (var d = 2; d <= 100; d++) {
      var n = Math.round(frac * d);
      if (n > 0 && Math.abs(frac - n / d) < 0.001) {
        var g = (typeof global.Frac !== 'undefined' && Frac.gcd) ? Frac.gcd(n, d) : 1;
        return { whole: whole, n: n / g, d: d / g };
      }
    }
    return null;
  }

  function fracLabelHtml(whole, n, d) {
    if (typeof global.Frac !== 'undefined' && Frac.html) return Frac.html(n, d, { whole: whole || 0 });
    return (whole ? whole + '又' : '') + n + '/' + d;
  }

  function fracDistractors(parts, count) {
    var out = [];
    var seen = {};
    var push = function (w, n, d) {
      if (n <= 0 || d <= 1 || n >= d * 4) return;
      var g = (typeof global.Frac !== 'undefined' && Frac.gcd) ? Frac.gcd(n, d) : 1;
      n = n / g; d = d / g;
      var key = w + '|' + n + '/' + d;
      if (seen[key]) return;
      if (w === parts.whole && n === parts.n && d === parts.d) return;
      seen[key] = true;
      out.push({ whole: w, n: n, d: d, value: w + n / d });
    };
    var w = parts.whole, n = parts.n, d = parts.d;
    push(w, n + 1, d); push(w, n - 1, d); push(w, n, d + 1); push(w, n, d - 1);
    push(w, n + 2, d); push(w, d - n, d); push(w, n, d + 2); push(w + 1, n, d);
    push(w, n + 1, d + 1); push(w, 1, d); push(w, n, d - 2);
    return out.slice(0, count);
  }

  // 將任何競技場題目轉做選擇題（即時搶答只接受點選答案）。
  // 回傳 { promptHtml, choices: [{ v, label, labelHtml }], answer, answerHtml }，轉唔到就回傳 null。
  function toMC(q) {
    if (!q) return null;
    var i, choices;
    if (q.type === 'mc') {
      choices = (q.choices || []).map(function (c) {
        return { v: c.value, label: c.label, labelHtml: c.labelHtml || null };
      });
      if (choices.length < 2) return null;
      return { promptHtml: q.promptHtml, choices: choices, answer: q.answer, answerHtml: q.answerHtml || '' };
    }
    if (q.type === 'tf') {
      return {
        promptHtml: q.promptHtml,
        choices: [{ v: true, label: '正確', labelHtml: null }, { v: false, label: '錯誤', labelHtml: null }],
        answer: !!q.answer,
        answerHtml: q.answer ? '正確' : '錯誤'
      };
    }
    if (q.type !== 'fill') return null; // multi / compare 唔適合搶答，host 會換題
    var ans = q.answer;
    if (q.inputMode === 'fraction' && isNum(ans)) {
      var parts = fracParts(ans);
      if (!parts || parts.n === 0) return null;
      var ds = fracDistractors(parts, 3);
      if (ds.length < 3) return null;
      choices = [{ v: ans, label: null, labelHtml: fracLabelHtml(parts.whole, parts.n, parts.d) }];
      for (i = 0; i < ds.length; i++) {
        choices.push({ v: ds[i].value, label: null, labelHtml: fracLabelHtml(ds[i].whole, ds[i].n, ds[i].d) });
      }
      return { promptHtml: q.promptHtml, choices: shuffle(choices), answer: ans, answerHtml: q.answerHtml || fracLabelHtml(parts.whole, parts.n, parts.d) };
    }
    if (isNum(ans)) {
      var ds2 = numDistractors(ans, 3);
      if (ds2.length < 3) return null;
      choices = [{ v: ans, label: fmtNum(ans), labelHtml: null }];
      for (i = 0; i < ds2.length; i++) choices.push({ v: ds2[i], label: fmtNum(ds2[i]), labelHtml: null });
      return { promptHtml: q.promptHtml, choices: shuffle(choices), answer: ans, answerHtml: q.answerHtml || fmtNum(ans) };
    }
    if (typeof ans === 'string') {
      // 比：答案係 "a:b" 字串。
      var m = ans.match(/^(\d+)\s*[:：]\s*(\d+)$/);
      if (!m) return null;
      var a = parseInt(m[1], 10), b = parseInt(m[2], 10);
      var rds = [];
      var seenR = {};
      var pushR = function (x, y) {
        if (x <= 0 || y <= 0 || (x === a && y === b)) return;
        var k = x + ':' + y;
        if (seenR[k]) return;
        seenR[k] = true;
        rds.push(k);
      };
      pushR(a + 1, b); pushR(a, b + 1); pushR(b, a); pushR(a + 2, b);
      pushR(a, b + 2); pushR(a * 2, b); pushR(a, b * 2); pushR(a + 1, b + 1);
      if (rds.length < 3) return null;
      choices = [{ v: ans, label: ans, labelHtml: null }];
      for (i = 0; i < 3; i++) choices.push({ v: rds[i], label: rds[i], labelHtml: null });
      return { promptHtml: q.promptHtml, choices: shuffle(choices), answer: ans, answerHtml: q.answerHtml || ans };
    }
    return null;
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function boardOf(players) {
    var list = Object.keys(players).map(function (id) {
      var p = players[id];
      return { id: id, name: p.name, points: p.points, totalMs: p.totalMs || 0 };
    });
    list.sort(function (x, y) {
      if (y.points !== x.points) return y.points - x.points;
      return x.totalMs - y.totalMs;
    });
    var rank = 0, prev = null;
    list.forEach(function (p, i) {
      if (prev === null || p.points !== prev) rank = i + 1;
      p.rank = rank;
      prev = p.points;
    });
    return list;
  }

  // ---- MQTT bus（帶 broker 後備；mqttLib 預設用全域 mqtt）----
  function createBus(mqttLib, opts) {
    opts = opts || {};
    var urls = opts.brokers || BROKERS.slice();
    var lib = mqttLib || global.mqtt;
    var client = null, handler = null, idx = 0, connected = false, ended = false;
    var subs = [];
    function tryNext() {
      if (ended) return;
      if (idx >= urls.length) {
        if (opts.onError) opts.onError(new Error('連唔到任何 broker（試過 ' + urls.length + ' 個）'));
        return;
      }
      var url = urls[idx++];
      try {
        client = lib.connect(url, {
          clientId: 'p6-' + Math.random().toString(36).slice(2, 10),
          reconnectPeriod: 0,
          connectTimeout: 8000,
          clean: true
        });
      } catch (e) {
        tryNext();
        return;
      }
      client.on('connect', function () {
        connected = true;
        for (var i = 0; i < subs.length; i++) { try { client.subscribe(subs[i]); } catch (e) {} }
        if (opts.onConnect) opts.onConnect(url);
      });
      client.on('message', function (t, payload) {
        if (!handler) return;
        try { handler(t, JSON.parse(payload.toString())); } catch (e) {}
      });
      client.on('close', function () {
        if (!connected && !ended) tryNext();
      });
      client.on('error', function () {});
    }
    tryNext();
    return {
      publish: function (topic, obj) {
        if (client && connected) { try { client.publish(topic, JSON.stringify(obj)); } catch (e) {} }
      },
      subscribe: function (topic) {
        subs.push(topic);
        if (client && connected) { try { client.subscribe(topic); } catch (e) {} }
      },
      onMessage: function (fn) { handler = fn; },
      end: function () { ended = true; if (client) { try { client.end(true); } catch (e) {} } }
    };
  }

  // ---- 預設傳輸：Cloudflare 中轉（純 HTTPS 短輪詢）；網址加 ?bus=ntfy
  // 先至用 ntfy，?bus=mqtt 先至用 MQTT ----
  function useMqttTransport() {
    try {
      if (!global.location || !global.location.search) return false;
      return /(?:^|[?&])bus=mqtt(?:&|$)/.test(global.location.search);
    } catch (e) { return false; }
  }

  function useNtfyTransport() {
    try {
      if (!global.location || !global.location.search) return false;
      return /(?:^|[?&])bus=ntfy(?:&|$)/.test(global.location.search);
    } catch (e) { return false; }
  }

  function createDefaultBus(room, opts) {
    opts = opts || {};
    if (useMqttTransport()) return createBus(opts.mqttLib, opts);
    if (useNtfyTransport()) {
      if (typeof global.createNtfyBus === 'function') return global.createNtfyBus(room, opts);
      return createBus(opts.mqttLib, opts);
    }
    if (typeof global.createCfBus === 'function') return global.createCfBus(room, opts);
    if (typeof global.createNtfyBus === 'function') return global.createNtfyBus(room, opts);
    return createBus(opts.mqttLib, opts);
  }

  // ---- Host（教師端）----
  function createHost(opts) {
    opts = opts || {};
    var room = opts.room || makeRoomCode();
    var topic = opts.topic || 'frac4';
    var difficulty = opts.difficulty || 'normal';
    var count = opts.count || 10;
    var timeLimit = opts.timeLimit || DEFAULT_TIME_LIMIT;
    var onEvent = opts.onEvent || function () {};
    var onConnect = function (url) { onEvent('connected', { url: url, room: room }); };
    var onError = function (e) { onEvent('error', { message: e.message }); };
    var bus = opts.busFactory ? opts.busFactory({ room: room, onConnect: onConnect, onError: onError }) : createDefaultBus(room, { brokers: opts.brokers, onConnect: onConnect, onError: onError });
    var players = {}; // id -> { name, points, totalMs }
    var questions = []; // toMC 後的問題
    var index = -1;
    var phase = 'lobby'; // lobby | question | reveal | end
    var answers = {}; // playerId -> { choice, ms, correct, delta }
    var timer = null;

    bus.subscribe(playerWild(room));
    bus.onMessage(function (t, msg) {
      if (!msg || typeof msg !== 'object') return;
      if (msg.t === 'join') onJoin(msg);
      else if (msg.t === 'answer') onAnswer(msg);
    });

    function emit(type, data) { onEvent(type, data || {}); }

    function dedupeName(name) {
      var taken = {};
      Object.keys(players).forEach(function (id) { taken[players[id].name] = true; });
      if (!taken[name]) return name;
      var n = 2;
      while (taken[name + ' ' + n]) n++;
      return name + ' ' + n;
    }

    function onJoin(msg) {
      if (phase === 'end') return;
      var id = msg.playerId;
      var name = String(msg.name || '同學').slice(0, 12);
      if (!players[id]) {
        players[id] = { name: dedupeName(name), points: 0, totalMs: 0 };
        bus.publish(playerTopic(room, id), { t: 'welcome', playerId: id, name: players[id].name, room: room, topic: topic, difficulty: difficulty, count: count, timeLimit: timeLimit, phase: phase });
      } else {
        bus.publish(playerTopic(room, id), { t: 'welcome', playerId: id, name: players[id].name, room: room, topic: topic, difficulty: difficulty, count: count, timeLimit: timeLimit, phase: phase });
      }
      emit('lobby', { players: boardOf(players) });
      if (phase === 'question' && index >= 0) {
        // 遲入場：只補發而家嗰題，唔重置計時同已收嘅答案
        publishQuestion();
      }
    }

    function buildQuestions() {
      var out = [];
      var guard = 0;
      while (out.length < count && guard < count * 12) {
        guard++;
        var q;
        try { q = global.Topics.generateOne(topic, difficulty); } catch (e) { break; }
        var mc = toMC(q);
        if (mc) out.push(mc);
      }
      return out;
    }

    function publishQuestion() {
      var q = questions[index];
      bus.publish(hostTopic(room), {
        t: 'question', n: index, total: questions.length,
        promptHtml: q.promptHtml, choices: q.choices, timeLimit: timeLimit
      });
    }

    function sendQuestion() {
      answers = {};
      phase = 'question';
      publishQuestion();
      emit('question', { n: index, total: questions.length, question: questions[index], answered: 0, players: Object.keys(players).length });
      clearTimeout(timer);
      timer = setTimeout(function () { reveal(); }, timeLimit * 1000);
    }

    function onAnswer(msg) {
      if (phase !== 'question' || msg.n !== index) return;
      var id = msg.playerId;
      if (!players[id] || answers[id]) return; // 每人每題只計第一次
      var q = questions[index];
      var correct = isNum(q.answer) && isNum(msg.choice)
        ? almostEq(msg.choice, q.answer)
        : String(msg.choice) === String(q.answer);
      var ms = isNum(msg.ms) ? msg.ms : timeLimit * 1000;
      var delta = scoreFor(correct, ms, timeLimit * 1000);
      answers[id] = { choice: msg.choice, ms: ms, correct: correct, delta: delta };
      players[id].points += delta;
      players[id].totalMs += ms;
      emit('answered', { answered: Object.keys(answers).length, players: Object.keys(players).length });
      if (Object.keys(answers).length >= Object.keys(players).length && Object.keys(players).length > 0) {
        reveal();
      }
    }

    function reveal() {
      if (phase !== 'question') return;
      clearTimeout(timer);
      phase = 'reveal';
      var q = questions[index];
      var board = boardOf(players);
      bus.publish(hostTopic(room), {
        t: 'reveal', n: index, total: questions.length,
        correct: q.answer, answerHtml: q.answerHtml || '',
        board: board, answered: Object.keys(answers).length, players: Object.keys(players).length
      });
      emit('reveal', { n: index, total: questions.length, question: q, board: board, answered: Object.keys(answers).length, players: Object.keys(players).length });
    }

    return {
      room: room, topic: topic, difficulty: difficulty, count: count, timeLimit: timeLimit,
      getPhase: function () { return phase; },
      getPlayers: function () { return boardOf(players); },
      getQuestions: function () { return questions; },
      getIndex: function () { return index; },
      start: function () {
        questions = buildQuestions();
        if (!questions.length) { emit('error', { message: '出唔到題，請再試一次。' }); return false; }
        index = 0;
        bus.publish(hostTopic(room), { t: 'start', total: questions.length, topic: topic, difficulty: difficulty, timeLimit: timeLimit });
        sendQuestion();
        return true;
      },
      reveal: reveal,
      next: function () {
        if (phase !== 'reveal') return false;
        if (index + 1 >= questions.length) {
          phase = 'end';
          var board = boardOf(players);
          bus.publish(hostTopic(room), { t: 'end', board: board });
          emit('end', { board: board });
          return false;
        }
        index++;
        sendQuestion();
        return true;
      },
      end: function () {
        clearTimeout(timer);
        phase = 'end';
        var board = boardOf(players);
        bus.publish(hostTopic(room), { t: 'end', board: board });
        emit('end', { board: board });
      },
      close: function () { clearTimeout(timer); bus.end(); }
    };
  }

  // ---- Player（學生端）----
  function createPlayer(opts) {
    opts = opts || {};
    var room = opts.room || '';
    var name = String(opts.name || '同學').slice(0, 12);
    var onEvent = opts.onEvent || function () {};
    var playerId = makePlayerId();
    var onConnect = function (url) {
      bus.publish(playerTopic(room, playerId), { t: 'join', playerId: playerId, name: name });
      onEvent('connected', { url: url });
    };
    var onError = function (e) { onEvent('error', { message: e.message }); };
    var bus = opts.busFactory ? opts.busFactory({ room: room, onConnect: onConnect, onError: onError }) : createDefaultBus(room, { brokers: opts.brokers, onConnect: onConnect, onError: onError });
    if (opts.busFactory) {
      // 測試用 mock bus：冇 onConnect，加入要手動發
      setTimeout(function () { bus.publish(playerTopic(room, playerId), { t: 'join', playerId: playerId, name: name }); }, 0);
    }
    var phase = 'join'; // join | lobby | question | answered | reveal | end
    var myName = name, myPoints = 0, myRank = null;
    var cur = null; // { n, total, timeLimit }
    var receivedAt = 0;
    var lastResult = null;

    bus.subscribe(hostTopic(room));
    bus.subscribe(playerTopic(room, playerId));
    bus.onMessage(function (t, msg) {
      if (!msg || typeof msg !== 'object') return;
      if (msg.t === 'welcome' && msg.playerId === playerId) {
        myName = msg.name || myName;
        phase = 'lobby';
        onEvent('welcome', { name: myName, room: room });
      } else if (msg.t === 'start') {
        phase = 'question';
        onEvent('start', { total: msg.total });
      } else if (msg.t === 'question') {
        cur = { n: msg.n, total: msg.total, timeLimit: msg.timeLimit };
        receivedAt = Date.now();
        phase = 'question';
        onEvent('question', { n: msg.n, total: msg.total, promptHtml: msg.promptHtml, choices: msg.choices, timeLimit: msg.timeLimit });
      } else if (msg.t === 'reveal') {
        phase = 'reveal';
        var me = null;
        (msg.board || []).forEach(function (p) { if (p.id === playerId) me = p; });
        if (me) { myPoints = me.points; myRank = me.rank; }
        var myCorrect = null;
        if (lastResult && lastResult.choice !== undefined) {
          myCorrect = isNum(msg.correct) && isNum(lastResult.choice)
            ? almostEq(lastResult.choice, msg.correct)
            : String(lastResult.choice) === String(msg.correct);
        }
        lastResult = { choice: lastResult ? lastResult.choice : undefined, correct: myCorrect, points: myPoints, rank: myRank, board: msg.board || [] };
        onEvent('reveal', { n: msg.n, total: msg.total, correct: msg.correct, myCorrect: myCorrect, answerHtml: msg.answerHtml, board: msg.board || [], me: me, answered: msg.answered, players: msg.players });
      } else if (msg.t === 'end') {
        phase = 'end';
        var me2 = null;
        (msg.board || []).forEach(function (p) { if (p.id === playerId) me2 = p; });
        if (me2) { myPoints = me2.points; myRank = me2.rank; }
        onEvent('end', { board: msg.board || [], me: me2 });
      }
    });

    return {
      playerId: playerId, room: room,
      getPhase: function () { return phase; },
      getName: function () { return myName; },
      getPoints: function () { return myPoints; },
      getRank: function () { return myRank; },
      answer: function (choice) {
        if (phase !== 'question' || !cur) return false;
        var ms = Date.now() - receivedAt;
        bus.publish(playerTopic(room, playerId), { t: 'answer', playerId: playerId, n: cur.n, choice: choice, ms: ms });
        phase = 'answered';
        // 記低自己揀咗乜，等 reveal 嗰陣對返啱唔啱
        lastResult = { choice: choice, ms: ms };
        onEvent('answered', { choice: choice, ms: ms });
        return true;
      },
      close: function () { bus.end(); }
    };
  }

  // ---- QR（canvas 畫法，同對稱圖形遊戲一樣：qrcode-generator + fillRect）----
  function drawQr(canvas, text) {
    if (typeof global.qrcode === 'undefined' || !canvas || !canvas.getContext) return false;
    var q = qrcode(0, 'M');
    q.addData(text);
    q.make();
    var n = q.getModuleCount();
    var quiet = 4;
    var size = canvas.width;
    var cell = size / (n + quiet * 2);
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#292524';
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (q.isDark(r, c)) ctx.fillRect((c + quiet) * cell, (r + quiet) * cell, Math.ceil(cell), Math.ceil(cell));
      }
    }
    return true;
  }

  global.Live = {
    BROKERS: BROKERS,
    TIME_LIMITS: TIME_LIMITS,
    DEFAULT_TIME_LIMIT: DEFAULT_TIME_LIMIT,
    makeRoomCode: makeRoomCode,
    makePlayerId: makePlayerId,
    joinUrl: joinUrl,
    roomFromUrl: roomFromUrl,
    scoreFor: scoreFor,
    toMC: toMC,
    fracParts: fracParts,
    NTFY_BASE: 'https://ntfy.sh',
    createNtfyBus: (typeof global.createNtfyBus === 'function' ? global.createNtfyBus : null),
    CF_BASE: 'https://arena-relay.junesham.workers.dev',
    createCfBus: (typeof global.createCfBus === 'function' ? global.createCfBus : null),
    createBus: createBus,
    createDefaultBus: createDefaultBus,
    createHost: createHost,
    createPlayer: createPlayer,
    drawQr: drawQr,
    hostTopic: hostTopic,
    playerTopic: playerTopic
  };
})(typeof window !== 'undefined' ? window : globalThis);
