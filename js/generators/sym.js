/**
 * 對稱 (6S2)
 * 隨機生題：圖形、數字、題型全部隨機，不是固定幾條題目。
 * - 52 個圖形：多邊形（正方形到正八邊形、菱形、梯形、半圓、圓、扇形、橢圓、五角星、箭嘴）、
 *   英文字母（A–Y）、數字（0、3、8）、中文字（日、田、口、目、王、中、山、出、品、晶、回、呂、申、甲、由）
 * - 題型隨機：數對稱軸（有圖）、倒轉問、判斷對錯、填充、辨認無對稱軸圖形、
 *   鏡像（箭嘴／字母）、補畫對稱圖形、辨認對稱圖形（方格圖）
 * - 「下圖」一定有圖：每個圖形都是 SVG 畫出來，不再得個名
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

  /** 正多邊形頂點（96×96 框，中心 48,48）。 */
  function poly(n, r, rotDeg) {
    var pts = [];
    for (var i = 0; i < n; i++) {
      var a = (rotDeg + i * 360 / n) * Math.PI / 180;
      pts.push((48 + r * Math.cos(a)).toFixed(1) + ',' + (48 + r * Math.sin(a)).toFixed(1));
    }
    return '<polygon points="' + pts.join(' ') + '" fill="#0e9594"/>';
  }

  /** 五角星。 */
  function star(rO, rI, rotDeg) {
    var pts = [];
    for (var i = 0; i < 10; i++) {
      var r = i % 2 === 0 ? rO : rI;
      var a = (rotDeg + i * 36) * Math.PI / 180;
      pts.push((48 + r * Math.cos(a)).toFixed(1) + ',' + (48 + r * Math.sin(a)).toFixed(1));
    }
    return '<polygon points="' + pts.join(' ') + '" fill="#0e9594"/>';
  }

  /** 字母／數字／中文字（直接畫個字出來）。 */
  function textShape(ch, size) {
    size = size || 52;
    return '<text x="48" y="' + (48 + size * 0.36).toFixed(0) + '" font-size="' + size + '" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="bold" fill="#0e9594">' + ch + '</text>';
  }

  function shapeSVG(inner) {
    return '<svg width="96" height="96" viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>';
  }

  // ---------- 圖形池：{ n: 名, a: 對稱軸數目（'inf' = 無限多條）, s: SVG 內容 } ----------
  // 軸數按小學課本標準：正多邊形軸數 = 邊數；字母／數字／中文字用常見印刷體。

  function shape(n, a, s) { return { n: n, a: a, s: s }; }

  var SHAPES = [
    // 幾何圖形
    shape('正方形', 4, '<rect x="22" y="22" width="52" height="52" fill="#0e9594"/>'),
    shape('長方形', 2, '<rect x="14" y="30" width="68" height="36" fill="#0e9594"/>'),
    shape('等邊三角形', 3, poly(3, 32, -90)),
    shape('等腰三角形', 1, '<polygon points="48,22 74,70 22,70" fill="#0e9594"/>'),
    shape('不等邊三角形', 0, '<polygon points="24,68 72,68 58,28" fill="#0e9594"/>'),
    shape('正五邊形', 5, poly(5, 30, -90)),
    shape('正六邊形', 6, poly(6, 30, 0)),
    shape('正八邊形', 8, poly(8, 30, 22.5)),
    shape('菱形', 2, '<polygon points="48,20 76,48 48,76 20,48" fill="#0e9594"/>'),
    shape('平行四邊形', 0, '<polygon points="30,68 66,68 74,28 38,28" fill="#0e9594"/>'),
    shape('等腰梯形', 1, '<polygon points="26,68 70,68 60,30 36,30" fill="#0e9594"/>'),
    shape('直角梯形', 0, '<polygon points="26,68 70,68 70,30 48,30" fill="#0e9594"/>'),
    shape('半圓形', 1, '<path d="M 22,66 A 26,26 0 0 1 74,66 Z" fill="#0e9594"/>'),
    shape('圓形', 'inf', '<circle cx="48" cy="48" r="28" fill="#0e9594"/>'),
    shape('扇形', 1, '<path d="M 48,48 L 48,20 A 28,28 0 0 1 76,48 Z" fill="#0e9594"/>'),
    shape('橢圓形', 2, '<ellipse cx="48" cy="48" rx="32" ry="20" fill="#0e9594"/>'),
    shape('五角星', 5, star(30, 12, -90)),
    shape('箭嘴', 1, '<polygon points="18,40 56,40 56,26 84,48 56,70 56,56 18,56" fill="#0e9594"/>'),
    // 英文字母
    shape('A', 1, textShape('A')), shape('B', 1, textShape('B')), shape('C', 1, textShape('C')),
    shape('D', 1, textShape('D')), shape('E', 1, textShape('E')), shape('H', 2, textShape('H')),
    shape('I', 2, textShape('I')), shape('K', 1, textShape('K')), shape('M', 1, textShape('M')),
    shape('O', 2, textShape('O')), shape('T', 1, textShape('T')), shape('U', 1, textShape('U')),
    shape('V', 1, textShape('V')), shape('W', 1, textShape('W')), shape('X', 2, textShape('X')),
    shape('Y', 1, textShape('Y')),
    // 數字
    shape('0', 2, textShape('0')), shape('3', 1, textShape('3')), shape('8', 2, textShape('8')),
    // 中文字
    shape('日', 2, textShape('日', 56)), shape('田', 4, textShape('田', 56)), shape('口', 4, textShape('口', 56)),
    shape('目', 2, textShape('目', 56)), shape('王', 1, textShape('王', 56)), shape('中', 1, textShape('中', 56)),
    shape('山', 1, textShape('山', 56)), shape('出', 2, textShape('出', 56)), shape('品', 1, textShape('品', 56)),
    shape('晶', 1, textShape('晶', 56)), shape('回', 4, textShape('回', 56)), shape('呂', 2, textShape('呂', 56)),
    shape('申', 1, textShape('申', 56)), shape('甲', 1, textShape('甲', 56)), shape('由', 1, textShape('由', 56))
  ];

  // 按軸數分組（key 用字串：'0'、'1' … '8'、'inf'）
  var byAxes = {};
  SHAPES.forEach(function (d) {
    var k = String(d.a);
    if (!byAxes[k]) byAxes[k] = [];
    byAxes[k].push(d);
  });

  // 簡易池：軸數 0–4（不出 5、6、8 條同無限多條）
  var EASY_POOL = SHAPES.filter(function (d) { return d.a !== 'inf' && d.a <= 4; });
  var ALL_AXES = [0, 1, 2, 3, 4, 5, 6, 8, 'inf'];

  function axesSentence(def) {
    if (def.a === 'inf') return def.n + '有無限多條對稱軸，任何一條直徑都是對稱軸。';
    if (def.a === 0) return def.n + '沒有對稱軸，怎樣摺都不能令兩邊完全重合。';
    return def.n + '有 ' + def.a + ' 條對稱軸，沿對稱軸摺合，兩邊完全重合。';
  }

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
      // 左右不對稱：至少有一走 c0 ≠ c1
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
        '沿對稱軸摺合，兩邊完全重合，先至是對稱圖形。',
        [
          { value: 'mirror', label: '鏡像對照' },
          { value: 'copy', label: '照抄' }
        ])
    );
  }

  // ---------- 新題型 ----------

  /** 數對稱軸（有圖）：隨機抽一個圖形，看圖數軸。 */
  function directCountQ(pool) {
    var def = U.pick(pool);
    return mcQ(
      GH.lead('數對稱軸：') + GH.expr('下圖有多少條對稱軸？<br>' + shapeSVG(def.s)),
      axisChoices(def.a),
      String(def.a),
      guide('沿對稱軸摺合，兩邊要完全重合。',
        'mc', 'fold',
        '試一試想像摺紙：這一個圖形可以沿邊條線摺？',
        axesSentence(def),
        [
          { value: 'fold', label: '想像摺紙' },
          { value: 'guess', label: '憑感覺' }
        ])
    );
  }

  /** 倒轉問：以下哪個圖形有 N 條對稱軸？（正確答案隨機） */
  function reverseQ(axesList) {
    var n = U.pick(axesList);
    var correct = U.pick(byAxes[String(n)]);
    var others = U.shuffle(SHAPES.filter(function (d) { return String(d.a) !== String(n); })).slice(0, 3);
    var choices = [{ value: correct.n, label: correct.n }];
    others.forEach(function (d) { choices.push({ value: d.n, label: d.n }); });
    var nText = n === 'inf' ? '無限多條' : n + ' 條';
    return mcQ(
      GH.lead('數對稱軸：') + GH.expr('以下哪個圖形有' + nText + '對稱軸？'),
      U.shuffle(choices),
      correct.n,
      guide('逐個圖形想一想：可以沿邊條線摺合，令兩邊完全重合？',
        'mc', 'fold',
        '正多邊形的對稱軸數目等於邊數；字母同中文字都要逐個想。',
        axesSentence(correct),
        [
          { value: 'fold', label: '想像摺紙' },
          { value: 'guess', label: '憑感覺' }
        ])
    );
  }

  /** 判斷對錯：隨機抽圖形，說一個軸數（一半啱、一半錯），判斷對定錯。 */
  function tfCountQ(pool) {
    var def = U.pick(pool);
    var claim, isTrue;
    if (U.randInt(0, 1) === 0) {
      claim = def.a;
      isTrue = true;
    } else {
      var opts = ALL_AXES.filter(function (v) { return String(v) !== String(def.a); });
      claim = U.pick(opts);
      isTrue = false;
    }
    var claimText = claim === 'inf' ? '無限多條' : claim === 0 ? '沒有' : claim + ' 條';
    return GH.tfQ('sym',
      GH.lead('判斷：') + GH.expr(shapeSVG(def.s) + '<br>上圖有' + claimText + '對稱軸，對定錯？'),
      isTrue,
      {
        guide: guide(
          '數一數這一個圖形可以沿多少條線摺合，令兩邊完全重合。',
          'mc', isTrue ? 'true' : 'false',
          '逐條線想一想。',
          axesSentence(def),
          [
            { value: 'true', label: '啱' },
            { value: 'false', label: '不正確' }
          ])
      });
  }

  /** 以下哪個圖形沒有對稱軸？（正確答案隨機：平行四邊形／直角梯形／不等邊三角形） */
  function noAxisQ() {
    var correct = U.pick(byAxes['0']);
    var others = U.shuffle(SHAPES.filter(function (d) { return d.a !== 0 && d.a !== 'inf'; })).slice(0, 3);
    var choices = [{ value: correct.n, label: correct.n }];
    others.forEach(function (d) { choices.push({ value: d.n, label: d.n }); });
    return mcQ(
      GH.lead('辨認對稱圖形：') + GH.expr('以下哪個圖形沒有對稱軸？'),
      U.shuffle(choices),
      correct.n,
      guide('這三種圖形怎樣摺都不能令兩邊完全重合。',
        'mc', 'none',
        '逐個想像摺一摺。',
        axesSentence(correct) + '其他三個都有對稱軸。',
        [
          { value: 'none', label: '沒有對稱軸' },
          { value: 'some', label: '有對稱軸' }
        ])
    );
  }

  /** 隨機出一個 4×4 格，檢查是咪對稱圖形（沿直線或橫線對稱）。 */
  function isSymmetricGrid(cells) {
    return cells.join('') === mirrorV(cells).join('') || cells.join('') === mirrorH(cells).join('');
  }

  function randomGrid(n) {
    var cells = [];
    for (var i = 0; i < 16; i++) cells.push(0);
    var filled = 0;
    while (filled < n) {
      var idx = U.randInt(0, 15);
      if (!cells[idx]) { cells[idx] = 1; filled++; }
    }
    return cells;
  }

  /** 辨認對稱圖形：四個方格圖，只有一個是對稱圖形（圖案隨機）。 */
  function symGridQ() {
    var axis = U.pick(['v', 'h']);
    var left = makeLeftPattern();
    var correct = axis === 'v' ? mirrorV(left) : mirrorH(left);
    var grids = [correct];
    var seen = {};
    seen[correct.join('')] = 1;
    var guard = 0;
    while (grids.length < 4 && guard < 80) {
      guard++;
      var g = randomGrid(U.randInt(3, 5));
      var k = g.join('');
      if (seen[k] || isSymmetricGrid(g)) continue;
      seen[k] = 1;
      grids.push(g);
    }
    // 後備：將正確圖改一格，打破對稱
    while (grids.length < 4) {
      var g2 = correct.slice();
      var idx = U.randInt(0, 15);
      g2[idx] = g2[idx] ? 0 : 1;
      var k2 = g2.join('');
      if (!seen[k2] && !isSymmetricGrid(g2)) { seen[k2] = 1; grids.push(g2); }
    }
    var labels = ['A', 'B', 'C', 'D'];
    var choices = grids.map(function (g, i) {
      return { value: labels[i], labelHtml: gridSVG(g, null) };
    });
    var correctLabel = labels[grids.indexOf(correct)];
    // 題目 key 用 promptHtml 計：四格圖本身在選項入面，不在題目度；
    // 加個隱形標記（正確圖的格仔 pattern），等不同圖案的題目不會被當成同一題。
    var gridTag = '<!--sym:' + correct.join('') + '-->';
    return mcQ(
      GH.lead('辨認對稱圖形：') + GH.expr('以下哪個圖形是對稱圖形？' + gridTag),
      U.shuffle(choices),
      correctLabel,
      guide('對稱圖形沿對稱軸摺合，兩邊完全重合。',
        'mc', 'fold',
        '逐個圖想像摺一摺：哪一個摺完兩邊啱啱重合？',
        '只有那一個圖形沿對稱軸摺合，兩邊先至完全重合。',
        [
          { value: 'fold', label: '想像摺紙' },
          { value: 'guess', label: '憑感覺' }
        ])
    );
  }

  /** 填充：看圖填軸數（只出有限軸數的圖形）。 */
  function fillCountQ(pool) {
    var finite = pool.filter(function (d) { return d.a !== 'inf'; });
    var def = U.pick(finite);
    return GH.fillQ('sym',
      GH.lead('數對稱軸：') + GH.expr(shapeSVG(def.s) + '<br>下圖有 ___ 條對稱軸。'),
      def.a,
      {
        guide: guide('沿對稱軸摺合，兩邊要完全重合：這一個圖形可以怎樣摺？',
          'fill', def.a,
          '對了！',
          axesSentence(def))
      });
  }

  /** 圓形：無限多條（直接問／倒轉問）。 */
  function circleQ() {
    if (U.randInt(0, 1) === 0) {
      return mcQ(
        GH.lead('數對稱軸：') + GH.expr('下圖的圓形有多少條對稱軸？<br>' + shapeSVG('<circle cx="48" cy="48" r="28" fill="#0e9594"/>')),
        axisChoices('inf'),
        'inf',
        guide('圓形的任何一條直徑都可以做對稱軸：有多少條直徑？',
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
      guide('哪一個圖形無論點轉，直徑都可以做對稱軸？',
        'mc', 'inf',
        '想一想圓形的直徑。',
        '圓形的任何一條直徑都是對稱軸，所以有無限多條。',
        [
          { value: 'inf', label: '無限多條' },
          { value: 'one', label: '只有一條' }
        ])
    );
  }

  // ---------- 簡易 ----------
  function genEasy() {
    var kind = U.randInt(1, 4);
    if (kind === 1) return directCountQ(EASY_POOL);
    if (kind === 2) return reverseQ([1, 2, 3, 4]);
    if (kind === 3) return tfCountQ(EASY_POOL);
    // 鏡像（箭嘴／字母）
    return mirrorQ();
  }

  // ---------- 普通 ----------
  function genNormal() {
    var kind = U.randInt(1, 6);
    if (kind === 1) return directCountQ(SHAPES);
    if (kind === 2) return reverseQ([1, 2, 3, 4, 5, 6, 8, 'inf']);
    if (kind === 3) return noAxisQ();
    if (kind === 4) return symGridQ();
    if (kind === 5) return mirrorQ();
    // 圓形：無限多條
    return circleQ();
  }

  // ---------- 挑戰 ----------
  function genHard() {
    var kind = U.randInt(1, 4);
    if (kind === 1) {
      // 補畫對稱圖形（直線對稱軸）
      return completionQuestion('v');
    }
    if (kind === 2) {
      // 補畫對稱圖形（橫線對稱軸）
      return completionQuestion('h');
    }
    if (kind === 3) {
      // 辨認對稱圖形（方格圖）
      return symGridQ();
    }
    // 填充：看圖填軸數
    return fillCountQ(SHAPES);
  }

  // ---------- 專家 ----------
  function genExpert() {
    var kind = U.randInt(1, 3);

    if (kind === 1) {
      // 對稱＋面積：一半面積求全圖面積
      var half = U.pick([12, 18, 24, 30, 36, 45, 60, 75]);
      return GH.fillQ('sym',
        GH.lead('對稱＋面積：') + GH.expr('下圖是一個對稱圖形沿對稱軸摺合後的一半，面積是 ' + half + ' 平方厘米。整個圖形的面積是多少平方厘米？<br>' + shapeSVG('<path d="M 22,66 A 26,26 0 0 1 74,66 Z" fill="#0e9594"/>')),
        half * 2,
        {
          guide: guide('對稱圖形的兩邊面積相等：一半是 ' + half + '，全圖是多少？',
            'fill', half * 2,
            '對了！全圖是兩倍。',
            '沿對稱軸摺合，兩邊完全重合，面積相等；全圖面積 = ' + half + ' × 2 = ' + (half * 2) + ' 平方厘米。')
        });
    }

    if (kind === 2) {
      // 複合圖形軸數：兩個圖形拼埋一起
      var comp = U.pick([
        { name: '屋仔形（正方形上面放一個等邊三角形）', axes: 1, svgs: '<rect x="22" y="22" width="52" height="52" fill="#0e9594"/>' },
        { name: '同心圓形和正方形（圓形在正方形入面）', axes: 4, svgs: '<circle cx="48" cy="48" r="28" fill="#0e9594"/>' },
        { name: '長方形上面放一個半圓形', axes: 1, svgs: '<path d="M 22,66 A 26,26 0 0 1 74,66 Z" fill="#0e9594"/>' },
        { name: '同心正六邊形和圓形', axes: 6, svgs: poly(6, 30, 0) },
        { name: '兩個相同正方形左右並排', axes: 2, svgs: '<rect x="22" y="22" width="52" height="52" fill="#0e9594"/>' }
      ]);
      return mcQ(
        GH.lead('複合圖形：') + GH.expr('下圖是一個' + comp.name + '，它有多少條對稱軸？<br>' + shapeSVG(comp.svgs)),
        axisChoices(comp.axes),
        String(comp.axes),
        guide('複合圖形的對稱軸，要同時令兩個部分都重合。',
          'mc', 'fold',
          '試一試想像摺紙：邊條線摺完，兩個圖形都啱啱重合？',
          comp.name + '有 ' + comp.axes + ' 條對稱軸。',
          [
            { value: 'fold', label: '想像摺紙' },
            { value: 'guess', label: '憑感覺' }
          ])
      );
    }

    // 鏡像＋軸數混合：照鏡後軸數不變
    var def = U.pick(SHAPES.filter(function (d) { return d.a !== 'inf' && d.a > 0; }));
    return mcQ(
      GH.lead('鏡像＋對稱軸：') + GH.expr('下圖有 ' + def.a + ' 條對稱軸。把它放在鏡前，鏡中的影像有多少條對稱軸？<br>' + shapeSVG(def.s)),
      axisChoices(def.a),
      String(def.a),
      guide('鏡像只是左右倒轉，圖形的形狀不變：軸數會變嗎？',
        'mc', 'same',
        '照鏡不會改變圖形本身。',
        '鏡像只是左右倒轉，圖形本身不變，所以鏡中影像同樣有 ' + def.a + ' 條對稱軸。',
        [
          { value: 'same', label: '不變' },
          { value: 'change', label: '會改變' }
        ])
    );
  }

  function generate(diff) {
    if (diff === 'easy') return genEasy();
    if (diff === 'hard') return genHard();
    if (diff === 'expert') return genExpert();
    return genNormal();
  }

  global.GenSym = { generate: generate };
})(typeof window !== 'undefined' ? window : globalThis);
