/**
 * 周界／體積／面積混合 (6M1 / 6M2)
 * 全新組合題：隨機抽取周界、面積、體積、圓周／圓面積其中一類
 * 公式全部取自香港小學數學科遊戲平台 gPerimeter、gAreaRect、gAreaShapes、
 * gVolume1、gCircleMeasure（同一公式，混合出題）
 * - 長方形周界 = (長 + 闊) × 2；正方形周界 = 邊長 × 4
 * - 長方形面積 = 長 × 闊；三角形 = 底 × 高 ÷ 2；平行四邊形 = 底 × 高；
 *   梯形 = (上底 + 下底) × 高 ÷ 2
 * - 長方體體積 = 長 × 闊 × 高；正方體體積 = 邊長³；圓周 = π × 直徑；
 *   圓面積 = π × 半徑²（π 取 3.14）
 */
(function (global) {
  'use strict';

  var U = global.U;
  var GH = global.GH;
  var D = global.Diagrams || null;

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

  function numQ(prompt, ans, g, unitText) {
    var ex = {};
    if (g) ex.guide = g;
    if (unitText) ex.unitText = unitText;
    return GH.fillQ('mixper', prompt, ans, ex);
  }

  function decQ(prompt, ans, g, unitText) {
    var ex = { inputMode: 'decimal' };
    if (g) ex.guide = g;
    if (unitText) ex.unitText = unitText;
    return GH.fillQ('mixper', prompt, r2(ans), ex);
  }

  // ---------- 簡易 ----------
  function genEasy() {
    var kind = U.randInt(1, 5);

    if (kind === 5) {
      // L 形圖形的周界或面積（缺口不改變周界）
      var L = U.pick([8, 10, 12]);
      var W = U.pick([6, 8]);
      var a = U.pick([3, 4]);
      var b = U.pick([2, 3]);
      if (U.randInt(0, 1) === 0) {
        var per = 2 * (L + W);
        return numQ(
          (D ? D.lShapeSvg(L, W, a, b) : '') + GH.word('一個 L 形圖形，長 ' + L + ' 厘米、闊 ' + W + ' 厘米（右上角缺去長 ' + a + ' 厘米、闊 ' + b + ' 厘米），它的周界是多少厘米？'),
          per,
          guide('L 形圖形的周界，等於外圍長方形的周界：2 × (' + L + ' + ' + W + ') = ?',
            'fill', per,
            '對了！缺口不改變周界。',
            '周界 = 2 × (' + L + ' + ' + W + ') = ' + per + ' 厘米。'),
          '厘米'
        );
      }
      var areaL = L * W - a * b;
      return numQ(
        (D ? D.lShapeSvg(L, W, a, b) : '') + GH.word('一個 L 形圖形，長 ' + L + ' 厘米、闊 ' + W + ' 厘米（右上角缺去長 ' + a + ' 厘米、闊 ' + b + ' 厘米），它的面積是多少平方厘米？'),
        areaL,
        guide('先求外圍長方形面積：' + L + ' × ' + W + ' = ?',
          'fill', L * W,
          '對了！再減去缺口面積 ' + a + ' × ' + b + '。',
          '面積 = ' + L + ' × ' + W + ' − ' + a + ' × ' + b + ' = ' + areaL + ' 平方厘米。'),
        '平方厘米'
      );
    }

    if (kind === 1) {
      // 長方形周界
      var w = U.randInt(3, 15);
      var h = U.randInt(2, 12);
      var p = 2 * (w + h);
      return numQ(
        (D ? D.rectSvg(w, h) : '') + GH.lead('求周界：') + GH.expr('一個長方形，長 ' + w + ' 厘米、闊 ' + h + ' 厘米，它的周界是多少厘米？'),
        p,
        guide('周界 = (長 + 闊) × 2：(' + w + ' + ' + h + ') = ?',
          'fill', w + h,
          '對了！再乘 2。',
          '周界 = (' + w + ' + ' + h + ') × 2 = ' + p + ' 厘米。'),
        '厘米'
      );
    }

    if (kind === 2) {
      // 正方形周界
      var s = U.randInt(2, 20);
      return numQ(
        (D ? D.squareSvg(s) : '') + GH.lead('求周界：') + GH.expr('正方形每邊長 ' + s + ' 厘米，它的周界是多少厘米？'),
        4 * s,
        guide('正方形周界 = 邊長 × 4：' + s + ' × 4 = ?',
          'fill', 4 * s,
          '對了！',
          '正方形周界 = ' + s + ' × 4 = ' + (4 * s) + ' 厘米。'),
        '厘米'
      );
    }

    if (kind === 3) {
      // 長方形面積
      var w2 = U.randInt(3, 12);
      var h2 = U.randInt(2, 10);
      return numQ(
        (D ? D.rectSvg(w2, h2) : '') + GH.lead('求面積：') + GH.expr('一個長方形，長 ' + w2 + ' 厘米、闊 ' + h2 + ' 厘米，它的面積是多少平方厘米？'),
        w2 * h2,
        guide('面積 = 長 × 闊：' + w2 + ' × ' + h2 + ' = ?',
          'fill', w2 * h2,
          '對了！',
          '面積 = ' + w2 + ' × ' + h2 + ' = ' + (w2 * h2) + ' 平方厘米。'),
        '平方厘米'
      );
    }

    // 正方形面積
    var s2 = U.randInt(2, 12);
    return numQ(
      (D ? D.squareSvg(s2) : '') + GH.lead('求面積：') + GH.expr('正方形每邊長 ' + s2 + ' 厘米，它的面積是多少平方厘米？'),
      s2 * s2,
      guide('正方形面積 = 邊長 × 邊長：' + s2 + ' × ' + s2 + ' = ?',
        'fill', s2 * s2,
        '對了！',
        '正方形面積 = ' + s2 + ' × ' + s2 + ' = ' + (s2 * s2) + ' 平方厘米。'),
      '平方厘米'
    );
  }

  // ---------- 普通 ----------
  function genNormal() {
    var kind = U.randInt(1, 6);

    if (kind === 6) {
      // 菱形面積 = 對角線相乘 ÷ 2
      var d1 = U.pick([6, 8, 10, 12, 14]);
      var d2 = U.pick([4, 6, 8, 10]);
      var areaR = d1 * d2 / 2;
      return numQ(
        (D && D.rhombusSvg ? D.rhombusSvg(d1, d2) : '') + GH.word('一個菱形，兩條對角線分別長 ' + d1 + ' 厘米和 ' + d2 + ' 厘米，它的面積是多少平方厘米？'),
        areaR,
        guide('菱形面積 = 對角線相乘 ÷ 2：' + d1 + ' × ' + d2 + ' = ?',
          'fill', d1 * d2,
          '對了！再除以 2。',
          '菱形面積 = ' + d1 + ' × ' + d2 + ' ÷ 2 = ' + areaR + ' 平方厘米。'),
        '平方厘米'
      );
    }

    if (kind === 5) {
      // Pre-S1 比較題：哪一個圖形的面積最大？
      var shapes = [];
      var tries = 0;
      while (shapes.length < 4 && tries < 80) {
        tries++;
        var type = U.pick(['rect', 'square', 'tri', 'circle']);
        var item;
        if (type === 'rect') { var l = U.randInt(3, 12), w = U.randInt(3, 9); item = { label: '長方形：長 ' + l + 'cm、闊 ' + w + 'cm', area: l * w, mini: D ? D.miniRect(l, w) : null }; }
        else if (type === 'square') { var s = U.randInt(3, 9); item = { label: '正方形：邊長 ' + s + 'cm', area: s * s, mini: D ? D.miniSquare(s) : null }; }
        else if (type === 'tri') { var b = U.pick([4, 6, 8, 10, 12]), h = U.pick([3, 4, 5, 6, 8]); item = { label: '三角形：底 ' + b + 'cm、高 ' + h + 'cm', area: b * h / 2, mini: D ? D.miniTri() : null }; }
        else { var r = U.pick([2, 3, 4, 5]); item = { label: '圓形：半徑 ' + r + 'cm', area: Math.round(3.14 * r * r * 100) / 100, mini: D ? D.miniCircle() : null }; }
        if (shapes.some(function (s) { return s.label === item.label || Math.abs(s.area - item.area) < 1e-9; })) continue;
        shapes.push(item);
      }
      if (shapes.length < 4) return genNormal();
      var maxA = Math.max.apply(null, shapes.map(function (s) { return s.area; }));
      var best = shapes.filter(function (s) { return s.area === maxA; })[0];
      var choices = shapes.map(function (s) {
        var c = { value: s.label, label: s.label };
        if (s.mini) c.labelHtml = D.choiceLabel(s.mini, s.label);
        return c;
      });
      return GH.choiceQ('mixper',
        GH.lead('比較面積：') + GH.expr('以下哪個圖形的面積最大？（π 取 3.14）'),
        best.label, U.shuffle(choices),
        { guide: guide('逐個計面積：最大那一個面積是多少平方厘米？', 'fill', maxA, '對了！', '最大的是 ' + best.label + '，面積是 ' + maxA + ' 平方厘米。') });
    }

    if (kind === 1) {
      // 三角形面積
      var b = U.randInt(3, 15);
      var h = U.randInt(2, 12);
      var area = (b * h) / 2;
      return numQ(
        (D ? D.triangleDim(b, h) : '') + GH.lead('求面積：') + GH.expr('一個三角形，底 ' + b + ' 厘米、高 ' + h + ' 厘米，它的面積是多少平方厘米？'),
        area,
        guide('三角形面積 = 底 × 高 ÷ 2：' + b + ' × ' + h + ' = ?',
          'fill', b * h,
          '對了！再除以 2。',
          '三角形面積 = ' + b + ' × ' + h + ' ÷ 2 = ' + area + ' 平方厘米。'),
        '平方厘米'
      );
    }

    if (kind === 2) {
      // 平行四邊形面積
      var b2 = U.randInt(4, 14);
      var h2 = U.randInt(3, 10);
      return numQ(
        (D ? D.paraSvg(b2, h2) : '') + GH.lead('求面積：') + GH.expr('一個平行四邊形，底 ' + b2 + ' 厘米、高 ' + h2 + ' 厘米，它的面積是多少平方厘米？'),
        b2 * h2,
        guide('平行四邊形面積 = 底 × 高：' + b2 + ' × ' + h2 + ' = ?',
          'fill', b2 * h2,
          '對了！',
          '平行四邊形面積 = ' + b2 + ' × ' + h2 + ' = ' + (b2 * h2) + ' 平方厘米。'),
        '平方厘米'
      );
    }

    if (kind === 3) {
      // 梯形面積
      var top = U.randInt(2, 8);
      var bot = top + U.randInt(2, 8);
      var h3 = U.pick([2, 4, 6, 8]);
      var area3 = ((top + bot) * h3) / 2;
      return numQ(
        (D ? D.trapSvg(top, bot, h3) : '') + GH.lead('求面積：') + GH.expr('一個梯形，上底 ' + top + ' 厘米、下底 ' + bot + ' 厘米、高 ' + h3 + ' 厘米，它的面積是多少平方厘米？'),
        area3,
        guide('梯形面積 = (上底 + 下底) × 高 ÷ 2：(' + top + ' + ' + bot + ') = ?',
          'fill', top + bot,
          '對了！再乘高除以 2。',
          '梯形面積 = (' + top + ' + ' + bot + ') × ' + h3 + ' ÷ 2 = ' + area3 + ' 平方厘米。'),
        '平方厘米'
      );
    }

    // 長方體體積
    var l = U.randInt(2, 10);
    var w = U.randInt(2, 8);
    var h4 = U.randInt(2, 6);
    var v = l * w * h4;
    return numQ(
      (D ? D.cuboidSvg(l, w, h4) : '') + GH.lead('求體積：') + GH.expr('一個長方體，長 ' + l + ' 厘米、闊 ' + w + ' 厘米、高 ' + h4 + ' 厘米，它的體積是多少立方厘米？'),
      v,
      guide('長方體體積 = 長 × 闊 × 高：' + l + ' × ' + w + ' = ?',
        'fill', l * w,
        '對了！再乘高 ' + h4 + '。',
        '體積 = ' + l + ' × ' + w + ' × ' + h4 + ' = ' + v + ' 立方厘米。'),
      '立方厘米'
    );
  }

  // ---------- 挑戰 ----------
  function genHard() {
    var kind = U.randInt(1, 5);

    if (kind === 5) {
      // 由面積求底／高（倒轉問）
      if (U.randInt(0, 1) === 0) {
        // 三角形：已知面積和高，求底
        var hT = U.pick([2, 4, 6, 8, 10]);
        var bT = U.pick([4, 6, 8, 10, 12, 14, 16, 18, 20]);
        var areaT = bT * hT / 2;
        return numQ(
          (D ? D.triangleDim(bT, hT, { unknown: 'base' }) : '') + GH.word('一個三角形的面積是 ' + areaT + ' 平方厘米，高是 ' + hT + ' 厘米，它的底是多少厘米？'),
          bT,
          guide('三角形面積 = 底 × 高 ÷ 2：先求底 × 高 = ' + areaT + ' × 2 = ?',
            'fill', areaT * 2,
            '對了！再除以高 ' + hT + '。',
            '底 = ' + areaT + ' × 2 ÷ ' + hT + ' = ' + bT + ' 厘米。'),
          '厘米'
        );
      }
      // 平行四邊形：已知面積和底，求高
      var bP = U.randInt(4, 12);
      var hP = U.randInt(3, 10);
      var areaP = bP * hP;
      return numQ(
        (D ? D.paraSvg(bP, hP, { unknown: 'height' }) : '') + GH.word('一個平行四邊形的面積是 ' + areaP + ' 平方厘米，底是 ' + bP + ' 厘米，它的高是多少厘米？'),
        hP,
        guide('平行四邊形面積 = 底 × 高：' + areaP + ' ÷ ' + bP + ' = ?',
          'fill', hP,
          '對了！',
          '高 = ' + areaP + ' ÷ ' + bP + ' = ' + hP + ' 厘米。'),
        '厘米'
      );
    }

    if (kind === 1) {
      // 由周界求長（倒轉問）
      var w = U.randInt(9, 20);
      var h = U.randInt(3, 8);
      var p = 2 * (w + h);
      return numQ(
        (D ? D.rectSvg(w, h, { unknown: 'length' }) : '') + GH.word('一個長方形的周界是 ' + p + ' 厘米，闊是 ' + h + ' 厘米，它的長是多少厘米？'),
        w,
        guide('長 + 闊 = 周界 ÷ 2：' + p + ' ÷ 2 = ?',
          'fill', p / 2,
          '對了！再減闊 ' + h + '。',
          '長 + 闊 = ' + p + ' ÷ 2 = ' + (p / 2) + ' 厘米；長 = ' + (p / 2) + ' − ' + h + ' = ' + w + ' 厘米。'),
        '厘米'
      );
    }

    if (kind === 2) {
      // 圓面積（混合題加入圓）
      var r = U.randInt(3, 12);
      var a = r2(3.14 * r * r);
      return decQ(
        (D ? D.circleSvg({ r: r }) : '') + GH.lead('求面積：（π 取 3.14）') + GH.expr('一個圓的半徑是 ' + r + ' 厘米，它的面積是多少平方厘米？'),
        a,
        guide('圓面積 = π × 半徑 × 半徑：3.14 × ' + r + ' × ' + r + ' = ?',
          'fill', a,
          '對了！',
          '圓面積 = 3.14 × ' + r + ' × ' + r + ' = ' + a + ' 平方厘米。'),
        '平方厘米'
      );
    }

    if (kind === 3) {
      // 底面積 × 高 求體積
      var l = U.randInt(3, 10);
      var w = U.randInt(3, 8);
      var h = U.randInt(4, 12);
      var base = l * w;
      var v = base * h;
      return numQ(
        (D ? D.cuboidSvg(l, w, h, { onlyHeight: true }) : '') + GH.word('一個長方體的底面積是 ' + base + ' 平方厘米，高 ' + h + ' 厘米，它的體積是多少立方厘米？'),
        v,
        guide('體積 = 底面積 × 高：' + base + ' × ' + h + ' = ?',
          'fill', v,
          '對了！',
          '體積 = ' + base + ' × ' + h + ' = ' + v + ' 立方厘米。'),
        '立方厘米'
      );
    }

    // 圓周（混合題加入圓）
    var r2v = U.randInt(3, 12);
    var c = r2(2 * 3.14 * r2v);
    return decQ(
      (D ? D.circleSvg({ r: r2v }) : '') + GH.lead('求圓周：（π 取 3.14）') + GH.expr('一個圓的半徑是 ' + r2v + ' 厘米，它的圓周是多少厘米？'),
      c,
      guide('圓周 = 2 × π × 半徑：2 × 3.14 × ' + r2v + ' = ?',
        'fill', c,
        '對了！',
        '圓周 = 2 × 3.14 × ' + r2v + ' = ' + c + ' 厘米。'),
      '厘米'
    );
  }

  // ---------- 專家 ----------
  function genExpert() {
    var kind = U.randInt(1, 4);

    if (kind === 1) {
      // L 形複合圖形（大數）
      var L = U.pick([12, 15, 18, 20]);
      var W = U.pick([10, 12, 14]);
      var a = U.pick([4, 5, 6]);
      var b = U.pick([3, 4, 5]);
      var areaL = L * W - a * b;
      return numQ(
        (D ? D.lShapeSvg(L, W, a, b) : '') + GH.word('一個 L 形圖形，長 ' + L + ' 厘米、闊 ' + W + ' 厘米（右上角缺去長 ' + a + ' 厘米、闊 ' + b + ' 厘米），它的面積是多少平方厘米？'),
        areaL,
        guide('先求外圍長方形面積：' + L + ' × ' + W + ' = ?',
          'fill', L * W,
          '對了！再減去缺口面積 ' + a + ' × ' + b + '。',
          '面積 = ' + L + ' × ' + W + ' − ' + a + ' × ' + b + ' = ' + areaL + ' 平方厘米。'),
        '平方厘米'
      );
    }

    if (kind === 2) {
      // 長方形＋半圓
      var r = U.pick([3, 4, 5]);
      var len = U.pick([8, 10, 12]);
      var wid = 2 * r;
      var half = r2(3.14 * r * r / 2);
      var area2 = r2(len * wid + half);
      return decQ(
        (D ? D.rectSvg(len, wid) : '') + GH.word('一個圖形由一個長方形（長 ' + len + ' 厘米、闊 ' + wid + ' 厘米）和一個半圓（半徑 ' + r + ' 厘米）組成，求這個圖形的面積是多少平方厘米？（π 取 3.14）'),
        area2,
        guide('先求長方形面積：' + len + ' × ' + wid + ' = ?',
          'fill', len * wid,
          '對了！再加半圓面積（圓面積的一半）。',
          '長方形面積 = ' + len + ' × ' + wid + ' = ' + (len * wid) + ' 平方厘米；半圓面積 = 3.14 × ' + r + ' × ' + r + ' ÷ 2 = ' + half + ' 平方厘米；合共 ' + area2 + ' 平方厘米。'),
        '平方厘米'
      );
    }

    if (kind === 3) {
      // 由周界求面積（倒轉問）
      if (U.randInt(0, 1) === 0) {
        var per = U.pick([28, 36, 44, 52, 60]);
        var side = per / 4;
        return numQ(
          (D ? D.squareSvg(side) : '') + GH.word('一個正方形的周界是 ' + per + ' 厘米，它的面積是多少平方厘米？'),
          side * side,
          guide('先求邊長：' + per + ' ÷ 4 = ?',
            'fill', side,
            '對了！再求面積。',
            '邊長 = ' + per + ' ÷ 4 = ' + side + ' 厘米；面積 = ' + side + ' × ' + side + ' = ' + (side * side) + ' 平方厘米。'),
          '平方厘米'
        );
      }
      var w3 = U.randInt(9, 16);
      var h3 = U.randInt(3, 8);
      var per3 = 2 * (w3 + h3);
      return numQ(
        (D ? D.rectSvg(w3, h3, { unknown: 'width' }) : '') + GH.word('一個長方形的周界是 ' + per3 + ' 厘米，長是 ' + w3 + ' 厘米，它的面積是多少平方厘米？'),
        w3 * h3,
        guide('先求長 + 闊：' + per3 + ' ÷ 2 = ?',
          'fill', per3 / 2,
          '對了！再減長 ' + w3 + ' 求闊。',
          '長 + 闊 = ' + per3 + ' ÷ 2 = ' + (per3 / 2) + ' 厘米；闊 = ' + (per3 / 2) + ' − ' + w3 + ' = ' + h3 + ' 厘米；面積 = ' + w3 + ' × ' + h3 + ' = ' + (w3 * h3) + ' 平方厘米。'),
        '平方厘米'
      );
    }

    // 跨課題：體積＋面積（由體積和底面積求高）
    var cases = [[240, 48, 5], [360, 60, 6], [420, 70, 6], [300, 50, 6], [480, 80, 6], [200, 40, 5]];
    var cs = U.pick(cases);
    return numQ(
      GH.word('一個長方體的體積是 ' + cs[0] + ' 立方厘米，底面積是 ' + cs[1] + ' 平方厘米，它的高是多少厘米？'),
      cs[2],
      guide('體積 = 底面積 × 高：' + cs[0] + ' ÷ ' + cs[1] + ' = ?',
        'fill', cs[2],
        '對了！',
        '高 = 體積 ÷ 底面積 = ' + cs[0] + ' ÷ ' + cs[1] + ' = ' + cs[2] + ' 厘米。'),
      '厘米'
    );
  }

  function generate(diff) {
    if (diff === 'easy') return genEasy();
    if (diff === 'hard') return genHard();
    if (diff === 'expert') return genExpert();
    return genNormal();
  }

  global.GenMixper = { generate: generate };
})(typeof window !== 'undefined' ? window : globalThis);
