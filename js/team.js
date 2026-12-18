/* 溫習日兩隊對戰：一部機投影，紅藍兩隊同題搶答。
   計時、答錯鎖隊、揭答案、完場慶祝；只用隊名，不收學生資料。 */
(function () {
  'use strict';
  var TOTAL = 10;
  var state = null;
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function selected(attr, fallback) {
    var el = document.querySelector('[' + attr + '].selected');
    return el ? el.getAttribute(attr) : fallback;
  }
  function isTeamMode() { return selected('data-mode', 'solo') === 'team'; }
  function syncSetup() {
    var card = $('team-setup');
    if (card) card.hidden = !isTeamMode();
    var battle = $('battle-setup');
    if (battle && isTeamMode()) battle.hidden = true;
  }
  function show(id) {
    document.querySelectorAll('.screen').forEach(function (el) {
      el.classList.toggle('active', el.id === id);
    });
    window.scrollTo(0, 0);
  }
  function makeQuestions(topic, diff) {
    var out = [], seen = {}, guard = 0;
    while (out.length < TOTAL && guard < 300) {
      guard++;
      var raw;
      try { raw = Topics.generateOne(topic, diff); } catch (e) { continue; }
      var q = (typeof Live !== 'undefined' && Live.toMC) ? Live.toMC(raw) : null;
      if (!q || !q.choices || q.choices.length < 2) continue;
      var key = q.promptHtml + '|' + q.answer;
      if (seen[key]) continue;
      seen[key] = true;
      q.guide = raw.guide || null;
      out.push(q);
    }
    return out;
  }
  function start() {
    var topic = selected('data-topic', 'frac4');
    var diff = selected('data-diff', 'normal');
    var seconds = parseInt(selected('data-team-seconds', '30'), 10) || 30;
    var questions = makeQuestions(topic, diff);
    if (questions.length < 5) { alert('這一個課題暫時出不夠對戰題，請換課題再試。'); return; }
    state = {
      topic: topic, diff: diff, seconds: seconds, questions: questions, idx: 0,
      names: [($('team-name-red').value || '紅隊').trim() || '紅隊',
              ($('team-name-blue').value || '藍隊').trim() || '藍隊'],
      scores: [0, 0], streaks: [0, 0], locked: [false, false],
      left: seconds, timer: null, revealed: false, results: []
    };
    if (typeof SFX !== 'undefined') { SFX.resume(); SFX.start(); }
    show('screen-team');
    renderQuestion();
  }
  function stopTimer() { if (state && state.timer) clearInterval(state.timer); if (state) state.timer = null; }
  function answerText(q) {
    if (q.answerHtml) return q.answerHtml;
    var hit = q.choices.filter(function (c) { return same(c.v, q.answer); })[0];
    return hit ? (hit.labelHtml || esc(hit.label)) : esc(q.answer);
  }
  function same(a, b) {
    if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) < 0.001;
    return String(a) === String(b);
  }
  function renderScores() {
    [0, 1].forEach(function (i) {
      $('team-score-name-' + i).textContent = (i === 0 ? '🔴 ' : '🔵 ') + state.names[i];
      $('team-score-' + i).textContent = state.scores[i];
      $('team-streak-' + i).textContent = state.streaks[i] >= 2 ? ('🔥 連勝 ' + state.streaks[i]) : '';
      $('team-side-name-' + i).textContent = state.names[i] + (state.locked[i] ? '（今題鎖定）' : ' 搶答區');
      $('team-side-' + i).classList.toggle('locked', state.locked[i] || state.revealed);
    });
  }
  function renderQuestion() {
    stopTimer();
    state.locked = [false, false];
    state.revealed = false;
    state.left = state.seconds;
    var q = state.questions[state.idx];
    $('team-play').hidden = false;
    $('team-end').hidden = true;
    $('team-topic').textContent = Topics.TOPICS[state.topic].name + ' · 溫習對戰';
    $('team-qnum').textContent = '第 ' + (state.idx + 1) + ' / ' + state.questions.length + ' 題';
    $('team-question').innerHTML = q.promptHtml;
    $('team-feedback').textContent = '兩隊商量好，按自己那邊答案搶答！';
    $('team-reveal-box').hidden = true;
    $('btn-team-next').hidden = true;
    $('btn-team-reveal').hidden = false;
    [0, 1].forEach(function (side) {
      var box = $('team-choices-' + side);
      box.innerHTML = '';
      q.choices.forEach(function (choice, ci) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'team-choice';
        btn.innerHTML = choice.labelHtml || esc(choice.label);
        btn.addEventListener('click', function () { pick(side, ci, btn); });
        box.appendChild(btn);
      });
    });
    renderScores();
    paintTimer();
    state.timer = setInterval(function () {
      state.left = Math.max(0, state.left - 0.2);
      paintTimer();
      if (state.left <= 0) reveal(-1, '⏰ 時間到！');
    }, 200);
  }
  function paintTimer() {
    $('team-time').textContent = Math.ceil(state.left) + ' 秒';
    $('team-timer-fill').style.width = (state.left / state.seconds * 100) + '%';
    $('team-timer').classList.toggle('urgent', state.left <= 5);
  }
  function pick(side, ci, btn) {
    if (!state || state.revealed || state.locked[side]) return;
    var q = state.questions[state.idx];
    var choice = q.choices[ci];
    if (same(choice.v, q.answer)) {
      btn.classList.add('correct');
      var gained = 100 + Math.round(state.left) * 5 + state.streaks[side] * 20;
      state.scores[side] += gained;
      state.streaks[side]++;
      state.streaks[1 - side] = 0;
      if (typeof SFX !== 'undefined') SFX.correct && SFX.correct();
      reveal(side, '🎉 ' + state.names[side] + ' 答啱，+' + gained + ' 分！');
    } else {
      btn.classList.add('wrong');
      btn.disabled = true;
      state.locked[side] = true;
      state.streaks[side] = 0;
      if (typeof SFX !== 'undefined') SFX.wrong && SFX.wrong();
      $('team-feedback').textContent = '❌ ' + state.names[side] + ' 答錯，今題鎖定；' + state.names[1 - side] + ' 還有機會！';
      renderScores();
      if (state.locked[0] && state.locked[1]) reveal(-1, '兩隊都答錯，揭答案！');
    }
  }
  function reveal(winner, message) {
    if (!state || state.revealed) return;
    state.revealed = true;
    stopTimer();
    var q = state.questions[state.idx];
    document.querySelectorAll('.team-choice').forEach(function (btn, i) {
      btn.disabled = true;
      var choice = q.choices[i % q.choices.length];
      if (same(choice.v, q.answer)) btn.classList.add('correct');
    });
    var explain = q.guide && q.guide.explainHtml ? '<div style="margin-top:.5rem;font-size:1.05rem">' + q.guide.explainHtml + '</div>' : '';
    $('team-reveal-box').innerHTML = '✅ 正確答案：' + answerText(q) + explain;
    $('team-reveal-box').hidden = false;
    $('team-feedback').textContent = message;
    $('btn-team-reveal').hidden = true;
    $('btn-team-next').hidden = false;
    $('btn-team-next').textContent = state.idx + 1 >= state.questions.length ? '完場慶祝 🏆' : '下一題 ▶';
    state.results.push({ q: q, winner: winner });
    renderScores();
  }
  function next() {
    if (!state) return;
    if (state.idx + 1 >= state.questions.length) return finish();
    state.idx++;
    renderQuestion();
  }
  function finish() {
    stopTimer();
    $('team-play').hidden = true;
    var end = $('team-end');
    end.hidden = false;
    var a = state.scores[0], b = state.scores[1];
    var title = a === b ? '🤝 打和！兩隊都好厲害' :
      ('🏆 ' + state.names[a > b ? 0 : 1] + ' 勝出！');
    $('team-winner').textContent = title;
    $('team-final').innerHTML = [0, 1].map(function (i) {
      return '<div class="team-score ' + (i === 0 ? 'red' : 'blue') + '"><div class="tname">' +
        esc(state.names[i]) + '</div><div class="tscore">' + state.scores[i] + '</div><div>分</div></div>';
    }).join('');
    $('team-review').innerHTML = state.results.map(function (r, i) {
      return '<li>第 ' + (i + 1) + ' 題：' + r.q.promptHtml + '<br>✅ ' + answerText(r.q) +
        (r.winner >= 0 ? ' · ' + esc(state.names[r.winner]) + ' 搶到' : ' · 無隊答啱') + '</li>';
    }).join('');
    end.querySelectorAll('.confetti').forEach(function (el) { el.remove(); });
    var colors = ['#ef4444', '#f59e0b', '#22c55e', '#2563eb', '#a855f7', '#ec4899'];
    for (var i = 0; i < 90; i++) {
      var piece = document.createElement('span');
      piece.className = 'confetti';
      piece.style.left = Math.random() * 100 + '%';
      piece.style.background = colors[i % colors.length];
      piece.style.animationDuration = (1.6 + Math.random() * 1.8) + 's';
      piece.style.animationDelay = (Math.random() * 0.7) + 's';
      end.appendChild(piece);
    }
    if (typeof SFX !== 'undefined') SFX.fanfare && SFX.fanfare();
  }
  function home() { stopTimer(); state = null; show('screen-home'); }
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () { setTimeout(syncSetup, 0); });
    });
    document.querySelectorAll('[data-team-seconds]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('[data-team-seconds]').forEach(function (b) { b.classList.toggle('selected', b === btn); });
      });
    });
    var startBtn = $('btn-start');
    if (startBtn) startBtn.addEventListener('click', function (e) {
      if (!isTeamMode()) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      start();
    }, true);
    $('btn-team-reveal').addEventListener('click', function () { reveal(-1, '👀 老師揭答案！'); });
    $('btn-team-next').addEventListener('click', next);
    $('btn-team-quit').addEventListener('click', home);
    $('btn-team-home').addEventListener('click', home);
    $('btn-team-rematch').addEventListener('click', start);
    syncSetup();
  });
  window.TeamBattle = { start: start, isTeamMode: isTeamMode };
})();
