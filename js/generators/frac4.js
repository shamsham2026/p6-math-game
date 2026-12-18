/**
 * 分數四則運算 (6N2 / 6N3 / 6N5)
 * 符合香港教育局小六數學課程規範：
 * - 分母為 2 至 12 的真分數及帶分數
 * - 加減先通分母，乘除要約簡，答案一律最簡分數
 * - 分數在題目中以直式（上下）顯示，絕不用 a/b 寫法
 */
(function (global) {
  'use strict';
  function tag(q, c) { q.concept = c; return q; } // 觀念標記（跟進題篩選用）

  var U = global.U;
  var GH = global.GH;
  var Frac = global.Frac;
  var D = global.Diagrams || null;

  /** Accept a plain number OR the stacked-fraction input {whole, n, d}. */
  function fracAccept(expected) {
    return function (raw) {
      if (typeof raw === 'number') return U.almostEqual(raw, expected, 0.001);
      if (raw && typeof raw === 'object') {
        var w = Number(raw.whole) || 0;
        var n = Number(raw.n);
        var d = Number(raw.d);
        if (!isFinite(n) || !isFinite(d) || d === 0) return false;
        return U.almostEqual(w + n / d, expected, 0.001);
      }
      if (typeof raw === 'string') {
        var v = U.parseAnswer(raw);
        return U.almostEqual(v, expected, 0.001);
      }
      return false;
    };
  }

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

  /** Split a value (numerator/denominator) into whole + proper fraction. */
  function splitFrac(n, d) {
    var s = Frac.simplify(n, d);
    var whole = Math.floor(s.n / s.d);
    var num = s.n - whole * s.d;
    return { whole: whole, n: num, d: s.d, value: s.n / s.d };
  }

  /** Stacked-fraction fill question. ans = {whole, n, d} simplified, value = whole + n/d. */
  function fracFillQ(prompt, ans, g) {
    var ex = {
      inputMode: 'fraction',
      answerHtml: Frac.html(ans.n, ans.d, { whole: ans.whole || undefined }),
      accept: fracAccept(ans.value)
    };
    if (g) ex.guide = g;
    return GH.fillQ('frac4', prompt, ans.value, ex);
  }

  function fracHtml(n, d, whole) {
    return Frac.html(n, d, { whole: whole || undefined });
  }

  function randomProperDen() {
    return U.pick([2, 3, 4, 5, 6, 8, 10, 12]);
  }

  /** A random proper fraction with denominator d (numerator 1..d-1, not necessarily simplified). */
  function properFrac(d) {
    var n = U.randInt(1, d - 1);
    return { n: n, d: d };
  }

  // ---------- 簡易 ----------
  function genEasy() {
    var kind = U.randInt(1, 3);

    if (kind === 1) {
      // 同分母加減
      var d = U.pick([3, 4, 5, 6, 8, 10, 12]);
      var a = U.randInt(1, d - 2);
      var b = U.randInt(1, d - 1 - a);
      var add = U.randInt(0, 1) === 1;
      var resN, resD, op, explain;
      if (add) {
        resN = a + b; resD = d; op = '＋';
        explain = '同分母相加，分母不變，分子相加：' + a + ' ＋ ' + b + ' = ' + resN;
      } else {
        resN = a + b; resD = d; op = '－';
        // a/b - c/b：用較大者減較小者
        var big = a + b, small = a;
        resN = big - small; op = '－';
        explain = '同分母相減，分母不變，分子相減：' + big + ' － ' + small + ' = ' + resN;
        return tag(fracFillQ(
          GH.lead('計算下列算式：') + GH.expr(fracHtml(big, d) + ' − ' + fracHtml(small, d) + ' = ?'),
          splitFrac(resN, resD),
          guide('同分母的分數相減，分母要變嗎？',
            'mc', 'same',
            '對了！分母不變，只須計分子。',
            explain + '，再約簡至最簡分數。',
            [
              { value: 'same', label: '分母不變，只計分子' },
              { value: 'diff', label: '分母都要相減' }
            ])
        ), 'frac-same');
      }
      var ans = splitFrac(resN, resD);
      return tag(fracFillQ(
        GH.lead('計算下列算式：') + GH.expr(fracHtml(a, d) + ' ＋ ' + fracHtml(b, d) + ' = ?'),
        ans,
        guide('同分母的分數相加，第一步要算咩？',
          'mc', 'num',
          '對了！分母不變，分子相加。',
          explain + '，再約簡至最簡分數。',
          [
            { value: 'num', label: '分子相加，分母不變' },
            { value: 'both', label: '分子分母都相加' }
          ])
      ), 'frac-same');
    }

    if (kind === 2) {
      // 化為最簡分數（選擇題）
      var pairs = [[2, 4], [3, 6], [4, 6], [6, 8], [4, 10], [6, 9], [8, 12], [5, 10], [3, 9], [2, 6]];
      var p = U.pick(pairs);
      var s = Frac.simplify(p[0], p[1]);
      var wrongs = [];
      var tries = [[p[0], p[1]], [s.n + 1, s.d], [s.n, s.d + 1], [s.d, s.n]];
      var seen = {};
      seen[s.n + '/' + s.d] = true;
      tries.forEach(function (t) {
        var ss = Frac.simplify(t[0], t[1]);
        var key = ss.n + '/' + ss.d;
        if (!seen[key] && ss.d !== 1) { seen[key] = true; wrongs.push(ss); }
      });
      var opts = [{ value: s.n + '/' + s.d, labelHtml: Frac.html(s.n, s.d) }];
      wrongs.slice(0, 3).forEach(function (w) {
        opts.push({ value: w.n + '/' + w.d, labelHtml: Frac.html(w.n, w.d) });
      });
      while (opts.length < 4) {
        var extra = Frac.simplify(U.randInt(1, 5), U.pick([6, 8, 10]));
        var key2 = extra.n + '/' + extra.d;
        if (!seen[key2]) { seen[key2] = true; opts.push({ value: key2, labelHtml: Frac.html(extra.n, extra.d) }); }
      }
      return tag(GH.choiceQ(
        'frac4',
        GH.lead('下列哪一個是最簡分數，與 ' + fracHtml(p[0], p[1]) + ' 相等？'),
        s.n + '/' + s.d,
        opts,
        {
          answerHtml: Frac.html(s.n, s.d),
          guide: guide('要化簡分數，分子和分母要同除以咩數？',
            'mc', 'gcd',
            '對了！同除以最大公因數。',
            Frac.html(p[0], p[1]) + ' 的分子和分母最大公因數是 ' + Frac.gcd(p[0], p[1]) + '，同除後是 ' + Frac.html(s.n, s.d) + '。',
            [
              { value: 'gcd', label: '最大公因數' },
              { value: 'any', label: '任何數都可以' }
            ])
        }
      ), 'frac-simplify');
    }

    // 分數求量（應用題）
    var d2 = U.pick([2, 3, 4, 5, 6, 8]);
    var per = U.randInt(2, 9);
    var total = d2 * per;
    var part = U.randInt(1, d2 - 1);
    var ans2 = per * part;
    var name = GH.name();
    var items = ['粒糖', '個蘋果', '本書', '枝鉛筆', '張貼紙'];
    var item = U.pick(items);
    return tag(GH.fillQ(
      'frac4',
      (D ? D.barModelSvg([{ label: '送了 ' + part + '/' + d2, value: part }, { label: '餘下 ' + (d2 - part) + '/' + d2, value: d2 - part }]) : '') + GH.word(name + '有 ' + total + ' ' + item + '，送了 ' + fracHtml(part, d2) + ' 給朋友，送了多少' + item + '？'),
      ans2,
      {
        guide: guide('先求 ' + fracHtml(1, d2) + ' 是多少' + item + '？',
          'fill', per,
          '對了！' + fracHtml(1, d2) + ' 是 ' + per + ' ' + item + '。',
          total + ' ÷ ' + d2 + ' = ' + per + '，再算 ' + per + ' × ' + part + ' = ' + ans2 + '。')
      }
    ), 'frac-part');
  }

  // ---------- 普通 ----------
  function genNormal() {
    var kind = U.randInt(1, 5);

    if (kind === 5) {
      // Pre-S1 比較題：哪一個分數最大？
      var fracs = [];
      var seenF = {};
      var tries = 0;
      while (fracs.length < 4 && tries < 60) {
        tries++;
        var d = U.randInt(2, 12), n = U.randInt(1, d - 1);
        var s = Frac.simplify(n, d);
        var key = s.n + '/' + s.d;
        if (seenF[key]) continue;
        seenF[key] = true;
        fracs.push({ n: s.n, d: s.d, val: s.n / s.d });
      }
      if (fracs.length < 4) return genNormal();
      var maxV = Math.max.apply(null, fracs.map(function (f) { return f.val; }));
      var best = fracs.filter(function (f) { return f.val === maxV; })[0];
      var choices = fracs.map(function (f) { return { value: f.n + '/' + f.d, labelHtml: Frac.html(f.n, f.d) }; });
      return tag(GH.choiceQ('frac4',
        GH.lead('比較大小：') + GH.expr('以下哪個分數最大？'),
        best.n + '/' + best.d, U.shuffle(choices),
        { guide: guide('將分數化成同分母（或化小數）再比較：最大那一個大約是多少？', 'fill', Math.round(maxV * 100) / 100, '對了！', '最大的是 ' + Frac.html(best.n, best.d) + '。'), answerHtml: Frac.html(best.n, best.d) }), 'frac-compare');
    }

    if (kind === 1) {
      // 異分母加減（小公倍數小）
      var pairs = [[2, 4], [3, 6], [4, 8], [2, 6], [3, 9], [5, 10], [4, 12], [6, 12], [2, 8], [3, 12]];
      var pr = U.pick(pairs);
      var d1 = pr[0], d2 = pr[1];
      var f1 = properFrac(d1);
      var f2 = properFrac(d2);
      var lcm = (d1 * d2) / Frac.gcd(d1, d2);
      var v1 = f1.n * (lcm / d1);
      var v2 = f2.n * (lcm / d2);
      var add = U.randInt(0, 1) === 1;
      var resN, op;
      if (add) {
        resN = v1 + v2; op = '＋';
      } else {
        if (v1 <= v2) { var t = v1; v1 = v2; v2 = t; var tf = f1; f1 = f2; f2 = tf; }
        resN = v1 - v2; op = '－';
      }
      var ans = splitFrac(resN, lcm);
      var explain = '先通分母：' + fracHtml(f1.n, f1.d) + ' = ' + fracHtml(v1, lcm) + '，' +
        fracHtml(f2.n, f2.d) + ' = ' + fracHtml(v2, lcm) + '，再計分子。';
      return tag(fracFillQ(
        GH.lead('計算下列算式：') + GH.expr(fracHtml(f1.n, f1.d) + ' ' + (op === '＋' ? '＋' : '－') + ' ' + fracHtml(f2.n, f2.d) + ' = ?'),
        ans,
        guide('異分母相加減，第一步要做咩？',
          'mc', 'common',
          '對了！先通分母。',
          explain + '，再約簡至最簡分數。',
          [
            { value: 'common', label: '先通分母' },
            { value: 'direct', label: '直接計分子分母' }
          ])
      ), 'frac-common');
    }

    if (kind === 2) {
      // 分數乘分數
      var dA = U.pick([2, 3, 4, 5, 6]);
      var dB = U.pick([2, 3, 4, 5, 6]);
      var nA = U.randInt(1, dA - 1);
      var nB = U.randInt(1, dB - 1);
      var res = Frac.simplify(nA * nB, dA * dB);
      var ans2 = splitFrac(res.n, res.d);
      return tag(fracFillQ(
        GH.lead('計算下列算式：') + GH.expr(fracHtml(nA, dA) + ' × ' + fracHtml(nB, dB) + ' = ?'),
        ans2,
        guide('分數乘分數，分子乘分子，分母乘分母：分子是多少？',
          'fill', nA * nB,
          '對了！分子是 ' + (nA * nB) + '，分母是 ' + (dA * dB) + '。',
          fracHtml(nA, dA) + ' × ' + fracHtml(nB, dB) + ' = ' + fracHtml(nA * nB, dA * dB) + '，約簡後是 ' + Frac.html(res.n, res.d) + '。')
      ), 'frac-muldiv');
    }

    if (kind === 3) {
      // 分數除分數（結果簡潔）
      var sets = [
        { a: [3, 4], b: [1, 2], r: [3, 2] },
        { a: [2, 3], b: [1, 3], r: [2, 1] },
        { a: [5, 6], b: [1, 3], r: [5, 2] },
        { a: [4, 5], b: [2, 5], r: [2, 1] },
        { a: [3, 5], b: [1, 5], r: [3, 1] },
        { a: [7, 8], b: [1, 4], r: [7, 2] },
        { a: [5, 8], b: [1, 4], r: [5, 2] },
        { a: [2, 5], b: [1, 5], r: [2, 1] },
        { a: [7, 10], b: [1, 5], r: [7, 2] },
        { a: [3, 8], b: [1, 8], r: [3, 1] },
        { a: [5, 12], b: [1, 6], r: [5, 2] },
        { a: [6, 7], b: [1, 7], r: [6, 1] }
      ];
      var st = U.pick(sets);
      var ans3 = splitFrac(st.r[0], st.r[1]);
      return tag(fracFillQ(
        GH.lead('計算下列算式：') + GH.expr(fracHtml(st.a[0], st.a[1]) + ' ÷ ' + fracHtml(st.b[0], st.b[1]) + ' = ?'),
        ans3,
        guide('分數除法要將除數倒轉再相乘：' + fracHtml(st.b[0], st.b[1]) + ' 倒轉後是多少？',
          'mc', 'inv',
          '對了！除數倒轉後再相乘。',
          fracHtml(st.a[0], st.a[1]) + ' ÷ ' + fracHtml(st.b[0], st.b[1]) + ' = ' + fracHtml(st.a[0], st.a[1]) + ' × ' + fracHtml(st.b[1], st.b[0]) + ' = ' + Frac.html(st.r[0], st.r[1]) + '。',
          [
            { value: 'inv', label: fracHtml(st.b[1], st.b[0]) },
            { value: 'same', label: fracHtml(st.b[0], st.b[1]) }
          ])
      ), 'frac-muldiv');
    }

    // 應用題：餘下的分數
    var total4 = U.pick([24, 30, 36, 40, 48, 60]);
    var d4 = U.pick([3, 4, 5, 6]);
    if (total4 % d4 !== 0) total4 = 36;
    var used = U.randInt(1, d4 - 1);
    var left = total4 * (d4 - used) / d4;
    var nm = GH.name();
    return tag(GH.fillQ(
      'frac4',
      (D ? D.barModelSvg([{ label: '用了 ' + used + '/' + d4, value: used }, { label: '餘下 ' + (d4 - used) + '/' + d4, value: d4 - used }]) : '') + GH.word('一條繩長 ' + total4 + ' 米，' + nm + '用了 ' + fracHtml(used, d4) + '，還剩多少米？'),
      left,
      {
        guide: guide('先求用了多少米：' + total4 + ' × ' + fracHtml(used, d4) + ' 是多少？',
          'fill', total4 * used / d4,
          '對了！用了 ' + (total4 * used / d4) + ' 米。',
          '用了 ' + total4 + ' × ' + fracHtml(used, d4) + ' = ' + (total4 * used / d4) + ' 米，' + total4 + ' − ' + (total4 * used / d4) + ' = ' + left + ' 米。')
      }
    ), 'frac-part');
  }

  // ---------- 挑戰 ----------
  function genHard() {
    var kind = U.randInt(1, 5);

    if (kind === 5) {
      // 帶分數乘法
      var wd = U.pick([2, 3, 4]);
      var ww = U.randInt(1, 2);
      var wn = U.randInt(1, wd - 1);
      var dB5 = U.pick([2, 3, 4, 5]);
      var nB5 = U.randInt(1, dB5 - 1);
      var num1 = ww * wd + wn;
      var res5 = Frac.simplify(num1 * nB5, wd * dB5);
      var ans5 = splitFrac(res5.n, res5.d);
      return tag(fracFillQ(
        GH.lead('計算下列算式：') + GH.expr(fracHtml(wn, wd, ww) + ' × ' + fracHtml(nB5, dB5) + ' = ?'),
        ans5,
        guide('帶分數乘法要先化為假分數：' + fracHtml(wn, wd, ww) + ' 化為假分數，分子是多少？',
          'fill', num1,
          '對了！假分數是 ' + fracHtml(num1, wd) + '，再相乘。',
          fracHtml(wn, wd, ww) + ' × ' + fracHtml(nB5, dB5) + ' = ' + fracHtml(num1, wd) + ' × ' + fracHtml(nB5, dB5) + ' = ' + Frac.html(res5.n, res5.d) + '。')
      ), 'frac-muldiv');
    }

    if (kind === 1) {
      // 帶分數加減
      var d1 = U.pick([3, 4, 6]);
      var d2 = U.pick([3, 4, 6]);
      var lcm = (d1 * d2) / Frac.gcd(d1, d2);
      var w1 = U.randInt(1, 3), n1 = U.randInt(1, d1 - 1);
      var w2 = U.randInt(1, 3), n2 = U.randInt(1, d2 - 1);
      var add = U.randInt(0, 1) === 1;
      var v1 = w1 * lcm + n1 * (lcm / d1);
      var v2 = w2 * lcm + n2 * (lcm / d2);
      var resN, op;
      if (add) {
        resN = v1 + v2; op = '＋';
      } else {
        if (v1 < v2) { var t = v1; v1 = v2; v2 = t; var tw = w1; w1 = w2; w2 = tw; var tn = n1; n1 = n2; n2 = tn; var td = d1; d1 = d2; d2 = td; }
        resN = v1 - v2; op = '－';
      }
      var ans = splitFrac(resN, lcm);
      return tag(fracFillQ(
        GH.lead('計算下列算式：') + GH.expr(fracHtml(n1, d1, w1) + ' ' + (op === '＋' ? '＋' : '－') + ' ' + fracHtml(n2, d2, w2) + ' = ?'),
        ans,
        guide('帶分數相加減，第一步要做咩？',
          'mc', 'common',
          '對了！先通分母。',
          '先將帶分數化為假分數再通分母：' + fracHtml(n1, d1, w1) + ' = ' + fracHtml(v1, lcm) + '，' + fracHtml(n2, d2, w2) + ' = ' + fracHtml(v2, lcm) + '，再計。',
          [
            { value: 'common', label: '化為假分數再通分母' },
            { value: 'direct', label: '整數同分數分開計' }
          ])
      ), 'frac-common');
    }

    if (kind === 2) {
      // 分數乘法（大數，需約簡）
      var dA = U.pick([6, 8, 9, 10, 11, 12]);
      var dB = U.pick([6, 8, 9, 10, 11, 12]);
      var nA = U.randInt(2, dA - 1);
      var nB = U.randInt(2, dB - 1);
      var res = Frac.simplify(nA * nB, dA * dB);
      var ans2 = splitFrac(res.n, res.d);
      return tag(fracFillQ(
        GH.lead('計算下列算式：') + GH.expr(fracHtml(nA, dA) + ' × ' + fracHtml(nB, dB) + ' = ?'),
        ans2,
        guide('分子乘分子是多少？',
          'fill', nA * nB,
          '對了！分子是 ' + (nA * nB) + '，分母是 ' + (dA * dB) + '。',
          fracHtml(nA, dA) + ' × ' + fracHtml(nB, dB) + ' = ' + fracHtml(nA * nB, dA * dB) + '，約簡後是 ' + Frac.html(res.n, res.d) + '。')
      ), 'frac-muldiv');
    }

    if (kind === 3) {
      // 兩步應用題：看了幾分之幾，再看餘下的幾分之幾
      var pages = U.pick([120, 150, 180, 200, 240]);
      var dA3 = U.pick([3, 4, 5]);
      var first = U.randInt(1, dA3 - 1);
      var read1 = pages * first / dA3;
      if (read1 !== Math.floor(read1)) pages = 120;
      read1 = pages * first / dA3;
      var rest = pages - read1;
      // rest 必定可被 2 或 3 整除（頁數組合所限）；直接篩出可整除的分母（不用 while 抽籤）
      var cands3 = [2, 3, 4].filter(function (x) { return rest % x === 0; });
      var dB3 = U.pick(cands3);
      var second = U.randInt(1, dB3 - 1);
      var read2 = rest * second / dB3;
      var totalRead = read1 + read2;
      return tag(GH.fillQ(
        'frac4',
        GH.word('一本書有 ' + pages + ' 頁，小明第一日看了 ' + fracHtml(first, dA3) + '，第二日再看剩低的 ' + fracHtml(second, dB3) + '，兩日合共看了多少頁？'),
        totalRead,
        {
          guide: guide('第一日看了多少頁？',
            'fill', read1,
            '對了！第一日看了 ' + read1 + ' 頁。',
            '第一日：' + pages + ' × ' + fracHtml(first, dA3) + ' = ' + read1 + ' 頁；剩低 ' + rest + ' 頁，第二日：' + rest + ' × ' + fracHtml(second, dB3) + ' = ' + read2 + ' 頁；合共 ' + read1 + ' ＋ ' + read2 + ' = ' + totalRead + ' 頁。')
        }
      ), 'frac-part');
    }

    // 分數、小數、百分數互換（選擇題）
    var conv = [
      { f: [1, 2], dec: '0.5', pct: '50%' },
      { f: [1, 4], dec: '0.25', pct: '25%' },
      { f: [3, 4], dec: '0.75', pct: '75%' },
      { f: [1, 5], dec: '0.2', pct: '20%' },
      { f: [2, 5], dec: '0.4', pct: '40%' },
      { f: [3, 5], dec: '0.6', pct: '60%' },
      { f: [1, 10], dec: '0.1', pct: '10%' },
      { f: [3, 10], dec: '0.3', pct: '30%' }
    ];
    var c = U.pick(conv);
    var askPct = U.randInt(0, 1) === 1;
    var correct = askPct ? c.pct : c.dec;
    var wrongPool = askPct
      ? ['10%', '20%', '25%', '30%', '40%', '60%', '75%', '80%'].filter(function (x) { return x !== c.pct; })
      : ['0.2', '0.25', '0.4', '0.5', '0.6', '0.75', '0.8'].filter(function (x) { return x !== c.dec; });
    var wrongs = U.shuffle(wrongPool).slice(0, 3);
    var choices = [{ value: correct, label: correct }];
    wrongs.forEach(function (w) { choices.push({ value: w, label: w }); });
    return tag(GH.choiceQ(
      'frac4',
      GH.lead(fracHtml(c.f[0], c.f[1]) + ' 等於' + (askPct ? '百分之幾' : '哪一個小數') + '？'),
      correct,
      choices,
      {
        guide: guide('分數化' + (askPct ? '百分數' : '小數') + '，要先將分母化成多少？',
          'mc', 'hundred',
          '對了！分母化成 100（百分數）或用除法計出小數。',
          fracHtml(c.f[0], c.f[1]) + ' = ' + c.dec + ' = ' + c.pct + '。',
          [
            { value: 'hundred', label: askPct ? '100' : '用分子除以分母' },
            { value: 'ten', label: '10' }
          ])
      }
    ), 'frac-conv');
  }

  // ---------- 專家 ----------
  function genExpert() {
    var kind = U.randInt(1, 3);

    if (kind === 1) {
      // 三步混合：(a + b) × c − d（c 取兩分母的最小公倍數，令前半成整數）
      var d1 = U.pick([2, 3, 4, 6]);
      var d2 = U.pick([2, 3, 4, 6]);
      var n1 = U.randInt(1, d1 - 1);
      var n2 = U.randInt(1, d2 - 1);
      var lcm = (d1 * d2) / Frac.gcd(d1, d2);
      var v = n1 * (lcm / d1) + n2 * (lcm / d2);
      var d3 = U.pick([2, 3, 4]);
      var n3 = U.randInt(1, d3 - 1);
      var ans = splitFrac(v * d3 - n3, d3);
      return tag(fracFillQ(
        GH.lead('計算下列算式：') + GH.expr('(' + fracHtml(n1, d1) + ' ＋ ' + fracHtml(n2, d2) + ') × ' + lcm + ' − ' + fracHtml(n3, d3) + ' = ?'),
        ans,
        guide('括號先算：' + fracHtml(n1, d1) + ' ＋ ' + fracHtml(n2, d2) + ' 通分母後，分子之和是多少？',
          'fill', v,
          '對了！括號內是 ' + fracHtml(v, lcm) + '。',
          '(' + fracHtml(n1, d1) + ' ＋ ' + fracHtml(n2, d2) + ') × ' + lcm + ' = ' + v + '；' + v + ' − ' + fracHtml(n3, d3) + ' = ' + Frac.html(ans.n, ans.d, { whole: ans.whole || undefined }) + '。')
      ), 'frac-common');
    }

    if (kind === 2) {
      // 帶分數乘除
      var wd = U.pick([2, 3, 4, 5]);
      var ww = U.randInt(1, 3);
      var wn = U.randInt(1, wd - 1);
      var dB = U.pick([2, 3, 4, 5]);
      var nB = U.randInt(1, dB - 1);
      var num1 = ww * wd + wn;
      var isMul = U.randInt(0, 1) === 1;
      var res;
      if (isMul) res = Frac.simplify(num1 * nB, wd * dB);
      else res = Frac.simplify(num1 * dB, wd * nB);
      var ans2 = splitFrac(res.n, res.d);
      return tag(fracFillQ(
        GH.lead('計算下列算式：') + GH.expr(fracHtml(wn, wd, ww) + ' ' + (isMul ? '×' : '÷') + ' ' + fracHtml(nB, dB) + ' = ?'),
        ans2,
        guide('帶分數乘除要先化為假分數：' + fracHtml(wn, wd, ww) + ' 化為假分數，分子是多少？',
          'fill', num1,
          '對了！假分數是 ' + fracHtml(num1, wd) + '。',
          fracHtml(wn, wd, ww) + ' ' + (isMul ? '×' : '÷') + ' ' + fracHtml(nB, dB) + ' = ' + Frac.html(res.n, res.d) + '。')
      ), 'frac-muldiv');
    }

    // 複雜兩步應用：先用去幾分之幾，再用去餘下的幾分之幾
    var cases = [
      [24, [1, 3], [1, 2]], [36, [1, 4], [1, 3]], [48, [1, 2], [1, 4]],
      [60, [1, 3], [1, 4]], [36, [1, 3], [1, 2]], [24, [1, 4], [1, 3]]
    ];
    var cs = U.pick(cases);
    var total = cs[0], f1 = cs[1], f2 = cs[2];
    var rem1 = total * (f1[1] - f1[0]) / f1[1];
    var used2 = rem1 * f2[0] / f2[1];
    var left = rem1 - used2;
    return tag(GH.fillQ(
      'frac4',
      GH.word('一條繩長 ' + total + ' 米，小明先用去 ' + fracHtml(f1[0], f1[1]) + '，再用去餘下的 ' + fracHtml(f2[0], f2[1]) + '，還剩多少米？'),
      left,
      {
        guide: guide('第一次用去後剩多少米？',
          'fill', rem1,
          '對了！剩 ' + rem1 + ' 米。',
          '第一次用去後剩 ' + total + ' × ' + fracHtml(f1[1] - f1[0], f1[1]) + ' = ' + rem1 + ' 米；第二次用去 ' + rem1 + ' × ' + fracHtml(f2[0], f2[1]) + ' = ' + used2 + ' 米；還剩 ' + rem1 + ' − ' + used2 + ' = ' + left + ' 米。')
      }
    ), 'frac-part');
  }

  function generate(diff) {
    if (diff === 'easy') return genEasy();
    if (diff === 'hard') return genHard();
    if (diff === 'expert') return genExpert();
    return genNormal();
  }

  global.GenFrac4 = { generate: generate };
})(typeof window !== 'undefined' ? window : globalThis);
