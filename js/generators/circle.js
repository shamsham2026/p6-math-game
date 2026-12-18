/**
 * 圓周與面積 (6M1)
 * 改編自香港小學數學科遊戲平台 gCircleMeasure（圓周、圓面積、直徑與半徑）
 * 加上：半圓周界與面積、由圓周求半徑、由面積求半徑、應用題
 * - π 一律取 3.14；答案取至小數點後兩位（整數亦可）
 */
(function (global) {
  'use strict';

  var U = global.U;
  var GH = global.GH;
  var D = global.Diagrams || null;

  // 題目用圖（Diagrams 未載入時退回純文字，不會死機）
  function C(o) { return D ? D.circleSvg(o) : ''; }

  function r2(x) { return U.roundTo(x, 2); }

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

  function decQ(prompt, ans, g) {
    var ex = { inputMode: 'decimal' };
    if (g) ex.guide = g;
    return GH.fillQ('circle', prompt, r2(ans), ex);
  }

  function numQ(prompt, ans, g) {
    var ex = {};
    if (g) ex.guide = g;
    return GH.fillQ('circle', prompt, ans, ex);
  }

  // ---------- 簡易 ----------
  function genEasy() {
    var kind = U.randInt(1, 3);

    if (kind === 1) {
      // 圓周（已知半徑）
      var r = U.randInt(2, 15);
      var c = r2(2 * 3.14 * r);
      return decQ(
        C({ r: r }) + GH.lead('計算圓周：（π 取 3.14）') + GH.expr('一個圓的半徑是 ' + r + ' 厘米，它的圓周是多少厘米？'),
        c,
        guide('圓周 = 2 × π × 半徑：2 × 3.14 × ' + r + ' 是多少？',
          'fill', c,
          '對了！',
          '圓周 = 2 × 3.14 × ' + r + ' = ' + c + ' 厘米。')
      );
    }

    if (kind === 2) {
      // 圓周（已知直徑）
      var d = U.randInt(4, 30);
      var c2 = r2(3.14 * d);
      return decQ(
        C({ diameter: true, d: d }) + GH.lead('計算圓周：（π 取 3.14）') + GH.expr('一個圓的直徑是 ' + d + ' 厘米，它的圓周是多少厘米？'),
        c2,
        guide('圓周 = π × 直徑：3.14 × ' + d + ' 是多少？',
          'fill', c2,
          '對了！',
          '圓周 = 3.14 × ' + d + ' = ' + c2 + ' 厘米。')
      );
    }

    // 半徑與直徑
    var r3v = U.randInt(3, 15);
    return numQ(
      C({ diameter: true, d: r3v * 2 }) + GH.lead('圓的直徑與半徑：') + GH.expr('一個圓的直徑是 ' + (r3v * 2) + ' 厘米，它的半徑是多少厘米？'),
      r3v,
      guide('半徑 = 直徑 ÷ 2：' + (r3v * 2) + ' ÷ 2 是多少？',
        'fill', r3v,
        '對了！',
        '半徑 = ' + (r3v * 2) + ' ÷ 2 = ' + r3v + ' 厘米。')
    );
  }

  // ---------- 普通 ----------
  function genNormal() {
    var kind = U.randInt(1, 5);

    if (kind === 4) {
      // 由圓周求直徑（數值特意選成整數）
      var pairsD = [[31.4, 10], [62.8, 20], [18.84, 6], [25.12, 8], [37.68, 12], [43.96, 14], [50.24, 16], [56.52, 18], [12.56, 4], [15.7, 5]];
      var pd = U.pick(pairsD);
      return numQ(
        C({ diameter: true, unknown: 'd' }) + GH.lead('由圓周求直徑：（π 取 3.14）') + GH.expr('一個圓的圓周是 ' + pd[0] + ' 厘米，它的直徑是多少厘米？'),
        pd[1],
        guide('直徑 = 圓周 ÷ π：' + pd[0] + ' ÷ 3.14 是多少？',
          'fill', pd[1],
          '對了！',
          '直徑 = ' + pd[0] + ' ÷ 3.14 = ' + pd[1] + ' 厘米。')
      );
    }

    if (kind === 5) {
      // 四分一圓面積
      var r5 = U.randInt(2, 10);
      var a5 = r2(3.14 * r5 * r5 / 4);
      return decQ(
        C({ quarter: true, r: r5 }) + GH.lead('計算四分一圓面積：（π 取 3.14）') + GH.expr('一個四分一圓的半徑是 ' + r5 + ' 厘米，它的面積是多少平方厘米？'),
        a5,
        guide('先求整個圓的面積，再除以 4：3.14 × ' + r5 + ' × ' + r5 + ' 是多少？',
          'fill', r2(3.14 * r5 * r5),
          '對了！再除以 4。',
          '四分一圓面積 = 3.14 × ' + r5 + ' × ' + r5 + ' ÷ 4 = ' + a5 + ' 平方厘米。')
      );
    }

    if (kind === 1) {
      // 圓面積（已知半徑）
      var r = U.randInt(2, 15);
      var a = r2(3.14 * r * r);
      return decQ(
        C({ r: r }) + GH.lead('計算圓面積：（π 取 3.14）') + GH.expr('一個圓的半徑是 ' + r + ' 厘米，它的面積是多少平方厘米？'),
        a,
        guide('圓面積 = π × 半徑 × 半徑：3.14 × ' + r + ' × ' + r + ' 是多少？',
          'fill', a,
          '對了！',
          '圓面積 = 3.14 × ' + r + ' × ' + r + ' = ' + a + ' 平方厘米。')
      );
    }

    if (kind === 2) {
      // 半圓面積
      var r2v = U.randInt(2, 10);
      var a2 = r2(3.14 * r2v * r2v / 2);
      return decQ(
        C({ semicircle: true, r: r2v }) + GH.lead('計算半圓面積：（π 取 3.14）') + GH.expr('一個半圓的半徑是 ' + r2v + ' 厘米，它的面積是多少平方厘米？'),
        a2,
        guide('先求整個圓的面積，再除以 2：3.14 × ' + r2v + ' × ' + r2v + ' 是多少？',
          'fill', r2(3.14 * r2v * r2v),
          '對了！再除以 2。',
          '半圓面積 = 3.14 × ' + r2v + ' × ' + r2v + ' ÷ 2 = ' + a2 + ' 平方厘米。')
      );
    }

    // 應用題：圓形花圃圍欄
    var r3v = U.randInt(3, 8);
    var c3 = r2(2 * 3.14 * r3v);
    return decQ(
      C({ r: r3v, unit: '米' }) + GH.word('一個圓形花圃的半徑是 ' + r3v + ' 米，沿花圃邊圍一圈欄杆，欄杆長多少米？（π 取 3.14）'),
      c3,
      guide('欄杆長即是圓周：2 × 3.14 × ' + r3v + ' 是多少？',
        'fill', c3,
        '對了！',
        '欄杆長 = 圓周 = 2 × 3.14 × ' + r3v + ' = ' + c3 + ' 米。')
    );
  }

  // ---------- 挑戰 ----------
  function genHard() {
    var kind = U.randInt(1, 5);

    if (kind === 5) {
      // 應用題場景：噴水池／圓形桌布／跑道
      var scen = U.randInt(1, 3);
      if (scen === 1) {
        // 噴水池圍欄（圓周）
        var rf = U.randInt(3, 10);
        var cf = r2(2 * 3.14 * rf);
        return decQ(
          C({ r: rf, unit: '米' }) + GH.word('一個圓形噴水池的半徑是 ' + rf + ' 米，沿水池邊圍一圈欄杆，欄杆長多少米？（π 取 3.14）'),
          cf,
          guide('欄杆長即是圓周：2 × 3.14 × ' + rf + ' 是多少？',
            'fill', cf,
            '對了！',
            '欄杆長 = 圓周 = 2 × 3.14 × ' + rf + ' = ' + cf + ' 米。')
        );
      }
      if (scen === 2) {
        // 圓形桌布面積
        var rt = U.randInt(2, 8);
        var at = r2(3.14 * rt * rt);
        return decQ(
          C({ r: rt, unit: '米' }) + GH.word('一塊圓形桌布的半徑是 ' + rt + ' 米，這塊桌布的面積是多少平方米？（π 取 3.14）'),
          at,
          guide('圓面積 = π × 半徑 × 半徑：3.14 × ' + rt + ' × ' + rt + ' 是多少？',
            'fill', at,
            '對了！',
            '桌布面積 = 3.14 × ' + rt + ' × ' + rt + ' = ' + at + ' 平方米。')
        );
      }
      // 圓形跑道跑幾圈（圓周 × 圈數）
      var rr = U.randInt(4, 12);
      var laps = U.pick([2, 3, 4]);
      var dist = r2(2 * 3.14 * rr * laps);
      return decQ(
        C({ r: rr, unit: '米' }) + GH.word('一個圓形跑道的半徑是 ' + rr + ' 米，小明沿跑道跑了 ' + laps + ' 圈，共跑了多少米？（π 取 3.14）'),
        dist,
        guide('先求一圈的長度（圓周）：2 × 3.14 × ' + rr + ' 是多少？',
          'fill', r2(2 * 3.14 * rr),
          '對了！再乘 ' + laps + ' 圈。',
          '一圈 = 2 × 3.14 × ' + rr + ' = ' + r2(2 * 3.14 * rr) + ' 米；' + laps + ' 圈共 ' + r2(2 * 3.14 * rr) + ' × ' + laps + ' = ' + dist + ' 米。')
      );
    }

    if (kind === 4) {
      // Pre-S1 比較題：哪一個圓面積最大？
      var radii = U.shuffle([2, 3, 4, 5, 6, 7, 8]).slice(0, 4);
      var items = radii.map(function (r) {
        if (U.randInt(0, 1) === 0) return { r: r, label: '半徑 ' + r + ' 厘米' };
        return { r: r, label: '直徑 ' + (r * 2) + ' 厘米' };
      });
      var maxR = Math.max.apply(null, radii);
      var best = items.filter(function (it) { return it.r === maxR; })[0];
      var choices = items.map(function (it) { return { value: it.label, label: it.label }; });
      var minis = D ? '<div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap">' +
        items.map(function (it) {
          return '<span style="text-align:center">' + D.circleMini() + '<br><span style="font-size:13px;font-weight:700">' + GH.esc(it.label) + '</span></span>';
        }).join('') + '</div>' : '';
      return GH.choiceQ('circle',
        GH.lead('比較圓面積：') + minis + GH.expr('以下哪個圓的面積最大？（π 取 3.14）'),
        best.label, U.shuffle(choices),
        { guide: guide('圓面積 = π × 半徑²：半徑愈大，面積愈大。最大那一個半徑是多少厘米？', 'fill', maxR, '對了！', '最大的是 ' + best.label + '，面積是 ' + (Math.round(3.14 * maxR * maxR * 100) / 100) + ' 平方厘米。') });
    }

    if (kind === 1) {
      // 半圓周界（弧 + 直徑）
      var d = U.pick([6, 8, 10, 12, 14, 16, 20]);
      var p = r2(3.14 * d / 2 + d);
      return decQ(
        C({ semicircle: true, d: d }) + GH.lead('計算半圓周界：（π 取 3.14）') + GH.expr('一個半圓的直徑是 ' + d + ' 厘米，它的周界是多少厘米？'),
        p,
        guide('半圓周界 = 半個圓周 + 直徑：3.14 × ' + d + ' ÷ 2 是多少？',
          'fill', r2(3.14 * d / 2),
          '對了！再加直徑 ' + d + ' 厘米。',
          '半圓周界 = 3.14 × ' + d + ' ÷ 2 + ' + d + ' = ' + p + ' 厘米。')
      );
    }

    if (kind === 2) {
      // 由圓周求半徑（數值特意選成整數）
      var pairs = [[62.8, 10], [18.84, 3], [25.12, 4], [31.4, 5], [37.68, 6], [43.96, 7], [50.24, 8], [56.52, 9], [12.56, 2], [69.08, 11], [75.36, 12], [81.64, 13], [87.92, 14], [6.28, 1]];
      var pr = U.pick(pairs);
      return numQ(
        C({ unknown: 'r' }) + GH.lead('由圓周求半徑：（π 取 3.14）') + GH.expr('一個圓的圓周是 ' + pr[0] + ' 厘米，它的半徑是多少厘米？'),
        pr[1],
        guide('先求直徑：圓周 ÷ π = ' + pr[0] + ' ÷ 3.14 = ?',
          'fill', pr[1] * 2,
          '對了！直徑再除以 2 就是半徑。',
          '直徑 = ' + pr[0] + ' ÷ 3.14 = ' + (pr[1] * 2) + ' 厘米；半徑 = ' + (pr[1] * 2) + ' ÷ 2 = ' + pr[1] + ' 厘米。')
      );
    }

    // 由面積求半徑（數值特意選成整數）
    var pairs2 = [[28.26, 3], [50.24, 4], [78.5, 5], [113.04, 6], [153.86, 7], [200.96, 8], [12.56, 2], [254.34, 9], [314, 10], [380.13, 11], [452.16, 12], [3.14, 1]];
    var pr2 = U.pick(pairs2);
    return numQ(
      C({ unknown: 'r' }) + GH.lead('由面積求半徑：（π 取 3.14）') + GH.expr('一個圓的面積是 ' + pr2[0] + ' 平方厘米，它的半徑是多少厘米？'),
      pr2[1],
      guide('面積 ÷ π = 半徑 × 半徑：' + pr2[0] + ' ÷ 3.14 = ?',
        'fill', pr2[1] * pr2[1],
        '對了！多少乘自己等於 ' + (pr2[1] * pr2[1]) + '？',
        '半徑 × 半徑 = ' + pr2[0] + ' ÷ 3.14 = ' + (pr2[1] * pr2[1]) + '；' + pr2[1] + ' × ' + pr2[1] + ' = ' + (pr2[1] * pr2[1]) + '，所以半徑是 ' + pr2[1] + ' 厘米。')
    );
  }

  // ---------- 專家 ----------
  function genExpert() {
    var kind = U.randInt(1, 4);

    if (kind === 1) {
      // 四分之三圓面積（270° 扇形）
      var r = U.randInt(2, 10);
      var a = r2(3.14 * r * r * 3 / 4);
      return decQ(
        C({ r: r }) + GH.lead('計算四分之三圓面積：（π 取 3.14）') + GH.expr('一個四分之三圓的半徑是 ' + r + ' 厘米，它的面積是多少平方厘米？'),
        a,
        guide('先求整個圓的面積，再乘四分之三：3.14 × ' + r + ' × ' + r + ' 是多少？',
          'fill', r2(3.14 * r * r),
          '對了！再乘 3 除以 4。',
          '四分之三圓面積 = 3.14 × ' + r + ' × ' + r + ' × 3 ÷ 4 = ' + a + ' 平方厘米。')
      );
    }

    if (kind === 2) {
      // 扇形周界：弧 + 兩條半徑（90° 扇形）
      var r2v = U.randInt(2, 12);
      var p = r2(3.14 * r2v / 2 + 2 * r2v);
      return decQ(
        C({ r: r2v }) + GH.lead('計算扇形周界：（π 取 3.14）') + GH.expr('一個 90° 扇形的半徑是 ' + r2v + ' 厘米，它的周界是多少厘米？'),
        p,
        guide('扇形周界 = 四分一圓周 + 兩條半徑：3.14 × ' + r2v + ' ÷ 2 是多少？',
          'fill', r2(3.14 * r2v / 2),
          '對了！再加兩條半徑 ' + r2v + ' + ' + r2v + '。',
          '扇形周界 = 3.14 × ' + r2v + ' ÷ 2 + ' + r2v + ' + ' + r2v + ' = ' + p + ' 厘米。')
      );
    }

    if (kind === 3) {
      // 半圓面積 → 半徑 → 半圓周界（兩步混合）
      var pair3 = U.pick([[39.25, 5], [25.12, 4], [56.52, 6], [100.48, 8], [14.13, 3], [76.93, 7]]);
      var a3 = pair3[0], r3v = pair3[1];
      var d3 = r3v * 2;
      var per3 = r2(3.14 * d3 / 2 + d3);
      return decQ(
        C({ semicircle: true, unknown: 'r' }) + GH.lead('半圓面積求周界：（π 取 3.14）') + GH.expr('一個半圓的面積是 ' + a3 + ' 平方厘米，它的周界是多少厘米？'),
        per3,
        guide('先求半徑：半圓面積 × 2 ÷ 3.14 = 半徑 × 半徑。' + a3 + ' × 2 ÷ 3.14 是多少？',
          'fill', r3v * r3v,
          '對了！半徑是 ' + r3v + ' 厘米，直徑是 ' + d3 + ' 厘米。',
          '半徑 × 半徑 = ' + a3 + ' × 2 ÷ 3.14 = ' + (r3v * r3v) + '，半徑是 ' + r3v + ' 厘米；半圓周界 = 3.14 × ' + d3 + ' ÷ 2 + ' + d3 + ' = ' + per3 + ' 厘米。')
      );
    }

    // 跨課題：圓面積的百分之幾
    var r4 = U.pick([4, 6, 8, 10]);
    var a4 = r2(3.14 * r4 * r4);
    var pct = U.pick([25, 50, 75]);
    var ans = r2(a4 * pct / 100);
    return decQ(
      C({ r: r4 }) + GH.lead('圓面積的百分之幾：（π 取 3.14）') + GH.expr('一個圓的半徑是 ' + r4 + ' 厘米，它的面積的 ' + pct + '% 是多少平方厘米？'),
      ans,
      guide('先求圓面積：3.14 × ' + r4 + ' × ' + r4 + ' 是多少？',
        'fill', a4,
        '對了！再求 ' + pct + '%。',
        '圓面積 = ' + a4 + ' 平方厘米；' + pct + '% 即是 ' + a4 + ' × ' + pct + '% = ' + ans + ' 平方厘米。')
    );
  }

  function generate(diff) {
    if (diff === 'easy') return genEasy();
    if (diff === 'hard') return genHard();
    if (diff === 'expert') return genExpert();
    return genNormal();
  }

  global.GenCircle = { generate: generate };
})(typeof window !== 'undefined' ? window : globalThis);
