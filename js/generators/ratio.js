/**
 * 比 (6N7)
 * 符合香港教育局小六數學課程規範：
 * - 化簡比、求比值、按比例分配
 * - 比值可以是分數或小數
 * - 答案為整數或最簡比（用 a:b 表示）
 */
(function (global) {
  'use strict';

  var U = global.U;
  var GH = global.GH;
  var Frac = global.Frac;
  var D = global.Diagrams || null;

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

  /** Parse "a:b" (allow spaces). Returns {a, b} or null. */
  function parseRatio(str) {
    if (str == null) return null;
    var m = String(str).trim().match(/^(-?\d+(?:\.\d+)?)\s*[:：]\s*(-?\d+(?:\.\d+)?)$/);
    if (!m) return null;
    return { a: Number(m[1]), b: Number(m[2]) };
  }

  /** Accept only the simplified ratio (lowest terms, equal value). */
  function ratioAccept(a, b) {
    return function (raw) {
      var r = parseRatio(raw);
      if (!r || r.b === 0) return false;
      if (Frac.gcd(Math.round(r.a), Math.round(r.b)) !== 1) return false;
      return Math.abs(r.a * b - a * r.b) < 1e-9;
    };
  }

  /** Accept only a simplified three-part ratio a:b:c. */
  function ratio3Accept(a, b, c) {
    return function (raw) {
      if (raw == null) return false;
      var parts = String(raw).trim().split(':');
      if (parts.length !== 3) return false;
      var vals = parts.map(function (x) { return Number(x); });
      if (vals.some(function (v) { return !isFinite(v) || v <= 0 || Math.round(v) !== v; })) return false;
      var g = Frac.gcd(Frac.gcd(vals[0], vals[1]), vals[2]);
      if (g !== 1) return false;
      return Math.abs(vals[0] * b - a * vals[1]) < 1e-9 && Math.abs(vals[1] * c - b * vals[2]) < 1e-9;
    };
  }

  /** All (a,b) with 2 <= a < b <= 30 and gcd(a,b) > 1 (for 化簡比). */
  function simplifyPairs() {
    var list = [];
    for (var a = 2; a <= 30; a++) {
      for (var b = a + 1; b <= 30; b++) {
        if (Frac.gcd(a, b) > 1) list.push([a, b]);
      }
    }
    return list;
  }

  // ---------- 簡易 ----------
  function genEasy() {
    var kind = U.randInt(1, 3);

    if (kind === 1) {
      // 化簡比（填寫 a:b；程式生成 gcd>1、≤30 的全部數對）
      var pairs = simplifyPairs();
      var p = U.pick(pairs);
      var g = Frac.gcd(p[0], p[1]);
      var sa = p[0] / g, sb = p[1] / g;
      return GH.fillQ(
        'ratio',
        GH.lead('將 ' + p[0] + ' : ' + p[1] + ' 化簡（用 a:b 表示）。'),
        sa + ':' + sb,
        {
          inputMode: 'text',
          placeholder: '例如 2:3',
          answerHtml: GH.esc(sa + ' : ' + sb),
          accept: ratioAccept(sa, sb),
          guide: guide('化簡比要將前項和後項同除以咩數？',
            'fill', g,
            '對了！同除以最大公因數 ' + g + '。',
            p[0] + ' : ' + p[1] + ' 的最大公因數是 ' + g + '，' + p[0] + ' ÷ ' + g + ' = ' + sa + '，' + p[1] + ' ÷ ' + g + ' = ' + sb + '，所以是 ' + sa + ' : ' + sb + '。')
        }
      );
    }

    if (kind === 2) {
      // 求比值（選擇題，分數或小數）
      var sets = [
        { a: 3, b: 4, f: [3, 4], dec: '0.75' },
        { a: 1, b: 2, f: [1, 2], dec: '0.5' },
        { a: 2, b: 5, f: [2, 5], dec: '0.4' },
        { a: 3, b: 5, f: [3, 5], dec: '0.6' },
        { a: 1, b: 4, f: [1, 4], dec: '0.25' },
        { a: 4, b: 5, f: [4, 5], dec: '0.8' },
        { a: 1, b: 8, f: [1, 8], dec: '0.125' },
        { a: 3, b: 8, f: [3, 8], dec: '0.375' },
        { a: 5, b: 8, f: [5, 8], dec: '0.625' },
        { a: 7, b: 8, f: [7, 8], dec: '0.875' },
        { a: 1, b: 20, f: [1, 20], dec: '0.05' },
        { a: 3, b: 20, f: [3, 20], dec: '0.15' },
        { a: 1, b: 10, f: [1, 10], dec: '0.1' },
        { a: 3, b: 10, f: [3, 10], dec: '0.3' }
      ];
      var st = U.pick(sets);
      var askFrac = U.randInt(0, 1) === 1;
      var correct = askFrac ? st.f[0] + '/' + st.f[1] : st.dec;
      var wrongs;
      if (askFrac) {
        wrongs = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [4, 5], [1, 8], [3, 8], [5, 8], [7, 8], [1, 20], [3, 20], [1, 10], [3, 10]]
          .filter(function (x) { return !(x[0] === st.f[0] && x[1] === st.f[1]); });
      } else {
        wrongs = ['0.05', '0.1', '0.125', '0.15', '0.25', '0.3', '0.375', '0.4', '0.5', '0.6', '0.625', '0.75', '0.8', '0.875'].filter(function (x) { return x !== st.dec; });
      }
      var choices = askFrac
        ? [{ value: correct, labelHtml: Frac.html(st.f[0], st.f[1]) }]
        : [{ value: correct, label: correct }];
      U.shuffle(wrongs).slice(0, 3).forEach(function (w) {
        if (askFrac) choices.push({ value: w[0] + '/' + w[1], labelHtml: Frac.html(w[0], w[1]) });
        else choices.push({ value: w, label: w });
      });
      return GH.choiceQ(
        'ratio',
        GH.lead(st.a + ' : ' + st.b + ' 的比值是多少？'),
        correct,
        choices,
        {
          answerHtml: askFrac ? Frac.html(st.f[0], st.f[1]) : GH.esc(st.dec),
          guide: guide('比值即是前項除以後項：' + st.a + ' ÷ ' + st.b + ' 是多少？',
            'fill', U.roundTo(st.a / st.b, 2),
            '對了！比值就是這個數。',
            st.a + ' : ' + st.b + ' 的比值是 ' + st.a + ' ÷ ' + st.b + ' = ' + (askFrac ? Frac.html(st.f[0], st.f[1]) : st.dec) + '。')
        }
      );
    }

    // 求比中的未知項
    var r = U.pick([[2, 3], [3, 4], [2, 5], [4, 5], [1, 3], [3, 5], [1, 4], [2, 7], [3, 7], [4, 7], [5, 7], [1, 5]]);
    var mult = U.randInt(2, 6);
    var known = U.randInt(0, 1) === 1;
    var q, ans, show;
    if (known) {
      q = r[0] * mult; ans = r[1] * mult; show = q + ' : ? = ' + r[0] + ' : ' + r[1];
    } else {
      q = r[1] * mult; ans = r[0] * mult; show = '? : ' + q + ' = ' + r[0] + ' : ' + r[1];
    }
    return GH.fillQ(
      'ratio',
      GH.lead('求 ? 的值：' + show),
      ans,
      {
        guide: guide('兩個比相等，前項和後項同時乘多少？',
          'fill', mult,
          '對了！前項和後項同時乘 ' + mult + '。',
          r[0] + ' : ' + r[1] + ' 同時乘 ' + mult + '，? = ' + ans + '。')
      }
    );
  }

  // ---------- 普通 ----------
  function genNormal() {
    var kind = U.randInt(1, 4);

    if (kind === 4) {
      // Pre-S1 等值比：哪一個比同目標比相等？
      var a = U.randInt(2, 9), b = U.randInt(2, 9);
      var g = Frac.gcd(a, b); a = a / g; b = b / g;
      if (a === b) { a = 2; b = 3; }
      var mult = U.pick([2, 3, 4]);
      var correctText = (a * mult) + ':' + (b * mult);
      var wrongs = [];
      var tries = 0;
      while (wrongs.length < 3 && tries < 60) {
        tries++;
        var x = U.randInt(1, 12), y = U.randInt(1, 12);
        var text = x + ':' + y;
        if (x * b === y * a) continue;
        if (text === correctText || wrongs.indexOf(text) !== -1) continue;
        wrongs.push(text);
      }
      if (wrongs.length < 3) return genNormal();
      var choices = [{ value: correctText, label: correctText }];
      wrongs.forEach(function (w) { choices.push({ value: w, label: w }); });
      return GH.choiceQ('ratio',
        GH.lead('等值比：') + GH.expr('以下哪個比與 ' + a + ' : ' + b + ' 相等？'),
        correctText, U.shuffle(choices),
        { guide: guide('等值比即是前項後項同乘一個數：將 ' + a + ' : ' + b + ' 的前項同後項同乘多少，先至是 ' + correctText + '？', 'fill', mult, '對了！', correctText + ' = ' + a + ' : ' + b + '（前項後項同乘 ' + mult + '）。') });
    }

    if (kind === 1) {
      // 按比例分配（求其中一份）
      var ratios = [[2, 3], [3, 4], [2, 5], [3, 5], [1, 4], [4, 5], [1, 3], [5, 6], [2, 7], [3, 7]];
      var rr = U.pick(ratios);
      var parts = rr[0] + rr[1];
      var per = U.randInt(6, 20);
      var total = parts * per;
      var askFirst = U.randInt(0, 1) === 1;
      var ans = askFirst ? rr[0] * per : rr[1] * per;
      var name = GH.name();
      return GH.fillQ(
        'ratio',
        (D ? D.barModelSvg([{ label: '弟弟 ' + rr[0] + ' 份', value: rr[0] }, { label: '妹妹 ' + rr[1] + ' 份', value: rr[1] }]) : '') + GH.word(name + '有 ' + total + ' 元，按 ' + rr[0] + ' : ' + rr[1] + ' 分給弟弟和妹妹，' + (askFirst ? '弟弟' : '妹妹') + '可得多少元？'),
        ans,
        {
          guide: guide('先求一份是多少：' + total + ' ÷ ' + parts + ' 是多少？',
            'fill', per,
            '對了！一份是 ' + per + ' 元。',
            total + ' ÷ (' + rr[0] + ' ＋ ' + rr[1] + ') = ' + per + ' 元一份，' + (askFirst ? '弟弟' : '妹妹') + '得 ' + (askFirst ? rr[0] : rr[1]) + ' 份，共 ' + ans + ' 元。')
        }
      );
    }

    if (kind === 2) {
      // 已知一份求另一份
      var r2 = U.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 7], [5, 6], [1, 3], [2, 7], [3, 8], [1, 6]]);
      var per2 = U.randInt(4, 15);
      var knownFirst = U.randInt(0, 1) === 1;
      var knownVal = knownFirst ? r2[0] * per2 : r2[1] * per2;
      var ans2 = knownFirst ? r2[1] * per2 : r2[0] * per2;
      return GH.fillQ(
        'ratio',
        GH.word('甲和乙的錢之比是 ' + r2[0] + ' : ' + r2[1] + '，' + (knownFirst ? '甲' : '乙') + '有 ' + knownVal + ' 元，' + (knownFirst ? '乙' : '甲') + '有多少元？'),
        ans2,
        {
          guide: guide('先求一份是多少：' + knownVal + ' ÷ ' + (knownFirst ? r2[0] : r2[1]) + ' 是多少？',
            'fill', per2,
            '對了！一份是 ' + per2 + ' 元。',
            '一份是 ' + knownVal + ' ÷ ' + (knownFirst ? r2[0] : r2[1]) + ' = ' + per2 + ' 元，' + (knownFirst ? '乙' : '甲') + '有 ' + (knownFirst ? r2[1] : r2[0]) + ' × ' + per2 + ' = ' + ans2 + ' 元。')
        }
      );
    }

    // 男女比例應用題
    var r3 = U.pick([[2, 3], [3, 4], [1, 2], [4, 5], [3, 5], [1, 3], [2, 7], [5, 6]]);
    var per3 = U.randInt(4, 9);
    var boys = r3[0] * per3, girls = r3[1] * per3;
    var askBoys = U.randInt(0, 1) === 1;
    return GH.fillQ(
      'ratio',
      GH.word('一個班男女生的比是 ' + r3[0] + ' : ' + r3[1] + '，' + (askBoys ? '男生有 ' + boys + ' 人，女生有多少人？' : '女生有 ' + girls + ' 人，男生有多少人？')),
      askBoys ? girls : boys,
      {
        guide: guide('先求一份是多少人：' + (askBoys ? boys : girls) + ' ÷ ' + (askBoys ? r3[0] : r3[1]) + ' 是多少？',
          'fill', per3,
          '對了！一份是 ' + per3 + ' 人。',
          '一份是 ' + per3 + ' 人，' + (askBoys ? '女生' : '男生') + '有 ' + (askBoys ? r3[1] : r3[0]) + ' × ' + per3 + ' = ' + (askBoys ? girls : boys) + ' 人。')
      }
    );
  }

  // ---------- 挑戰 ----------
  function genHard() {
    var kind = U.randInt(1, 3);

    if (kind === 1) {
      // 三項比分配
      var ratios = [[2, 3, 5], [1, 2, 3], [2, 3, 4], [1, 3, 5], [3, 4, 5], [1, 2, 4], [2, 3, 6], [1, 4, 5], [3, 5, 7]];
      var rr = U.pick(ratios);
      var parts = rr[0] + rr[1] + rr[2];
      var per = U.randInt(5, 15);
      var total = parts * per;
      var idx = U.randInt(0, 2);
      var names = ['甲', '乙', '丙'];
      var ans = rr[idx] * per;
      return GH.fillQ(
        'ratio',
        (D ? D.barModelSvg([{ label: '甲 ' + rr[0] + ' 份', value: rr[0] }, { label: '乙 ' + rr[1] + ' 份', value: rr[1] }, { label: '丙 ' + rr[2] + ' 份', value: rr[2] }]) : '') + GH.word('甲、乙、丙三人按 ' + rr[0] + ' : ' + rr[1] + ' : ' + rr[2] + ' 分 ' + total + ' 元，' + names[idx] + '可得多少元？'),
        ans,
        {
          guide: guide('先求一份是多少：' + total + ' ÷ ' + parts + ' 是多少？',
            'fill', per,
            '對了！一份是 ' + per + ' 元。',
            total + ' ÷ (' + rr[0] + ' ＋ ' + rr[1] + ' ＋ ' + rr[2] + ') = ' + per + ' 元一份，' + names[idx] + '得 ' + rr[idx] + ' 份，共 ' + ans + ' 元。')
        }
      );
    }

    if (kind === 2) {
      // 比例尺
      var scale = U.pick([10000, 20000, 25000, 40000, 50000, 80000, 100000, 200000]);
      var cm = U.pick([2, 3, 4, 5, 6, 8]);
      var realCm = scale * cm;
      var realKm = U.roundTo(realCm / 100000, 2);
      return GH.fillQ(
        'ratio',
        GH.word('地圖的比例尺是 1 : ' + scale + '，圖上兩地相距 ' + cm + ' 厘米，實際距離是多少公里？'),
        realKm,
        {
          inputMode: 'decimal',
          guide: guide('實際距離 = 圖上距離 × 比例尺的分母：' + cm + ' × ' + scale + ' 是多少厘米？',
            'fill', realCm,
            '對了！再將厘米化為公里（除以 100000）。',
            cm + ' × ' + scale + ' = ' + realCm + ' 厘米 = ' + realKm + ' 公里。')
        }
      );
    }

    // 混合液體比例
    var r3 = U.pick([[1, 4], [2, 3], [1, 3], [3, 7]]);
    var per3 = U.randInt(50, 200);
    var juice = r3[0] * per3, water = r3[1] * per3;
    var askJuice = U.randInt(0, 1) === 1;
    return GH.fillQ(
      'ratio',
      GH.word('沖果汁時，果汁和水的比是 ' + r3[0] + ' : ' + r3[1] + '，' + (askJuice ? '用了果汁 ' + juice + ' 毫升，需要多少毫升水？' : '用了水 ' + water + ' 毫升，需要多少毫升果汁？')),
      askJuice ? water : juice,
      {
        guide: guide('先求一份是多少毫升：' + (askJuice ? juice : water) + ' ÷ ' + (askJuice ? r3[0] : r3[1]) + ' 是多少？',
          'fill', per3,
          '對了！一份是 ' + per3 + ' 毫升。',
          '一份是 ' + per3 + ' 毫升，' + (askJuice ? '水' : '果汁') + '要 ' + (askJuice ? r3[1] : r3[0]) + ' × ' + per3 + ' = ' + (askJuice ? water : juice) + ' 毫升。')
      }
    );
  }

  // ---------- 專家 ----------
  function genExpert() {
    var kind = U.randInt(1, 4);

    if (kind === 1) {
      // 連比 a:b:c：由 a:b 和 b:c 求連比（先將 b 化為相同）
      var ab = U.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5]]);
      var bc = U.pick([[2, 3], [3, 4], [4, 5], [2, 7], [3, 7]]);
      var b1 = ab[1], b2 = bc[0];
      var l = (b1 * b2) / Frac.gcd(b1, b2);
      var A = ab[0] * l / b1, B = l, C = bc[1] * l / b2;
      if (A > 40 || C > 40) return genExpert();
      return GH.fillQ(
        'ratio',
        GH.lead('連比：') + GH.expr('甲 : 乙 = ' + ab[0] + ' : ' + ab[1] + '，乙 : 丙 = ' + bc[0] + ' : ' + bc[1] + '，求甲 : 乙 : 丙（用 a:b:c 表示）。'),
        A + ':' + B + ':' + C,
        {
          inputMode: 'text',
          placeholder: '例如 2:3:4',
          answerHtml: GH.esc(A + ' : ' + B + ' : ' + C),
          accept: ratio3Accept(A, B, C),
          guide: guide('先將乙的兩份化為相同：' + b1 + ' 和 ' + b2 + ' 的最小公倍數是多少？',
            'fill', l,
            '對了！乙化為 ' + l + ' 份。',
            '乙的最小公倍數是 ' + l + '；甲 : 乙 : 丙 = ' + A + ' : ' + B + ' : ' + C + '。')
        }
      );
    }

    if (kind === 2) {
      // 比例尺反向：由實際距離求圖上距離
      var triples = [
        [6, 200000, 3], [10, 500000, 2], [4, 100000, 4], [5, 250000, 2],
        [8, 200000, 4], [12, 400000, 3], [15, 500000, 3], [20, 1000000, 2],
        [2, 100000, 2], [9, 300000, 3], [16, 800000, 2], [25, 500000, 5]
      ];
      var tr = U.pick(triples);
      return GH.fillQ(
        'ratio',
        GH.word('地圖的比例尺是 1 : ' + tr[1] + '，兩地實際相距 ' + tr[0] + ' 公里，圖上兩地相距多少厘米？'),
        tr[2],
        {
          inputMode: 'decimal',
          guide: guide('先將公里化為厘米：' + tr[0] + ' 公里 = 多少厘米？',
            'fill', tr[0] * 100000,
            '對了！再除以比例尺的分母。',
            tr[0] + ' 公里 = ' + (tr[0] * 100000) + ' 厘米；圖上距離 = ' + (tr[0] * 100000) + ' ÷ ' + tr[1] + ' = ' + tr[2] + ' 厘米。')
        }
      );
    }

    if (kind === 3) {
      // 混合分配：已知相差求總數
      var rr = U.pick([[3, 2], [4, 3], [5, 3], [3, 1], [5, 2], [4, 1]]);
      var per = U.pick([10, 20, 25, 40, 50]);
      var diff = (rr[0] - rr[1]) * per;
      var total = (rr[0] + rr[1]) * per;
      return GH.fillQ(
        'ratio',
        GH.word('甲和乙的錢之比是 ' + rr[0] + ' : ' + rr[1] + '，甲比乙多 ' + diff + ' 元，兩人共有多少元？'),
        total,
        {
          guide: guide('甲比乙多多少份？',
            'fill', rr[0] - rr[1],
            '對了！' + (rr[0] - rr[1]) + ' 份是 ' + diff + ' 元，一份是多少？',
            '一份是 ' + diff + ' ÷ ' + (rr[0] - rr[1]) + ' = ' + per + ' 元；兩人共有 ' + (rr[0] + rr[1]) + ' × ' + per + ' = ' + total + ' 元。')
        }
      );
    }

    // 跨課題：三項比分配後求百分率
    var rr3 = U.pick([[2, 3, 5], [1, 2, 3], [2, 3, 4], [1, 3, 5], [3, 4, 5]]);
    var parts3 = rr3[0] + rr3[1] + rr3[2];
    var per3 = U.pick([10, 20, 25]);
    var total3 = parts3 * per3;
    var idx3 = U.randInt(0, 2);
    var names3 = ['甲', '乙', '丙'];
    var share3 = rr3[idx3] * per3;
    var pct3 = U.roundTo(share3 / total3 * 100, 1);
    return GH.fillQ(
      'ratio',
      GH.word('甲、乙、丙三人按 ' + rr3[0] + ' : ' + rr3[1] + ' : ' + rr3[2] + ' 分 ' + total3 + ' 元，' + names3[idx3] + '可得的錢佔總數的百分之幾？'),
      pct3,
      {
        inputMode: 'decimal',
        unitText: '%',
        guide: guide('先求一份是多少：' + total3 + ' ÷ ' + parts3 + ' 是多少？',
          'fill', per3,
          '對了！' + names3[idx3] + '得 ' + share3 + ' 元，再求百分率。',
          names3[idx3] + '得 ' + share3 + ' 元，佔總數 ' + share3 + ' ÷ ' + total3 + ' = ' + pct3 + '%。')
      }
    );
  }

  function generate(diff) {
    if (diff === 'easy') return genEasy();
    if (diff === 'hard') return genHard();
    if (diff === 'expert') return genExpert();
    return genNormal();
  }

  global.GenRatio = { generate: generate };
})(typeof window !== 'undefined' ? window : globalThis);
