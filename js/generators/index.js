(function (global) {
  'use strict';

  var TOPICS = {
    dec4: { id: 'dec4', name: '小數四則', icon: '0.5', gen: function (d) { return global.GenDec4.generate(d); } },
    frac4: { id: 'frac4', name: '分數四則', icon: '½', gen: function (d) { return global.GenFrac4.generate(d); } },
    conv: { id: 'conv', name: '小數分數互化', icon: '⇄', gen: function (d) { return global.GenConv.generate(d); } },
    avg: { id: 'avg', name: '平均數', icon: 'x̄', gen: function (d) { return global.GenAvg.generate(d); } },
    pct: { id: 'pct', name: '百分數', icon: '%', gen: function (d) { return global.GenPct.generate(d); } },
    ratio: { id: 'ratio', name: '比', icon: '2:3', gen: function (d) { return global.GenRatio.generate(d); } },
    speed: { id: 'speed', name: '速率', icon: 'km/h', gen: function (d) { return global.GenSpeed.generate(d); } },
    circle: { id: 'circle', name: '圓周與面積', icon: '○', gen: function (d) { return global.GenCircle.generate(d); } },
    stats: { id: 'stats', name: '統計圖', icon: '▮▮▮', gen: function (d) { return global.GenStats.generate(d); } },
    capvol: { id: 'capvol', name: '容量體積', icon: 'L', gen: function (d) { return global.GenCapVol.generate(d); } },
    alg: { id: 'alg', name: '簡易方程／代數', icon: 'x', gen: function (d) { return global.GenAlg.generate(d); } },
    solids: { id: 'solids', name: '立體圖形', icon: '▣', gen: function (d) { return global.GenSolids.generate(d); } },
    nets: { id: 'nets', name: '紙樣', icon: '▦', gen: function (d) { return global.GenNets.generate(d); } },
    sym: { id: 'sym', name: '對稱', icon: '◇', gen: function (d) { return global.GenSym.generate(d); } },
    mixper: { id: 'mixper', name: '周界／體積／面積混合', icon: '▭', gen: function (d) { return global.GenMixper.generate(d); } },
    cross: { id: 'cross', name: '跨課題綜合', icon: '⧉', gen: function (d) { return global.GenCross.generate(d); } }
  };

  var TOPIC_ORDER = [
    'dec4', 'frac4', 'conv',
    'avg', 'pct', 'ratio',
    'speed', 'circle', 'stats',
    'capvol', 'alg', 'solids',
    'nets', 'sym', 'mixper',
    'cross'
  ];

  function generateOne(topicId, diff) {
    var t = TOPICS[topicId];
    if (!t || !t.gen) throw new Error('Unknown topic: ' + topicId);
    return t.gen(diff);
  }

  // 同一題 = 同題型 + 同題目 + 同答案（選項次序不計）。一局之內絕不重複。
  // 與小三版同一做法（p3-math-game commit 2124c709）。
  function questionKey(q) {
    var a = q && q.answer;
    try { a = JSON.stringify(a); } catch (e) { a = String(a); }
    return (q ? q.type : '') + '|' + (q ? q.promptHtml : '') + '|' + a;
  }

  function generateRound(topicId, count, diff) {
    var list = [];
    var seen = {};
    var guard = 0;
    while (list.length < count && guard < count * 8) {
      guard++;
      try {
        var q = generateOne(topicId, diff);
        var k = questionKey(q);
        if (seen[k]) continue;
        seen[k] = true;
        list.push(q);
      } catch (e) {
        console.warn(e);
      }
    }
    // 安全網：若某課題某級別的獨特題目少過一局題數，補回重複題，
    // 保證一局永遠唔會唔夠題（正常情況下唔會行到呢度）。
    guard = 0;
    while (list.length < count && guard < count * 8) {
      guard++;
      try {
        list.push(generateOne(topicId, diff));
      } catch (e) {
        console.warn(e);
      }
    }
    return list;
  }

  global.Topics = {
    TOPICS: TOPICS,
    TOPIC_ORDER: TOPIC_ORDER,
    generateOne: generateOne,
    generateRound: generateRound,
    questionKey: questionKey
  };
})(typeof window !== 'undefined' ? window : globalThis);
