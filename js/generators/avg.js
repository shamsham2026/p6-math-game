/**
 * 平均數 (6S1)
 * 改編自香港小學數學科遊戲平台 gAverage（平均數 = 總和 ÷ 項數，總和由平均數反推）
 * 加上：已知平均數求總和、求缺失數、兩組合併平均數、增減一數後的平均數、應用題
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

  function numQ(prompt, ans, g) {
    var ex = {};
    if (g) ex.guide = g;
    return GH.fillQ('avg', prompt, ans, ex);
  }

  function decQ(prompt, ans, g) {
    var ex = { inputMode: 'decimal' };
    if (g) ex.guide = g;
    return GH.fillQ('avg', prompt, r1(ans), ex);
  }

  /** Build n numbers with exact mean `avg` (integers, spread around the mean). */
  function numsWithMean(n, avg, spread) {
    var nums = [];
    var remaining = avg * n;
    for (var i = 0; i < n - 1; i++) {
      var lo = Math.max(1, avg - spread);
      var hi = avg + spread;
      var v = U.randInt(lo, hi);
      v = Math.max(1, Math.min(remaining - (n - 1 - i), v));
      nums.push(v);
      remaining -= v;
    }
    nums.push(remaining);
    return nums;
  }

  // ---------- 簡易 ----------
  function genEasy() {
    var kind = U.randInt(1, 2);

    if (kind === 1) {
      // 求平均數（3 個數）
      var avg = U.randInt(4, 20);
      var nums = numsWithMean(3, avg, 3);
      var total = nums.reduce(function (s, x) { return s + x; }, 0);
      return numQ(
        GH.lead('求平均數：') + GH.expr(nums.join('、') + ' 的平均數是多少？'),
        avg,
        guide('先求總和：' + nums.join(' + ') + ' = ?',
          'fill', total,
          '對了！再除以項數 3。',
          '平均數 = 總和 ÷ 項數 = ' + total + ' ÷ 3 = ' + avg + '。')
      );
    }

    // 應用題：三次測驗分數的平均分
    var avg2 = U.randInt(60, 95);
    var scores = numsWithMean(3, avg2, 5);
    var total2 = scores.reduce(function (s, x) { return s + x; }, 0);
    var name = GH.name();
    return numQ(
      GH.word(name + '三次測驗分別考得 ' + scores.join('、') + ' 分，平均分是多少？'),
      avg2,
      guide('先求三科總分：' + scores.join(' + ') + ' = ?',
        'fill', total2,
        '對了！再除以 3。',
        '平均分 = ' + total2 + ' ÷ 3 = ' + avg2 + ' 分。')
    );
  }

  // ---------- 普通 ----------
  function genNormal() {
    var kind = U.randInt(1, 4);

    if (kind === 4) {
      // Pre-S1 比較題：邊組數的平均數最大？
      var means = U.shuffle([6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]).slice(0, 3);
      var sets = means.map(function (m) { return { arr: numsWithMean(3, m, 4), mean: m }; });
      var seenArr = {};
      var dup = false;
      sets.forEach(function (s) { var k = s.arr.join(','); if (seenArr[k]) dup = true; seenArr[k] = true; });
      if (dup) return genNormal();
      var maxM = Math.max.apply(null, means);
      var best = sets.filter(function (s) { return s.mean === maxM; })[0];
      var choices = sets.map(function (s) { return { value: s.arr.join(','), label: s.arr.join('、') }; });
      return GH.choiceQ('avg',
        GH.lead('比較平均數：') + GH.expr('以下哪組數的平均數最大？'),
        best.arr.join(','), U.shuffle(choices),
        { guide: guide('逐組計平均數：最大嗰組平均數係幾多？', 'fill', maxM, '對了！', '平均數最大的是 ' + best.arr.join('、') + '，平均數是 ' + maxM + '。') });
    }

    if (kind === 1) {
      // 求平均數（4-5 個數）
      var n = U.pick([4, 5]);
      var avg = U.randInt(10, 40);
      var nums = numsWithMean(n, avg, 6);
      var total = nums.reduce(function (s, x) { return s + x; }, 0);
      return numQ(
        GH.lead('求平均數：') + GH.expr(nums.join('、') + ' 的平均數是多少？'),
        avg,
        guide('先求總和：' + nums.join(' + ') + ' = ?',
          'fill', total,
          '對了！再除以項數 ' + n + '。',
          '平均數 = 總和 ÷ 項數 = ' + total + ' ÷ ' + n + ' = ' + avg + '。')
      );
    }

    if (kind === 2) {
      // 已知平均數求總和
      var n2 = U.pick([3, 4, 5]);
      var avg2 = U.randInt(5, 30);
      var total2 = avg2 * n2;
      return numQ(
        GH.word(n2 + ' 個數的平均數是 ' + avg2 + '，這 ' + n2 + ' 個數的總和是多少？'),
        total2,
        guide('總和 = 平均數 × 項數：' + avg2 + ' × ' + n2 + ' = ?',
          'fill', total2,
          '對了！',
          '總和 = 平均數 × 項數 = ' + avg2 + ' × ' + n2 + ' = ' + total2 + '。')
      );
    }

    // 已知平均數求缺失數
    var n3 = 4;
    var avg3 = U.randInt(8, 25);
    var all = numsWithMean(n3, avg3, 5);
    var missing = all[n3 - 1];
    var known = all.slice(0, n3 - 1);
    var total3 = avg3 * n3;
    return numQ(
      GH.word(n3 + ' 個數的平均數是 ' + avg3 + '，其中三個數是 ' + known.join('、') + '，第四個數是多少？'),
      missing,
      guide('四個數的總和是 ' + avg3 + ' × 4 = ?',
        'fill', total3,
        '對了！總和減去已知的三個數，就是第四個數。',
        '總和 = ' + avg3 + ' × 4 = ' + total3 + '；第四個數 = ' + total3 + ' − (' + known.join(' + ') + ') = ' + missing + '。')
    );
  }

  // ---------- 挑戰 ----------
  function genHard() {
    var kind = U.randInt(1, 3);

    if (kind === 1) {
      // 兩組合併平均數
      var n1 = U.randInt(2, 5);
      var a1 = U.randInt(10, 30);
      var n2 = U.randInt(2, 5);
      var a2 = U.randInt(10, 30);
      var total = a1 * n1 + a2 * n2;
      var n = n1 + n2;
      if (total % n !== 0) { a2 = a1; total = a1 * n; }
      var avg = total / n;
      return numQ(
        GH.word('甲組 ' + n1 + ' 人的平均分是 ' + a1 + ' 分，乙組 ' + n2 + ' 人的平均分是 ' + a2 + ' 分，兩組合共 ' + n + ' 人的平均分是多少？'),
        avg,
        guide('先求兩組總分：' + a1 + ' × ' + n1 + ' + ' + a2 + ' × ' + n2 + ' = ?',
          'fill', total,
          '對了！再除以總人數 ' + n + '。',
          '總分 = ' + (a1 * n1) + ' + ' + (a2 * n2) + ' = ' + total + '；平均分 = ' + total + ' ÷ ' + n + ' = ' + avg + ' 分。')
      );
    }

    if (kind === 2) {
      // 加入一個數後的平均數（加入的數特意選成令新平均數剛好是整數）
      var n3 = U.pick([3, 4]);
      var avg3 = U.randInt(10, 30);
      var base = avg3 * n3;
      var mod = n3 + 1;
      var add0 = (mod - (base % mod)) % mod;
      var add = add0 + U.randInt(2, 6) * mod;
      var total3 = base + add;
      var avgAfter = total3 / mod;
      return numQ(
        GH.word(n3 + ' 個數的平均數是 ' + avg3 + '，再加入一個數 ' + add + '，新的平均數是多少？'),
        avgAfter,
        guide('先求原來的總和：' + avg3 + ' × ' + n3 + ' = ?',
          'fill', base,
          '對了！加上 ' + add + ' 再除以 ' + mod + '。',
          '新總和 = ' + base + ' + ' + add + ' = ' + total3 + '；新平均數 = ' + total3 + ' ÷ ' + mod + ' = ' + avgAfter + '。')
      );
    }

    // 應用題：五人身高平均
    var avg4 = U.randInt(130, 150);
    var heights = numsWithMean(5, avg4, 6);
    var total4 = heights.reduce(function (s, x) { return s + x; }, 0);
    return numQ(
      GH.word('五位同學的身高分別是 ' + heights.join('、') + ' 厘米，他們的平均身高是多少厘米？'),
      avg4,
      guide('先求五人身高總和：' + heights.join(' + ') + ' = ?',
        'fill', total4,
        '對了！再除以 5。',
        '平均身高 = ' + total4 + ' ÷ 5 = ' + avg4 + ' 厘米。')
    );
  }

  function generate(diff) {
    if (diff === 'easy') return genEasy();
    if (diff === 'hard') return genHard();
    return genNormal();
  }

  global.GenAvg = { generate: generate };
})(typeof window !== 'undefined' ? window : globalThis);
