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
    var kind = U.randInt(1, 3);

    if (kind === 1) {
      // x + a = b
      var L = letter();
      var x = U.randInt(3, 40);
      var c = U.randInt(2, 50);
      return numQ(
        GH.lead('解方程：') + GH.expr('解方程：' + L + ' + ' + c + ' = ' + (x + c) + '，' + L + ' = ?'),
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
        GH.lead('解方程：') + GH.expr('解方程：' + L2 + ' − ' + c2 + ' = ' + x2 + '，' + L2 + ' = ?'),
        x2 + c2,
        guide('兩邊加 ' + c2 + '：' + L2 + ' = ' + x2 + ' + ' + c2 + ' = ?',
          'fill', x2 + c2,
          '對了！減變加。',
          L2 + ' = ' + x2 + ' + ' + c2 + ' = ' + (x2 + c2) + '。')
      );
    }

    // 代入求值：△ = x，△ + b = ?
    var x3 = U.randInt(3, 20);
    var b3 = U.randInt(2, 30);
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
        GH.lead('解方程：') + GH.expr('解方程：' + k + L + ' = ' + (k * x) + '，' + L + ' = ?'),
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

    // 寫代數式：「一個數 x 加 c」
    var c3 = U.randInt(2, 20);
    return mcQ(
      GH.lead('寫代數式：') + GH.expr('「一個數 x 加 ' + c3 + '」用代數式表示是甚麼？'),
      [
        { value: 'x+' + c3, label: 'x + ' + c3 },
        { value: 'x-' + c3, label: 'x − ' + c3 },
        { value: c3 + 'x', label: c3 + 'x' },
        { value: 'x/' + c3, label: 'x ÷ ' + c3 }
      ],
      'x+' + c3,
      guide('「加」用哪個符號表示？',
        'mc', 'plus',
        '對了！「加」就是 +。',
        '「加」用 + 表示：x + ' + c3 + '。',
        [
          { value: 'plus', label: '＋' },
          { value: 'minus', label: '－' }
        ])
    );
  }

  // ---------- 挑戰 ----------
  function genHard() {
    var kind = U.randInt(1, 4);

    if (kind === 4) {
      // Pre-S1 驗算題：邊個方程的解係 x = x0？
      var x0 = U.pick([3, 4, 5, 6, 7, 8]);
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
        guide('將 x = ' + x0 + ' 代入試下：正確嗰個方程，左邊係幾多？',
          'fill', correct.c,
          '對了！',
          correct.text + '：將 x = ' + x0 + ' 代入，左邊 = ' + correct.a + ' × ' + x0 + ' ＋ ' + correct.b + ' = ' + correct.c + '，等於右邊，所以解係 x = ' + x0 + '。')
      );
    }

    if (kind === 1) {
      // ax + b = c（兩步方程）
      var L = letter();
      var k = U.randInt(2, 9);
      var x = U.randInt(2, 25);
      var c = U.randInt(1, 30);
      var rhs = k * x + c;
      return numQ(
        GH.lead('解方程：') + GH.expr('解方程：' + k + L + ' + ' + c + ' = ' + rhs + '，' + L + ' = ?'),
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
      var k2 = U.randInt(2, 9);
      var x2 = U.randInt(3, 25);
      var c2 = U.randInt(1, k2 * x2 - 1);
      var rhs2 = k2 * x2 - c2;
      return numQ(
        GH.lead('解方程：') + GH.expr('解方程：' + k2 + L2 + ' − ' + c2 + ' = ' + rhs2 + '，' + L2 + ' = ?'),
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

  function generate(diff) {
    if (diff === 'easy') return genEasy();
    if (diff === 'hard') return genHard();
    return genNormal();
  }

  global.GenAlg = { generate: generate };
})(typeof window !== 'undefined' ? window : globalThis);
