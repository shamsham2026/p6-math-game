/**
 * 簡易方程／代數 (6A1)
 * 改編自香港小學數學科遊戲平台 gEqOneStep（一步方程）、gEqTwoStep（兩步方程）、
 * gExprEval（代入求值）、gExprWrite（寫代數式）、gAlgebraWord（代數式應用）
 * - 解方程：加變減、減變加、乘變除、除變乘；兩步方程先加減、後乘除
 * - 代數式答案用文字選項；方程答案用填空（數字）
 */
(function (global) {
  'use strict';

  var U = global.U;
  var GH = global.GH;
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

  function numQ(prompt, ans, g) {
    var ex = {};
    if (g) ex.guide = g;
    return GH.fillQ('alg', prompt, ans, ex);
  }

  function mcQ(prompt, choices, ans, g) {
    var ex = {};
    if (g) ex.guide = g;
    return GH.choiceQ('alg', prompt, ans, choices, ex);
  }

  function letter() { return U.pick(['x', 'y', 'a', 'n']); }

  // ---------- 簡易 ----------
  function genEasy() {
    var kind = U.randInt(1, 4);

    if (kind === 4) {
      // x ÷ a = b
      var L4 = letter();
      var a4 = U.randInt(2, 9);
      var b4 = U.randInt(2, 12);
      return numQ(
        (D ? D.balance(L4 + ' ÷ ' + a4, String(b4)) : '') + GH.lead('解方程：') + GH.expr('解方程：' + L4 + ' ÷ ' + a4 + ' = ' + b4 + '，' + L4 + ' = ?'),
        a4 * b4,
        guide('兩邊乘 ' + a4 + '：' + L4 + ' = ' + b4 + ' × ' + a4 + ' = ?',
          'fill', a4 * b4,
          '對了！除變乘。',
          L4 + ' = ' + b4 + ' × ' + a4 + ' = ' + (a4 * b4) + '。')
      );
    }

    if (kind === 1) {
      // x + a = b
      var L = letter();
      var x = U.randInt(3, 40);
      var c = U.randInt(2, 50);
      return numQ(
        (D ? D.balance(L + ' + ' + c, String(x + c)) : '') + GH.lead('解方程：') + GH.expr('解方程：' + L + ' + ' + c + ' = ' + (x + c) + '，' + L + ' = ?'),
        x,
        guide('兩邊減 ' + c + '：' + L + ' = ' + (x + c) + ' − ' + c + ' = ?',
          'fill', x,
          '對了！加變減。',
          L + ' = ' + (x + c) + ' − ' + c + ' = ' + x + '。')
      );
    }

    if (kind === 2) {
      // x − a = b
      var L2 = letter();
      var x2 = U.randInt(3, 20);
      var c2 = U.randInt(1, x2 + 10);
      return numQ(
        (D ? D.balance(L2 + ' − ' + c2, String(x2)) : '') + GH.lead('解方程：') + GH.expr('解方程：' + L2 + ' − ' + c2 + ' = ' + x2 + '，' + L2 + ' = ?'),
        x2 + c2,
        guide('兩邊加 ' + c2 + '：' + L2 + ' = ' + x2 + ' + ' + c2 + ' = ?',
          'fill', x2 + c2,
          '對了！減變加。',
          L2 + ' = ' + x2 + ' + ' + c2 + ' = ' + (x2 + c2) + '。')
      );
    }

    // 代入求值：△ = x，△ + b = ? 或 △ − b = ?
    var x3 = U.randInt(3, 20);
    var b3 = U.randInt(2, 30);
    if (U.randInt(0, 1) === 1) {
      if (x3 <= b3) { var t3 = x3; x3 = b3 + U.randInt(1, 10); }
      return numQ(
        GH.lead('代入求值：') + GH.expr('如果 △ = ' + x3 + '，那麼 △ − ' + b3 + ' = ?'),
        x3 - b3,
        guide('用 ' + x3 + ' 代入 △：' + x3 + ' − ' + b3 + ' = ?',
          'fill', x3 - b3,
          '對了！',
          '△ − ' + b3 + ' = ' + x3 + ' − ' + b3 + ' = ' + (x3 - b3) + '。')
      );
    }
    return numQ(
      GH.lead('代入求值：') + GH.expr('如果 △ = ' + x3 + '，那麼 △ + ' + b3 + ' = ?'),
      x3 + b3,
      guide('用 ' + x3 + ' 代入 △：' + x3 + ' + ' + b3 + ' = ?',
        'fill', x3 + b3,
        '對了！',
        '△ + ' + b3 + ' = ' + x3 + ' + ' + b3 + ' = ' + (x3 + b3) + '。')
    );
  }

  // ---------- 普通 ----------
  function genNormal() {
    var kind = U.randInt(1, 3);

    if (kind === 1) {
      // ax = b
      var L = letter();
      var k = U.randInt(2, 9);
      var x = U.randInt(2, 12);
      return numQ(
        (D ? D.balance(k + L, String(k * x)) : '') + GH.lead('解方程：') + GH.expr('解方程：' + k + L + ' = ' + (k * x) + '，' + L + ' = ?'),
        x,
        guide('兩邊除以 ' + k + '：' + L + ' = ' + (k * x) + ' ÷ ' + k + ' = ?',
          'fill', x,
          '對了！乘變除。',
          L + ' = ' + (k * x) + ' ÷ ' + k + ' = ' + x + '。')
      );
    }

    if (kind === 2) {
      // 代入求值：k·letter + c
      var L2 = letter();
      var v = U.randInt(2, 15);
      var k2 = U.randInt(2, 9);
      var c2 = U.randInt(2, 30);
      return numQ(
        GH.lead('代入求值：') + GH.expr('當 ' + L2 + ' = ' + v + ' 時，代數式 ' + k2 + L2 + ' + ' + c2 + ' 的值是甚麼？'),
        k2 * v + c2,
        guide('先乘後加：' + k2 + ' × ' + v + ' = ?',
          'fill', k2 * v,
          '對了！再加 ' + c2 + '。',
          k2 + L2 + ' + ' + c2 + ' = ' + k2 + ' × ' + v + ' + ' + c2 + ' = ' + (k2 * v + c2) + '。')
      );
    }

    // 寫代數式：「一個數 x 加／減／乘／除」
    var op3 = U.pick(['add', 'sub', 'mul', 'div']);
    var c3 = U.randInt(2, 20);
    var q3, opts3, ans3, g3;
    if (op3 === 'add') {
      q3 = '「一個數 x 加 ' + c3 + '」用代數式表示是甚麼？';
      opts3 = [
        { value: 'x+' + c3, label: 'x + ' + c3 },
        { value: 'x-' + c3, label: 'x − ' + c3 },
        { value: c3 + 'x', label: c3 + 'x' },
        { value: 'x/' + c3, label: 'x ÷ ' + c3 }
      ];
      ans3 = 'x+' + c3;
      g3 = guide('「加」用哪個符號表示？', 'mc', 'plus', '對了！「加」就是 +。', '「加」用 + 表示：x + ' + c3 + '。',
        [{ value: 'plus', label: '＋' }, { value: 'minus', label: '－' }]);
    } else if (op3 === 'sub') {
      q3 = '「一個數 x 減 ' + c3 + '」用代數式表示是甚麼？';
      opts3 = [
        { value: 'x-' + c3, label: 'x − ' + c3 },
        { value: 'x+' + c3, label: 'x + ' + c3 },
        { value: c3 + '-x', label: c3 + ' − x' },
        { value: c3 + 'x', label: c3 + 'x' }
      ];
      ans3 = 'x-' + c3;
      g3 = guide('「減」用哪個符號表示？', 'mc', 'minus', '對了！「減」就是 −。', '「減」用 − 表示：x − ' + c3 + '。',
        [{ value: 'minus', label: '－' }, { value: 'plus', label: '＋' }]);
    } else if (op3 === 'mul') {
      q3 = '「一個數 x 的 ' + c3 + ' 倍」用代數式表示是甚麼？';
      opts3 = [
        { value: c3 + 'x', label: c3 + 'x' },
        { value: 'x+' + c3, label: 'x + ' + c3 },
        { value: 'x-' + c3, label: 'x − ' + c3 },
        { value: 'x/' + c3, label: 'x ÷ ' + c3 }
      ];
      ans3 = c3 + 'x';
      g3 = guide('「幾倍」即是乘幾：' + c3 + ' × x 寫成代數式是？', 'mc', c3 + 'x', '對了！', '「' + c3 + ' 倍」就是 ' + c3 + ' × x = ' + c3 + 'x。',
        [{ value: c3 + 'x', label: c3 + 'x' }, { value: 'x+' + c3, label: 'x + ' + c3 }]);
    } else {
      q3 = '「一個數 x 除以 ' + c3 + '」用代數式表示是甚麼？';
      opts3 = [
        { value: 'x/' + c3, label: 'x ÷ ' + c3 },
        { value: 'x+' + c3, label: 'x + ' + c3 },
        { value: 'x-' + c3, label: 'x − ' + c3 },
        { value: c3 + 'x', label: c3 + 'x' }
      ];
      ans3 = 'x/' + c3;
      g3 = guide('「除以」用哪個符號表示？', 'mc', 'div', '對了！「除以」就是 ÷。', '「除以」用 ÷ 表示：x ÷ ' + c3 + '。',
        [{ value: 'div', label: '÷' }, { value: 'mul', label: '×' }]);
    }
    return mcQ(
      GH.lead('寫代數式：') + GH.expr(q3),
      opts3,
      ans3,
      g3
    );
  }

  // ---------- 挑戰 ----------
  function genHard() {
    var kind = U.randInt(1, 4);

    if (kind === 4) {
      // Pre-S1 驗算題：哪一個方程的解是 x = x0？
      var x0 = U.pick([3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
      function eqWithSolution(sol) {
        var a = U.pick([2, 3, 4]), b = U.randInt(2, 9);
        var c = a * sol + b;
        return { text: a + 'x ＋ ' + b + ' = ' + c, sol: sol, a: a, b: b, c: c };
      }
      var correct = eqWithSolution(x0);
      var wrongs = [];
      var tries = 0;
      var usedSols = {};
      usedSols[x0] = true;
      while (wrongs.length < 3 && tries < 60) {
        tries++;
        var sol = x0 + U.pick([-3, -2, -1, 1, 2, 3]);
        if (sol < 1 || usedSols[sol]) continue;
        usedSols[sol] = true;
        wrongs.push(eqWithSolution(sol));
      }
      if (wrongs.length < 3) return genHard();
      var choices = [{ value: correct.text, label: correct.text }];
      wrongs.forEach(function (e) { choices.push({ value: e.text, label: e.text }); });
      return mcQ(
        GH.lead('驗算：') + GH.expr('以下哪個方程的解是 x = ' + x0 + '？'),
        U.shuffle(choices),
        correct.text,
        guide('將 x = ' + x0 + ' 代入試一試：正確那一個方程，左邊是多少？',
          'fill', correct.c,
          '對了！',
          correct.text + '：將 x = ' + x0 + ' 代入，左邊 = ' + correct.a + ' × ' + x0 + ' ＋ ' + correct.b + ' = ' + correct.c + '，等於右邊，所以解是 x = ' + x0 + '。')
      );
    }

    if (kind === 1) {
      // ax + b = c（兩步方程）
      var L = letter();
      var k = U.randInt(2, 12);
      var x = U.randInt(2, 40);
      var c = U.randInt(1, 50);
      var rhs = k * x + c;
      return numQ(
        (D ? D.balance(k + L + ' + ' + c, String(rhs)) : '') + GH.lead('解方程：') + GH.expr('解方程：' + k + L + ' + ' + c + ' = ' + rhs + '，' + L + ' = ?'),
        x,
        guide('先減 ' + c + '：' + k + L + ' = ' + rhs + ' − ' + c + ' = ?',
          'fill', k * x,
          '對了！再除以 ' + k + '。',
          k + L + ' = ' + (rhs - c) + '；' + L + ' = ' + (rhs - c) + ' ÷ ' + k + ' = ' + x + '。驗算：' + k + ' × ' + x + ' + ' + c + ' = ' + rhs + ' ✓')
      );
    }

    if (kind === 2) {
      // ax − b = c（兩步方程）
      var L2 = letter();
      var k2 = U.randInt(2, 12);
      var x2 = U.randInt(3, 40);
      var c2 = U.randInt(1, k2 * x2 - 1);
      var rhs2 = k2 * x2 - c2;
      return numQ(
        (D ? D.balance(k2 + L2 + ' − ' + c2, String(rhs2)) : '') + GH.lead('解方程：') + GH.expr('解方程：' + k2 + L2 + ' − ' + c2 + ' = ' + rhs2 + '，' + L2 + ' = ?'),
        x2,
        guide('先加 ' + c2 + '：' + k2 + L2 + ' = ' + rhs2 + ' + ' + c2 + ' = ?',
          'fill', k2 * x2,
          '對了！再除以 ' + k2 + '。',
          k2 + L2 + ' = ' + (rhs2 + c2) + '；' + L2 + ' = ' + (rhs2 + c2) + ' ÷ ' + k2 + ' = ' + x2 + '。')
      );
    }

    // 代數式應用：「每本練習簿售 p 元，買 x 本共付多少元？」
    var price = U.randInt(3, 9);
    var n = U.randInt(3, 8);
    return mcQ(
      GH.word('每本練習簿售 ' + price + ' 元。小文買了 x 本，共付多少元？（用代數式表示）'),
      [
        { value: price + 'x', label: price + 'x 元' },
        { value: 'x+' + price, label: 'x + ' + price + ' 元' },
        { value: price + '/x', label: price + ' ÷ x 元' },
        { value: String(n), label: n + ' 元' }
      ],
      price + 'x',
      guide('總價 = 單價 × 數量：' + price + ' × x 寫成代數式是？',
        'mc', price + 'x',
        '對了！',
        '總價 = 單價 × 數量 = ' + price + 'x 元。',
        [
          { value: price + 'x', label: price + 'x' },
          { value: 'x+' + price, label: 'x + ' + price }
        ])
    );
  }

  // ---------- 專家 ----------
  function genExpert() {
    var kind = U.randInt(1, 3);

    if (kind === 1) {
      // 兩步方程（大數）
      var L = letter();
      var k = U.pick([10, 12, 15, 20, 25]);
      var x = U.randInt(3, 15);
      var c = U.randInt(10, 80);
      var rhs = k * x + c;
      return numQ(
        (D ? D.balance(k + L + ' + ' + c, String(rhs)) : '') + GH.lead('解方程：') + GH.expr('解方程：' + k + L + ' + ' + c + ' = ' + rhs + '，' + L + ' = ?'),
        x,
        guide('先減 ' + c + '：' + k + L + ' = ' + rhs + ' − ' + c + ' = ?',
          'fill', k * x,
          '對了！再除以 ' + k + '。',
          k + L + ' = ' + (rhs - c) + '；' + L + ' = ' + (rhs - c) + ' ÷ ' + k + ' = ' + x + '。驗算：' + k + ' × ' + x + ' + ' + c + ' = ' + rhs + ' ✓')
      );
    }

    if (kind === 2) {
      // 代入求值（多項）：ax + by − c
      var v1 = U.randInt(2, 9), v2 = U.randInt(2, 9);
      var k1 = U.randInt(2, 5), k2 = U.randInt(2, 5);
      var c2 = U.randInt(1, 5);
      var ans2 = k1 * v1 + k2 * v2 - c2;
      return numQ(
        GH.lead('代入求值：') + GH.expr('當 x = ' + v1 + '、y = ' + v2 + ' 時，代數式 ' + k1 + 'x + ' + k2 + 'y − ' + c2 + ' 的值是甚麼？'),
        ans2,
        guide('先算 ' + k1 + 'x：' + k1 + ' × ' + v1 + ' = ?',
          'fill', k1 * v1,
          '對了！再加 ' + k2 + 'y，減 ' + c2 + '。',
          k1 + 'x + ' + k2 + 'y − ' + c2 + ' = ' + k1 + ' × ' + v1 + ' + ' + k2 + ' × ' + v2 + ' − ' + c2 + ' = ' + ans2 + '。')
      );
    }

    // 寫代數式應用
    var app = U.pick(['remain', 'double', 'perim', 'total']);
    if (app === 'remain') {
      return mcQ(
        GH.word('一本書有 p 頁，小明已看 x 頁，還剩多少頁？（用代數式表示）'),
        [
          { value: 'p-x', label: 'p − x 頁' },
          { value: 'x-p', label: 'x − p 頁' },
          { value: 'p+x', label: 'p + x 頁' },
          { value: 'px', label: 'px 頁' }
        ],
        'p-x',
        guide('剩低 = 總數 − 已看：p − x 是哪一個？', 'mc', 'p-x', '對了！', '剩低的頁數 = 總頁數 − 已看頁數 = p − x 頁。',
          [{ value: 'p-x', label: 'p − x' }, { value: 'x-p', label: 'x − p' }])
      );
    }
    if (app === 'double') {
      return mcQ(
        GH.word('甲有 x 元，乙的錢是甲的 2 倍再加 5 元，乙有多少元？（用代數式表示）'),
        [
          { value: '2x+5', label: '2x + 5 元' },
          { value: '2x-5', label: '2x − 5 元' },
          { value: 'x+5', label: 'x + 5 元' },
          { value: '5x+2', label: '5x + 2 元' }
        ],
        '2x+5',
        guide('「2 倍再加 5」即是先乘 2 再加 5：哪一個代數式？', 'mc', '2x+5', '對了！', '乙的錢 = 2 × x + 5 = 2x + 5 元。',
          [{ value: '2x+5', label: '2x + 5' }, { value: '2x-5', label: '2x − 5' }])
      );
    }
    if (app === 'perim') {
      return mcQ(
        GH.word('一個長方形長 a 厘米、闊 b 厘米，它的周界是多少厘米？（用代數式表示）'),
        [
          { value: '2a+2b', label: '2a + 2b 厘米' },
          { value: 'a+b', label: 'a + b 厘米' },
          { value: 'ab', label: 'ab 厘米' },
          { value: '2ab', label: '2ab 厘米' }
        ],
        '2a+2b',
        guide('長方形周界 = (長 + 闊) × 2：哪一個代數式？', 'mc', '2a+2b', '對了！', '周界 = 2 × (a + b) = 2a + 2b 厘米。',
          [{ value: '2a+2b', label: '2a + 2b' }, { value: 'a+b', label: 'a + b' }])
      );
    }
    return mcQ(
      GH.word('每件文具售 y 元，小文買了 x 件，共付多少元？（用代數式表示）'),
      [
        { value: 'xy', label: 'xy 元' },
        { value: 'x+y', label: 'x + y 元' },
        { value: 'x-y', label: 'x − y 元' },
        { value: 'y/x', label: 'y ÷ x 元' }
      ],
      'xy',
      guide('總價 = 單價 × 數量：y × x 寫成代數式是？', 'mc', 'xy', '對了！', '總價 = 單價 × 數量 = y × x = xy 元。',
        [{ value: 'xy', label: 'xy' }, { value: 'x+y', label: 'x + y' }])
    );
  }

  function generate(diff) {
    if (diff === 'easy') return genEasy();
    if (diff === 'hard') return genHard();
    if (diff === 'expert') return genExpert();
    return genNormal();
  }

  global.GenAlg = { generate: generate };
})(typeof window !== 'undefined' ? window : globalThis);
