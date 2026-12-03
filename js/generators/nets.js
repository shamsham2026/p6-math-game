/**
 * 紙樣 (6S2)
 * 全新編寫：香港小學數學科遊戲平台沒有紙樣題型
 * - 正方體展開圖（11 種紙樣）：1-4-1 型、2-3-1 型、2-2-2 型、3-3 型
 * - 辨認：哪個是／不是正方體的展開圖（紙樣隨機轉向，似小三三角形轉動，
 *   轉向不同即不同題，保證一局不重複）
 * - 補畫：五格紙樣缺一格，在哪個位置加一個正方形才可摺成正方體（文字選項；
 *   每個底圖只有一個正確加格位置，其餘選項均指向空格且確實摺唔成）
 * - 展開圖面數：正方體 6 個正方形、長方體 6 個長方形、三角柱 5 個圖形
 * - 紙樣以 SVG 格仔圖顯示（實格黃色、空格虛線框），題目同選項都係真圖
 * - 選項值 = 紙樣編號 + 格仔簽名（同一款式轉向不同，值都唔同）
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

  function mcQ(prompt, choices, ans, g) {
    var ex = {};
    if (g) ex.guide = g;
    // labelHtml 選項沒有 .label，choiceQ 會把 answerHtml 寫成 undefined；
    // 先由正確選項取 labelHtml 作 answerHtml。
    choices.forEach(function (c) {
      if (String(c.value) === String(ans) && c.labelHtml) ex.answerHtml = c.labelHtml;
    });
    return GH.choiceQ('nets', prompt, ans, choices, ex);
  }

  /** Render a net grid ('#' = square, '.' = empty) as a real SVG diagram. */
  function netHtml(rows) {
    if (D) return D.netSvg(rows);
    var w = 0;
    rows.forEach(function (r) { if (r.length > w) w = r.length; });
    var lines = rows.map(function (r) {
      var padded = r;
      while (padded.length < w) padded += '.';
      return padded.split('').map(function (ch) { return ch === '#' ? '■' : '□'; }).join(' ');
    });
    return '<span style="font-family:monospace;font-size:19px;line-height:1.6;display:inline-block;text-align:left">' + lines.join('<br>') + '</span>';
  }

  // ---------- 紙樣轉向（同一款式轉向不同，學生見到唔同圖，即唔同題） ----------

  function rotate90(rows) {
    var h = rows.length, w = 0;
    rows.forEach(function (r) { if (r.length > w) w = r.length; });
    var out = [];
    for (var c = 0; c < w; c++) {
      var line = '';
      for (var r = h - 1; r >= 0; r--) line += (rows[r][c] || '.');
      out.push(line);
    }
    return out;
  }

  function flipH(rows) {
    return rows.map(function (r) { return r.split('').reverse().join(''); });
  }

  /** Random orientation variant of a net; sig is the grid signature. */
  function variantOf(net) {
    var rows = net.rows;
    var turns = U.randInt(0, 3);
    for (var i = 0; i < turns; i++) rows = rotate90(rows);
    if (U.randInt(0, 1) === 1) rows = flipH(rows);
    return { id: net.id, rows: rows, note: net.note, sig: rows.join('/') };
  }

  function netValue(v) { return v.id + ':' + v.sig; }

  /**
   * Build 4 net choices (1 correct + 3 others), all with distinct grid
   * signatures, so two identical-looking options never appear together.
   * Returns { choices, answer }.
   */
  function netChoices(correctNet, otherNets) {
    var correct = variantOf(correctNet);
    var seen = {};
    seen[correct.sig] = true;
    var list = [{ value: netValue(correct), labelHtml: netHtml(correct.rows) }];
    otherNets.forEach(function (n) {
      var v = variantOf(n);
      var tries = 0;
      while (seen[v.sig] && tries < 8) { v = variantOf(n); tries++; }
      if (seen[v.sig]) return; // 罕見：簽名撞咗，跳過呢個選項
      seen[v.sig] = true;
      list.push({ value: netValue(v), labelHtml: netHtml(v.rows) });
    });
    // 若因簽名撞咗而少過 4 個選項，用其餘紙樣補夠（簽名必定唔同）
    var filler = U.shuffle(VALID_NETS.concat(INVALID_NETS));
    var fi = 0;
    while (list.length < 4 && fi < filler.length) {
      var fv = variantOf(filler[fi++]);
      if (!seen[fv.sig]) { seen[fv.sig] = true; list.push({ value: netValue(fv), labelHtml: netHtml(fv.rows) }); }
    }
    return { choices: U.shuffle(list), answer: netValue(correct) };
  }

  // 11 種正方體展開圖中的代表（V1-V5 有效）
  var VALID_NETS = [
    { id: 'V1', rows: ['.#..', '####', '.#..'], note: '十字形（1-4-1）' },
    { id: 'V2', rows: ['#...', '####', '..#.'], note: '1-4-1 型' },
    { id: 'V3', rows: ['#.#.', '###.', '..#.'], note: '2-3-1 型' },
    { id: 'V4', rows: ['##..', '.##.', '..##'], note: '樓梯形（2-2-2）' },
    { id: 'V5', rows: ['###.', '.###'], note: '3-3 型' }
  ];

  // 常見的無效紙樣（I1-I5 不能摺成正方體）
  var INVALID_NETS = [
    { id: 'I1', rows: ['######'], note: '六格一直線' },
    { id: 'I2', rows: ['###', '###'], note: '2×3 長方形' },
    { id: 'I3', rows: ['#...', '##..', '###.'], note: '1-2-3 樓梯' },
    { id: 'I4', rows: ['#...', '##..', '##..', '.#..'], note: '四行 1-2-2-1' },
    { id: 'I5', rows: ['##..', '##..', '.##.'], note: '兩行對齊的 2-2-2' }
  ];

  // 展開圖面數：[立體名稱, 面數, 面嘅叫法]
  var EASY_FACES = [
    ['正方體', 6, '正方形'], ['長方體', 6, '長方形'],
    ['三角柱', 5, '圖形'], ['四角柱', 6, '圖形'],
    ['三角錐', 4, '圖形'], ['四角錐', 5, '圖形'],
    ['圓柱', 3, '圖形'], ['圓錐', 2, '圖形']
  ];
  var HARD_FACES = [
    ['五角柱', 7, '圖形'], ['六角柱', 8, '圖形'],
    ['五角錐', 6, '圖形'], ['六角錐', 7, '圖形'],
    ['圓柱', 3, '圖形'], ['圓錐', 2, '圖形']
  ];

  function faceCountQ(entry) {
    var name = entry[0], faces = entry[1], word = entry[2];
    var distract = U.shuffle([2, 3, 4, 5, 6, 7, 8, 9, 12].filter(function (x) { return x !== faces; })).slice(0, 3);
    var choices = [{ value: String(faces), label: faces + ' 個' }];
    distract.forEach(function (d) { choices.push({ value: String(d), label: d + ' 個' }); });
    return mcQ(
      (D ? D.solidSvg(name) : '') + GH.lead('展開圖的面數：') + GH.expr(name + '的展開圖（紙樣）由幾個' + word + '組成？'),
      U.shuffle(choices),
      String(faces),
      guide(name + '有幾個面？',
        'fill', faces,
        '對了！',
        name + '有 ' + faces + ' 個面，展開圖由 ' + faces + ' 個' + word + '組成。')
    );
  }

  function completionQ(baseRows, options, correctValue, stepQ, stepAns, explain) {
    return mcQ(
      GH.lead('補畫紙樣：') + GH.expr('下面是一個未完成的正方體紙樣（5 格），在以下哪個位置加一個正方形，就可以摺成正方體？<br>' + netHtml(baseRows)),
      options,
      correctValue,
      guide(stepQ, 'fill', stepAns, '對了！', explain)
    );
  }

  // 補畫底圖（每個只有一個正確加格位置，其餘選項均指向空格且確實摺唔成）
  // baseA：原版底圖的正確格在右邊但標籤寫「左邊」，兼有一個選項指向已有格；
  // 現改用鏡像底圖，標籤與格位完全對應。
  var BASE_A = ['...#', '..##', '..##'];
  var BASE_D = ['.##.', '##..', '#...'];
  var BASE_E2 = ['##..', '##..', '#...'];
  var BASE_E3 = ['..##', '..##', '...#'];
  var BASE_B = ['###.', '.##.', '....'];

  // ---------- 簡易 ----------
  function genEasy() {
    var kind = U.randInt(1, 3);

    if (kind === 1) {
      // 展開圖面數（常見立體）
      return faceCountQ(U.pick(EASY_FACES));
    }

    if (kind === 2) {
      // 辨認有效的正方體展開圖（隨機轉向）
      var good = U.pick(VALID_NETS);
      var bads = U.shuffle(INVALID_NETS).slice(0, 3);
      var nc = netChoices(good, bads);
      return mcQ(
        GH.lead('辨認紙樣：') + GH.expr('以下哪個是正方體的展開圖（紙樣）？'),
        nc.choices,
        nc.answer,
        guide('正方體展開圖有 6 個正方形，而且摺起時不會重疊：邊個看落去最啱？',
          'mc', 'count',
          '數一數格數，再想像摺起。',
          '這個是' + good.note + '，是 11 種正方體展開圖之一。',
          [
            { value: 'count', label: '數格數' },
            { value: 'guess', label: '憑感覺' }
          ])
      );
    }

    // 補畫紙樣入門：E2 / E3（左右鏡像，正確格分別在中間行右邊／左邊）
    if (U.randInt(0, 1) === 0) {
      return completionQ(BASE_E2,
        [
          { value: 'mid-right', label: '中間行右邊加一格' },
          { value: 'top-right', label: '最上一行右邊加一格' },
          { value: 'bot-mid', label: '最下一行中間加一格' },
          { value: 'bot-right', label: '最下一行右邊加一格' }
        ],
        'mid-right',
        '加完之後，中間一行會有幾多格？', 3,
        '中間行右邊加一格後，紙樣變成 2-3-1 型，可以摺成正方體。最上一行加格會變成 1-2-3 樓梯；最下一行加格會變成 2×3 方塊或散開一格，摺唔成。');
    }
    return completionQ(BASE_E3,
      [
        { value: 'mid-left', label: '中間行左邊加一格' },
        { value: 'top-left', label: '最上一行左邊加一格' },
        { value: 'bot-mid', label: '最下一行中間加一格' },
        { value: 'bot-left', label: '最下一行左邊加一格' }
      ],
      'mid-left',
      '加完之後，中間一行會有幾多格？', 3,
      '中間行左邊加一格後，紙樣變成 2-3-1 型，可以摺成正方體。最上一行加格會變成 1-2-3 樓梯；最下一行加格會變成 2×3 方塊或散開一格，摺唔成。');
  }

  // ---------- 普通 ----------
  function genNormal() {
    var kind = U.randInt(1, 3);

    if (kind === 1) {
      // 哪個不能摺成正方體（3 有效 + 1 無效，隨機轉向）
      var bad = U.pick(INVALID_NETS);
      var goods = U.shuffle(VALID_NETS).slice(0, 3);
      var nc1 = netChoices(bad, goods);
      return mcQ(
        GH.lead('辨認紙樣：') + GH.expr('以下哪個不能摺成正方體？'),
        nc1.choices,
        nc1.answer,
        guide('不能摺成正方體的紙樣，摺起時會有面重疊或缺面：邊個最可疑？',
          'mc', 'overlap',
          '想像摺起：有沒有兩個格會疊埋一齊？',
          '這個是' + bad.note + '，摺起時會有面重疊或缺面，不能成為正方體。',
          [
            { value: 'overlap', label: '會有面重疊' },
            { value: 'fine', label: '全部啱' }
          ])
      );
    }

    if (kind === 2) {
      // 辨認有效的展開圖（較難的款式，隨機轉向）
      var good = U.pick([VALID_NETS[2], VALID_NETS[3], VALID_NETS[4]]);
      var bads = U.shuffle(INVALID_NETS).slice(0, 3);
      var nc2 = netChoices(good, bads);
      return mcQ(
        GH.lead('辨認紙樣：') + GH.expr('以下哪個是正方體的展開圖（紙樣）？'),
        nc2.choices,
        nc2.answer,
        guide('試下心入面摺一摺：邊個可以摺成一個完整的正方體？',
          'mc', 'fold',
          '逐格摺：每格都要成為一個面。',
          '這個是' + good.note + '，是 11 種正方體展開圖之一。',
          [
            { value: 'fold', label: '心入面摺一摺' },
            { value: 'guess', label: '憑感覺' }
          ])
      );
    }

    // 補畫紙樣：A（鏡像底圖）/ D
    if (U.randInt(0, 1) === 0) {
      return completionQ(BASE_A,
        [
          { value: 'mid-left', label: '中間行左邊加一格' },
          { value: 'top-left', label: '最上一行左邊加一格' },
          { value: 'bot-left', label: '最下一行左邊加一格' },
          { value: 'top-mid', label: '最上一行中間加一格' }
        ],
        'mid-left',
        '加完之後，中間一行會有幾多格？', 3,
        '中間行左邊加一格後，紙樣變成 2-3-1 型，可以摺成正方體。最上一行加格會變成 1-2-3 樓梯或散開；最下一行加格會變成 1-2-3 樓梯；最上一行中間加格會變成 2×3 方塊，摺唔成。');
    }
    return completionQ(BASE_D,
      [
        { value: 'mid-right', label: '中間行右邊加一格' },
        { value: 'top-left', label: '最上一行左邊加一格' },
        { value: 'top-right', label: '最上一行右邊加一格' },
        { value: 'bot-mid', label: '最下一行中間加一格' }
      ],
      'mid-right',
      '加完之後，中間一行會有幾多格？', 3,
      '中間行右邊加一格後，紙樣變成 2-3-1 型，可以摺成正方體。最上一行加格會變成 1-2-3 樓梯；最下一行加格會令兩行對齊，摺唔成。');
  }

  // ---------- 挑戰 ----------
  function genHard() {
    var kind = U.randInt(1, 4);

    if (kind === 1) {
      // 補畫紙樣 B：3-3 未完成（上行 3 格，下行 2 格）
      return completionQ(BASE_B,
        [
          { value: 'bot-right', label: '下行右邊加一格' },
          { value: 'top-right', label: '上行右邊加一格' },
          { value: 'bot-left', label: '下行左邊加一格' },
          { value: 'row3-mid', label: '第三行中間加一格' }
        ],
        'bot-right',
        '加完之後，上下兩行要錯開：下行會有幾多格？', 3,
        '下行右邊加一格後，紙樣變成 3-3 型，可以摺成正方體。下行左邊加格會變成 2×3 方塊；上行加格會變成 4-2 型；第三行加格會變成 1-2-3 樓梯，摺唔成。');
    }

    if (kind === 2) {
      // 展開圖面數進階（五／六角柱、五／六角錐）
      return faceCountQ(U.pick(HARD_FACES));
    }

    if (kind === 3) {
      // 摺起會有面重疊的紙樣（隨機轉向）
      var overlap = U.pick([INVALID_NETS[0], INVALID_NETS[1]]);
      var goods = U.shuffle(VALID_NETS).slice(0, 3);
      var nc3 = netChoices(overlap, goods);
      return mcQ(
        GH.lead('辨認紙樣：') + GH.expr('以下哪個紙樣摺成正方體時，會有兩個正方形重疊？'),
        nc3.choices,
        nc3.answer,
        guide('重疊即是兩個格摺到同一個面：邊個紙樣的格數分布最可疑？',
          'mc', 'overlap',
          '想像摺起：六格要剛好成為六個面。',
          '這個是' + overlap.note + '，摺起時有兩個正方形會重疊在同一個面上，所以不能成為正方體。',
          [
            { value: 'overlap', label: '會有面重疊' },
            { value: 'fine', label: '全部啱' }
          ])
      );
    }

    // 辨認有效最難：正確款式隨機轉向，干擾項用最易混淆的無效紙樣（I3/I4/I5）
    var good = U.pick(VALID_NETS);
    var bads = U.shuffle([INVALID_NETS[2], INVALID_NETS[3], INVALID_NETS[4]]);
    var nc4 = netChoices(good, bads);
    return mcQ(
      GH.lead('辨認紙樣：') + GH.expr('以下哪個是正方體的展開圖（紙樣）？'),
      nc4.choices,
      nc4.answer,
      guide('逐格數：六格都要用到，摺起唔可以重疊，唔可以缺面。',
        'mc', 'count',
        '數格數，再想像摺起。',
        '這個是' + good.note + '，是 11 種正方體展開圖之一。',
        [
          { value: 'count', label: '數格數再摺' },
          { value: 'guess', label: '憑感覺' }
        ])
    );
  }

  function generate(diff) {
    if (diff === 'easy') return genEasy();
    if (diff === 'hard') return genHard();
    return genNormal();
  }

  global.GenNets = { generate: generate };
})(typeof window !== 'undefined' ? window : globalThis);
