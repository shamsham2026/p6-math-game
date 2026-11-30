/**
 * 對稱 (6S2)
 * 改編自香港小學數學科遊戲平台 gSymmetry（對稱軸數目表、倒轉問法）
 * 加上：鏡像辨認、補畫對稱圖形（以 SVG 方格圖呈現，選出正確的完成圖）
 * - 對稱軸數目：正方形 4、長方形 2、等邊三角形 3、正五邊形 5、正六邊形 6、
 *   菱形 2、半圓形 1、等腰梯形 1、圓形無限多條、平行四邊形沒有對稱軸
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

  function mcQ(prompt, choices, ans, g) {
    var ex = {};
    if (g) ex.guide = g;
    // labelHtml 選項沒有 .label，choiceQ 會把 answerHtml 寫成 undefined；
    // 先由正確選項取 labelHtml 作 answerHtml。
    choices.forEach(function (c) {
      if (String(c.value) === String(ans) && c.labelHtml) ex.answerHtml = c.labelHtml;
    });
    return GH.choiceQ('sym', prompt, ans, choices, ex);
  }

  // ---------- SVG 小工具 ----------

  /** 4×4 方格圖：cells 為 16 個 0/1（row-major），axis 為 'v' | 'h' | null。 */
  function gridSVG(cells, axis) {
    var s = 16;
    var out = '<svg width="68" height="68" viewBox="0 0 68 68" xmlns="http://www.w3.org/2000/svg">';
    out += '<rect x="1" y="1" width="66" height="66" fill="#ffffff" stroke="#cccccc"/>';
    for (var r = 0; r < 4; r++) {
      for (var c = 0; c < 4; c++) {
        if (cells[r * 4 + c]) {
          out += '<rect x="' + (2 + c * s) + '" y="' + (2 + r * s) + '" width="15" height="15" fill="#0e9594"/>';
        }
      }
    }
    for (var i = 1; i < 4; i++) {
      out += '<line x1="' + (2 + i * s) + '" y1="2" x2="' + (2 + i * s) + '" y2="66" stroke="#dddddd"/>';
      out += '<line x1="2" y1="' + (2 + i * s) + '" x2="66" y2="' + (2 + i * s) + '" stroke="#dddddd"/>';
    }
    if (axis === 'v') out += '<line x1="34" y1="0" x2="34" y2="68" stroke="#e4572e" stroke-width="2" stroke-dasharray="5 3"/>';
    if (axis === 'h') out += '<line x1="0" y1="34" x2="68" y2="34" stroke="#e4572e" stroke-width="2" stroke-dasharray="5 3"/>';
    out += '</svg>';
    return out;
  }

  /** 箭嘴 SVG：dir 為 'left' | 'right' | 'up' | 'down'。 */
  function arrowSVG(dir) {
    var pts = {
      right: '10,26 36,26 36,14 56,32 36,50 36,38 10,38',
      left: '54,26 28,26 28,14 8,32 28,50 28,38 54,38',
      up: '26,54 26,28 14,28 32,8 50,28 38,28 38,54',
      down: '26,10 26,36 14,36 32,56 50,36 38,36 38,10'
    };
    return '<svg width="64" height="64" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">' +
      '<polygon points="' + pts[dir] + '" fill="#0e9594"/></svg>';
  }

  /** 鏡像字母：左右倒轉 b↔d、p↔q（課本常見鏡像題）。 */
  var MIRROR_LETTERS = { b: 'd', d: 'b', p: 'q', q: 'p' };

  /** 鏡像題（箭嘴或字母）：v = 左右倒轉，h = 上下倒轉。 */
  function mirrorQ() {
    if (U.randInt(0, 1) === 0) {
      // 箭嘴：左右箭問左右倒轉，上下箭問上下倒轉
      var axis = U.randInt(0, 1) === 0 ? 'v' : 'h';
      var dir = axis === 'v' ? U.pick(['left', 'right']) : U.pick(['up', 'down']);
      var correctDir = { left: 'right', right: 'left', up: 'down', down: 'up' }[dir];
      var dirName = { left: '向左', right: '向右', up: '向上', down: '向下' }[dir];
      var axisName = axis === 'v' ? '左右倒轉' : '上下倒轉';
      return mcQ(
        GH.lead('鏡像：') + GH.expr('下圖是一個' + dirName + '的箭嘴，它的鏡像（' + axisName + '）應該是怎樣的？<br>' + arrowSVG(dir)),
        U.shuffle([
          { value: 'right', labelHtml: arrowSVG('right') },
          { value: 'left', labelHtml: arrowSVG('left') },
          { value: 'up', labelHtml: arrowSVG('up') },
          { value: 'down', labelHtml: arrowSVG('down') }
        ]),
        correctDir,
        guide('鏡像即是倒轉：箭嘴會指向邊？',
          'mc', 'flip',
          '想像照鏡。',
          axisName + '後，箭嘴由' + dirName + '變成向' + ({ right: '右', left: '左', up: '上', down: '下' })[correctDir] + '。',
          [
            { value: 'flip', label: '倒轉' },
            { value: 'same', label: '不變' }
          ])
      );
    }
    // 字母鏡像
    var letter = U.pick(['b', 'd', 'p', 'q']);
    var correctLetter = MIRROR_LETTERS[letter];
    var opts = U.shuffle(['b', 'd', 'p', 'q']).map(function (l) {
      return { value: l, label: l };
    });
    return mcQ(
      GH.lead('鏡像：') + GH.expr('英文字母 ' + letter + ' 放在鏡前（鏡在右邊），鏡中的影像是甚麼字母？'),
      opts,
      correctLetter,
      guide('鏡像即是左右倒轉：字母會變成點？',
        'mc', 'flip',
        '想像照鏡：左邊同右邊調轉。',
        '字母 ' + letter + ' 左右倒轉後，鏡中見到的是 ' + correctLetter + '。',
        [
          { value: 'flip', label: '左右倒轉' },
          { value: 'same', label: '不變' }
        ])
    );
  }

  var AXIS_TABLE = [
    ['正方形', 4], ['長方形', 2], ['等邊三角形', 3], ['半圓形', 1],
    ['正五邊形', 5], ['正六邊形', 6], ['菱形', 2], ['等腰梯形', 1]
  ];

  function axisChoices(correct) {
    // correct 為數字（條數）或 'inf'（無限）或 0（沒有）
    var opts = [];
    var labelFor = function (v) {
      if (v === 'inf') return '無限多條';
      if (v === 0) return '沒有對稱軸';
      return v + ' 條';
    };
    var vals = [correct];
    var pool = [0, 1, 2, 3, 4, 5, 6, 'inf'];
    U.shuffle(pool).forEach(function (v) {
      if (vals.length < 4 && vals.indexOf(v) === -1) vals.push(v);
    });
    vals.forEach(function (v) {
      opts.push({ value: String(v), label: labelFor(v) });
    });
    return U.shuffle(opts);
  }

  /** 產生左半邊圖案（cols 0-1 有 3-4 格），保證：左右不對稱、上下不對稱。 */
  function makeLeftPattern() {
    for (var t = 0; t < 60; t++) {
      var cells = [];
      for (var i = 0; i < 16; i++) cells.push(0);
      var filled = 0;
      var target = U.randInt(3, 4);
      while (filled < target) {
        var r = U.randInt(0, 3), c = U.randInt(0, 1);
        if (!cells[r * 4 + c]) { cells[r * 4 + c] = 1; filled++; }
      }
      // 左右不對稱：至少有一行 c0 ≠ c1
      var asymV = false, asymH = false;
      for (var rr = 0; rr < 4; rr++) {
        if (cells[rr * 4] !== cells[rr * 4 + 1]) asymV = true;
        if (cells[rr * 4] !== cells[(3 - rr) * 4] || cells[rr * 4 + 1] !== cells[(3 - rr) * 4 + 1]) asymH = true;
      }
      if (asymV && asymH) return cells;
    }
    return [1, 0, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0];
  }

  function mirrorV(cells) {
    // 左右鏡像：(r,0)↔(r,3)，(r,1)↔(r,2)
    var out = cells.slice();
    for (var r = 0; r < 4; r++) {
      out[r * 4 + 2] = cells[r * 4 + 1];
      out[r * 4 + 3] = cells[r * 4];
    }
    return out;
  }

  function mirrorH(cells) {
    // 上下鏡像：(r,c)↔(3-r,c)
    var out = cells.slice();
    for (var r = 0; r < 4; r++) {
      for (var c = 0; c < 4; c++) out[(3 - r) * 4 + c] = cells[r * 4 + c];
    }
    return out;
  }

  function copyRight(cells) {
    // 照抄左半邊到右半邊（不鏡像）
    var out = cells.slice();
    for (var r = 0; r < 4; r++) {
      out[r * 4 + 2] = cells[r * 4];
      out[r * 4 + 3] = cells[r * 4 + 1];
    }
    return out;
  }

  function completionQuestion(axis) {
    var left = makeLeftPattern();
    var correct, promptCells;
    if (axis === 'v') {
      correct = mirrorV(left);
      promptCells = left.slice(); // 右半邊留空
    } else {
      // 上半邊（rows 0-1）給定，下半邊留空；用 makeLeftPattern 的上半部
      var top = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      for (var i = 0; i < 8; i++) top[i] = left[i];
      promptCells = top;
      correct = mirrorH(top);
    }
    // 干擾選項：照抄、錯一格、沿另一條軸翻轉
    var copy = axis === 'v' ? copyRight(left) : (function () {
      var o = promptCells.slice();
      for (var r = 0; r < 2; r++) for (var c = 0; c < 4; c++) o[(3 - r) * 4 + c] = promptCells[r * 4 + c];
      return o;
    })();
    var wrong = correct.slice();
    var rightCells = [];
    for (var k = 0; k < 16; k++) if (correct[k] && (axis === 'v' ? k % 4 >= 2 : Math.floor(k / 4) >= 2)) rightCells.push(k);
    if (rightCells.length) {
      var flip = U.pick(rightCells);
      wrong[flip] = 0;
    } else {
      wrong[axis === 'v' ? 2 : 8] = 1;
    }
    var alt = axis === 'v' ? mirrorH(left) : mirrorV(promptCells);
    // 確保四個選項互不相同
    var seen = {};
    var uniq = [];
    [correct, copy, wrong, alt].forEach(function (g) {
      var key = g.join('');
      if (!seen[key]) { seen[key] = 1; uniq.push(g); }
    });
    while (uniq.length < 4) {
      var extra = correct.slice();
      var idx = U.randInt(0, 15);
      extra[idx] = extra[idx] ? 0 : 1;
      var key2 = extra.join('');
      if (!seen[key2]) { seen[key2] = 1; uniq.push(extra); }
    }
    var labels = ['A', 'B', 'C', 'D'];
    var choices = uniq.map(function (g, i) {
      return { value: labels[i], labelHtml: gridSVG(g, axis) };
    });
    var correctLabel = labels[uniq.indexOf(correct)];
    var axisName = axis === 'v' ? '直線（紅色虛線）' : '橫線（紅色虛線）';
    return mcQ(
      GH.lead('補畫對稱圖形：') + GH.expr('下圖左邊（上邊）已有圖案，紅色虛線是對稱軸。以下哪個是沿' + axisName + '摺合後，兩邊完全重合的完整圖形？<br>' + gridSVG(promptCells, axis)),
      U.shuffle(choices),
      correctLabel,
      guide('對稱即是鏡像：左邊有的格，右邊對應位置都要有。',
        'mc', 'mirror',
        '逐格對照：對稱軸兩邊的格要對稱。',
        '沿對稱軸摺合，兩邊完全重合，先至係對稱圖形。',
        [
          { value: 'mirror', label: '鏡像對照' },
          { value: 'copy', label: '照抄' }
        ])
    );
  }

  // ---------- 簡易 ----------
  function genEasy() {
    var kind = U.randInt(1, 3);

    if (kind === 1) {
      // 數對稱軸（常見圖形）
      var entry = U.pick(AXIS_TABLE.slice(0, 4).concat([['菱形', 2], ['等腰梯形', 1]]));
      return mcQ(
        GH.lead('數對稱軸：') + GH.expr('下圖的' + entry[0] + '有多少條對稱軸？'),
        axisChoices(entry[1]),
        String(entry[1]),
        guide('沿對稱軸摺合，兩邊要完全重合：' + entry[0] + '可以怎樣摺？',
          'mc', 'fold',
          '試下想像摺紙。',
          entry[0] + '有 ' + entry[1] + ' 條對稱軸，沿對稱軸摺合，兩邊完全重合。',
          [
            { value: 'fold', label: '想像摺紙' },
            { value: 'guess', label: '憑感覺' }
          ])
      );
    }

    if (kind === 2) {
      // 倒轉問：以下哪個圖形有 N 條對稱軸？（N = 1/2/3/4）
      var n = U.pick([1, 2, 3, 4]);
      var byN = { 1: ['半圓形', '等腰梯形'], 2: ['長方形', '菱形'], 3: ['等邊三角形'], 4: ['正方形'] };
      var correct = U.pick(byN[n]);
      var others = U.shuffle(['正方形', '長方形', '等邊三角形', '半圓形', '菱形', '等腰梯形'].filter(function (x) { return byN[n].indexOf(x) === -1; })).slice(0, 3);
      var choices = [{ value: correct, label: correct }];
      others.forEach(function (e) { choices.push({ value: e, label: e }); });
      return mcQ(
        GH.lead('數對稱軸：') + GH.expr('以下哪個圖形有 ' + n + ' 條對稱軸？'),
        U.shuffle(choices),
        correct,
        guide('逐個圖形想一想：可以沿邊條線摺合，令兩邊完全重合？',
          'mc', 'fold',
          '試下想像摺紙。',
          correct + '有 ' + n + ' 條對稱軸。',
          [
            { value: 'fold', label: '想像摺紙' },
            { value: 'guess', label: '憑感覺' }
          ])
      );
    }

    // 鏡像（箭嘴／字母）
    return mirrorQ();
  }

  // ---------- 普通 ----------
  function genNormal() {
    var kind = U.randInt(1, 5);

    if (kind === 1) {
      // 數對稱軸（全部八種圖形）
      var entry = U.pick(AXIS_TABLE);
      return mcQ(
        GH.lead('數對稱軸：') + GH.expr('下圖的' + entry[0] + '有多少條對稱軸？'),
        axisChoices(entry[1]),
        String(entry[1]),
        guide('正多邊形的對稱軸數目等於邊數：' + entry[0] + '有幾多條邊？',
          'fill', entry[1],
          '對了！',
          entry[0] + '有 ' + entry[1] + ' 條對稱軸。')
      );
    }

    if (kind === 2) {
      // 圓形：無限多條（直接問／倒轉問）
      if (U.randInt(0, 1) === 0) {
        return mcQ(
          GH.lead('數對稱軸：') + GH.expr('下圖的圓形有多少條對稱軸？'),
          axisChoices('inf'),
          'inf',
          guide('圓形的任何一條直徑都可以做對稱軸：有幾多條直徑？',
            'mc', 'inf',
            '直徑可以轉去任何方向。',
            '圓形的任何一條直徑都是對稱軸，所以有無限多條。',
            [
              { value: 'inf', label: '無限多條' },
              { value: 'one', label: '只有一條' }
            ])
        );
      }
      var others = U.shuffle(['正方形', '長方形', '等邊三角形', '正五邊形']).slice(0, 3);
      var choices = [{ value: '圓形', label: '圓形' }];
      others.forEach(function (n) { choices.push({ value: n, label: n }); });
      return mcQ(
        GH.lead('數對稱軸：') + GH.expr('以下哪個圖形有無限多條對稱軸？'),
        U.shuffle(choices),
        '圓形',
        guide('邊個圖形無論點轉，直徑都可以做對稱軸？',
          'mc', 'inf',
          '想一想圓形的直徑。',
          '圓形的任何一條直徑都是對稱軸，所以有無限多條。',
          [
            { value: 'inf', label: '無限多條' },
            { value: 'one', label: '只有一條' }
          ])
      );
    }

    if (kind === 3) {
      // 倒轉問：以下哪個圖形有 5 / 6 條對稱軸？
      var n = U.pick([5, 6]);
      var correct = n === 5 ? '正五邊形' : '正六邊形';
      var others = U.shuffle(['正方形', '長方形', '等邊三角形', '菱形', '等腰梯形', '正五邊形', '正六邊形'].filter(function (x) { return x !== correct; })).slice(0, 3);
      var choices = [{ value: correct, label: correct }];
      others.forEach(function (e) { choices.push({ value: e, label: e }); });
      return mcQ(
        GH.lead('數對稱軸：') + GH.expr('以下哪個圖形有 ' + n + ' 條對稱軸？'),
        U.shuffle(choices),
        correct,
        guide('正多邊形的對稱軸數目等於邊數：邊個圖形有 ' + n + ' 條邊？',
          'fill', n,
          '對了！',
          correct + '有 ' + n + ' 條邊，所以有 ' + n + ' 條對稱軸。')
      );
    }

    // 鏡像（箭嘴／字母）
    return mirrorQ();
  }

  // ---------- 挑戰 ----------
  function genHard() {
    var kind = U.randInt(1, 3);

    if (kind === 1) {
      // 補畫對稱圖形（直線對稱軸）
      return completionQuestion('v');
    }

    if (kind === 2) {
      // 補畫對稱圖形（橫線對稱軸）
      return completionQuestion('h');
    }

    // 沒有對稱軸的圖形
    var others = U.shuffle(['正方形', '長方形', '等邊三角形', '正五邊形']).slice(0, 3);
    var choices = [{ value: '平行四邊形', label: '平行四邊形' }];
    others.forEach(function (n) { choices.push({ value: n, label: n }); });
    return mcQ(
      GH.lead('辨認對稱圖形：') + GH.expr('以下哪個圖形沒有對稱軸？'),
      U.shuffle(choices),
      '平行四邊形',
      guide('一般的平行四邊形（非長方形、非菱形）怎樣摺都不能令兩邊完全重合。',
        'mc', 'none',
        '逐個想像摺一摺。',
        '一般的平行四邊形沒有對稱軸；正方形、長方形、等邊三角形都有對稱軸。',
        [
          { value: 'none', label: '沒有對稱軸' },
          { value: 'some', label: '有對稱軸' }
        ])
    );
  }

  function generate(diff) {
    if (diff === 'easy') return genEasy();
    if (diff === 'hard') return genHard();
    return genNormal();
  }

  global.GenSym = { generate: generate };
})(typeof window !== 'undefined' ? window : globalThis);
