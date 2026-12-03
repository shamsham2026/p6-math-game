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

  // ---------- 簡易 ----------
  function genEasy() {
    var kind = U.randInt(1, 3);

    if (kind === 1) {
      // 長方體體積
      var l = U.randInt(2, 10);
      var w = U.randInt(2, 8);
      var h = U.randInt(2, 6);
      var v = l * w * h;
      return numQ(
        (D ? D.cuboidSvg(l, w, h) : '') + GH.lead('計算體積：') + GH.expr('一個長方體，長 ' + l + ' 厘米、闊 ' + w + ' 厘米、高 ' + h + ' 厘米。它的體積是多少立方厘米？'),
        v,
        guide('長方體體積 = 長 × 闊 × 高：' + l + ' × ' + w + ' 是幾多？',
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
        guide('正方體體積 = 邊長 × 邊長 × 邊長：' + s + ' × ' + s + ' 是幾多？',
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
      guide('1 升 = 1000 毫升：' + l3 + ' × 1000 是幾多？',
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
      // Pre-S1 比較體積：邊個容器裝水最多？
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
        GH.lead('比較體積：') + GH.word('以下四個長方體容器，邊個裝水最多？'),
        best.l + 'x' + best.w + 'x' + best.h, U.shuffle(choices),
        { guide: guide('體積 = 長 × 闊 × 高：裝水最多嗰個體積係幾多立方厘米？', 'fill', maxV, '對了！', '裝水最多的是長 ' + best.l + 'cm、闊 ' + best.w + 'cm、高 ' + best.h + 'cm，體積係 ' + maxV + ' 立方厘米。') });
    }

    if (kind === 1) {
      // 升與立方厘米
      var l = U.randInt(1, 20);
      return numQ(
        (D ? D.jugSvg(l + ' 升', '？ 立方厘米') : '') + GH.lead('容量與體積換算：') + GH.expr(l + ' 升 = ? 立方厘米'),
        l * 1000,
        guide('1 升 = 1000 立方厘米：' + l + ' × 1000 是幾多？',
          'fill', l * 1000,
          '對了！',
          '1 升 = 1000 毫升 = 1000 立方厘米，所以 ' + l + ' 升 = ' + (l * 1000) + ' 立方厘米。'),
        '立方厘米'
      );
    }

    if (kind === 2) {
      // 魚缸容量（立方分米 = 升）
      var l2 = U.randInt(2, 12);
      var w2 = U.randInt(2, 6);
      var h2 = U.randInt(2, 5);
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
    var base = U.pick([100, 200, 250, 300, 400]);
    var rise = U.pick([120, 150, 180, 240]);
    return numQ(
      (D ? D.beakerSvg(base, base + rise) : '') + GH.word('把一塊石頭放入盛了 ' + base + ' 毫升水的量杯，水位升至 ' + (base + rise) + ' 毫升。石頭的體積是多少立方厘米？'),
      rise,
      guide('石頭體積 = 水位上升的體積：' + (base + rise) + ' − ' + base + ' = ?',
        'fill', rise,
        '對了！上升了幾多毫升，體積就是幾多立方厘米。',
        '石頭體積 = ' + (base + rise) + ' − ' + base + ' = ' + rise + ' 毫升 = ' + rise + ' 立方厘米。'),
      '立方厘米'
    );
  }

  // ---------- 挑戰 ----------
  function genHard() {
    var kind = U.randInt(1, 3);

    if (kind === 1) {
      // 由體積求缺失邊長（數值特意選成整除）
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

  function generate(diff) {
    if (diff === 'easy') return genEasy();
    if (diff === 'hard') return genHard();
    return genNormal();
  }

  global.GenCapVol = { generate: generate };
})(typeof window !== 'undefined' ? window : globalThis);
