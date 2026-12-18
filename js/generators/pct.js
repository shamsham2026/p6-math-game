/**
 * 百分數 (6N5 / 6N6)
 * 符合香港教育局小六數學課程規範：
 * - 百分數、小數、分數互換
 * - 求百分數、折扣、簡單利息、增減百分率
 * - 答案為整數或一位小數
 */
(function (global) {
  'use strict';
  function tag(q, c) { q.concept = c; return q; } // 觀念標記（跟進題篩選用）

  var U = global.U;
  var GH = global.GH;
  var Frac = global.Frac;
  var D = global.Diagrams || null;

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
        { pct: '80%', dec: '0.8' }, { pct: '10%', dec: '0.1' }, { pct: '30%', dec: '0.3' },
        { pct: '15%', dec: '0.15' }, { pct: '35%', dec: '0.35' }, { pct: '45%', dec: '0.45' },
        { pct: '55%', dec: '0.55' }, { pct: '65%', dec: '0.65' }, { pct: '70%', dec: '0.7' },
        { pct: '85%', dec: '0.85' }, { pct: '90%', dec: '0.9' }, { pct: '5%', dec: '0.05' }
      ];
      var c = U.pick(conv);
      var askDec = U.randInt(0, 1) === 1;
      var correct = askDec ? c.dec : c.pct;
      var pool = askDec
        ? ['0.05', '0.15', '0.2', '0.25', '0.35', '0.4', '0.45', '0.5', '0.55', '0.6', '0.65', '0.7', '0.75', '0.8', '0.85', '0.9', '0.1', '0.3'].filter(function (x) { return x !== c.dec; })
        : ['5%', '10%', '15%', '20%', '25%', '30%', '35%', '40%', '45%', '50%', '55%', '60%', '65%', '70%', '75%', '80%', '85%', '90%'].filter(function (x) { return x !== c.pct; });
      var choices = [{ value: correct, label: correct }];
      U.shuffle(pool).slice(0, 3).forEach(function (w) { choices.push({ value: w, label: w }); });
      return tag(GH.choiceQ(
        'pct',
        GH.lead(askDec ? c.pct + ' 等於哪一個小數？' : c.dec + ' 等於百分之幾？'),
        correct,
        choices,
        {
          guide: guide(askDec ? '百分數化小數：百分之幾即是除以多少？' : '小數化百分數：要乘以多少？',
            'mc', 'hundred',
            '對了！百分數即是分母是 100。',
            c.pct + ' = ' + c.dec + '。',
            [
              { value: 'hundred', label: '100' },
              { value: 'ten', label: '10' }
            ])
        }
      ), 'pct-conv');
    }

    if (kind === 2) {
      // 百分數化分數（選擇題，堆疊分數）
      var conv2 = [
        { pct: '50%', f: [1, 2] }, { pct: '25%', f: [1, 4] }, { pct: '75%', f: [3, 4] },
        { pct: '20%', f: [1, 5] }, { pct: '40%', f: [2, 5] }, { pct: '60%', f: [3, 5] },
        { pct: '10%', f: [1, 10] }, { pct: '30%', f: [3, 10] },
        { pct: '15%', f: [3, 20] }, { pct: '35%', f: [7, 20] }, { pct: '45%', f: [9, 20] },
        { pct: '55%', f: [11, 20] }, { pct: '65%', f: [13, 20] }, { pct: '85%', f: [17, 20] },
        { pct: '5%', f: [1, 20] }, { pct: '4%', f: [1, 25] }
      ];
      var c2 = U.pick(conv2);
      var correct2 = c2.f[0] + '/' + c2.f[1];
      var wrongs = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [1, 10], [3, 10], [1, 3], [2, 3], [3, 20], [7, 20], [9, 20], [11, 20], [13, 20], [17, 20], [1, 20], [1, 25]]
        .filter(function (p) { return !(p[0] === c2.f[0] && p[1] === c2.f[1]); });
      var choices2 = [{ value: correct2, labelHtml: Frac.html(c2.f[0], c2.f[1]) }];
      U.shuffle(wrongs).slice(0, 3).forEach(function (w) {
        choices2.push({ value: w[0] + '/' + w[1], labelHtml: Frac.html(w[0], w[1]) });
      });
      return tag(GH.choiceQ(
        'pct',
        GH.lead(c2.pct + ' 等於哪一個分數？'),
        correct2,
        choices2,
        {
          answerHtml: Frac.html(c2.f[0], c2.f[1]),
          guide: guide('百分數即是分母是 100 的分數：' + c2.pct + ' 即是多少分之多少？',
            'mc', 'hundred',
            '對了！再約簡。',
            c2.pct + ' = ' + Frac.html(Math.round(c2.f[0] * 100 / c2.f[1]), 100) + '，約簡後是 ' + Frac.html(c2.f[0], c2.f[1]) + '。',
            [
              { value: 'hundred', label: '分母是 100' },
              { value: 'ten', label: '分母是 10' }
            ])
        }
      ), 'pct-conv');
    }

    // 求一個數的百分之幾（簡單：25% / 50% / 75% / 10% / 20%）
    var base = U.pick([40, 50, 60, 80, 90, 100, 120, 150, 180, 200, 240, 300]);
    var p = U.pick([10, 15, 20, 25, 30, 40, 50, 60, 75, 80]);
    var ans = base * p / 100;
    return tag(pctQ(
      (D ? D.barModelSvg([{ label: p + '%', value: p }, { label: (100 - p) + '%', value: 100 - p }]) : '') + GH.lead('計算：' + p + '% 的 ' + base + ' 是多少？'),
      ans,
      guide('先求 10% 是多少：' + base + ' 的 10% 是多少？',
        'fill', base / 10,
        '對了！再乘 ' + (p / 10) + '。',
        p + '% 的 ' + base + ' = ' + base + ' × ' + p + '% = ' + ans + '。')
    ), 'pct-of');
  }

  // ---------- 普通 ----------
  function genNormal() {
    var kind = U.randInt(1, 3);

    if (kind === 1) {
      // 求百分數（一般）
      var base = U.pick([50, 60, 70, 80, 90, 100, 120, 150, 180, 200, 240, 250, 300, 400]);
      var p = U.pick([5, 10, 12, 15, 18, 20, 24, 25, 30, 35, 40, 45, 50, 60, 70, 75, 80, 90, 95]);
      var ans = r1(base * p / 100);
      if (ans !== Math.floor(ans) && String(ans).split('.')[1].length > 1) { p = 25; ans = base / 4; }
      return tag(pctQ(
        GH.lead('計算：' + p + '% 的 ' + base + ' 是多少？'),
        ans,
        guide('先將百分數化為小數：' + p + '% = 多少？',
          'fill', r1(p / 100),
          '對了！再乘 ' + base + '。',
          p + '% 的 ' + base + ' = ' + base + ' × ' + p / 100 + ' = ' + ans + '。')
      ), 'pct-of');
    }

    if (kind === 2) {
      // 折扣
      var price = U.pick([120, 150, 200, 240, 300, 400, 500, 600, 800]);
      var disc = U.pick([9, 8, 7, 6, 5]);
      var sale = price * disc / 10;
      var name = GH.name();
      return tag(pctQ(
        (D ? D.barModelSvg([{ label: '實付 ' + (disc * 10) + '%', value: disc }, { label: '減了 ' + (100 - disc * 10) + '%', value: 10 - disc }]) : '') + GH.word('一件衫原價 ' + price + ' 元，' + name + '以' + disc + '折買入，實付多少元？'),
        sale,
        {
          guide: guide(disc + '折即是原價的百分之幾？',
            'fill', disc * 10,
            '對了！' + disc + '折 = ' + (disc * 10) + '%。',
            disc + '折 = ' + (disc * 10) + '%，' + price + ' × ' + (disc * 10) + '% = ' + sale + ' 元。')
        }
      ), 'pct-discount');
    }

    // 求百分率：部分佔全部的百分之幾
    var total = U.pick([40, 50, 60, 80, 100, 120, 150, 200, 240, 300, 500]);
    var part = U.pick([5, 6, 8, 10, 12, 15, 16, 18, 20, 24, 25, 30, 36, 40, 45, 50, 60, 75, 90]);
    if (part >= total) part = total / 2;
    var pctAns = r1(part / total * 100);
    if (pctAns !== Math.floor(pctAns)) {
      if (total % 4 === 0) { part = total / 4; pctAns = 25; }
      else { part = total / 2; pctAns = 50; }
    }
    return tag(pctQ(
      (D ? D.barModelSvg([{ label: '戴眼鏡 ' + part + ' 人', value: part }, { label: '其餘 ' + (total - part) + ' 人', value: total - part }]) : '') + GH.word('班上有 ' + total + ' 人，其中 ' + part + ' 人戴眼鏡，戴眼鏡的人佔全班百分之幾？'),
      pctAns,
      {
        unitText: '%',
        guide: guide('先求分數：' + part + ' ÷ ' + total + ' 是多少？',
          'fill', r1(part / total),
          '對了！再化為百分數。',
          part + ' ÷ ' + total + ' = ' + r1(part / total) + ' = ' + pctAns + '%。')
      }
    ), 'pct-rate');
  }

  // ---------- 挑戰 ----------
  function genHard() {
    var kind = U.randInt(1, 4);

    if (kind === 4) {
      // Pre-S1 消費題：同一件貨，邊間店最平？
      var item = U.pick([['波鞋', 480], ['書包', 360], ['外套', 540], ['手錶', 600], ['單車', 1200], ['耳機', 240], ['玩具', 180], ['水壺', 150]]);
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
      return tag(GH.choiceQ('pct',
        GH.lead('比較折扣：') + GH.word(item[0] + '原價 ' + item[1] + ' 元，以下哪間店買最平？'),
        best.shop + ':' + best.disc, U.shuffle(choices),
        { guide: guide('折扣愈低，實付愈平：' + best.disc + '折即是原價的百分之幾？', 'fill', best.disc * 10, '對了！', best.shop + best.disc + '折最平，實付 ' + item[1] + ' × ' + (best.disc * 10) + '% = ' + minP + ' 元。') }), 'pct-discount');
    }

    if (kind === 1) {
      // 簡單利息：利息 = 本金 × 年利率 × 年數
      var principal = U.pick([1000, 1500, 2000, 2500, 3000, 3500, 4000, 4500, 5000, 6000, 7000, 8000, 9000, 10000, 12000, 15000]);
      var rate = U.pick([1, 2, 3, 4, 5, 6, 8]);
      var years = U.pick([1, 2, 3, 4, 5, 6]);
      var interest = principal * rate / 100 * years;
      return tag(pctQ(
        GH.word('小明將 ' + principal + ' 元存入銀走，年利率 ' + rate + '%，' + years + ' 年後可得利息多少元？'),
        interest,
        {
          guide: guide('先求一年利息：' + principal + ' × ' + rate + '% 是多少？',
            'fill', principal * rate / 100,
            '對了！再乘 ' + years + ' 年。',
            '一年利息 ' + principal + ' × ' + rate + '% = ' + (principal * rate / 100) + ' 元，' + years + ' 年共 ' + (principal * rate / 100) + ' × ' + years + ' = ' + interest + ' 元。')
        }
      ), 'pct-change');
    }

    if (kind === 2) {
      // 求原價：特價 ÷ 折扣
      var disc2 = U.pick([9, 8.5, 8, 7.5, 7, 6, 5]);
      var orig = U.pick([150, 200, 250, 300, 350, 400, 450, 500, 600, 700, 800, 1000]);
      var sale2 = orig * disc2 / 10;
      return tag(pctQ(
        GH.word('一對鞋以' + disc2 + '折出售，售價 ' + sale2 + ' 元，原價是多少元？'),
        orig,
        {
          guide: guide(disc2 + '折即是原價的百分之幾？',
            'fill', disc2 * 10,
            '對了！售價 = 原價 × ' + (disc2 * 10) + '%。',
            '原價 = ' + sale2 + ' ÷ ' + (disc2 * 10) + '% = ' + sale2 + ' ÷ ' + (disc2 / 10) + ' = ' + orig + ' 元。')
        }
      ), 'pct-discount');
    }

    // 增減百分率
    var old = U.pick([40, 50, 60, 80, 100, 120, 150, 160, 200, 240, 300]);
    var change = U.pick([5, 10, 15, 20, 25, 30, 40, 50]);
    var up = U.randInt(0, 1) === 1;
    var now = up ? old * (100 + change) / 100 : old * (100 - change) / 100;
    if (now !== Math.floor(now)) { change = 20; now = up ? old * 1.2 : old * 0.8; }
    return tag(pctQ(
      GH.word('一間店上月有 ' + old + ' 名顧客，今月' + (up ? '增加' : '減少') + '至 ' + now + ' 名，顧客人數' + (up ? '增加' : '減少') + '了百分之幾？'),
      change,
      {
        unitText: '%',
        guide: guide('先求人數變化：' + now + ' − ' + old + ' 是多少？',
          'fill', Math.abs(now - old),
          '對了！再除以原來的 ' + old + ' 人。',
          '變化 ' + Math.abs(now - old) + ' 人，' + Math.abs(now - old) + ' ÷ ' + old + ' = ' + (change / 100) + ' = ' + change + '%。')
      }
    ), 'pct-change');
  }

  // ---------- 專家 ----------
  function genExpert() {
    var kind = U.randInt(1, 4);

    if (kind === 1) {
      // 連續兩次折扣
      var price = U.pick([200, 300, 400, 500, 600, 800, 1000]);
      var d1 = U.pick([9, 8, 7, 6, 5]);
      var d2 = U.pick([9, 8, 7, 6, 5]);
      if (d2 === d1) d2 = d1 === 9 ? 8 : 9;
      var sale = price * d1 / 10 * d2 / 10;
      var name = GH.name();
      return tag(pctQ(
        GH.word('一件衫原價 ' + price + ' 元，' + name + '先以' + d1 + '折買入，再享' + d2 + '折優惠，實付多少元？'),
        sale,
        {
          guide: guide('先求第一次折扣後的價錢：' + price + ' × ' + (d1 * 10) + '% 是多少？',
            'fill', price * d1 / 10,
            '對了！再乘 ' + (d2 * 10) + '%。',
            '第一次：' + price + ' × ' + (d1 * 10) + '% = ' + (price * d1 / 10) + ' 元；第二次：' + (price * d1 / 10) + ' × ' + (d2 * 10) + '% = ' + sale + ' 元。')
        }
      ), 'pct-discount');
    }

    if (kind === 2) {
      // 加價後再減價
      var cost = U.pick([100, 200, 300, 400, 500]);
      var up = U.pick([10, 20, 25, 50]);
      var down = U.pick([10, 20]);
      var marked = r1(cost * (100 + up) / 100);
      var final = r1(marked * (100 - down) / 100);
      return tag(pctQ(
        GH.word('一件貨成本 ' + cost + ' 元，店主先加價 ' + up + '%，再減價 ' + down + '% 出售，最後售價是多少元？'),
        final,
        {
          guide: guide('先求加價後的價錢：' + cost + ' × ' + (100 + up) + '% 是多少？',
            'fill', marked,
            '對了！再減 ' + down + '%。',
            '加價後：' + cost + ' × ' + (100 + up) + '% = ' + marked + ' 元；減價後：' + marked + ' × ' + (100 - down) + '% = ' + final + ' 元。')
        }
      ), 'pct-change');
    }

    if (kind === 3) {
      // 利潤率：利潤佔成本的百分之幾
      var cost3 = U.pick([100, 200, 250, 400, 500, 800]);
      var prof = U.pick([10, 20, 25, 50]);
      var sell = cost3 * (100 + prof) / 100;
      return tag(pctQ(
        GH.word('一件貨成本 ' + cost3 + ' 元，售價 ' + sell + ' 元，利潤佔成本的百分之幾？'),
        prof,
        {
          unitText: '%',
          guide: guide('先求利潤：' + sell + ' − ' + cost3 + ' 是多少？',
            'fill', sell - cost3,
            '對了！再除以成本 ' + cost3 + '。',
            '利潤 = ' + sell + ' − ' + cost3 + ' = ' + (sell - cost3) + ' 元；利潤率 = ' + (sell - cost3) + ' ÷ ' + cost3 + ' = ' + (prof / 100) + ' = ' + prof + '%。')
        }
      ), 'pct-rate');
    }

    // 跨課題：按比例分配後求百分率
    var ratios = [[2, 3], [3, 4], [2, 5], [3, 5], [1, 4], [4, 5]];
    var rr = U.pick(ratios);
    var parts = rr[0] + rr[1];
    var per = U.pick([20, 25, 40, 50]);
    var total = parts * per;
    var askFirst = U.randInt(0, 1) === 1;
    var share = askFirst ? rr[0] * per : rr[1] * per;
    var pctAns = r1(share / total * 100);
    return tag(pctQ(
      GH.word('甲和乙按 ' + rr[0] + ' : ' + rr[1] + ' 分 ' + total + ' 元，' + (askFirst ? '甲' : '乙') + '可得的錢佔總數的百分之幾？'),
      pctAns,
      {
        unitText: '%',
        guide: guide('先求一份是多少：' + total + ' ÷ ' + parts + ' 是多少？',
          'fill', per,
          '對了！' + (askFirst ? '甲' : '乙') + '得 ' + share + ' 元，再求百分率。',
          (askFirst ? '甲' : '乙') + '得 ' + share + ' 元，佔總數 ' + share + ' ÷ ' + total + ' = ' + pctAns + '%。')
      }
    ), 'pct-rate');
  }

  function generate(diff) {
    if (diff === 'easy') return genEasy();
    if (diff === 'hard') return genHard();
    if (diff === 'expert') return genExpert();
    return genNormal();
  }

  global.GenPct = { generate: generate };
})(typeof window !== 'undefined' ? window : globalThis);
