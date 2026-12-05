/**
 * 小數分數互化 (6N5)
 * 改編自香港小學數學科遊戲平台 gFracDecPercent（分數→小數、百分數→最簡分數、約分）
 * 加上小數→分數、百分數→小數、分數→百分數兩個方向
 * - 分數化小數只用可化為有限小數的分母（2、4、5、8、10、20、25、40、50）
 * - 百分數化分數一律約簡至最簡分數（「把75%化為最簡分數。」寫法）
 * - 分數在題目中以直式（上下）顯示，絕不用 a/b 寫法
 */
(function (global) {
  'use strict';

  var U = global.U;
  var GH = global.GH;
  var Frac = global.Frac;
  var D = global.Diagrams || null;

  function r3(x) { return U.roundTo(x, 3); }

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

  /** Accept a stacked-fraction answer only when it is exactly the expected
   *  fraction in lowest terms (whole part + reduced numerator/denominator).
   *  An unsimplified but equivalent fraction (e.g. 75/100 for 3/4) is
   *  REJECTED: the question asks for the simplest fraction.
   *  Plain-number / text input falls back to a numeric check. */
  function exactFracAccept(whole, n, d) {
    return function (raw) {
      if (raw && typeof raw === 'object') {
        var w = Number(raw.whole) || 0;
        var nn = Number(raw.n);
        var dd = Number(raw.d);
        if (!isFinite(nn) || !isFinite(dd) || dd <= 0) return false;
        if (nn > 0 && Frac.gcd(nn, dd) !== 1) return false; // 必須已經是最簡分數
        var g = Frac.gcd(nn, dd);
        nn = nn / g; dd = dd / g;
        return w === whole && nn === n && dd === d;
      }
      if (typeof raw === 'number') return U.almostEqual(raw, whole + n / d, 0.001);
      if (typeof raw === 'string') {
        var v = U.parseAnswer(raw);
        return U.almostEqual(v, whole + n / d, 0.001);
      }
      return false;
    };
  }

  function fracHtml(n, d, whole) {
    return Frac.html(n, d, whole ? { whole: whole } : {});
  }

  function decQ(prompt, ans, g) {
    var ex = { inputMode: 'decimal' };
    if (g) ex.guide = g;
    return GH.fillQ('conv', prompt, r3(ans), ex);
  }

  function fracQ(prompt, whole, n, d, g) {
    var ex = { inputMode: 'fraction', accept: exactFracAccept(whole, n, d), answerHtml: fracHtml(n, d, whole) };
    if (g) ex.guide = g;
    return GH.fillQ('conv', prompt, whole + n / d, ex);
  }

  // ---------- 簡易 ----------
  function genEasy() {
    var kind = U.randInt(1, 2);

    if (kind === 1) {
      // 分數 → 小數（最簡單的分母）
      var d = U.pick([2, 4, 5, 8, 10, 20, 25, 50]);
      var a = U.randInt(1, d * 2 - 1);
      var dv = a / d;
      return decQ(
        (D ? D.numberLineSvg(0, 2, [{ pos: 0, label: '0' }, { pos: 1, label: '1' }, { pos: 2, label: '2' }, { pos: dv, label: null }]) : '') + GH.lead('把分數化為小數：') + GH.expr(fracHtml(a, d) + ' = ?'),
        dv,
        guide('分子除以分母：' + a + ' ÷ ' + d + ' 是幾多？',
          'fill', r3(dv),
          '對了！分子除以分母就是小數。',
          fracHtml(a, d) + ' = ' + a + ' ÷ ' + d + ' = ' + dv + '。')
      );
    }

    // 百分數 → 小數
    var p = U.pick([5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100]);
    return decQ(
      (D ? D.numberLineSvg(0, 1, [{ pos: 0, label: '0' }, { pos: 0.5, label: '0.5' }, { pos: 1, label: '1' }, { pos: p / 100, label: null }]) : '') + GH.lead('把百分數化為小數：') + GH.expr(p + '% = ?'),
      p / 100,
      guide(p + '% 即是 ' + p + ' ÷ 100，小數點要向左移幾多位？',
        'mc', '2',
        '對了！除以 100，小數點向左移兩位。',
        p + '% = ' + p + ' ÷ 100 = ' + (p / 100) + '。',
        [
          { value: '2', label: '兩位' },
          { value: '1', label: '一位' }
        ])
    );
  }

  // ---------- 普通 ----------
  function genNormal() {
    var kind = U.randInt(1, 4);

    if (kind === 4) {
      // Pre-S1 判斷題：邊句「小數 = 分數」等式正確？
      var pairs = [[1, 4, 0.25], [1, 2, 0.5], [3, 4, 0.75], [1, 5, 0.2], [2, 5, 0.4], [3, 5, 0.6], [4, 5, 0.8], [1, 8, 0.125], [3, 8, 0.375], [1, 10, 0.1], [7, 20, 0.35], [9, 20, 0.45], [1, 20, 0.05], [3, 20, 0.15], [11, 20, 0.55], [13, 20, 0.65], [17, 20, 0.85], [1, 25, 0.04], [3, 25, 0.12], [7, 25, 0.28], [2, 25, 0.08], [4, 25, 0.16], [5, 8, 0.625], [7, 8, 0.875], [1, 40, 0.025], [3, 40, 0.075]];
      var tp = U.pick(pairs);
      var correctVal = tp[2] + '=' + tp[0] + '/' + tp[1];
      var correctHtml = tp[2] + ' = ' + fracHtml(tp[0], tp[1]);
      var wrongs = [];
      var tries = 0;
      while (wrongs.length < 3 && tries < 60) {
        tries++;
        var wp = U.pick(pairs);
        if (wp[0] === tp[0] && wp[1] === tp[1]) continue;
        if (Math.abs(wp[0] / wp[1] - tp[2]) < 1e-9) continue; // 數值相等就唔算錯
        var wVal = tp[2] + '=' + wp[0] + '/' + wp[1];
        var wHtml = tp[2] + ' = ' + fracHtml(wp[0], wp[1]);
        if (wrongs.some(function (w) { return w.value === wVal; })) continue;
        wrongs.push({ value: wVal, labelHtml: wHtml });
      }
      if (wrongs.length < 3) return genNormal();
      var choices = [{ value: correctVal, labelHtml: correctHtml }];
      wrongs.forEach(function (w) { choices.push(w); });
      return GH.choiceQ('conv',
        GH.lead('判斷：') + GH.expr('以下哪句等式正確？'),
        correctVal, U.shuffle(choices),
        { guide: guide('將分數化小數再比較：' + fracHtml(tp[0], tp[1]) + ' 等於幾多？', 'fill', tp[2], '對了！', '正確的是 ' + correctHtml + '。'), answerHtml: correctHtml });
    }

    if (kind === 1) {
      // 百分數 → 最簡分數（平台原題：「把75%化為最簡分數。」）
      var pool = [];
      for (var p = 2; p <= 98; p++) if (Frac.gcd(p, 100) > 1) pool.push(p);
      var pp = U.pick(pool);
      var g = Frac.gcd(pp, 100);
      var sn = pp / g, sd = 100 / g;
      return fracQ(
        GH.lead('把百分數化為最簡分數：') + GH.expr('把 ' + pp + '% 化為最簡分數。'),
        0, sn, sd,
        guide(pp + '% = ' + pp + '/100，分子和分母的最大公因數是幾多？',
          'fill', g,
          '對了！分子和分母同除以 ' + g + ' 約分。',
          pp + '% = ' + pp + '/100，分子和分母同除以 ' + g + '，化為最簡分數 ' + fracHtml(sn, sd) + '。')
      );
    }

    if (kind === 2) {
      // 小數 → 最簡分數
      var cases = [
        [0.2, 1, 5], [0.4, 2, 5], [0.6, 3, 5], [0.8, 4, 5],
        [0.25, 1, 4], [0.75, 3, 4], [0.35, 7, 20], [0.45, 9, 20],
        [0.55, 11, 20], [0.65, 13, 20], [0.85, 17, 20], [0.15, 3, 20],
        [0.1, 1, 10], [0.3, 3, 10], [0.7, 7, 10], [0.9, 9, 10],
        [0.05, 1, 20], [0.95, 19, 20], [0.125, 1, 8], [0.375, 3, 8],
        [0.625, 5, 8], [0.875, 7, 8], [0.04, 1, 25], [0.08, 2, 25]
      ];
      var c = U.pick(cases);
      var denom = (Math.abs(c[0] * 100 - Math.round(c[0] * 100)) < 1e-9) ? 100 : 1000;
      var stepNum = Math.round(c[0] * denom);
      return fracQ(
        (D ? D.numberLineSvg(0, 1, [{ pos: 0, label: '0' }, { pos: 0.5, label: '0.5' }, { pos: 1, label: '1' }, { pos: c[0], label: null }]) : '') + GH.lead('把小數化為最簡分數：') + GH.expr('把 ' + c[0] + ' 化為最簡分數。'),
        0, c[1], c[2],
        guide(c[0] + ' 即是幾多分之幾？（先寫成 ' + stepNum + '/' + denom + ' 再約分）',
          'fill', stepNum,
          '對了！再約分就得最簡分數。',
          c[0] + ' = ' + fracHtml(c[1], c[2]) + '。')
      );
    }

    // 分數 → 百分數
    var fcases = [
      [1, 2, 50], [1, 4, 25], [3, 4, 75], [1, 5, 20], [2, 5, 40],
      [3, 5, 60], [4, 5, 80], [1, 10, 10], [3, 10, 30], [7, 10, 70], [9, 10, 90],
      [1, 20, 5], [3, 20, 15], [7, 20, 35], [9, 20, 45], [1, 25, 4],
      [3, 25, 12], [7, 25, 28], [2, 25, 8], [4, 25, 16]
    ];
    var f = U.pick(fcases);
    return decQ(
      (D ? D.numberLineSvg(0, 100, [{ pos: 0, label: '0%' }, { pos: 50, label: '50%' }, { pos: 100, label: '100%' }, { pos: f[2], label: null }]) : '') + GH.lead('把分數化為百分數：') + GH.expr(fracHtml(f[0], f[1]) + ' = ?%'),
      f[2],
      guide('先把分母化為 100：' + fracHtml(f[0], f[1]) + ' = 幾多 /100？',
        'fill', f[2],
        '對了！分母是 100，分子就是百分數。',
        fracHtml(f[0], f[1]) + ' = ' + f[2] + '/100 = ' + f[2] + '%。')
    );
  }

  // ---------- 挑戰 ----------
  function genHard() {
    var kind = U.randInt(1, 3);

    if (kind === 1) {
      // 分數 → 小數（三位小數，如 7/8 = 0.875）
      var d = U.pick([8, 20, 25, 40]);
      var a = U.randInt(1, d - 1);
      var dv = r3(a / d);
      return decQ(
        (D ? D.numberLineSvg(0, 1, [{ pos: 0, label: '0' }, { pos: 0.5, label: '0.5' }, { pos: 1, label: '1' }, { pos: dv, label: null }]) : '') + GH.lead('把分數化為小數：') + GH.expr(fracHtml(a, d) + ' = ?'),
        dv,
        guide('分子除以分母：' + a + ' ÷ ' + d + ' 是幾多？',
          'fill', dv,
          '對了！',
          fracHtml(a, d) + ' = ' + a + ' ÷ ' + d + ' = ' + dv + '。')
      );
    }

    if (kind === 2) {
      // 三位小數 → 最簡分數（0.125 = 1/8 等）
      var cases = [
        [0.125, 1, 8], [0.375, 3, 8], [0.625, 5, 8], [0.875, 7, 8],
        [0.05, 1, 20], [0.12, 3, 25], [0.24, 6, 25], [0.44, 11, 25], [0.68, 17, 25],
        [0.025, 1, 40], [0.075, 3, 40], [0.175, 7, 40], [0.225, 9, 40], [0.325, 13, 40],
        [0.425, 17, 40], [0.575, 23, 40], [0.675, 27, 40], [0.775, 31, 40]
      ];
      var c = U.pick(cases);
      return fracQ(
        (D ? D.numberLineSvg(0, 1, [{ pos: 0, label: '0' }, { pos: 0.5, label: '0.5' }, { pos: 1, label: '1' }, { pos: c[0], label: null }]) : '') + GH.lead('把小數化為最簡分數：') + GH.expr('把 ' + c[0] + ' 化為最簡分數。'),
        0, c[1], c[2],
        guide(c[0] + ' 寫成分數（分母 1000 或 100），分子和分母同除以幾多？',
          'fill', Frac.gcd(Math.round(c[0] * 1000), 1000),
          '對了！約分後就是最簡分數。',
          c[0] + ' = ' + fracHtml(c[1], c[2]) + '。')
      );
    }

    // 大於 1 的小數 → 帶分數
    var cases2 = [
      [1.2, 1, 1, 5], [1.4, 1, 2, 5], [1.5, 1, 1, 2], [1.25, 1, 1, 4],
      [2.5, 2, 1, 2], [1.75, 1, 3, 4], [2.2, 2, 1, 5], [1.6, 1, 3, 5],
      [2.75, 2, 3, 4], [3.2, 3, 1, 5], [2.4, 2, 2, 5], [3.5, 3, 1, 2],
      [2.25, 2, 1, 4], [1.8, 1, 4, 5], [3.75, 3, 3, 4], [2.8, 2, 4, 5]
    ];
    var c2 = U.pick(cases2);
    return fracQ(
      GH.lead('把小數化為帶分數：') + GH.expr('把 ' + c2[0] + ' 化為帶分數。'),
      c2[1], c2[2], c2[3],
      guide(c2[0] + ' 的整數部分是幾多？小數部分化為分數是幾多？',
        'fill', c2[1],
        '對了！整數部分不變，小數部分化為分數再約分。',
        c2[0] + ' = ' + fracHtml(c2[2], c2[3], c2[1]) + '。')
    );
  }

  // ---------- 專家 ----------
  function genExpert() {
    var kind = U.randInt(1, 4);

    if (kind === 1) {
      // 三重互化：邊組三個數相等？（分數＝小數＝百分數）
      var triples = [
        { f: [3, 8], dec: '0.375', pct: '37.5%' },
        { f: [5, 8], dec: '0.625', pct: '62.5%' },
        { f: [7, 8], dec: '0.875', pct: '87.5%' },
        { f: [1, 8], dec: '0.125', pct: '12.5%' },
        { f: [3, 20], dec: '0.15', pct: '15%' },
        { f: [7, 20], dec: '0.35', pct: '35%' },
        { f: [9, 20], dec: '0.45', pct: '45%' },
        { f: [1, 25], dec: '0.04', pct: '4%' },
        { f: [3, 25], dec: '0.12', pct: '12%' },
        { f: [7, 25], dec: '0.28', pct: '28%' }
      ];
      var t = U.pick(triples);
      var correctVal = t.f[0] + '/' + t.f[1] + '=' + t.dec + '=' + t.pct;
      var correctHtml = fracHtml(t.f[0], t.f[1]) + ' = ' + t.dec + ' = ' + t.pct;
      var wrongs = [];
      var tries = 0;
      while (wrongs.length < 3 && tries < 60) {
        tries++;
        var w = U.pick(triples);
        if (w.f[0] === t.f[0] && w.f[1] === t.f[1]) continue;
        // 錯在其中一項：分數啱、小數錯；或小數啱、百分數錯
        var wVal, wHtml;
        if (U.randInt(0, 1) === 0) {
          wVal = t.f[0] + '/' + t.f[1] + '=' + w.dec + '=' + w.pct;
          wHtml = fracHtml(t.f[0], t.f[1]) + ' = ' + w.dec + ' = ' + w.pct;
        } else {
          wVal = w.f[0] + '/' + w.f[1] + '=' + t.dec + '=' + t.pct;
          wHtml = fracHtml(w.f[0], w.f[1]) + ' = ' + t.dec + ' = ' + t.pct;
        }
        if (wrongs.some(function (x) { return x.value === wVal; })) continue;
        wrongs.push({ value: wVal, labelHtml: wHtml });
      }
      if (wrongs.length < 3) return genExpert();
      var choices = [{ value: correctVal, labelHtml: correctHtml }];
      wrongs.forEach(function (w) { choices.push(w); });
      return GH.choiceQ('conv',
        GH.lead('三重互化：') + GH.expr('以下哪組「分數＝小數＝百分數」全部相等？'),
        correctVal, U.shuffle(choices),
        { guide: guide('先將分數化為小數：' + fracHtml(t.f[0], t.f[1]) + ' 等於幾多？', 'fill', Number(t.dec), '對了！再化為百分數。', '正確的是 ' + correctHtml + '。'), answerHtml: correctHtml });
    }

    if (kind === 2) {
      // 大分母分數 → 小數（分母 40／50）
      var d = U.pick([40, 50]);
      var a = U.randInt(1, d - 1);
      var dv = r3(a / d);
      return decQ(
        (D ? D.numberLineSvg(0, 1, [{ pos: 0, label: '0' }, { pos: 0.5, label: '0.5' }, { pos: 1, label: '1' }, { pos: dv, label: null }]) : '') + GH.lead('把分數化為小數：') + GH.expr(fracHtml(a, d) + ' = ?'),
        dv,
        guide('分子除以分母：' + a + ' ÷ ' + d + ' 是幾多？',
          'fill', dv,
          '對了！',
          fracHtml(a, d) + ' = ' + a + ' ÷ ' + d + ' = ' + dv + '。')
      );
    }

    if (kind === 3) {
      // 帶分數 → 小數
      var cases3 = [
        [1.375, 1, 3, 8], [2.625, 2, 5, 8], [1.25, 1, 1, 4], [2.75, 2, 3, 4],
        [1.2, 1, 1, 5], [3.4, 3, 2, 5], [1.875, 1, 7, 8], [2.125, 2, 1, 8],
        [3.25, 3, 1, 4], [2.5, 2, 1, 2], [1.6, 1, 3, 5], [3.75, 3, 3, 4]
      ];
      var c3 = U.pick(cases3);
      return decQ(
        (D ? D.numberLineSvg(0, 4, [{ pos: 0, label: '0' }, { pos: 1, label: '1' }, { pos: 2, label: '2' }, { pos: 3, label: '3' }, { pos: 4, label: '4' }, { pos: c3[0], label: null }]) : '') + GH.lead('把帶分數化為小數：') + GH.expr(fracHtml(c3[2], c3[3], c3[1]) + ' = ?'),
        c3[0],
        guide('先將分數部分化為小數：' + fracHtml(c3[2], c3[3]) + ' 等於幾多？',
          'fill', r3(c3[2] / c3[3]),
          '對了！再加整數部分 ' + c3[1] + '。',
          fracHtml(c3[2], c3[3], c3[1]) + ' = ' + c3[1] + ' + ' + r3(c3[2] / c3[3]) + ' = ' + c3[0] + '。')
      );
    }

    // 百分數（大於 100%）→ 帶分數
    var cases4 = [
      [125, 1, 1, 4], [150, 1, 1, 2], [175, 1, 3, 4],
      [225, 2, 1, 4], [250, 2, 1, 2], [275, 2, 3, 4]
    ];
    var c4 = U.pick(cases4);
    return fracQ(
      GH.lead('把百分數化為帶分數：') + GH.expr('把 ' + c4[0] + '% 化為帶分數。'),
      c4[1], c4[2], c4[3],
      guide(c4[0] + '% = ' + c4[0] + '/100：先寫成假分數，再化為帶分數。整數部分是幾多？',
        'fill', c4[1],
        '對了！餘下的分數部分要約簡至最簡。',
        c4[0] + '% = ' + fracHtml(c4[2], c4[3], c4[1]) + '。')
    );
  }

  function generate(diff) {
    if (diff === 'easy') return genEasy();
    if (diff === 'hard') return genHard();
    if (diff === 'expert') return genExpert();
    return genNormal();
  }

  global.GenConv = { generate: generate };
})(typeof window !== 'undefined' ? window : globalThis);
