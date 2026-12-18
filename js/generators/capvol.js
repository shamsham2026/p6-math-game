/**
 * 容量體積 (6M2 / 6M3)
 * 改編自香港小學數學科遊戲平台 gVolume1（長方體／正方體體積）、
 * gCapacityVolume（升與立方厘米互換）、gVolumeWord（排水法、魚缸容量）
 * 加上：由體積求缺失邊長、兩個體積相加、注水應用題
 * - 1 立方厘米 = 1 毫升；1 立方分米 = 1 升；1 升 = 1000 毫升 = 1000 立方厘米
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

  function numQ(prompt, ans, g, unitText) {
    var ex = {};
    if (g) ex.guide = g;
    if (unitText) ex.unitText = unitText;
    return GH.fillQ('capvol', prompt, ans, ex);
  }

  function decQ(prompt, ans, g, unitText) {
    var ex = { inputMode: 'decimal' };
    if (g) ex.guide = g;
    if (unitText) ex.unitText = unitText;
    return GH.fillQ('capvol', prompt, ans, ex);
  }

  // ---------- 簡易 ----------
  function genEasy() {
    var kind = U.randInt(1, 4);

    if (kind === 4) {
      // 毫升 → 升（小數）／立方厘米 → 毫升
      if (U.randInt(0, 1) === 0) {
        var ml = U.pick([500, 750, 1250, 1500, 2500, 3500, 250, 4500]);
        var litres = ml / 1000;
        return decQ(
          (D ? D.jugSvg(ml + ' 毫升', '？ 升') : '') + GH.lead('容量單位換算：') + GH.expr(ml + ' 毫升等於多少升？'),
          litres,
          guide('1 升 = 1000 毫升：' + ml + ' ÷ 1000 是多少？',
            'fill', litres,
            '對了！',
            ml + ' 毫升 = ' + ml + ' ÷ 1000 = ' + litres + ' 升。'),
          '升'
        );
      }
      var cc = U.pick([150, 250, 350, 450, 650, 850, 1250]);
      return numQ(
        (D ? D.jugSvg(cc + ' 立方厘米', '？ 毫升') : '') + GH.lead('容量與體積換算：') + GH.expr(cc + ' 立方厘米等於多少毫升？'),
        cc,
        guide('1 立方厘米 = 1 毫升：' + cc + ' 立方厘米即是多少毫升？',
          'fill', cc,
          '對了！',
          cc + ' 立方厘米 = ' + cc + ' 毫升。'),
        '毫升'
      );
    }

    if (kind === 1) {
      // 長方體體積
      var l = U.randInt(2, 10);
      var w = U.randInt(2, 8);
      var h = U.randInt(2, 6);
      var v = l * w * h;
      return numQ(
        (D ? D.cuboidSvg(l, w, h) : '') + GH.lead('計算體積：') + GH.expr('一個長方體，長 ' + l + ' 厘米、闊 ' + w + ' 厘米、高 ' + h + ' 厘米。它的體積是多少立方厘米？'),
        v,
        guide('長方體體積 = 長 × 闊 × 高：' + l + ' × ' + w + ' 是多少？',
          'fill', l * w,
          '對了！再乘高 ' + h + '。',
          '體積 = ' + l + ' × ' + w + ' × ' + h + ' = ' + v + ' 立方厘米。'),
        '立方厘米'
      );
    }

    if (kind === 2) {
      // 正方體體積
      var s = U.randInt(2, 9);
      var v2 = s * s * s;
      return numQ(
        (D ? D.cubeSvg(s) : '') + GH.lead('計算體積：') + GH.expr('正方體每邊長 ' + s + ' 厘米，它的體積是多少立方厘米？'),
        v2,
        guide('正方體體積 = 邊長 × 邊長 × 邊長：' + s + ' × ' + s + ' 是多少？',
          'fill', s * s,
          '對了！再乘 ' + s + '。',
          '體積 = ' + s + ' × ' + s + ' × ' + s + ' = ' + v2 + ' 立方厘米。'),
        '立方厘米'
      );
    }

    // 升與毫升
    var l3 = U.randInt(1, 9);
    return numQ(
      (D ? D.jugSvg(l3 + ' 升', '？ 毫升') : '') + GH.lead('容量單位換算：') + GH.expr(l3 + ' 升等於多少毫升？'),
      l3 * 1000,
      guide('1 升 = 1000 毫升：' + l3 + ' × 1000 是多少？',
        'fill', l3 * 1000,
        '對了！',
        l3 + ' 升 = ' + l3 + ' × 1000 = ' + (l3 * 1000) + ' 毫升。'),
      '毫升'
    );
  }

  // ---------- 普通 ----------
  function genNormal() {
    var kind = U.randInt(1, 4);

    if (kind === 4) {
      // Pre-S1 比較體積：哪一個容器裝水最多？
      var boxes = [];
      var tries = 0;
      while (boxes.length < 4 && tries < 60) {
        tries++;
        var l = U.pick([4, 5, 6, 8, 10]), w = U.pick([3, 4, 5, 6]), h = U.pick([2, 3, 4, 5]);
        var vol = l * w * h;
        if (boxes.some(function (b) { return b.vol === vol; })) continue;
        boxes.push({ l: l, w: w, h: h, vol: vol });
      }
      if (boxes.length < 4) return genNormal();
      var maxV = Math.max.apply(null, boxes.map(function (b) { return b.vol; }));
      var best = boxes.filter(function (b) { return b.vol === maxV; })[0];
      var choices = boxes.map(function (b) {
        var label = '長 ' + b.l + 'cm、闊 ' + b.w + 'cm、高 ' + b.h + 'cm';
        var c = { value: b.l + 'x' + b.w + 'x' + b.h, label: label };
        if (D) c.labelHtml = D.choiceLabel(D.miniCuboid(b.l, b.w, b.h), label);
        return c;
      });
      return GH.choiceQ('capvol',
        GH.lead('比較體積：') + GH.word('以下四個長方體容器，哪一個裝水最多？'),
        best.l + 'x' + best.w + 'x' + best.h, U.shuffle(choices),
        { guide: guide('體積 = 長 × 闊 × 高：裝水最多那一個體積是多少立方厘米？', 'fill', maxV, '對了！', '裝水最多的是長 ' + best.l + 'cm、闊 ' + best.w + 'cm、高 ' + best.h + 'cm，體積是 ' + maxV + ' 立方厘米。') });
    }

    if (kind === 1) {
      // 升與立方厘米
      var l = U.randInt(1, 20);
      return numQ(
        (D ? D.jugSvg(l + ' 升', '？ 立方厘米') : '') + GH.lead('容量與體積換算：') + GH.expr(l + ' 升 = ? 立方厘米'),
        l * 1000,
        guide('1 升 = 1000 立方厘米：' + l + ' × 1000 是多少？',
          'fill', l * 1000,
          '對了！',
          '1 升 = 1000 毫升 = 1000 立方厘米，所以 ' + l + ' 升 = ' + (l * 1000) + ' 立方厘米。'),
        '立方厘米'
      );
    }

    if (kind === 2) {
      // 魚缸容量（立方分米 = 升）
      var l2 = U.randInt(2, 15);
      var w2 = U.randInt(2, 8);
      var h2 = U.randInt(2, 6);
      var v2 = l2 * w2 * h2;
      return numQ(
        (D ? D.cuboidSvg(l2, w2, h2, { water: 0.8, unit: '分米' }) : '') + GH.word('一個魚缸長 ' + l2 + ' 分米、闊 ' + w2 + ' 分米、高 ' + h2 + ' 分米，最多可盛水多少升？'),
        v2,
        guide('先求體積（立方分米）：' + l2 + ' × ' + w2 + ' × ' + h2 + ' = ?',
          'fill', v2,
          '對了！1 立方分米 = 1 升。',
          '體積 = ' + l2 + ' × ' + w2 + ' × ' + h2 + ' = ' + v2 + ' 立方分米 = ' + v2 + ' 升。'),
        '升'
      );
    }

    // 排水法求體積
    var base = U.pick([100, 150, 200, 250, 300, 350, 400, 450, 500, 600]);
    var rise = U.pick([90, 120, 150, 180, 210, 240, 270, 360, 450]);
    return numQ(
      (D ? D.beakerSvg(base, base + rise) : '') + GH.word('把一塊石頭放入盛了 ' + base + ' 毫升水的量杯，水位升至 ' + (base + rise) + ' 毫升。石頭的體積是多少立方厘米？'),
      rise,
      guide('石頭體積 = 水位上升的體積：' + (base + rise) + ' − ' + base + ' = ?',
        'fill', rise,
        '對了！上升了多少毫升，體積就是多少立方厘米。',
        '石頭體積 = ' + (base + rise) + ' − ' + base + ' = ' + rise + ' 毫升 = ' + rise + ' 立方厘米。'),
      '立方厘米'
    );
  }

  // ---------- 挑戰 ----------
  function genHard() {
    var kind = U.randInt(1, 3);

    if (kind === 1) {
      // 由體積求缺失邊長（數值特意選成整除）
      if (U.randInt(0, 1) === 0) {
        // 正方體缺邊長（體積開立方）
        var cubeV = U.pick([[8, 2], [27, 3], [64, 4], [125, 5], [216, 6], [343, 7], [512, 8], [729, 9], [1000, 10]]);
        return numQ(
          (D ? D.cubeSvg(cubeV[1]) : '') + GH.word('一個正方體的體積是 ' + cubeV[0] + ' 立方厘米，它的邊長是多少厘米？'),
          cubeV[1],
          guide('邊長 × 邊長 × 邊長 = ' + cubeV[0] + '：多少乘自己三次等於 ' + cubeV[0] + '？',
            'fill', cubeV[1],
            '對了！',
            cubeV[1] + ' × ' + cubeV[1] + ' × ' + cubeV[1] + ' = ' + cubeV[0] + '，所以邊長是 ' + cubeV[1] + ' 厘米。'),
          '厘米'
        );
      }
      var l = U.randInt(3, 10);
      var w = U.randInt(2, 6);
      var h = U.randInt(2, 8);
      var v = l * w * h;
      return numQ(
        (D ? D.cuboidSvg(l, w, h, { unknown: 'h' }) : '') + GH.word('一個長方體的體積是 ' + v + ' 立方厘米，長 ' + l + ' 厘米、闊 ' + w + ' 厘米，它的高是多少厘米？'),
        h,
        guide('先求底面積：' + l + ' × ' + w + ' = ?',
          'fill', l * w,
          '對了！體積除以底面積就是高。',
          '底面積 = ' + l + ' × ' + w + ' = ' + (l * w) + ' 平方厘米；高 = ' + v + ' ÷ ' + (l * w) + ' = ' + h + ' 厘米。'),
        '厘米'
      );
    }

    if (kind === 2) {
      // 兩個立體體積相加
      if (U.randInt(0, 1) === 0) {
        // 兩個正方體相加
        var e1 = U.randInt(2, 7), e2 = U.randInt(2, 7);
        var vol2 = e1 * e1 * e1 + e2 * e2 * e2;
        return numQ(
          GH.word('一個積木由兩個正方體組成，邊長分別是 ' + e1 + ' 厘米和 ' + e2 + ' 厘米，這個積木的體積是多少立方厘米？'),
          vol2,
          guide('先求第一個正方體的體積：' + e1 + ' × ' + e1 + ' × ' + e1 + ' 是多少？',
            'fill', e1 * e1 * e1,
            '對了！再加第二個。',
            '第一個：' + e1 + ' × ' + e1 + ' × ' + e1 + ' = ' + (e1 * e1 * e1) + '；第二個：' + e2 + ' × ' + e2 + ' × ' + e2 + ' = ' + (e2 * e2 * e2) + '；合共 ' + vol2 + ' 立方厘米。'),
          '立方厘米'
        );
      }
      // 兩個長方體體積相加
      var l1 = U.randInt(2, 8), w1 = U.randInt(2, 6), h1 = U.randInt(2, 5);
      var l2 = U.randInt(2, 8), w2 = U.randInt(2, 6), h2 = U.randInt(2, 5);
      var v = l1 * w1 * h1 + l2 * w2 * h2;
      var pair = D ? '<div style="display:flex;gap:8px;justify-content:center"><div style="flex:1;max-width:230px">' + D.cuboidSvg(l1, w1, h1) + '</div><div style="flex:1;max-width:230px">' + D.cuboidSvg(l2, w2, h2) + '</div></div>' : '';
      return numQ(
        pair + GH.word('一個積木由兩個長方體組成：第一個長 ' + l1 + ' 厘米、闊 ' + w1 + ' 厘米、高 ' + h1 + ' 厘米；第二個長 ' + l2 + ' 厘米、闊 ' + w2 + ' 厘米、高 ' + h2 + ' 厘米。整個積木的體積是多少立方厘米？'),
        v,
        guide('先求第一個長方體的體積：' + l1 + ' × ' + w1 + ' × ' + h1 + ' = ?',
          'fill', l1 * w1 * h1,
          '對了！再加第二個的體積。',
          '第一個體積 = ' + (l1 * w1 * h1) + ' 立方厘米；第二個體積 = ' + (l2 * w2 * h2) + ' 立方厘米；合共 ' + v + ' 立方厘米。'),
        '立方厘米'
      );
    }

    // 注水應用題（水箱容量，立方厘米化升）
    if (U.randInt(0, 1) === 1) {
      // 厘米作單位：邊長特意選成令體積剛好是整數升
      var dims = U.pick([[10, 10, 10], [20, 10, 5], [25, 8, 5], [20, 5, 10], [40, 5, 5], [50, 4, 5], [25, 10, 4], [20, 25, 2]]);
      var dd = U.shuffle(dims);
      var l3 = dd[0], w3 = dd[1], h3 = dd[2];
      var v3 = l3 * w3 * h3;
      var litres = v3 / 1000;
      return numQ(
        (D ? D.cuboidSvg(l3, w3, h3, { water: 0.9 }) : '') + GH.word('一個長方體水箱長 ' + l3 + ' 厘米、闊 ' + w3 + ' 厘米、高 ' + h3 + ' 厘米，這個水箱可盛水多少升？'),
        litres,
        guide('先求體積（立方厘米）：' + l3 + ' × ' + w3 + ' × ' + h3 + ' = ?',
          'fill', v3,
          '對了！1000 立方厘米 = 1 升。',
          '體積 = ' + v3 + ' 立方厘米 = ' + v3 + ' ÷ 1000 = ' + litres + ' 升。'),
        '升'
      );
    }
    // 分米作單位：體積（立方分米）直接等於升數
    var l4 = U.randInt(3, 9), w4 = U.randInt(2, 6), h4 = U.randInt(2, 5);
    var v4 = l4 * w4 * h4;
    return numQ(
      (D ? D.cuboidSvg(l4, w4, h4, { water: 0.9, unit: '分米' }) : '') + GH.word('一個水箱長 ' + l4 + ' 分米、闊 ' + w4 + ' 分米、高 ' + h4 + ' 分米，這個水箱可盛水多少升？'),
      v4,
      guide('先求體積（立方分米）：' + l4 + ' × ' + w4 + ' × ' + h4 + ' = ?',
        'fill', v4,
        '對了！1 立方分米 = 1 升。',
        '體積 = ' + l4 + ' × ' + w4 + ' × ' + h4 + ' = ' + v4 + ' 立方分米 = ' + v4 + ' 升。'),
      '升'
    );
  }

  // ---------- 專家 ----------
  function genExpert() {
    var kind = U.randInt(1, 4);

    if (kind === 1) {
      // 排水法＋缺邊長：由水位上升求石頭體積（容器底面積要先算）
      var l = U.pick([8, 10, 12]);
      var w = U.pick([5, 6, 8]);
      var rise = U.pick([2, 3, 4]);
      var vol = l * w * rise;
      return numQ(
        GH.word('一個長方體容器長 ' + l + ' 厘米、闊 ' + w + ' 厘米，放入一塊石頭後水位上升了 ' + rise + ' 厘米，石頭的體積是多少立方厘米？'),
        vol,
        guide('先求容器底面積：' + l + ' × ' + w + ' 是多少？',
          'fill', l * w,
          '對了！石頭體積 = 底面積 × 水位上升高度。',
          '底面積 = ' + l + ' × ' + w + ' = ' + (l * w) + ' 平方厘米；石頭體積 = ' + (l * w) + ' × ' + rise + ' = ' + vol + ' 立方厘米。'),
        '立方厘米'
      );
    }

    if (kind === 2) {
      // 複合體積：L 形柱體（底面積 = 大長方形 − 小長方形，再乘高）
      var L = U.pick([8, 10, 12]);
      var W = U.pick([6, 8]);
      var a = U.pick([3, 4, 5]);
      var b = U.pick([2, 3, 4]);
      var h = U.pick([3, 4, 5]);
      if (a >= L || b >= W) { a = 3; b = 2; }
      var baseA = L * W - a * b;
      var vol2 = baseA * h;
      return numQ(
        (D ? D.lShapeSvg(L, W, a, b) : '') + GH.word('一個 L 形柱體的底是 L 形（外圍長 ' + L + ' 厘米、闊 ' + W + ' 厘米，缺口長 ' + a + ' 厘米、闊 ' + b + ' 厘米），柱體高 ' + h + ' 厘米，它的體積是多少立方厘米？'),
        vol2,
        guide('先求 L 形底面積：' + L + ' × ' + W + ' − ' + a + ' × ' + b + ' 是多少？',
          'fill', baseA,
          '對了！再乘高。',
          '底面積 = ' + L + ' × ' + W + ' − ' + a + ' × ' + b + ' = ' + baseA + ' 平方厘米；體積 = ' + baseA + ' × ' + h + ' = ' + vol2 + ' 立方厘米。'),
        '立方厘米'
      );
    }

    if (kind === 3) {
      // 缺邊長進階：大正方體邊長／長方體缺長
      if (U.randInt(0, 1) === 0) {
        var cubeV = U.pick([[343, 7], [512, 8], [729, 9], [1000, 10]]);
        return numQ(
          (D ? D.cubeSvg(cubeV[1]) : '') + GH.word('一個正方體的體積是 ' + cubeV[0] + ' 立方厘米，它的邊長是多少厘米？'),
          cubeV[1],
          guide('邊長 × 邊長 × 邊長 = ' + cubeV[0] + '：多少乘自己三次等於 ' + cubeV[0] + '？',
            'fill', cubeV[1],
            '對了！',
            cubeV[1] + ' × ' + cubeV[1] + ' × ' + cubeV[1] + ' = ' + cubeV[0] + '，所以邊長是 ' + cubeV[1] + ' 厘米。'),
          '厘米'
        );
      }
      var cases = [[480, 6, 8, 10], [360, 5, 6, 12], [720, 8, 9, 10], [540, 6, 9, 10]];
      var cs = U.pick(cases);
      return numQ(
        GH.word('一個長方體的體積是 ' + cs[0] + ' 立方厘米，闊 ' + cs[1] + ' 厘米、高 ' + cs[2] + ' 厘米，它的長是多少厘米？'),
        cs[3],
        guide('先求闊 × 高：' + cs[1] + ' × ' + cs[2] + ' 是多少？',
          'fill', cs[1] * cs[2],
          '對了！體積除以這個數就是長。',
          '長 = ' + cs[0] + ' ÷ (' + cs[1] + ' × ' + cs[2] + ') = ' + cs[0] + ' ÷ ' + (cs[1] * cs[2]) + ' = ' + cs[3] + ' 厘米。'),
        '厘米'
      );
    }

    // 跨課題：已知部分佔容量的分數，求總容量（容量＋分數）
    var fracs = [[[3, 4], 180, 240], [[2, 3], 160, 240], [[3, 5], 150, 250], [[2, 5], 120, 300], [[5, 6], 200, 240]];
    var fc = U.pick(fracs);
    return numQ(
      GH.word('一個水箱已注水 ' + fc[1] + ' 升，佔水箱容量的 ' + Frac.html(fc[0]) + '，這個水箱可盛水多少升？'),
      fc[2],
      guide('先求一份是多少：' + fc[1] + ' ÷ ' + fc[0][0] + ' 是多少？',
        'fill', fc[1] / fc[0][0],
        '對了！再乘 ' + fc[0][1] + ' 份。',
        '一份 = ' + fc[1] + ' ÷ ' + fc[0][0] + ' = ' + (fc[1] / fc[0][0]) + ' 升；總容量 = ' + (fc[1] / fc[0][0]) + ' × ' + fc[0][1] + ' = ' + fc[2] + ' 升。'),
      '升'
    );
  }

  function generate(diff) {
    if (diff === 'easy') return genEasy();
    if (diff === 'hard') return genHard();
    if (diff === 'expert') return genExpert();
    return genNormal();
  }

  global.GenCapVol = { generate: generate };
})(typeof window !== 'undefined' ? window : globalThis);
