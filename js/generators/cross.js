/**
 * 跨課題綜合 (cross-topic)
 * 第 16 個課題：每題橫跨兩個或以上小六課題，綜合運用已有知識。
 * - 10 種普通題型（每種參數化，約 300+ 組合）
 * - 4 種專家題型
 * - 答案一律為整數或一位小數，方便核對
 */
(function (global) {
  'use strict';

  var U = global.U;
  var GH = global.GH;
  var Frac = global.Frac;
  var D = global.Diagrams || null;

  function r1(x) { return U.roundTo(x, 1); }
  function r2(x) { return U.roundTo(x, 2); }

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
    return GH.fillQ('cross', prompt, ans, ex);
  }

  function decQ(prompt, ans, g) {
    var ex = { inputMode: 'decimal' };
    if (g) ex.guide = g;
    return GH.fillQ('cross', prompt, r2(ans), ex);
  }

  function fracHtml(n, d, whole) {
    return Frac.html(n, d, { whole: whole || undefined });
  }

  // ---------- 普通 ----------
  function genNormal() {
    var kind = U.randInt(1, 10);

    if (kind === 1) {
      // 分數＋百分數：分數化百分數再求量
      var total = U.pick([40, 60, 80, 100, 120, 200]);
      var fr = U.pick([[1, 2], [1, 4], [3, 4], [2, 5], [3, 5], [4, 5], [1, 5], [3, 10], [7, 10]]);
      var count = total * fr[0] / fr[1];
      if (count !== Math.floor(count)) { total = 100; fr = [3, 4]; count = 75; }
      var pct = fr[0] / fr[1] * 100;
      var name = GH.name();
      return numQ(
        GH.word('全班有 ' + total + ' 人，其中 ' + fracHtml(fr[0], fr[1]) + ' 的學生參加了運動會，參加的學生有多少人？'),
        count,
        guide('先把 ' + fracHtml(fr[0], fr[1]) + ' 化為百分數：是百分之幾？',
          'fill', pct,
          '對了！' + fracHtml(fr[0], fr[1]) + ' = ' + pct + '%。',
          fracHtml(fr[0], fr[1]) + ' = ' + pct + '%；' + pct + '% 的 ' + total + ' = ' + total + ' × ' + pct + '% = ' + count + ' 人。')
      );
    }

    if (kind === 2) {
      // 面積＋周界：已知面積＋一邊求周界
      var cases = [[120, 15, 8, 46], [96, 12, 8, 40], [150, 15, 10, 50], [84, 12, 7, 38], [180, 18, 10, 56], [200, 20, 10, 60]];
      var cs = U.pick(cases);
      var area = cs[0], len = cs[1], wid = cs[2], per = cs[3];
      return numQ(
        GH.word('一個長方形的面積是 ' + area + ' 平方厘米，長是 ' + len + ' 厘米，它的周界是多少厘米？'),
        per,
        guide('先求闊：' + area + ' ÷ ' + len + ' 是幾多？',
          'fill', wid,
          '對了！闊是 ' + wid + ' 厘米。',
          '闊 = ' + area + ' ÷ ' + len + ' = ' + wid + ' 厘米；周界 = (' + len + ' + ' + wid + ') × 2 = ' + per + ' 厘米。'),
        '厘米'
      );
    }

    if (kind === 3) {
      // 速率＋時間＋距離：兩段路程求總時間
      var legs = [[120, 60], [90, 30], [150, 50], [180, 60], [60, 20], [100, 50], [80, 40], [160, 40]];
      var l1 = U.pick(legs);
      var l2 = U.pick(legs);
      var t1 = l1[0] / l1[1], t2 = l2[0] / l2[1];
      var totalT = t1 + t2;
      return numQ(
        GH.word('小文由甲地去乙地：第一段路 ' + l1[0] + ' 公里，時速 ' + l1[1] + ' 公里；第二段路 ' + l2[0] + ' 公里，時速 ' + l2[1] + ' 公里。全程共需幾多小時？'),
        totalT,
        guide('先求第一段時間：' + l1[0] + ' ÷ ' + l1[1] + ' 是幾多小時？',
          'fill', t1,
          '對了！再加第二段。',
          '第一段：' + l1[0] + ' ÷ ' + l1[1] + ' = ' + t1 + ' 小時；第二段：' + l2[0] + ' ÷ ' + l2[1] + ' = ' + t2 + ' 小時；合共 ' + totalT + ' 小時。'),
        '小時'
      );
    }

    if (kind === 4) {
      // 小數＋度量：小數米化厘米再計周界／面積
      var dims = [[1.2, 0.8], [1.5, 1.2], [2.5, 1.5], [3.2, 2.4]];
      var dm = U.pick(dims);
      var lCm = Math.round(dm[0] * 100), wCm = Math.round(dm[1] * 100);
      if (U.randInt(0, 1) === 0) {
        var per4 = 2 * (lCm + wCm);
        return numQ(
          GH.word('一個長方形長 ' + dm[0] + ' 米、闊 ' + dm[1] + ' 米，它的周界是多少厘米？'),
          per4,
          guide('先將長化為厘米：' + dm[0] + ' 米 = 幾多厘米？',
            'fill', lCm,
            '對了！闊是 ' + wCm + ' 厘米。',
            '長 = ' + dm[0] + ' 米 = ' + lCm + ' 厘米；闊 = ' + dm[1] + ' 米 = ' + wCm + ' 厘米；周界 = (' + lCm + ' + ' + wCm + ') × 2 = ' + per4 + ' 厘米。'),
          '厘米'
        );
      }
      var area4 = lCm * wCm;
      return numQ(
        GH.word('一個長方形長 ' + dm[0] + ' 米、闊 ' + dm[1] + ' 米，它的面積是多少平方厘米？'),
        area4,
        guide('先將長化為厘米：' + dm[0] + ' 米 = 幾多厘米？',
          'fill', lCm,
          '對了！闊是 ' + wCm + ' 厘米。',
          '長 = ' + dm[0] + ' 米 = ' + lCm + ' 厘米；闊 = ' + dm[1] + ' 米 = ' + wCm + ' 厘米；面積 = ' + lCm + ' × ' + wCm + ' = ' + area4 + ' 平方厘米。'),
        '平方厘米'
      );
    }

    if (kind === 5) {
      // 對稱＋面積：對稱圖形一半面積求全圖
      var half = U.pick([10, 15, 20, 25, 30, 40, 45, 60]);
      return numQ(
        GH.word('一個對稱圖形沿對稱軸摺合後，一半的面積是 ' + half + ' 平方厘米，整個圖形的面積是多少平方厘米？'),
        half * 2,
        guide('對稱圖形的兩邊面積相等：一半是 ' + half + '，全圖是幾多？',
          'fill', half * 2,
          '對了！全圖是兩倍。',
          '沿對稱軸摺合，兩邊完全重合，面積相等；全圖面積 = ' + half + ' × 2 = ' + (half * 2) + ' 平方厘米。'),
        '平方厘米'
      );
    }

    if (kind === 6) {
      // 括號＋乘加：(a+b)×c 列式應用
      var a = U.randInt(2, 9);
      var b = U.randInt(2, 9);
      var c = U.randInt(3, 8);
      var ans6 = (a + b) * c;
      return numQ(
        GH.word('每盒有 (' + a + ' + ' + b + ') 枝鉛筆，小文買了 ' + c + ' 盒，共有幾多枝鉛筆？'),
        ans6,
        guide('括號先算：' + a + ' + ' + b + ' 是幾多？',
          'fill', a + b,
          '對了！每盒有 ' + (a + b) + ' 枝。',
          '每盒有 ' + a + ' + ' + b + ' = ' + (a + b) + ' 枝；' + c + ' 盒共有 ' + (a + b) + ' × ' + c + ' = ' + ans6 + ' 枝。'),
        '枝'
      );
    }

    if (kind === 7) {
      // 百分數＋比：按比例分配後求百分率
      var rr = U.pick([[2, 3], [1, 4], [3, 1], [1, 3], [1, 1], [3, 2], [4, 1]]);
      var parts = rr[0] + rr[1];
      var per = U.pick([10, 20, 25, 40]);
      var total7 = parts * per;
      var askFirst = U.randInt(0, 1) === 1;
      var share = askFirst ? rr[0] * per : rr[1] * per;
      var pct7 = share / total7 * 100;
      return numQ(
        GH.word('甲和乙按 ' + rr[0] + ' : ' + rr[1] + ' 分 ' + total7 + ' 元，' + (askFirst ? '甲' : '乙') + '可得的錢佔總數的百分之幾？'),
        pct7,
        guide('先求一份是幾多：' + total7 + ' ÷ ' + parts + ' 是幾多？',
          'fill', per,
          '對了！' + (askFirst ? '甲' : '乙') + '得 ' + share + ' 元，再求百分率。',
          (askFirst ? '甲' : '乙') + '得 ' + share + ' 元，佔總數 ' + share + ' ÷ ' + total7 + ' = ' + pct7 + '%。'),
        '%'
      );
    }

    if (kind === 8) {
      // 容量＋分數：水箱盛了幾分之幾，求餘下容量
      var total8 = U.pick([120, 160, 200, 240, 300, 400]);
      var fr8 = U.pick([[1, 4], [1, 2], [2, 3], [3, 4], [2, 5], [3, 5]]);
      var used = total8 * fr8[0] / fr8[1];
      if (used !== Math.floor(used)) { total8 = 240; fr8 = [3, 4]; used = 180; }
      var left = total8 - used;
      return numQ(
        GH.word('一個水箱可盛水 ' + total8 + ' 升，現已盛了 ' + fracHtml(fr8[0], fr8[1]) + '，還要注幾多升水先至注滿？'),
        left,
        guide('先求已盛了幾多升：' + total8 + ' × ' + fracHtml(fr8[0], fr8[1]) + ' 是幾多？',
          'fill', used,
          '對了！再用總容量減去。',
          '已盛了 ' + total8 + ' × ' + fracHtml(fr8[0], fr8[1]) + ' = ' + used + ' 升；還要注 ' + total8 + ' − ' + used + ' = ' + left + ' 升。'),
        '升'
      );
    }

    if (kind === 9) {
      // 平均數＋分數：三數平均後求某數
      var avg = U.randInt(10, 30);
      var n1 = U.randInt(5, 2 * avg);
      var n2 = U.randInt(5, 2 * avg);
      var n3 = 3 * avg - n1 - n2;
      if (n3 <= 0) { n1 = avg - 2; n2 = avg + 1; n3 = avg + 1; }
      var nm = GH.name();
      return numQ(
        GH.word('三個數的平均數是 ' + avg + '，其中兩個數是 ' + n1 + ' 和 ' + n2 + '，第三個數是多少？'),
        n3,
        guide('三個數的總和是 ' + avg + ' × 3 = ?',
          'fill', 3 * avg,
          '對了！總和減去已知的兩個數。',
          '總和 = ' + avg + ' × 3 = ' + (3 * avg) + '；第三個數 = ' + (3 * avg) + ' − ' + n1 + ' − ' + n2 + ' = ' + n3 + '。')
      );
    }

    // 方程＋速率：解方程求時間
    var t = U.randInt(2, 5);
    var v = U.pick([30, 40, 50, 60, 70, 80]);
    var d = t * v;
    return numQ(
      GH.word('一架車行了 ' + d + ' 公里，用了 ' + t + ' 小時。設時速為 x 公里，列式 ' + t + 'x = ' + d + '，x = ?'),
      v,
      guide('解方程 ' + t + 'x = ' + d + '：兩邊除以 ' + t + '。',
        'fill', v,
        '對了！時速就是 ' + v + ' 公里。',
        t + 'x = ' + d + '，x = ' + d + ' ÷ ' + t + ' = ' + v + '。'),
      '公里/小時'
    );
  }

  // ---------- 專家 ----------
  function genExpert() {
    var kind = U.randInt(1, 4);

    if (kind === 1) {
      // 圓＋百分數：圓面積的百分之幾
      var r = U.pick([4, 6, 8, 10]);
      var pct = U.pick([25, 50, 75]);
      var area = r2(3.14 * r * r);
      var part = r2(area * pct / 100);
      return decQ(
        (D ? D.circleSvg({ r: r }) : '') + GH.word('一個圓的半徑是 ' + r + ' 厘米（π 取 3.14），它的面積的 ' + pct + '% 是幾多平方厘米？'),
        part,
        guide('先求圓面積：3.14 × ' + r + ' × ' + r + ' 是幾多？',
          'fill', area,
          '對了！再求 ' + pct + '%。',
          '圓面積 = 3.14 × ' + r + ' × ' + r + ' = ' + area + ' 平方厘米；' + pct + '% = ' + area + ' × ' + pct + '% = ' + part + ' 平方厘米。'),
        '平方厘米'
      );
    }

    if (kind === 2) {
      // 統計圖＋百分數：棒形圖求百分率（四類合共 100 人）
      var topics = [
        { labels: ['蘋果', '橙', '香蕉', '提子'], thing: '水果' },
        { labels: ['足球', '籃球', '游泳', '跑步'], thing: '運動' },
        { labels: ['紅色', '藍色', '綠色', '黃色'], thing: '顏色' },
        { labels: ['貓', '狗', '兔', '鳥'], thing: '寵物' }
      ];
      var topic = U.pick(topics);
      var v1 = U.randInt(10, 40), v2 = U.randInt(10, 40), v3 = U.randInt(10, 30);
      var v4 = 100 - v1 - v2 - v3;
      if (v4 < 5 || v4 > 40) { v1 = 25; v2 = 30; v3 = 20; v4 = 25; }
      var values = [v1, v2, v3, v4];
      var idx = U.randInt(0, 3);
      var label = topic.labels[idx];
      return numQ(
        GH.lead('讀棒形圖：') + (D ? D.barChartSvg(topic.labels, values) : '') + GH.expr('棒形圖顯示全班 100 人最喜歡的' + topic.thing + '，喜歡「' + label + '」的佔全班百分之幾？'),
        values[idx],
        guide('喜歡「' + label + '」的有幾多人？',
          'fill', values[idx],
          '對了！全班 100 人，佔百分之幾？',
          '喜歡「' + label + '」的有 ' + values[idx] + ' 人，佔全班 ' + values[idx] + ' ÷ 100 = ' + values[idx] + '%。'),
        '%'
      );
    }

    if (kind === 3) {
      // 速率＋容量：注水速率倒轉求容量
      var rate = U.pick([6, 8, 10, 12, 15]);
      var mins = U.pick([10, 12, 15, 20]);
      var cap = rate * mins;
      return numQ(
        GH.word('水喉每分鐘注水 ' + rate + ' 升，' + mins + ' 分鐘後水箱注滿，這個水箱可盛水幾多升？'),
        cap,
        guide('容量 = 注水速率 × 時間：' + rate + ' × ' + mins + ' 是幾多？',
          'fill', cap,
          '對了！',
          '水箱容量 = ' + rate + ' × ' + mins + ' = ' + cap + ' 升。'),
        '升'
      );
    }

    // 三課題混合：分數＋百分數＋比
    var rr = U.pick([[1, 2, 2], [1, 1, 2], [2, 1, 2], [1, 3, 1]]);
    var parts = rr[0] + rr[1] + rr[2];
    var per = U.pick([10, 20, 25]);
    var total = parts * per;
    var share = rr[1] * per;
    var pct4 = share / total * 100;
    return numQ(
      GH.word('甲、乙、丙三人按 ' + rr[0] + ' : ' + rr[1] + ' : ' + rr[2] + ' 分 ' + total + ' 元，乙可得的錢佔總數的百分之幾？'),
      pct4,
      guide('先求一份是幾多：' + total + ' ÷ ' + parts + ' 是幾多？',
        'fill', per,
        '對了！乙得 ' + share + ' 元，再求百分率。',
        '乙得 ' + share + ' 元，佔總數 ' + share + ' ÷ ' + total + ' = ' + pct4 + '%。'),
      '%'
    );
  }

  // ---------- 簡易／挑戰 ----------
  // 跨課題綜合只有普通和專家兩級：簡易／挑戰都出普通題。
  function generate(diff) {
    if (diff === 'expert') return genExpert();
    return genNormal();
  }

  global.GenCross = { generate: generate };
})(typeof window !== 'undefined' ? window : globalThis);
