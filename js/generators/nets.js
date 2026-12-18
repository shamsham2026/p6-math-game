/**
 * 紙樣 (6S2)
 * 全新編寫：香港小學數學科遊戲平台沒有紙樣題型
 * - 正方體展開圖（11 種紙樣）：1-4-1 型、2-3-1 型、2-2-2 型、3-3 型
 * - 辨認：哪個是／不是正方體的展開圖（紙樣隨機轉向，似小三三角形轉動，
 *   轉向不同即不同題，保證一局不重複）
 * - 補畫：五格紙樣缺一格，在哪個位置加一個正方形才可摺成正方體（文字選項；
 *   每個底圖只有一個正確加格位置，其餘選項均指向空格且確實摺不成）
 * - 展開圖面數：正方體 6 個正方形、長方體 6 個長方形、三角柱 5 個圖形
 * - 紙樣以 SVG 格仔圖顯示（實格黃色、空格虛線框），題目同選項都是真圖
 * - 選項值 = 紙樣編號 + 格仔簽名（同一款式轉向不同，值都不同）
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

  function numQ(prompt, ans, g) {
    var ex = {};
    if (g) ex.guide = g;
    return GH.fillQ('nets', prompt, ans, ex);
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

  // ---------- 紙樣轉向（同一款式轉向不同，學生見到不同圖，即不同題） ----------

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
      if (seen[v.sig]) return; // 罕見：簽名撞了，跳過這一個選項
      seen[v.sig] = true;
      list.push({ value: netValue(v), labelHtml: netHtml(v.rows) });
    });
    // 若因簽名撞了而少過 4 個選項，用其餘紙樣補夠（簽名必定不同）
    var filler = U.shuffle(VALID_NETS.concat(INVALID_NETS));
    var fi = 0;
    while (list.length < 4 && fi < filler.length) {
      var fv = variantOf(filler[fi++]);
      if (!seen[fv.sig]) { seen[fv.sig] = true; list.push({ value: netValue(fv), labelHtml: netHtml(fv.rows) }); }
    }
    return { choices: U.shuffle(list), answer: netValue(correct) };
  }

  // 11 種正方體展開圖（V1–V11，全部經摺疊檢查器 brute-force 驗證）。
  // 注意：舊版 V3（'#.#.'/'###.'/'..#.'）同 V5（'###.' / '.###'）經檢查證實摺不成
  // 正方體（會有面重疊），已更正為正確的 2-3-1 型同 3-3 型。
  var VALID_NETS = [
    { id: 'V1', rows: ['.#..', '####', '.#..'], note: '十字形（1-4-1）' },
    { id: 'V2', rows: ['#...', '####', '..#.'], note: '1-4-1 型' },
    { id: 'V3', rows: ['##..', '.###', '.#..'], note: '2-3-1 型' },
    { id: 'V4', rows: ['##..', '.##.', '..##'], note: '樓梯形（2-2-2）' },
    { id: 'V5', rows: ['###..', '..###'], note: '3-3 型' },
    { id: 'V6', rows: ['.#..', '####', '..#.'], note: '1-4-1 型' },
    { id: 'V7', rows: ['##.', '.##', '.#.', '.#.'], note: '1-4-1 型' },
    { id: 'V8', rows: ['##.', '.#.', '.#.', '.##'], note: '1-4-1 型' },
    { id: 'V9', rows: ['###', '.#.', '.#.', '.#.'], note: '1-4-1 型' },
    { id: 'V10', rows: ['##..', '.###', '..#.'], note: '2-3-1 型' },
    { id: 'V11', rows: ['##..', '.###', '...#'], note: '2-3-1 型' }
  ];

  // 常見的無效紙樣（I1–I10 不能摺成正方體，全部經摺疊檢查器驗證）
  var INVALID_NETS = [
    { id: 'I1', rows: ['######'], note: '六格一直線' },
    { id: 'I2', rows: ['###', '###'], note: '2×3 長方形' },
    { id: 'I3', rows: ['#...', '##..', '###.'], note: '1-2-3 樓梯' },
    { id: 'I4', rows: ['#...', '##..', '##..', '.#..'], note: '四走 1-2-2-1' },
    { id: 'I5', rows: ['##..', '##..', '.##.'], note: '兩走對齊的 2-2-2' },
    { id: 'I6', rows: ['#####', '#....'], note: '五格一直線加一格' },
    { id: 'I7', rows: ['####', '##..'], note: '2-4 型' },
    { id: 'I8', rows: ['#.#.', '####'], note: '四格一走加兩格同側' },
    { id: 'I9', rows: ['#####', '.#...'], note: '五格一走中間加一格' },
    { id: 'I10', rows: ['####', '#..#'], note: '四格一走兩端加格' }
  ];

  // 展開圖面數：[立體名稱, 面數, 面的叫法]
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

  // 補畫底圖（每個底圖在 4 個選項之中只有一個正確加格位置，
  // 其餘 3 個選項指向空格且確實摺不成；全部經摺疊檢查器 brute-force 驗證。
  // 舊版 5 個底圖的「正確」答案經檢查證實全部摺不成，已全部更換。
  // 注意：連通的五格底圖一定有多於一個可完成位置，所以正確性只在 4 個選項內唯一。）
  var BASES = {
    E2: { rows: ['.#.', '##.', '.#.', '.#.'], correct: 'second-right', stepQ: '加完之後，第二行會有多少格？', stepAns: 3, explain: '第二行右邊加一格後，紙樣變成十字形（1-4-1），可以摺成正方體。加在其他位置，摺起時會有面重疊或缺面，摺不成。',
      options: [
        { value: 'second-right', label: '第二行右邊加一格' },
        { value: 'top-left', label: '最上一走左邊加一格' },
        { value: 'third-left', label: '第三行左邊加一格' },
        { value: 'fourth-left', label: '第四行左邊加一格' }
      ] },
    E3: { rows: ['##.', '.#.', '.#.', '.#.'], correct: 'second-right', stepQ: '加完之後，第二行會有多少格？', stepAns: 3, explain: '第二行右邊加一格後，紙樣變成 1-4-1 型，可以摺成正方體。加在其他位置，摺起時會有面重疊或缺面，摺不成。',
      options: [
        { value: 'second-right', label: '第二行右邊加一格' },
        { value: 'second-left', label: '第二行左邊加一格' },
        { value: 'third-left', label: '第三行左邊加一格' },
        { value: 'fourth-left', label: '第四行左邊加一格' }
      ] },
    E4: { rows: ['.#.', '###', '.#.', '...'], correct: 'fourth-mid', stepQ: '加完之後，第四行會有多少格？', stepAns: 1, explain: '第四行中間加一格後，紙樣變成十字形（1-4-1），可以摺成正方體。加在其他位置，摺起時會有面重疊或缺面，摺不成。',
      options: [
        { value: 'fourth-mid', label: '第四行中間加一格' },
        { value: 'top-left', label: '最上一走左邊加一格' },
        { value: 'top-right', label: '最上一走右邊加一格' },
        { value: 'third-left', label: '第三行左邊加一格' }
      ] },
    A: { rows: ['....', '.###', '##..'], correct: 'top-mid', stepQ: '加完之後，最上一走會有多少格？', stepAns: 1, explain: '最上一走中間加一格後，紙樣變成 2-3-1 型，可以摺成正方體。加在其他位置，摺起時會有面重疊或缺面，摺不成。',
      options: [
        { value: 'top-mid', label: '最上一走中間加一格' },
        { value: 'top-left', label: '最上一走左邊加一格' },
        { value: 'second-left', label: '第二行左邊加一格' },
        { value: 'third-right', label: '第三行右邊加一格' }
      ] },
    D: { rows: ['...', '.##', '##.', '.#.'], correct: 'top-mid', stepQ: '加完之後，最上一走會有多少格？', stepAns: 1, explain: '最上一走中間加一格後，紙樣變成 1-4-1 型，可以摺成正方體。加在其他位置，摺起時會有面重疊或缺面，摺不成。',
      options: [
        { value: 'top-mid', label: '最上一走中間加一格' },
        { value: 'second-left', label: '第二行左邊加一格' },
        { value: 'third-right', label: '第三行右邊加一格' },
        { value: 'fourth-left', label: '第四行左邊加一格' }
      ] },
    N2: { rows: ['...', '.##', '.#.', '##.'], correct: 'top-mid', stepQ: '加完之後，最上一走會有多少格？', stepAns: 1, explain: '最上一走中間加一格後，紙樣變成 1-4-1 型，可以摺成正方體。加在其他位置，摺起時會有面重疊或缺面，摺不成。',
      options: [
        { value: 'top-mid', label: '最上一走中間加一格' },
        { value: 'second-left', label: '第二行左邊加一格' },
        { value: 'third-left', label: '第三行左邊加一格' },
        { value: 'third-right', label: '第三行右邊加一格' }
      ] },
    B: { rows: ['...', '.##', '##.', '#..'], correct: 'top-mid', stepQ: '加完之後，最上一走會有多少格？', stepAns: 1, explain: '最上一走中間加一格後，紙樣變成 2-3-1 型，可以摺成正方體。加在其他位置，摺起時會有面重疊或缺面，摺不成。',
      options: [
        { value: 'top-mid', label: '最上一走中間加一格' },
        { value: 'second-left', label: '第二行左邊加一格' },
        { value: 'third-right', label: '第三行右邊加一格' },
        { value: 'fourth-right', label: '第四行右邊加一格' }
      ] },
    H2: { rows: ['...', '###', '.#.', '.#.'], correct: 'top-mid', stepQ: '加完之後，最上一走會有多少格？', stepAns: 1, explain: '最上一走中間加一格後，紙樣變成十字形（1-4-1），可以摺成正方體。加在其他位置，摺起時會有面重疊或缺面，摺不成。',
      options: [
        { value: 'top-mid', label: '最上一走中間加一格' },
        { value: 'third-left', label: '第三行左邊加一格' },
        { value: 'fourth-left', label: '第四行左邊加一格' },
        { value: 'fourth-right', label: '第四行右邊加一格' }
      ] },
    H3: { rows: ['.##', '.#.', '.#.', '.#.'], correct: 'second-left', stepQ: '加完之後，第二行會有多少格？', stepAns: 3, explain: '第二行左邊加一格後，紙樣變成 1-4-1 型，可以摺成正方體。加在其他位置，摺起時會有面重疊或缺面，摺不成。',
      options: [
        { value: 'second-left', label: '第二行左邊加一格' },
        { value: 'second-right', label: '第二行右邊加一格' },
        { value: 'third-right', label: '第三行右邊加一格' },
        { value: 'fourth-right', label: '第四行右邊加一格' }
      ] }
  };

  function baseQ(key) {
    var b = BASES[key];
    return completionQ(b.rows, b.options, b.correct, b.stepQ, b.stepAns, b.explain);
  }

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
        guide('正方體展開圖有 6 個正方形，而且摺起時不會重疊：哪一個看落去最啱？',
          'mc', 'count',
          '數一數格數，再想像摺起。',
          '這個是' + good.note + '，是 11 種正方體展開圖之一。',
          [
            { value: 'count', label: '數格數' },
            { value: 'guess', label: '憑感覺' }
          ])
      );
    }

    // 補畫紙樣入門：E2 / E3 / E4（三款底圖輪流出）
    return baseQ(U.pick(['E2', 'E3', 'E4']));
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
        guide('不能摺成正方體的紙樣，摺起時會有面重疊或缺面：哪一個最可疑？',
          'mc', 'overlap',
          '想像摺起：有沒有兩個格會疊埋一起？',
          '這個是' + bad.note + '，摺起時會有面重疊或缺面，不能成為正方體。',
          [
            { value: 'overlap', label: '會有面重疊' },
            { value: 'fine', label: '全部啱' }
          ])
      );
    }

    if (kind === 2) {
      // 辨認有效的展開圖（較難的款式，隨機轉向）
      var good = U.pick([VALID_NETS[2], VALID_NETS[3], VALID_NETS[4], VALID_NETS[9], VALID_NETS[10]]);
      var bads = U.shuffle(INVALID_NETS).slice(0, 3);
      var nc2 = netChoices(good, bads);
      return mcQ(
        GH.lead('辨認紙樣：') + GH.expr('以下哪個是正方體的展開圖（紙樣）？'),
        nc2.choices,
        nc2.answer,
        guide('試一試心入面摺一摺：哪一個可以摺成一個完整的正方體？',
          'mc', 'fold',
          '逐格摺：每格都要成為一個面。',
          '這個是' + good.note + '，是 11 種正方體展開圖之一。',
          [
            { value: 'fold', label: '心入面摺一摺' },
            { value: 'guess', label: '憑感覺' }
          ])
      );
    }

    // 補畫紙樣：A / D / N2（三款底圖輪流出）
    return baseQ(U.pick(['A', 'D', 'N2']));
  }

  // ---------- 挑戰 ----------
  function genHard() {
    var kind = U.randInt(1, 4);

    if (kind === 1) {
      // 補畫紙樣：B / H2 / H3（三款底圖輪流出）
      return baseQ(U.pick(['B', 'H2', 'H3']));
    }

    if (kind === 2) {
      // 展開圖面數進階（五／六角柱、五／六角錐）
      return faceCountQ(U.pick(HARD_FACES));
    }

    if (kind === 3) {
      // 摺起會有面重疊的紙樣（隨機轉向）
      var overlap = U.pick(INVALID_NETS);
      var goods = U.shuffle(VALID_NETS).slice(0, 3);
      var nc3 = netChoices(overlap, goods);
      return mcQ(
        GH.lead('辨認紙樣：') + GH.expr('以下哪個紙樣摺成正方體時，會有兩個正方形重疊？'),
        nc3.choices,
        nc3.answer,
        guide('重疊即是兩個格摺到同一個面：哪一個紙樣的格數分布最可疑？',
          'mc', 'overlap',
          '想像摺起：六格要剛好成為六個面。',
          '這個是' + overlap.note + '，摺起時有兩個正方形會重疊在同一個面上，所以不能成為正方體。',
          [
            { value: 'overlap', label: '會有面重疊' },
            { value: 'fine', label: '全部啱' }
          ])
      );
    }

    // 辨認有效最難：正確款式隨機轉向，干擾項用最易混淆的無效紙樣
    var good = U.pick(VALID_NETS);
    var bads = U.shuffle(INVALID_NETS).slice(0, 3);
    var nc4 = netChoices(good, bads);
    return mcQ(
      GH.lead('辨認紙樣：') + GH.expr('以下哪個是正方體的展開圖（紙樣）？'),
      nc4.choices,
      nc4.answer,
      guide('逐格數：六格都要用到，摺起不可以重疊，不可以缺面。',
        'mc', 'count',
        '數格數，再想像摺起。',
        '這個是' + good.note + '，是 11 種正方體展開圖之一。',
        [
          { value: 'count', label: '數格數再摺' },
          { value: 'guess', label: '憑感覺' }
        ])
    );
  }

  // ---------- 專家 ----------
  // 專家級補畫反問：24 個經摺疊檢查核實的變體。
  // 每個變體：base（5 格）＋ 4 個候選格位＋唯一正確答案。
  // 'fail' 模式：正確答案是唯一加格後仍然摺不成的位置；'ok' 模式：正確答案是唯一加格後摺得成的位置。
  // 核實工具：/tmp/nets-reverse-verify.js（全部 24 個變體通過）。
  var REVERSE = [
    { base: ['.#.', '##.', '.#.', '.#.'], mode: 'fail', cells: [[0, 0], [0, 2], [1, 2], [2, 2]], answer: [0, 0] },
    { base: ['.#.', '##.', '.#.', '.#.'], mode: 'fail', cells: [[2, 0], [0, 2], [2, 2], [3, 2]], answer: [2, 0] },
    { base: ['.#.', '##.', '.#.', '.#.'], mode: 'fail', cells: [[3, 0], [1, 2], [2, 2], [3, 2]], answer: [3, 0] },
    { base: ['##.', '.#.', '.#.', '.#.'], mode: 'fail', cells: [[1, 0], [0, 2], [1, 2], [2, 2]], answer: [1, 0] },
    { base: ['##.', '.#.', '.#.', '.#.'], mode: 'fail', cells: [[2, 0], [0, 2], [2, 2], [3, 2]], answer: [2, 0] },
    { base: ['##.', '.#.', '.#.', '.#.'], mode: 'fail', cells: [[3, 0], [1, 2], [2, 2], [3, 2]], answer: [3, 0] },
    { base: ['.#.', '###', '.#.', '...'], mode: 'ok', cells: [[3, 1], [0, 0], [0, 2], [3, 0]], answer: [3, 1] },
    { base: ['.#.', '###', '.#.', '...'], mode: 'ok', cells: [[3, 1], [0, 0], [3, 0], [3, 2]], answer: [3, 1] },
    { base: ['....', '.###', '##..'], mode: 'fail', cells: [[0, 0], [0, 1], [0, 2], [0, 3]], answer: [0, 0] },
    { base: ['....', '.###', '##..'], mode: 'fail', cells: [[2, 2], [0, 1], [0, 2], [0, 3]], answer: [2, 2] },
    { base: ['....', '.###', '##..'], mode: 'fail', cells: [[2, 3], [0, 1], [0, 2], [0, 3]], answer: [2, 3] },
    { base: ['...', '.##', '##.', '.#.'], mode: 'ok', cells: [[0, 1], [0, 0], [1, 0], [3, 0]], answer: [0, 1] },
    { base: ['...', '.##', '##.', '.#.'], mode: 'ok', cells: [[0, 2], [0, 0], [2, 2], [3, 2]], answer: [0, 2] },
    { base: ['...', '.##', '.#.', '##.'], mode: 'ok', cells: [[0, 1], [0, 0], [1, 0], [2, 0]], answer: [0, 1] },
    { base: ['...', '.##', '.#.', '##.'], mode: 'ok', cells: [[0, 2], [0, 0], [2, 0], [2, 2]], answer: [0, 2] },
    { base: ['...', '.##', '##.', '#..'], mode: 'ok', cells: [[0, 1], [0, 0], [1, 0], [3, 1]], answer: [0, 1] },
    { base: ['...', '.##', '##.', '#..'], mode: 'ok', cells: [[0, 2], [0, 0], [2, 2], [3, 2]], answer: [0, 2] },
    { base: ['...', '###', '.#.', '.#.'], mode: 'fail', cells: [[2, 0], [0, 0], [0, 1], [0, 2]], answer: [2, 0] },
    { base: ['...', '###', '.#.', '.#.'], mode: 'fail', cells: [[2, 2], [0, 0], [0, 1], [0, 2]], answer: [2, 2] },
    { base: ['...', '###', '.#.', '.#.'], mode: 'fail', cells: [[3, 0], [0, 0], [0, 1], [0, 2]], answer: [3, 0] },
    { base: ['...', '###', '.#.', '.#.'], mode: 'fail', cells: [[3, 2], [0, 0], [0, 1], [0, 2]], answer: [3, 2] },
    { base: ['.##', '.#.', '.#.', '.#.'], mode: 'fail', cells: [[1, 2], [0, 0], [1, 0], [2, 0]], answer: [1, 2] },
    { base: ['.##', '.#.', '.#.', '.#.'], mode: 'fail', cells: [[2, 2], [0, 0], [2, 0], [3, 0]], answer: [2, 2] },
    { base: ['.##', '.#.', '.#.', '.#.'], mode: 'fail', cells: [[3, 2], [1, 0], [2, 0], [3, 0]], answer: [3, 2] }
  ];

  function posLabel(r, c, cols) {
    var colNames = cols === 4 ? ['最左邊', '第二格', '第三格', '最右邊'] : ['左邊', '中間', '右邊'];
    return '第' + (r + 1) + '走' + colNames[c] + '加一格';
  }

  function genExpert() {
    var kind = U.randInt(1, 3);

    if (kind === 1) {
      // 展開圖的面形數目（三角柱／角錐／角柱／圓柱／圓錐）
      var items = [
        ['三角柱', '三角形', 2, '三角柱的展開圖有 2 個三角形底和 3 個長方形側面。'],
        ['三角錐', '三角形', 4, '三角錐的展開圖有 4 個三角形（1 個底和 3 個側面）。'],
        ['四角錐', '三角形', 4, '四角錐的展開圖有 1 個四邊形底和 4 個三角形側面。'],
        ['五角錐', '三角形', 5, '五角錐的展開圖有 1 個五邊形底和 5 個三角形側面。'],
        ['五角柱', '長方形', 5, '五角柱的展開圖有 2 個五邊形底和 5 個長方形側面。'],
        ['六角柱', '長方形', 6, '六角柱的展開圖有 2 個六邊形底和 6 個長方形側面。'],
        ['六角錐', '三角形', 6, '六角錐的展開圖有 1 個六邊形底和 6 個三角形側面。'],
        ['圓柱', '圓形', 2, '圓柱的展開圖有 2 個圓形底和 1 個長方形側面。'],
        ['圓錐', '圓形', 1, '圓錐的展開圖有 1 個圓形底和 1 個扇形側面。'],
        ['四角柱', '長方形', 4, '四角柱的展開圖有 2 個四邊形底和 4 個長方形側面。']
      ];
      var it = U.pick(items);
      return numQ(
        (D ? D.solidSvg(it[0]) : '') + GH.lead('展開圖的面：') + GH.expr('一個' + it[0] + '的展開圖（紙樣）有幾個' + it[1] + '？'),
        it[2],
        guide(it[0] + '有幾個' + it[1] + '面？先數底面，再數側面。',
          'fill', it[2],
          '對了！',
          it[3])
      );
    }

    if (kind === 2) {
      // 補畫反問：哪一個位置加格後仍然摺不成（fail）／先至摺得成（ok）
      var v = U.pick(REVERSE);
      var cols = 0;
      v.base.forEach(function (row) { if (row.length > cols) cols = row.length; });
      var options = v.cells.map(function (cell) {
        return { value: cell[0] + '-' + cell[1], label: posLabel(cell[0], cell[1], cols) };
      });
      var ansVal = v.answer[0] + '-' + v.answer[1];
      var ansLabel = posLabel(v.answer[0], v.answer[1], cols);
      var qText = v.mode === 'fail'
        ? '下面是一個未完成的正方體紙樣（5 格），在以下哪個位置加一個正方形，紙樣仍然摺不成正方體？'
        : '下面是一個未完成的正方體紙樣（5 格），在以下哪個位置加一個正方形，紙樣先至摺得成正方體？';
      var stepPrompt = v.mode === 'fail'
        ? '其餘三個位置加格後都可以摺成正方體：哪一個位置加格後仍然摺不成？'
        : '其餘三個位置加格後都摺不成：哪一個位置加格後先至摺得成？';
      var explain = v.mode === 'fail'
        ? ansLabel + '加格後，紙樣仍然摺不成正方體。其餘三個位置加格後都可以摺成正方體。'
        : ansLabel + '加格後，紙樣先至摺得成正方體。其餘三個位置加格後都摺不成。';
      return mcQ(
        GH.lead('補畫紙樣（反問）：') + GH.expr(qText + '<br>' + netHtml(v.base)),
        options,
        ansVal,
        guide(stepPrompt,
          'mc', ansVal,
          '想像摺起：六格要剛好成為六個面。',
          explain,
          options)
      );
    }

    // 正方體展開圖相對的面（3 對）／長方體相對的面形狀相同
    if (U.randInt(0, 1) === 0) {
      var nets3 = [
        ['.#..', '####', '.#..'],
        ['##..', '.###', '.#..'],
        ['.#..', '####', '..#.'],
        ['###', '.#.', '.#.', '.#.']
      ];
      return numQ(
        (D ? D.netSvg(U.pick(nets3)) : '') + GH.lead('展開圖相對的面：') + GH.expr('一個正方體的展開圖（紙樣）有多少對相對的面？'),
        3,
        guide('正方體有 6 個面：每對相對的面有多少個面？',
          'fill', 6,
          '對了！6 個面即是 3 對。',
          '正方體有 6 個面，兩兩相對，共有 3 對相對的面。')
      );
    }
    return mcQ(
      GH.lead('展開圖相對的面：') + GH.expr('一個長方體的展開圖中，相對的兩個面形狀怎樣？'),
      [
        { value: 'same', label: '完全相同' },
        { value: 'diff', label: '完全不同' },
        { value: 'size', label: '一個大、一個小' },
        { value: 'square', label: '一定是正方形' }
      ],
      'same',
      guide('長方體相對的面，大小和形狀有咩關是？',
        'mc', 'same',
        '想一想：長方體相對的面可不可以不一樣大？',
        '長方體相對的兩個面完全相同（大小和形狀都一樣），所以展開圖中有 3 對相同的面。',
        [
          { value: 'same', label: '完全相同' },
          { value: 'diff', label: '完全不同' }
        ])
    );
  }

  function generate(diff) {
    if (diff === 'easy') return genEasy();
    if (diff === 'hard') return genHard();
    if (diff === 'expert') return genExpert();
    return genNormal();
  }

  global.GenNets = { generate: generate };
})(typeof window !== 'undefined' ? window : globalThis);
