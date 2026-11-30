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
      var d = U.pick([2, 4, 5, 10]);
      var a = U.randInt(1, d * 2 - 1);
      var dv = a / d;
      return decQ(
        GH.lead('把分數化為小數：') + GH.expr(fracHtml(a, d) + ' = ?'),
        dv,
        guide('分子除以分母：' + a + ' ÷ ' + d + ' 是幾多？',
          'fill', r3(dv),
          '對了！分子除以分母就是小數。',
          fracHtml(a, d) + ' = ' + a + ' ÷ ' + d + ' = ' + dv + '。')
      );
    }

    // 百分數 → 小數
    var p = U.pick([5, 10, 20, 25, 30, 40, 50, 60, 75, 80, 90]);
    return decQ(
      GH.lead('把百分數化為小數：') + GH.expr(p + '% = ?'),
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
      var pairs = [[1, 4, 0.25], [1, 2, 0.5], [3, 4, 0.75], [1, 5, 0.2], [2, 5, 0.4], [3, 5, 0.6], [4, 5, 0.8], [1, 8, 0.125], [3, 8, 0.375], [1, 10, 0.1], [7, 20, 0.35], [9, 20, 0.45]];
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
        [0.55, 11, 20], [0.65, 13, 20], [0.85, 17, 20], [0.15, 3, 20]
      ];
      var c = U.pick(cases);
      return fracQ(
        GH.lead('把小數化為最簡分數：') + GH.expr('把 ' + c[0] + ' 化為最簡分數。'),
        0, c[1], c[2],
        guide(c[0] + ' 即是幾多分之幾？（先寫成 ' + (c[0] * 100) + '/100 再約分）',
          'fill', c[1] * (100 / c[2]),
          '對了！再約分就得最簡分數。',
          c[0] + ' = ' + fracHtml(c[1], c[2]) + '。')
      );
    }

    // 分數 → 百分數
    var fcases = [
      [1, 2, 50], [1, 4, 25], [3, 4, 75], [1, 5, 20], [2, 5, 40],
      [3, 5, 60], [4, 5, 80], [1, 10, 10], [3, 10, 30], [7, 10, 70], [9, 10, 90]
    ];
    var f = U.pick(fcases);
    return decQ(
      GH.lead('把分數化為百分數：') + GH.expr(fracHtml(f[0], f[1]) + ' = ?%'),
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
        GH.lead('把分數化為小數：') + GH.expr(fracHtml(a, d) + ' = ?'),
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
        [0.05, 1, 20], [0.12, 3, 25], [0.24, 6, 25], [0.44, 11, 25], [0.68, 17, 25]
      ];
      var c = U.pick(cases);
      return fracQ(
        GH.lead('把小數化為最簡分數：') + GH.expr('把 ' + c[0] + ' 化為最簡分數。'),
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
      [2.5, 2, 1, 2], [1.75, 1, 3, 4], [2.2, 2, 1, 5], [1.6, 1, 3, 5]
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

  function generate(diff) {
    if (diff === 'easy') return genEasy();
    if (diff === 'hard') return genHard();
    return genNormal();
  }

  global.GenConv = { generate: generate };
})(typeof window !== 'undefined' ? window : globalThis);
