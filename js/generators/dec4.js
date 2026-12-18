/**
 * 小數四則 (6N1 / 6N4)
 * 符合香港教育局小六數學課程規範：
 * - 小數加減乘除，至三位小數
 * - 乘除先當整數計，再按小數位數點上小數點
 * - 答案為有限小數，方便核對
 */
(function (global) {
  'use strict';
  function tag(q, c) { q.concept = c; return q; } // 觀念標記（跟進題篩選用）

  var U = global.U;
  var GH = global.GH;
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

  function decQ(prompt, ans, g) {
    var ex = { inputMode: 'decimal' };
    if (g) {
      if (g.guide || g.unitText) Object.assign(ex, g); // 傳入 extra 物件 {guide, unitText}
      else ex.guide = g; // 傳入 guide 本身
    }
    return GH.fillQ('dec4', prompt, r3(ans), ex);
  }

  /** Random decimal with `places` decimal places, between lo and hi (inclusive-ish). */
  function randDec(places, lo, hi) {
    var f = Math.pow(10, places);
    var v = U.randInt(Math.round(lo * f), Math.round(hi * f));
    if (v % 10 === 0) v += 1; // 避免 3.0 / 2.50 等尾數為 0，字串形式要保留小數位
    return v / f;
  }

  // ---------- 簡易 ----------
  function genEasy() {
    var kind = U.randInt(1, 4);

    if (kind === 4) {
      // 小數 × 10 / 100 / 1000（小數點向右移）
      var mult = U.pick([10, 100, 1000]);
      var places = mult === 10 ? 2 : 1;
      var x = randDec(places, 1.2, 9.9);
      var ans4 = r3(x * mult);
      var shift = mult === 10 ? 1 : (mult === 100 ? 2 : 3);
      return tag(decQ(
        GH.lead('計算下列算式：') + GH.expr(x + ' × ' + mult + ' = ?'),
        ans4,
        guide('小數 × ' + mult + '，小數點向右移多少位？',
          'fill', shift,
          '對了！小數點向右移 ' + shift + ' 位。',
          x + ' × ' + mult + ' = ' + ans4 + '。')
      ), 'dec-shift');
    }

    if (kind === 1) {
      // 小數加減（1-2 位小數）
      var a = randDec(2, 1.2, 9.8);
      var b = randDec(2, 1.1, 9.5);
      var add = U.randInt(0, 1) === 1;
      var ans, op;
      if (add) { ans = r3(a + b); op = '＋'; }
      else {
        if (a < b) { var t = a; a = b; b = t; }
        ans = r3(a - b); op = '－';
      }
      return tag(decQ(
        GH.lead('計算下列算式：') + GH.expr(a + ' ' + op + ' ' + b + ' = ?'),
        ans,
        guide('小數加減要先將咩對齊？',
          'mc', 'point',
          '對了！小數點對齊。',
          a + ' ' + op + ' ' + b + ' = ' + ans + '。',
          [
            { value: 'point', label: '小數點對齊' },
            { value: 'right', label: '最右邊對齊' }
          ])
      ), 'dec-align');
    }

    if (kind === 2) {
      // 小數 × 一位數
      var x = randDec(1, 1.2, 9.8);
      var m = U.randInt(2, 9);
      var ans2 = r3(x * m);
      return tag(decQ(
        (D ? D.verticalMul(x, m) : '') + GH.lead('計算下列算式：') + GH.expr(x + ' × ' + m + ' = ?'),
        ans2,
        guide('先當整數計：' + String(x).replace('.', '') + ' × ' + m + ' 是多少？',
          'fill', Math.round(x * 10) * m,
          '對了！' + x + ' 有一位小數，所以答案都有一位小數。',
          x + ' × ' + m + ' = ' + ans2 + '。')
      ), 'dec-mul');
    }

    // 小數 ÷ 一位數（整除）
    var d = U.randInt(2, 9);
    var q = randDec(1, 1.2, 9.8);
    var num = r3(q * d);
    return tag(decQ(
      (D ? D.divBracket(d, num) : '') + GH.lead('計算下列算式：') + GH.expr(num + ' ÷ ' + d + ' = ?'),
      q,
      guide('先當整數計：' + String(num).replace('.', '') + ' ÷ ' + d + ' 是多少？',
        'fill', Math.round(num * 10) / d,
        '對了！再點上小數點。',
        num + ' ÷ ' + d + ' = ' + q + '。')
    ), 'dec-div');
  }

  // ---------- 普通 ----------
  function genNormal() {
    var kind = U.randInt(1, 5);

    if (kind === 5) {
      // 小數 ÷ 10 / 100 / 1000（小數點向左移）
      var pair = U.pick([[10, 2], [100, 1], [1000, 0]]);
      var div = pair[0];
      var x5;
      if (pair[1] === 0) x5 = U.randInt(12, 999);
      else x5 = randDec(pair[1], 1.2, 9.9);
      var ans5 = r3(x5 / div);
      var shift5 = div === 10 ? 1 : (div === 100 ? 2 : 3);
      return tag(decQ(
        GH.lead('計算下列算式：') + GH.expr(x5 + ' ÷ ' + div + ' = ?'),
        ans5,
        guide('小數 ÷ ' + div + '，小數點向左移多少位？',
          'fill', shift5,
          '對了！小數點向左移 ' + shift5 + ' 位。',
          x5 + ' ÷ ' + div + ' = ' + ans5 + '。')
      ), 'dec-shift');
    }

    if (kind === 4) {
      // Pre-S1 比較題：四個小數算式，哪一個答案最大？
      var exprs = [];
      var seenVals = {};
      var tries = 0;
      while (exprs.length < 4 && tries < 40) {
        tries++;
        var op = U.pick(['+', '-', '×', '÷']);
        var a = randDec(1, 1.2, 9.8), b = randDec(1, 1.2, 9.8);
        var val, text;
        if (op === '+') { val = r3(a + b); text = a + ' ＋ ' + b; }
        else if (op === '-') { if (a < b) { var t = a; a = b; b = t; } val = r3(a - b); text = a + ' － ' + b; }
        else if (op === '×') { b = U.randInt(2, 9); val = r3(a * b); text = a + ' × ' + b; }
        else { var qq = U.randInt(2, 9); b = randDec(1, 1.1, 9.9); a = r3(b * qq); val = qq; text = a + ' ÷ ' + b; }
        var key = val.toFixed(3);
        if (seenVals[key]) continue;
        seenVals[key] = true;
        exprs.push({ text: text, val: val });
      }
      if (exprs.length < 4) return genNormal();
      var maxV = Math.max.apply(null, exprs.map(function (e) { return e.val; }));
      var best = exprs.filter(function (e) { return e.val === maxV; })[0];
      var choices = exprs.map(function (e) { return { value: e.text, label: e.text }; });
      return tag(GH.choiceQ('dec4',
        GH.lead('比較大小：') + GH.expr('以下哪個算式的答案最大？'),
        best.text, U.shuffle(choices),
        { guide: guide('逐個計：哪一個算式的答案最大？', 'fill', maxV, '對了！', '答案最大的是 ' + best.text + ' = ' + maxV + '。') }), 'dec-compare');
    }

    if (kind === 1) {
      // 小數 × 小數（一位 × 一位）
      var a = randDec(1, 1.2, 8.9);
      var b = randDec(1, 1.2, 8.9);
      var ans = r3(a * b);
      return tag(decQ(
        (D ? D.verticalMul(a, b) : '') + GH.lead('計算下列算式：') + GH.expr(a + ' × ' + b + ' = ?'),
        ans,
        guide('先當整數計：' + Math.round(a * 10) + ' × ' + Math.round(b * 10) + ' 是多少？',
          'fill', Math.round(a * 10) * Math.round(b * 10),
          '對了！兩個因數各有一位小數，答案有兩位小數。',
          a + ' × ' + b + ' = ' + ans + '。')
      ), 'dec-mul');
    }

    if (kind === 2) {
      // 小數 ÷ 小數（整除，商為整數或一位小數）
      var div = randDec(1, 0.2, 0.9);
      var quo = U.randInt(2, 12);
      var num2 = r3(div * quo);
      return tag(decQ(
        (D ? D.divBracket(div, num2) : '') + GH.lead('計算下列算式：') + GH.expr(num2 + ' ÷ ' + div + ' = ?'),
        quo,
        guide('除數和被除數同時乘 10，除數變成多少？',
          'fill', r3(div * 10),
          '對了！除數變成整數，就可以直接除了。',
          num2 + ' ÷ ' + div + ' = ' + quo + '。')
      ), 'dec-div');
    }

    // 應用題：買多件
    var price = randDec(1, 1.5, 9.5);
    var n = U.randInt(3, 9);
    var total = r3(price * n);
    var name = GH.name();
    var goods = ['枝鉛筆', '個文具盒', '本簿', '個蘋果', '包紙巾'];
    var good = U.pick(goods);
    return tag(decQ(
      GH.word('每' + good + '售價 ' + price + ' 元，' + name + '買了 ' + n + ' ' + good + '，共付多少元？'),
      total,
      {
        guide: guide('先當整數計：' + Math.round(price * 10) + ' × ' + n + ' 是多少？',
          'fill', Math.round(price * 10) * n,
          '對了！再點上小數點。',
          price + ' × ' + n + ' = ' + total + ' 元。')
      }
    ), 'dec-mul');
  }

  // ---------- 挑戰 ----------
  function genHard() {
    var kind = U.randInt(1, 4);

    if (kind === 4) {
      // 三位小數 ÷ 小數（被除數三位小數，商兩位小數）
      var d4 = randDec(1, 0.2, 0.9);
      var q4 = randDec(2, 1.05, 9.95);
      var num4 = r3(q4 * d4);
      return tag(decQ(
        (D ? D.divBracket(d4, num4) : '') + GH.lead('計算下列算式：') + GH.expr(num4 + ' ÷ ' + d4 + ' = ?'),
        q4,
        guide('除數和被除數同時乘 10，除數變成多少？',
          'fill', r3(d4 * 10),
          '對了！除數變成整數，就可以直接除了。',
          num4 + ' ÷ ' + d4 + ' = ' + q4 + '。')
      ), 'dec-div');
    }

    if (kind === 1) {
      // 三位小數 × 一位數 / 兩位小數 × 兩位數
      var sub = U.randInt(1, 2);
      var a, b, ans;
      if (sub === 1) {
        a = randDec(3, 1.001, 4.999);
        b = U.randInt(2, 9);
        ans = r3(a * b);
      } else {
        a = randDec(2, 1.15, 9.85);
        b = U.randInt(11, 19);
        ans = r3(a * b);
      }
      return tag(decQ(
        (D ? D.verticalMul(a, b) : '') + GH.lead('計算下列算式：') + GH.expr(a + ' × ' + b + ' = ?'),
        ans,
        guide('先當整數計，再數小數位：答案有多少位小數？',
          'fill', (String(a).split('.')[1] || '').length,
          '對了！答案就有這麼多位小數。',
          a + ' × ' + b + ' = ' + ans + '。')
      ), 'dec-mul');
    }

    if (kind === 2) {
      // 小數除法（商有兩位小數）
      var d = U.randInt(3, 12);
      var q = randDec(2, 1.05, 9.95);
      var num = r3(q * d);
      return tag(decQ(
        (D ? D.divBracket(d, num) : '') + GH.lead('計算下列算式：') + GH.expr(num + ' ÷ ' + d + ' = ?'),
        q,
        guide('先估計：' + num + ' ÷ ' + d + ' 大約是多少？',
          'fill', Math.round(q),
          '接近了！再準確計算。',
          num + ' ÷ ' + d + ' = ' + q + '。')
      ), 'dec-div');
    }

    // 應用題：單價
    var kg = U.randInt(3, 8);
    var unit = randDec(1, 2.5, 9.8);
    var total2 = r3(unit * kg);
    return tag(decQ(
      GH.word(kg + ' 公斤蘋果共售 ' + total2 + ' 元，每公斤蘋果售多少元？'),
      unit,
      {
        guide: guide('求單價要用除法：先當整數計，' + Math.round(total2 * 10) + ' ÷ ' + kg + ' 是多少？',
          'fill', Math.round(total2 * 10) / kg,
          '對了！再點上小數點。',
          total2 + ' ÷ ' + kg + ' = ' + unit + ' 元。')
      }
    ), 'dec-div');
  }

  // ---------- 專家 ----------
  function genExpert() {
    var kind = U.randInt(1, 3);

    if (kind === 1) {
      // 三位小數 × 兩位數
      var a = randDec(3, 1.001, 4.999);
      var b = U.randInt(11, 99);
      var ans = r3(a * b);
      return tag(decQ(
        (D ? D.verticalMul(a, b) : '') + GH.lead('計算下列算式：') + GH.expr(a + ' × ' + b + ' = ?'),
        ans,
        guide('先當整數計，再數小數位：答案有多少位小數？',
          'fill', 3,
          '對了！答案有三位小數。',
          a + ' × ' + b + ' = ' + ans + '。')
      ), 'dec-mul');
    }

    if (kind === 2) {
      // 連乘
      var a2 = randDec(1, 1.2, 4.9);
      var b2 = U.randInt(2, 9);
      var c2 = randDec(1, 1.1, 2.9);
      var ans2 = r3(a2 * b2 * c2);
      return tag(decQ(
        GH.lead('計算下列算式：') + GH.expr(a2 + ' × ' + b2 + ' × ' + c2 + ' = ?'),
        ans2,
        guide('先算前兩個數：' + a2 + ' × ' + b2 + ' 是多少？',
          'fill', r3(a2 * b2),
          '對了！再乘 ' + c2 + '。',
          a2 + ' × ' + b2 + ' = ' + r3(a2 * b2) + '；' + r3(a2 * b2) + ' × ' + c2 + ' = ' + ans2 + '。')
      ), 'dec-mul');
    }

    // 括號應用
    if (U.randInt(0, 1) === 0) {
      var a3 = randDec(1, 1.2, 4.8);
      var b3 = randDec(1, 1.2, 4.8);
      var c3 = U.randInt(2, 9);
      var ans3 = r3((a3 + b3) * c3);
      return tag(decQ(
        GH.lead('計算下列算式：') + GH.expr('(' + a3 + ' ＋ ' + b3 + ') × ' + c3 + ' = ?'),
        ans3,
        guide('括號先算：' + a3 + ' ＋ ' + b3 + ' 是多少？',
          'fill', r3(a3 + b3),
          '對了！再乘 ' + c3 + '。',
          '(' + a3 + ' ＋ ' + b3 + ') × ' + c3 + ' = ' + r3(a3 + b3) + ' × ' + c3 + ' = ' + ans3 + '。')
      ), 'dec-align');
    }
    var total = randDec(1, 10.5, 25.9);
    var s1 = randDec(2, 1.05, 4.95);
    var s2 = randDec(2, 1.05, 4.95);
    if (r3(s1 + s2) >= total) { s1 = 1.25; s2 = 2.5; }
    var ans4 = r3(total - s1 - s2);
    return tag(decQ(
      GH.word('一條繩長 ' + total + ' 米，先剪去 ' + s1 + ' 米，再剪去 ' + s2 + ' 米，剩下多少米？'),
      ans4,
      guide('先求共剪去多少米：' + s1 + ' ＋ ' + s2 + ' 是多少？',
        'fill', r3(s1 + s2),
        '對了！再用總長減去。',
        '共剪去 ' + s1 + ' ＋ ' + s2 + ' = ' + r3(s1 + s2) + ' 米；剩下 ' + total + ' − ' + r3(s1 + s2) + ' = ' + ans4 + ' 米。')
    ), 'dec-align');
  }

  function generate(diff) {
    if (diff === 'easy') return genEasy();
    if (diff === 'hard') return genHard();
    if (diff === 'expert') return genExpert();
    return genNormal();
  }

  global.GenDec4 = { generate: generate };
})(typeof window !== 'undefined' ? window : globalThis);
