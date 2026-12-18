/* 玩完分析＋跟進（試點：小數四則／分數四則／百分數）
   每題由出題器標記觀念（q.concept）；跟進題只抽分析卡弱觀念的新題，不重用錯題。
   只存本機，不上載、不收姓名。 */
(function (global) {
  'use strict';
  var CONCEPTS = {
    dec4: [
      { id: 'dec-align', name: '小數點對齊（加減）', tip: '加減先將小數點對齊，位值先啱。', kw: ['小數點對齊', '＋', '－'] },
      { id: 'dec-shift', name: '小數點移位（×／÷10、100、1000）', tip: '乘10/100/1000向右移，除就向左移。', kw: ['向右移', '向左移', '× 10', '× 100', '÷ 10', '÷ 100'] },
      { id: 'dec-mul', name: '小數乘法小數位', tip: '先當整數計，再數因數共有多少位小數。', kw: ['位小數', '×'] },
      { id: 'dec-div', name: '小數除法移位', tip: '除數被除數同時乘10變整數先除。', kw: ['同時乘', '÷'] },
      { id: 'dec-compare', name: '小數大小比較', tip: '逐個計，看位值不要看位數多就大。', kw: ['最大', '比較'] }
    ],
    frac4: [
      { id: 'frac-same', name: '同分母加減', tip: '分母不變，只計分子。', kw: ['同分母'] },
      { id: 'frac-common', name: '通分母加減', tip: '異分母先通分母先加減。', kw: ['通分', '公分母'] },
      { id: 'frac-simplify', name: '約簡最簡分數', tip: '分子分母同除最大公因數。', kw: ['最簡', '約簡', '最大公因數'] },
      { id: 'frac-muldiv', name: '分數乘除', tip: '乘法分子乘分子；除法乘倒數。', kw: ['倒數', '×', '÷'] },
      { id: 'frac-part', name: '分數求量（應用題）', tip: '先求一份是多少，再乘份數。', kw: ['送了', '餘下', '佔'] },
      { id: 'frac-compare', name: '分數大小比較', tip: '化成同分母或小數再比較。', kw: ['哪一個分數最大'] },
      { id: 'frac-conv', name: '分數小數百分數互化', tip: '分母化成100即百分數，分子除分母即小數。', kw: ['等於百分之幾', '等於哪一個小數'] }
    ],
    pct: [
      { id: 'pct-conv', name: '百分數小數分數互化', tip: '百分數即分母100，化小數除100。', kw: ['等於哪一個', '百分之幾', '分母是 100'] },
      { id: 'pct-of', name: '求一個數的百分之幾', tip: '先化小數或求10%再乘。', kw: ['% 的', '的 10%'] },
      { id: 'pct-discount', name: '折扣', tip: '幾折即原價百分之幾十。', kw: ['折'] },
      { id: 'pct-rate', name: '求百分率（部分佔全部）', tip: '部分÷全部，再化百分數。', kw: ['佔全班', '佔'] },
      { id: 'pct-change', name: '增減百分率／利息', tip: '增減量÷原來量；利息=本金×年利率×年期。', kw: ['增加', '減少', '利息', '年利率'] }
    ]
  };
  function strip(html) { return String(html || '').replace(/<[^>]+>/g, ' '); }
  function conceptOf(q) {
    if (!q || !CONCEPTS[q.topic]) return null;
    if (q.concept) {
      for (var i = 0; i < CONCEPTS[q.topic].length; i++) {
        if (CONCEPTS[q.topic][i].id === q.concept) return CONCEPTS[q.topic][i];
      }
    }
    var text = strip(q.promptHtml) + ' ' + strip(q.guide && q.guide.explainHtml) + ' ' + strip(q.guide && q.guide.stepPromptHtml);
    var best = null, bestScore = 0;
    CONCEPTS[q.topic].forEach(function (c) {
      var score = 0;
      c.kw.forEach(function (k) { if (text.indexOf(k) >= 0) score += k.length > 2 ? 3 : 1; });
      if (score > bestScore) { bestScore = score; best = c; }
    });
    return best || CONCEPTS[q.topic][0];
  }
  function analyse(topic, events, reviews) {
    if (!CONCEPTS[topic]) return null;
    var stats = {};
    (events || []).forEach(function (e) {
      if (!e.question) return;
      var c = conceptOf(e.question); if (!c) return;
      if (!stats[c.id]) stats[c.id] = { concept: c, total: 0, wrong: 0 };
      stats[c.id].total++;
      if (!e.ok) stats[c.id].wrong++;
    });
    // 舊事件無 question 時，用錯題補
    if (!Object.keys(stats).length) {
      (reviews || []).forEach(function (r) {
        var c = conceptOf(r.question); if (!c) return;
        if (!stats[c.id]) stats[c.id] = { concept: c, total: 1, wrong: 1 };
        else { stats[c.id].total++; stats[c.id].wrong++; }
      });
    }
    var list = Object.keys(stats).map(function (k) { return stats[k]; });
    if (!list.length) return null;
    var weak = list.filter(function (s) { return s.wrong > 0; })
      .sort(function (a, b) { return b.wrong - a.wrong || b.wrong / b.total - a.wrong / a.total; });
    var strong = list.filter(function (s) { return s.wrong === 0 && s.total >= 2; })
      .sort(function (a, b) { return b.total - a.total; });
    var wrongTotal = weak.reduce(function (n, s) { return n + s.wrong; }, 0);
    return { weak: weak, strong: strong, wrongTotal: wrongTotal,
      weakConcept: weak.length ? weak[0].concept : null,
      followCount: Math.min(8, Math.max(4, wrongTotal * 2)) };
  }
  // 跟進題：只抽弱觀念的新題（4-8題），不重用錯題、不混其他觀念。
  function generateFollowUp(topic, conceptId, count, diffs, excludeQuestions) {
    count = Math.min(8, Math.max(4, count || 4));
    diffs = (diffs && diffs.length) ? diffs : ['normal'];
    var seen = {};
    (excludeQuestions || []).forEach(function (q) {
      if (q && global.Topics) seen[global.Topics.questionKey(q)] = true;
    });
    var list = [], guard = 0;
    // 先用相鄰難度；某觀念只在其他難度出現時，擴到全部難度，保證夠題又不混觀念
    var allDiffs = diffs.concat(['easy', 'normal', 'hard', 'expert']
      .filter(function (d) { return diffs.indexOf(d) < 0; }));
    while (list.length < count && guard < 8000) {
      guard++;
      var pool = guard <= 2000 ? diffs : allDiffs;
      var diff = pool[guard % pool.length];
      var q;
      try { q = global.Topics.generateOne(topic, diff); } catch (e) { continue; }
      if (!q || q.concept !== conceptId) continue;
      var k = global.Topics.questionKey(q);
      if (seen[k]) continue;
      seen[k] = true;
      list.push(q);
    }
    return list;
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function renderCard(topic, events, reviews) {
    var a = analyse(topic, events, reviews);
    if (!a) return '';
    var html = '<div class="analysis-card" style="background:#fff8e1;border:3px solid #f9a825;border-radius:16px;padding:1rem;margin:1rem 0;text-align:left">';
    html += '<h2 class="section-title">🔍 玩完分析</h2>';
    if (!a.weak.length) {
      html += '<p>今次三課題觀念都掌握得好，沒有明顯卡位！可以挑戰下一級難度。</p>';
    } else {
      var w = a.weak[0];
      html += '<p><strong>你今次' + (w.wrong >= 2 ? '卡在' : '可能要留意') + '：' + esc(w.concept.name) +
        '</strong>（錯 ' + w.wrong + '／' + w.total + ' 題）</p>';
      html += '<p>💡 ' + esc(w.concept.tip) + '</p>';
      if (a.weak.length > 1) {
        html += '<p>其他要留意：' + a.weak.slice(1).map(function (s) {
          return esc(s.concept.name) + '（錯' + s.wrong + '）';
        }).join('、') + '</p>';
      }
    }
    if (a.strong.length) html += '<p>⭐ 做得好：' + esc(a.strong[0].concept.name) + '（' + a.strong[0].total + ' 題全對）</p>';
    html += '</div>';
    return html;
  }
  global.Analysis = { CONCEPTS: CONCEPTS, conceptOf: conceptOf, analyse: analyse, renderCard: renderCard, generateFollowUp: generateFollowUp };
})(typeof window !== 'undefined' ? window : globalThis);
