/**
 * 百分數 (6N5 / 6N6)
 * 符合香港教育局小六數學課程規範：
 * - 百分數、小數、分數互換
 * - 求百分數、折扣、簡單利息、增減百分率
 * - 答案為整數或一位小數
 */
(function (global) {
  'use strict';

  var U = global.U;
  var GH = global.GH;
  var Frac = global.Frac;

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

  function pctQ(prompt, ans, g) {
    var ex = { inputMode: 'decimal' };
    if (g) {
      if (g.guide || g.unitText) Object.assign(ex, g); // 傳入 extra 物件 {guide, unitText}
      else ex.guide = g; // 傳入 guide 本身
    }
    return GH.fillQ('pct', prompt, r1(ans), ex);
  }

  // ---------- 簡易 ----------
  function genEasy() {
    var kind = U.randInt(1, 3);

    if (kind === 1) {
      // 百分數化小數 / 小數化百分數（選擇題）
      var conv = [
        { pct: '25%', dec: '0.25' }, { pct: '50%', dec: '0.5' }, { pct: '75%', dec: '0.75' },
        { pct: '20%', dec: '0.2' }, { pct: '40%', dec: '0.4' }, { pct: '60%', dec: '0.6' },
        { pct: '80%', dec: '0.8' }, { pct: '10%', dec: '0.1' }, { pct: '30%', dec: '0.3' }
      ];
      var c = U.pick(conv);
      var askDec = U.randInt(0, 1) === 1;
      var correct = askDec ? c.dec : c.pct;
      var pool = askDec
        ? ['0.2', '0.25', '0.4', '0.5', '0.6', '0.75', '0.8', '0.1', '0.3'].filter(function (x) { return x !== c.dec; })
        : ['10%', '20%', '25%', '30%', '40%', '50%', '60%', '75%', '80%'].filter(function (x) { return x !== c.pct; });
      var choices = [{ value: correct, label: correct }];
      U.shuffle(pool).slice(0, 3).forEach(function (w) { choices.push({ value: w, label: w }); });
      return GH.choiceQ(
        'pct',
        GH.lead(askDec ? c.pct + ' 等於邊個小數？' : c.dec + ' 等於百分之幾？'),
        correct,
        choices,
        {
          guide: guide(askDec ? '百分數化小數：百分之幾即係除以幾多？' : '小數化百分數：要乘以幾多？',
            'mc', 'hundred',
            '對了！百分數即係分母係 100。',
            c.pct + ' = ' + c.dec + '。',
            [
              { value: 'hundred', label: '100' },
              { value: 'ten', label: '10' }
            ])
        }
      );
    }

    if (kind === 2) {
      // 百分數化分數（選擇題，堆疊分數）
      var conv2 = [
        { pct: '50%', f: [1, 2] }, { pct: '25%', f: [1, 4] }, { pct: '75%', f: [3, 4] },
        { pct: '20%', f: [1, 5] }, { pct: '40%', f: [2, 5] }, { pct: '60%', f: [3, 5] },
        { pct: '10%', f: [1, 10] }, { pct: '30%', f: [3, 10] }
      ];
      var c2 = U.pick(conv2);
      var correct2 = c2.f[0] + '/' + c2.f[1];
      var wrongs = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [1, 10], [3, 10], [1, 3], [2, 3]]
        .filter(function (p) { return !(p[0] === c2.f[0] && p[1] === c2.f[1]); });
      var choices2 = [{ value: correct2, labelHtml: Frac.html(c2.f[0], c2.f[1]) }];
      U.shuffle(wrongs).slice(0, 3).forEach(function (w) {
        choices2.push({ value: w[0] + '/' + w[1], labelHtml: Frac.html(w[0], w[1]) });
      });
      return GH.choiceQ(
        'pct',
        GH.lead(c2.pct + ' 等於邊個分數？'),
        correct2,
        choices2,
        {
          answerHtml: Frac.html(c2.f[0], c2.f[1]),
          guide: guide('百分數即係分母係 100 的分數：' + c2.pct + ' 即係幾多分之幾多？',
            'mc', 'hundred',
            '對了！再約簡。',
            c2.pct + ' = ' + Frac.html(Math.round(c2.f[0] * 100 / c2.f[1]), 100) + '，約簡後是 ' + Frac.html(c2.f[0], c2.f[1]) + '。',
            [
              { value: 'hundred', label: '分母係 100' },
              { value: 'ten', label: '分母係 10' }
            ])
        }
      );
    }

    // 求一個數的百分之幾（簡單：25% / 50% / 75% / 10% / 20%）
    var base = U.pick([40, 60, 80, 100, 120, 200]);
    var p = U.pick([10, 20, 25, 50, 75]);
    var ans = base * p / 100;
    return pctQ(
      GH.lead('計算：' + p + '% 的 ' + base + ' 是幾多？'),
      ans,
      guide('先求 10% 是幾多：' + base + ' 的 10% 是幾多？',
        'fill', base / 10,
        '對了！再乘 ' + (p / 10) + '。',
        p + '% 的 ' + base + ' = ' + base + ' × ' + p + '% = ' + ans + '。')
    );
  }

  // ---------- 普通 ----------
  function genNormal() {
    var kind = U.randInt(1, 3);

    if (kind === 1) {
      // 求百分數（一般）
      var base = U.pick([60, 80, 90, 120, 150, 200, 240, 300]);
      var p = U.pick([12, 15, 18, 24, 30, 35, 40, 45, 60, 70, 80, 90]);
      var ans = r1(base * p / 100);
      if (ans !== Math.floor(ans) && String(ans).split('.')[1].length > 1) { p = 25; ans = base / 4; }
      return pctQ(
        GH.lead('計算：' + p + '% 的 ' + base + ' 是幾多？'),
        ans,
        guide('先將百分數化為小數：' + p + '% = 幾多？',
          'fill', r1(p / 100),
          '對了！再乘 ' + base + '。',
          p + '% 的 ' + base + ' = ' + base + ' × ' + p / 100 + ' = ' + ans + '。')
      );
    }

    if (kind === 2) {
      // 折扣
      var price = U.pick([120, 150, 200, 240, 300, 400, 500, 600, 800]);
      var disc = U.pick([9, 8, 7, 6, 5]);
      var sale = price * disc / 10;
      var name = GH.name();
      return pctQ(
        GH.word('一件衫原價 ' + price + ' 元，' + name + '以' + disc + '折買入，實付幾多蚊？'),
        sale,
        {
          guide: guide(disc + '折即係原價的百分之幾？',
            'fill', disc * 10,
            '對了！' + disc + '折 = ' + (disc * 10) + '%。',
            disc + '折 = ' + (disc * 10) + '%，' + price + ' × ' + (disc * 10) + '% = ' + sale + ' 元。')
        }
      );
    }

    // 求百分率：部分佔全部的百分之幾
    var total = U.pick([40, 50, 60, 80, 100, 200]);
    var part = U.pick([6, 8, 10, 12, 15, 16, 20, 24, 25, 30, 40]);
    if (part >= total) part = total / 2;
    var pctAns = r1(part / total * 100);
    if (pctAns !== Math.floor(pctAns)) {
      if (total % 4 === 0) { part = total / 4; pctAns = 25; }
      else { part = total / 2; pctAns = 50; }
    }
    return pctQ(
      GH.word('班上有 ' + total + ' 人，其中 ' + part + ' 人戴眼鏡，戴眼鏡的人佔全班百分之幾？'),
      pctAns,
      {
        unitText: '%',
        guide: guide('先求分數：' + part + ' ÷ ' + total + ' 是幾多？',
          'fill', r1(part / total),
          '對了！再化為百分數。',
          part + ' ÷ ' + total + ' = ' + r1(part / total) + ' = ' + pctAns + '%。')
      }
    );
  }

  // ---------- 挑戰 ----------
  function genHard() {
    var kind = U.randInt(1, 4);

    if (kind === 4) {
      // Pre-S1 消費題：同一件貨，邊間店最平？
      var item = U.pick([['波鞋', 480], ['書包', 360], ['外套', 540], ['手錶', 600]]);
      var shops = ['A 店', 'B 店', 'C 店', 'D 店'];
      var discs = U.shuffle([9, 8.5, 8, 7.5, 7, 6.5]).slice(0, 4);
      var offers = shops.map(function (shop, i) {
        return { shop: shop, disc: discs[i], price: Math.round(item[1] * discs[i] / 10) };
      });
      var seenP = {};
      var dupP = false;
      offers.forEach(function (o) { if (seenP[o.price]) dupP = true; seenP[o.price] = true; });
      if (dupP) return genHard();
      var minP = Math.min.apply(null, offers.map(function (o) { return o.price; }));
      var best = offers.filter(function (o) { return o.price === minP; })[0];
      var choices = offers.map(function (o) { return { value: o.shop + ':' + o.disc, label: o.shop + '：' + o.disc + '折，' + o.price + ' 元' }; });
      return GH.choiceQ('pct',
        GH.lead('比較折扣：') + GH.word(item[0] + '原價 ' + item[1] + ' 元，以下哪間店買最平？'),
        best.shop + ':' + best.disc, U.shuffle(choices),
        { guide: guide('折扣愈低，實付愈平：' + best.disc + '折即係原價的百分之幾？', 'fill', best.disc * 10, '對了！', best.shop + best.disc + '折最平，實付 ' + item[1] + ' × ' + (best.disc * 10) + '% = ' + minP + ' 元。') });
    }

    if (kind === 1) {
      // 簡單利息：利息 = 本金 × 年利率 × 年數
      var principal = U.pick([1000, 2000, 3000, 4000, 5000, 6000, 8000, 10000]);
      var rate = U.pick([2, 3, 4, 5]);
      var years = U.pick([2, 3, 4, 5]);
      var interest = principal * rate / 100 * years;
      return pctQ(
        GH.word('小明將 ' + principal + ' 元存入銀行，年利率 ' + rate + '%，' + years + ' 年後可得利息幾多蚊？'),
        interest,
        {
          guide: guide('先求一年利息：' + principal + ' × ' + rate + '% 是幾多？',
            'fill', principal * rate / 100,
            '對了！再乘 ' + years + ' 年。',
            '一年利息 ' + principal + ' × ' + rate + '% = ' + (principal * rate / 100) + ' 元，' + years + ' 年共 ' + (principal * rate / 100) + ' × ' + years + ' = ' + interest + ' 元。')
        }
      );
    }

    if (kind === 2) {
      // 求原價：特價 ÷ 折扣
      var disc2 = U.pick([9, 8, 7, 6]);
      var orig = U.pick([200, 250, 300, 400, 500, 600]);
      var sale2 = orig * disc2 / 10;
      return pctQ(
        GH.word('一對鞋以' + disc2 + '折出售，售價 ' + sale2 + ' 元，原價是幾多蚊？'),
        orig,
        {
          guide: guide(disc2 + '折即係原價的百分之幾？',
            'fill', disc2 * 10,
            '對了！售價 = 原價 × ' + (disc2 * 10) + '%。',
            '原價 = ' + sale2 + ' ÷ ' + (disc2 * 10) + '% = ' + sale2 + ' ÷ ' + (disc2 / 10) + ' = ' + orig + ' 元。')
        }
      );
    }

    // 增減百分率
    var old = U.pick([40, 50, 60, 80, 100, 120, 200]);
    var change = U.pick([10, 20, 25]);
    var up = U.randInt(0, 1) === 1;
    var now = up ? old * (100 + change) / 100 : old * (100 - change) / 100;
    return pctQ(
      GH.word('一間店上月有 ' + old + ' 名顧客，今月' + (up ? '增加' : '減少') + '至 ' + now + ' 名，顧客人數' + (up ? '增加' : '減少') + '了百分之幾？'),
      change,
      {
        unitText: '%',
        guide: guide('先求人數變化：' + now + ' − ' + old + ' 是幾多？',
          'fill', Math.abs(now - old),
          '對了！再除以原來的 ' + old + ' 人。',
          '變化 ' + Math.abs(now - old) + ' 人，' + Math.abs(now - old) + ' ÷ ' + old + ' = ' + (change / 100) + ' = ' + change + '%。')
      }
    );
  }

  function generate(diff) {
    if (diff === 'easy') return genEasy();
    if (diff === 'hard') return genHard();
    return genNormal();
  }

  global.GenPct = { generate: generate };
})(typeof window !== 'undefined' ? window : globalThis);
