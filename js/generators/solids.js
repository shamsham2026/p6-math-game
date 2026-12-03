/**
 * 立體圖形 (6S2)
 * 改編自香港小學數學科遊戲平台 gSolidName（辨認立體圖形）、
 * gSolidFaces（面、稜、頂點：角柱 n+2 面、3n 條稜、2n 個頂點；
 * 角錐 n+1 面、2n 條稜、n+1 個頂點）、gSolidAdv（截面、側面、展開圖）
 * - 用「稜」，絕不用「棱」；圓柱、圓錐、球不加「體」字
 * - 柱／錐名稱：三角柱、四角柱、五角柱、六角柱；三角錐、四角錐、五角錐、六角錐
 */
(function (global) {
  'use strict';

  var U = global.U;
  var GH = global.GH;
  var D = global.Diagrams || null;

  // 題目用圖（未載入時退回純文字）；由數目倒轉認圖形嗰題唔畫圖，
  // 畫咗就等於直接話埋答案。
  function S(name, opts) { return D ? D.solidSvg(name, opts || {}) : ''; }

  var CN_NUM = ['', '', '', '三', '四', '五', '六'];

  function prismSpec(n) {
    return { name: CN_NUM[n] + '角柱', n: n, faces: n + 2, edges: 3 * n, vertices: 2 * n, flat: n + 2, curved: 0, polyhedron: true };
  }

  function pyramidSpec(n) {
    return { name: CN_NUM[n] + '角錐', n: n, faces: n + 1, edges: 2 * n, vertices: n + 1, flat: n + 1, curved: 0, polyhedron: true };
  }

  var SOLID_SPECS = [
    { name: '正方體', n: 4, faces: 6, edges: 12, vertices: 8, flat: 6, curved: 0, polyhedron: true },
    { name: '長方體', n: 4, faces: 6, edges: 12, vertices: 8, flat: 6, curved: 0, polyhedron: true },
    { name: '圓柱', faces: 3, edges: 0, vertices: 0, flat: 2, curved: 1, polyhedron: false },
    { name: '圓錐', faces: 2, edges: 0, vertices: 1, flat: 1, curved: 1, polyhedron: false },
    { name: '球', faces: 1, edges: 0, vertices: 0, flat: 0, curved: 1, polyhedron: false }
  ];

  function solidPool() {
    var pool = SOLID_SPECS.slice();
    [3, 4, 5, 6].forEach(function (n) { pool.push(prismSpec(n)); });
    [3, 4, 5, 6].forEach(function (n) { pool.push(pyramidSpec(n)); });
    return pool;
  }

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
    return GH.choiceQ('solids', prompt, ans, choices, ex);
  }

  function numQ(prompt, ans, g) {
    var ex = {};
    if (g) ex.guide = g;
    return GH.fillQ('solids', prompt, ans, ex);
  }

  function nameChoices(correct, pool) {
    var others = U.shuffle(pool.filter(function (s) { return s !== correct; })).slice(0, 3);
    var list = [{ value: correct, label: correct }];
    others.forEach(function (o) { list.push({ value: o, label: o }); });
    return list;
  }

  var ALL_NAMES = ['正方體', '長方體', '圓柱', '圓錐', '球', '三角柱', '四角柱', '五角柱', '六角柱', '三角錐', '四角錐', '五角錐', '六角錐'];

  // ---------- 簡易 ----------
  function genEasy() {
    var kind = U.randInt(1, 3);

    if (kind === 1) {
      // 由特徵辨認立體圖形
      var descs = [
        ['正方體', '有 6 個面，全部是正方形', '全部面都是正方形，所以是正方體。'],
        ['長方體', '有 6 個面，全部是長方形', '全部面都是長方形，所以是長方體。'],
        ['圓柱', '有兩個圓形底和一個曲面', '兩個底是圓形，中間是曲面，所以是圓柱。'],
        ['圓錐', '有一個圓形底，頂部尖尖的', '一個圓形底加一個尖頂，所以是圓錐。'],
        ['球', '只有一個曲面，沒有平面', '全身都是曲面，沒有平面，所以是球。'],
        ['三角柱', '有兩個三角形底和三個長方形側面', '兩個底是三角形，側面是長方形，所以是三角柱。'],
        ['四角柱', '有兩個四邊形底和四個長方形側面', '兩個底是四邊形，側面是長方形，所以是四角柱。'],
        ['三角錐', '有一個三角形底和三個三角形側面', '一個三角形底加三個三角形側面，所以是三角錐。'],
        ['四角錐', '有一個四邊形底和四個三角形側面', '一個四邊形底加四個三角形側面，所以是四角錐。']
      ];
      var d = U.pick(descs);
      return mcQ(
        S(d[0]) + GH.lead('辨認立體圖形：') + GH.expr('一個立體圖形' + d[1] + '，它是甚麼？'),
        nameChoices(d[0], ALL_NAMES),
        d[0],
        guide('辨認立體圖形，要先睇甚麼？',
          'mc', 'face',
          '想一想面的形狀。',
          d[2],
          [
            { value: 'face', label: '睇面的形狀' },
            { value: 'count', label: '只數面數' }
          ])
      );
    }

    if (kind === 2) {
      // 面數（五種常見立體）
      var s = U.pick(solidPool());
      var summary = s.name + '有 ' + s.faces + ' 個面、' + s.edges + ' 條稜、' + s.vertices + ' 個頂點。';
      return numQ(
        S(s.name) + GH.lead('立體圖形的面：') + GH.expr(s.name + '有幾個面？'),
        s.faces,
        guide(s.name + '的面全部數一數：有幾多個？',
          'fill', s.faces,
          '對了！',
          summary)
      );
    }

    // 平面 vs 曲面
    var s2 = U.pick(SOLID_SPECS.filter(function (x) { return !x.polyhedron; }));
    // 平面數 = 曲面數時（圓錐 1 平面、1 曲面），「對調」選項會撞正正確答案，改用平面 +2
    var swapChoice = (s2.flat === s2.curved)
      ? { value: (s2.flat + 2) + 'f' + s2.curved + 'c', label: (s2.flat + 2) + ' 個平面、' + s2.curved + ' 個曲面' }
      : { value: s2.curved + 'f' + s2.flat + 'c', label: s2.curved + ' 個平面、' + s2.flat + ' 個曲面' };
    return mcQ(
      S(s2.name) + GH.lead('平面與曲面：') + GH.expr(s2.name + '有幾個平面、幾個曲面？'),
      [
        { value: s2.flat + 'f' + s2.curved + 'c', label: s2.flat + ' 個平面、' + s2.curved + ' 個曲面' },
        swapChoice,
        { value: (s2.flat + 1) + 'f' + s2.curved + 'c', label: (s2.flat + 1) + ' 個平面、' + s2.curved + ' 個曲面' },
        { value: s2.flat + 'f' + (s2.curved + 1) + 'c', label: s2.flat + ' 個平面、' + (s2.curved + 1) + ' 個曲面' }
      ],
      s2.flat + 'f' + s2.curved + 'c',
      guide(s2.name + '有沒有曲面？',
        'mc', 'yes',
        '摸一摸：彎彎的部分就是曲面。',
        s2.name + '共有 ' + s2.flat + ' 個平面和 ' + s2.curved + ' 個曲面。',
        [
          { value: 'yes', label: '有曲面' },
          { value: 'no', label: '沒有曲面' }
        ])
    );
  }

  // ---------- 普通 ----------
  function genNormal() {
    var kind = U.randInt(1, 3);

    if (kind === 1) {
      // 稜數（角柱／角錐公式）
      var pool = solidPool().filter(function (x) { return x.polyhedron; });
      var s = U.pick(pool);
      var summary = s.name + '有 ' + s.faces + ' 個面、' + s.edges + ' 條稜、' + s.vertices + ' 個頂點。';
      return numQ(
        S(s.name) + GH.lead('立體圖形的稜：') + GH.expr(s.name + '有幾條稜？'),
        s.edges,
        guide(s.name + '有幾個面？先數面數。',
          'fill', s.faces,
          '對了！再數稜。',
          summary)
      );
    }

    if (kind === 2) {
      // 頂點數
      var pool2 = solidPool().filter(function (x) { return x.polyhedron; });
      var s2 = U.pick(pool2);
      var summary2 = s2.name + '有 ' + s2.faces + ' 個面、' + s2.edges + ' 條稜、' + s2.vertices + ' 個頂點。';
      return numQ(
        S(s2.name) + GH.lead('立體圖形的頂點：') + GH.expr(s2.name + '有幾個頂點？'),
        s2.vertices,
        guide(s2.name + '有幾條稜？先數稜數。',
          'fill', s2.edges,
          '對了！再數頂點。',
          summary2)
      );
    }

    // 截面（曲面立體的截面是圓形；正方體的截面邊一定是直線）
    var subs = [
      ['把一個球切一刀，截面是甚麼形狀？', '圓形', '球任何方向的截面都是圓形。', '球的表面是曲面：切出來的截面邊是直線還是曲線？', 'curve', '球'],
      ['把一個圓柱橫切一刀（截面與底面平行），截面是甚麼形狀？', '圓形', '圓柱與底面平行的截面是圓形，大小和底面相同。', '圓柱的側面是曲面：橫切出來的截面邊是直線還是曲線？', 'curve', '圓柱'],
      ['把一個圓錐橫切一刀（截面與底面平行），截面是甚麼形狀？', '圓形', '圓錐與底面平行的截面是圓形，愈近底面愈大。', '圓錐的側面是曲面：橫切出來的截面邊是直線還是曲線？', 'curve', '圓錐'],
      ['把一個正方體切一刀，截面不可能是甚麼形狀？', '圓形', '正方體的面都是平面，切出的截面邊是直線，不可能是圓形。', '正方體的面都是平面：切出來的截面邊是直線還是曲線？', 'line', '正方體']
    ];
    var sub = U.pick(subs);
    return mcQ(
      S(sub[5], { cut: true }) + GH.lead('立體圖形的截面：') + GH.expr(sub[0]),
      nameChoices(sub[1], ['圓形', '正方形', '三角形', '長方形', '半圓形', '橢圓形']),
      sub[1],
      guide(sub[3],
        'mc', sub[4],
        '想一想：截面的邊跟著哪個面走？',
        sub[2],
        [
          { value: 'line', label: '直線' },
          { value: 'curve', label: '曲線' }
        ])
    );
  }

  // ---------- 挑戰 ----------
  function genHard() {
    var kind = U.randInt(1, 3);

    if (kind === 1) {
      // 倒轉問：由面／稜／頂點數目認出立體圖形
      var pool = solidPool().filter(function (x) { return x.polyhedron; });
      var s = U.pick(pool);
      var summary = s.name + '有 ' + s.faces + ' 個面、' + s.edges + ' 條稜、' + s.vertices + ' 個頂點。';
      var others = U.shuffle(pool.filter(function (x) {
        return x.polyhedron && (x.faces !== s.faces || x.edges !== s.edges || x.vertices !== s.vertices) && x.name !== s.name;
      })).slice(0, 3).map(function (x) { return x.name; });
      return mcQ(
        GH.lead('由數目認立體圖形：') + GH.expr('一個立體圖形有 ' + s.faces + ' 個面、' + s.edges + ' 條稜、' + s.vertices + ' 個頂點，它是甚麼？'),
        nameChoices(s.name, [s.name].concat(others)),
        s.name,
        guide('角柱的面數 = 底邊數 + 2，角錐的面數 = 底邊數 + 1：這個圖形的底有幾多條邊？',
          'fill', s.n,
          '對了！再對一對稜數。',
          summary)
      );
    }

    if (kind === 2) {
      // 側面形狀
      var n = U.randInt(3, 6);
      var isPyramid = U.randInt(0, 1) === 1;
      var shape = isPyramid ? '三角形' : '長方形';
      var solid = isPyramid ? pyramidSpec(n) : prismSpec(n);
      var otherShape = isPyramid ? '長方形' : '三角形';
      return mcQ(
        S(solid.name) + GH.lead('立體圖形的側面：') + GH.expr(CN_NUM[n] + (isPyramid ? '角錐' : '角柱') + '的側面是甚麼形狀？'),
        nameChoices(shape, ['三角形', '長方形', '圓形', '梯形', '正方形']),
        shape,
        guide(isPyramid ? '角錐的側面在頂點相遇：是甚麼形狀？' : '角柱的兩個底互相平行：側面是甚麼形狀？',
          'mc', 'side',
          '想一想側面怎樣連接兩個底。',
          isPyramid ? '角錐的底是多邊形，側面都是三角形，在頂點相遇。' + solid.name + '有 ' + n + ' 個三角形側面。' : '角柱的兩個底互相平行，側面都是長方形。' + solid.name + '有 ' + n + ' 個長方形側面。',
          [
            { value: 'side', label: '側面' },
            { value: 'base', label: '底面' }
          ])
      );
    }

    // 圓柱側面展開 + 正方體展開圖面數
    if (U.randInt(0, 1) === 1) {
      return mcQ(
        (D ? D.cylinderUnrollSvg() : '') + GH.lead('立體圖形的展開圖：') + GH.expr('圓柱的側面展開後是甚麼形狀？'),
        nameChoices('長方形', ['長方形', '圓形', '三角形', '梯形']),
        '長方形',
        guide('圓柱的側面是一個曲面：展開後會變成甚麼？',
          'mc', 'rect',
          '想像把汽水罐的招紙撕開攤平。',
          '圓柱的側面是一個曲面，展開後是一個長方形；上下兩個底是圓形。',
          [
            { value: 'rect', label: '長方形' },
            { value: 'circ', label: '圓形' }
          ])
      );
    }
    return mcQ(
      (D ? D.netSvg(['.#..', '####', '.#..']) : '') + GH.lead('立體圖形的展開圖：') + GH.expr('正方體的展開圖（紙樣）由幾個正方形組成？'),
      [
        { value: '6', label: '6 個' },
        { value: '4', label: '4 個' },
        { value: '5', label: '5 個' },
        { value: '8', label: '8 個' }
      ],
      '6',
      guide('正方體有幾個面？',
        'fill', 6,
        '對了！',
        '正方體有 6 個面，展開圖由 6 個正方形組成。')
    );
  }

  function generate(diff) {
    if (diff === 'easy') return genEasy();
    if (diff === 'hard') return genHard();
    return genNormal();
  }

  global.GenSolids = { generate: generate };
})(typeof window !== 'undefined' ? window : globalThis);
