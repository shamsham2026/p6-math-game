/**
 * 速率 (6N8)
 * 符合香港教育局小六數學課程規範：
 * - 距離 = 速率 × 時間；速率 = 距離 ÷ 時間；時間 = 距離 ÷ 速率
 * - 速率單位換算：1 m/s = 3.6 km/h
 * - 答案為整數或一位小數
 */
(function (global) {
  'use strict';

  var U = global.U;
  var GH = global.GH;

  function r1(x) { return U.roundTo(x, 1); }

  function guide(stepPromptHtml, stepType, stepAnswer, afterHintHtml, explainHtml, stepChoices) {
    var g = {
      stepPromptHtml: stepPromptHtml,
      stepType: stepType,
      stepAnswer: stepAnswer,
      afterHintHtml: afterHintHtml,
      explainHtml: explainHtml
    };
    if (stepChoices) g.stepChoices = stepChoices;
    return g;
  }

  function speedQ(prompt, ans, unitText, g) {
    var ex = { inputMode: 'decimal' };
    if (unitText) ex.unitText = unitText;
    if (g) ex.guide = g;
    return GH.fillQ('speed', prompt, r1(ans), ex);
  }

  // ---------- 簡易 ----------
  function genEasy() {
    var kind = U.randInt(1, 3);

    if (kind === 1) {
      // 距離 = 速率 × 時間
      var v = U.pick([30, 40, 50, 60, 70, 80, 90]);
      var t = U.randInt(2, 6);
      var d = v * t;
      return speedQ(
        GH.lead('一架車以時速 ' + v + ' 公里行駛 ' + t + ' 小時，共行了幾多公里？'),
        d, '公里',
        guide('距離 = 速率 × 時間：' + v + ' × ' + t + ' 是幾多？',
          'fill', d,
          '對了！距離就是 ' + d + ' 公里。',
          v + ' × ' + t + ' = ' + d + ' 公里。')
      );
    }

    if (kind === 2) {
      // 速率 = 距離 ÷ 時間
      var t2 = U.randInt(2, 6);
      var v2 = U.pick([30, 40, 50, 60, 70, 80]);
      var d2 = v2 * t2;
      return speedQ(
        GH.lead('一架車 ' + t2 + ' 小時行了 ' + d2 + ' 公里，平均時速是幾多公里？'),
        v2, '公里/小時',
        guide('速率 = 距離 ÷ 時間：' + d2 + ' ÷ ' + t2 + ' 是幾多？',
          'fill', v2,
          '對了！平均時速就是 ' + v2 + ' 公里。',
          d2 + ' ÷ ' + t2 + ' = ' + v2 + ' 公里/小時。')
      );
    }

    // 時間 = 距離 ÷ 速率
    var v3 = U.pick([30, 40, 50, 60, 80]);
    var t3 = U.randInt(2, 5);
    var d3 = v3 * t3;
    return speedQ(
      GH.lead('一架車以時速 ' + v3 + ' 公里行駛 ' + d3 + ' 公里，需要幾多小時？'),
      t3, '小時',
      guide('時間 = 距離 ÷ 速率：' + d3 + ' ÷ ' + v3 + ' 是幾多？',
        'fill', t3,
        '對了！需要 ' + t3 + ' 小時。',
        d3 + ' ÷ ' + v3 + ' = ' + t3 + ' 小時。')
    );
  }

  // ---------- 普通 ----------
  function genNormal() {
    var kind = U.randInt(1, 3);

    if (kind === 1) {
      // 小數時間
      var v = U.pick([40, 60, 80, 100]);
      var t = U.pick([1.5, 2.5, 3.5, 4.5]);
      var d = r1(v * t);
      return speedQ(
        GH.lead('一架車以時速 ' + v + ' 公里行駛 ' + t + ' 小時，共行了幾多公里？'),
        d, '公里',
        guide('距離 = 速率 × 時間：' + v + ' × ' + t + '，先當整數計，' + v + ' × ' + Math.round(t * 10) + ' 是幾多？',
          'fill', v * Math.round(t * 10),
          '對了！再點上小數點。',
          v + ' × ' + t + ' = ' + d + ' 公里。')
      );
    }

    if (kind === 2) {
      // km/h 與 m/s 互換
      var kmh = U.pick([36, 54, 72, 90, 108]);
      var ms = kmh / 3.6;
      var askMs = U.randInt(0, 1) === 1;
      if (askMs) {
        return speedQ(
          GH.lead('時速 ' + kmh + ' 公里等於每秒幾多米？（1 m/s = 3.6 km/h）'),
          ms, '米/秒',
          guide('由 km/h 化為 m/s，要除以 3.6：' + kmh + ' ÷ 3.6 是幾多？',
            'fill', ms,
            '對了！' + kmh + ' km/h = ' + ms + ' m/s。',
            kmh + ' ÷ 3.6 = ' + ms + ' 米/秒。')
        );
      }
      return speedQ(
        GH.lead('每秒 ' + ms + ' 米等於時速幾多公里？（1 m/s = 3.6 km/h）'),
        kmh, '公里/小時',
        guide('由 m/s 化為 km/h，要乘以 3.6：' + ms + ' × 3.6 是幾多？',
          'fill', kmh,
          '對了！' + ms + ' m/s = ' + kmh + ' km/h。',
          ms + ' × 3.6 = ' + kmh + ' 公里/小時。')
      );
    }

    // 應用題：跑步
    var v3 = U.pick([6, 8, 10, 12]);
    var t3 = U.pick([15, 20, 30, 45]);
    var d3 = r1(v3 * t3 / 60);
    var name = GH.name();
    return speedQ(
      GH.word(name + '跑步的速率是每小時 ' + v3 + ' 公里，跑了 ' + t3 + ' 分鐘，共跑了幾多公里？'),
      d3, '公里',
      guide('先將分鐘化為小時：' + t3 + ' 分鐘 = 幾多小時？',
        'fill', r1(t3 / 60),
        '對了！' + t3 + ' 分鐘 = ' + r1(t3 / 60) + ' 小時。',
        '距離 = ' + v3 + ' × ' + r1(t3 / 60) + ' = ' + d3 + ' 公里。')
    );
  }

  // ---------- 挑戰 ----------
  function genHard() {
    var kind = U.randInt(1, 4);

    if (kind === 4) {
      // Pre-S1 比較速率：邊位行得最快？
      var people = [];
      var tries = 0;
      while (people.length < 4 && tries < 60) {
        tries++;
        var name = GH.name();
        if (people.some(function (p) { return p.name === name; })) continue;
        var v = U.pick([6, 8, 10, 12, 15, 20, 30, 40, 60]);
        var t = U.pick([0.5, 1, 1.5, 2, 2.5, 3]);
        var d = v * t;
        if (people.some(function (p) { return p.v === v; })) continue;
        people.push({ name: name, v: v, t: t, d: d });
      }
      if (people.length < 4) return genHard();
      var maxV = Math.max.apply(null, people.map(function (p) { return p.v; }));
      var best = people.filter(function (p) { return p.v === maxV; })[0];
      var choices = people.map(function (p) { return { value: p.name + ':' + p.v, label: p.name + '：' + p.d + ' 公里行咗 ' + p.t + ' 小時' }; });
      return GH.choiceQ('speed',
        GH.lead('比較速率：') + GH.word('以下四位同學去旅行，邊位行得最快？'),
        best.name + ':' + best.v, U.shuffle(choices),
        { guide: guide('速率 = 距離 ÷ 時間：' + best.name + ' 的速率係幾多公里／小時？', 'fill', maxV, '對了！', best.name + '最快，速率係 ' + maxV + ' 公里／小時。') });
    }

    if (kind === 1) {
      // 來回平均速率
      var v1 = U.pick([80, 100]);
      var t1 = U.randInt(2, 3);
      var d = v1 * t1;
      // d 只有 160/200/240/300 四種，必定可被 40 或 50 整除；直接篩出可整除的回程速率（不用 while 抽籤）
      var cands = [40, 50].filter(function (v) { return d % v === 0; });
      var v2 = U.pick(cands);
      var t2 = d / v2;
      var avg = r1((2 * d) / (t1 + t2));
      return speedQ(
        GH.word('一架車去程以時速 ' + v1 + ' 公里行駛 ' + t1 + ' 小時，回程以時速 ' + v2 + ' 公里行駛 ' + t2 + ' 小時，來回的平均時速是幾多公里？'),
        avg, '公里/小時',
        guide('先求單程距離：' + v1 + ' × ' + t1 + ' 是幾多公里？',
          'fill', d,
          '對了！單程 ' + d + ' 公里，來回共 ' + (2 * d) + ' 公里。',
          '單程 ' + d + ' 公里，來回 ' + (2 * d) + ' 公里，共用 ' + (t1 + t2) + ' 小時，平均時速 = ' + (2 * d) + ' ÷ ' + (t1 + t2) + ' = ' + avg + ' 公里/小時。')
      );
    }

    if (kind === 2) {
      // 相向而行（相遇時間）
      var vA = U.pick([50, 60, 70]);
      var vB = U.pick([40, 50, 60]);
      var t = U.randInt(2, 4);
      var dist = (vA + vB) * t;
      return speedQ(
        GH.word('甲車和乙車分別以時速 ' + vA + ' 公里和 ' + vB + ' 公里相向而行，兩地相距 ' + dist + ' 公里，幾多小時後兩車相遇？'),
        t, '小時',
        guide('兩車每小時共行幾多公里？',
          'fill', vA + vB,
          '對了！每小時共行 ' + (vA + vB) + ' 公里。',
          '相遇時間 = ' + dist + ' ÷ (' + vA + ' ＋ ' + vB + ') = ' + dist + ' ÷ ' + (vA + vB) + ' = ' + t + ' 小時。')
      );
    }

    // 單位換算（小數）
    var ms = U.pick([5, 10, 15, 20, 25]);
    var kmh = r1(ms * 3.6);
    var askKmh = U.randInt(0, 1) === 1;
    if (askKmh) {
      return speedQ(
        GH.lead('一隻獵豹每秒跑 ' + ms + ' 米，等於時速幾多公里？'),
        kmh, '公里/小時',
        guide('由 m/s 化為 km/h，要乘以 3.6：' + ms + ' × 3.6 是幾多？',
          'fill', kmh,
          '對了！',
          ms + ' × 3.6 = ' + kmh + ' 公里/小時。')
      );
    }
    var kmh2 = U.pick([72, 90, 108, 126]);
    return speedQ(
      GH.lead('時速 ' + kmh2 + ' 公里等於每秒幾多米？'),
      r1(kmh2 / 3.6), '米/秒',
      guide('由 km/h 化為 m/s，要除以 3.6：' + kmh2 + ' ÷ 3.6 是幾多？',
        'fill', r1(kmh2 / 3.6),
        '對了！',
        kmh2 + ' ÷ 3.6 = ' + r1(kmh2 / 3.6) + ' 米/秒。')
    );
  }

  function generate(diff) {
    if (diff === 'easy') return genEasy();
    if (diff === 'hard') return genHard();
    return genNormal();
  }

  global.GenSpeed = { generate: generate };
})(typeof window !== 'undefined' ? window : globalThis);
