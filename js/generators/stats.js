/**
 * 統計圖 (6S1)
 * 改編自香港小學數學科遊戲平台 gBarChart（棒形圖讀數、總和、相差）、
 * gPictogram（象形圖）、gChartChoice（統計圖的選擇）
 * 加上：圓形圖（百分率 → 人數、由部分求總數）、折線圖平均數
 * - 圖表數據以真正的統計圖（棒形圖／象形圖／圓形圖／折線圖，SVG）呈現，
 *   棒頂／點上標明數值；Diagrams 未載入時退回小表格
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

  function numQ(prompt, ans, g) {
    var ex = {};
    if (g) ex.guide = g;
    return GH.fillQ('stats', prompt, ans, ex);
  }

  function mcQ(prompt, choices, ans, g) {
    var ex = {};
    if (g) ex.guide = g;
    return GH.choiceQ('stats', prompt, ans, choices, ex);
  }

  var CHART_TOPICS = [
    { labels: ['蘋果', '橙', '香蕉', '提子'], thing: '水果' },
    { labels: ['足球', '籃球', '游泳', '跑步'], thing: '運動' },
    { labels: ['紅色', '藍色', '綠色', '黃色'], thing: '顏色' },
    { labels: ['小說', '漫畫', '圖畫書', '雜誌'], thing: '圖書' },
    { labels: ['貓', '狗', '兔', '鳥'], thing: '寵物' },
    { labels: ['中文', '英文', '數學', '常識'], thing: '學科' },
    { labels: ['牛奶', '果汁', '汽水', '清水'], thing: '喝品' },
    { labels: ['巴士', '地鐵', '小巴', '的士'], thing: '交通工具' },
    { labels: ['白菜', '蘿蔔', '番茄', '薯仔'], thing: '蔬菜' },
    { labels: ['鋼琴', '小提琴', '長笛', '結他'], thing: '樂器' }
  ];

  /** 圖表數據以真正的統計圖（SVG）呈現，不再只用表格列數字。 */
  function tableHtml(labels, values, valueHead) {
    var h = '<table class="q-table"><tr><th>類別</th>';
    labels.forEach(function (l) { h += '<th>' + l + '</th>'; });
    h += '</tr><tr><th>' + (valueHead || '數量') + '</th>';
    values.forEach(function (v) { h += '<td>' + v + '</td>'; });
    h += '</tr></table>';
    return h;
  }

  function barValues(maxVal, step) {
    return [0, 1, 2, 3].map(function () { return Math.max(step, Math.round(U.randInt(1, maxVal / step)) * step); });
  }

  // ---------- 簡易 ----------
  function genEasy() {
    var kind = U.randInt(1, 2);

    if (kind === 1) {
      // 讀棒形圖一個數值
      var topic = U.pick(CHART_TOPICS);
      var values = barValues(50, 5);
      var idx = U.randInt(0, 3);
      var label = topic.labels[idx];
      var v = values[idx];
      return numQ(
        GH.lead('讀棒形圖：') + (D ? D.barChartSvg(topic.labels, values) : tableHtml(topic.labels, values)) + GH.expr('棒形圖顯示全班最喜歡的' + topic.thing + '，「' + label + '」的數量是多少？'),
        v,
        guide('看「' + label + '」那一格：數值是多少？',
          'fill', v,
          '對了！',
          '「' + label + '」的數量是 ' + v + '。')
      );
    }

    // 象形圖讀數（一個符號代表 1、2、5 或 10）
    var topic2 = U.pick(CHART_TOPICS);
    var symVal = U.pick([1, 2, 5, 10]);
    var counts = topic2.labels.map(function () { return U.randInt(1, 9); });
    var idx2 = U.randInt(0, 3);
    var label2 = topic2.labels[idx2];
    var syms = counts[idx2];
    return numQ(
      GH.lead('讀象形圖：') + (D ? D.pictogramSvg(topic2.labels, counts, symVal) : tableHtml(topic2.labels, counts, '符號個數')) + GH.expr('象形圖顯示全班最喜歡的' + topic2.thing + '，一個符號代表 ' + symVal + ' 個。' + label2 + '有多少個？'),
      syms * symVal,
      guide(label2 + '有 ' + syms + ' 個符號，每個代表 ' + symVal + '：' + syms + ' × ' + symVal + ' = ?',
        'fill', syms * symVal,
        '對了！',
        label2 + '有 ' + syms + ' 個符號，每個代表 ' + symVal + '，即 ' + syms + ' × ' + symVal + ' = ' + (syms * symVal) + '。')
    );
  }

  // ---------- 普通 ----------
  function genNormal() {
    var kind = U.randInt(1, 3);

    if (kind === 1) {
      // 四類總和
      var topic = U.pick(CHART_TOPICS);
      var values = barValues(100, 10);
      var total = values.reduce(function (s, x) { return s + x; }, 0);
      return numQ(
        GH.lead('讀棒形圖：') + (D ? D.barChartSvg(topic.labels, values) : tableHtml(topic.labels, values)) + GH.expr('棒形圖顯示全班最喜歡的' + topic.thing + '，四類合共多少？'),
        total,
        guide('把四類的數值相加：' + values.join(' + ') + ' = ?',
          'fill', total,
          '對了！',
          '四類合共 ' + values.join(' + ') + ' = ' + total + '。')
      );
    }

    if (kind === 2) {
      // 最多比最少多多少
      var topic2 = U.pick(CHART_TOPICS);
      var values2 = barValues(100, 10);
      var max = Math.max.apply(null, values2);
      var min = Math.min.apply(null, values2);
      return numQ(
        GH.lead('讀棒形圖：') + (D ? D.barChartSvg(topic2.labels, values2) : tableHtml(topic2.labels, values2)) + GH.expr('棒形圖顯示全班最喜歡的' + topic2.thing + '，最多的一類比最少的一類多多少？'),
        max - min,
        guide('最多是多少？最少是多少？先找出最多和最少。',
          'fill', max,
          '對了！再減最少 ' + min + '。',
          '最多是 ' + max + '，最少是 ' + min + '，相差 ' + max + ' − ' + min + ' = ' + (max - min) + '。')
      );
    }

    // 圓形圖：百分率 → 人數
    var topic3 = U.pick(CHART_TOPICS);
    var total3 = U.pick([100, 200, 300, 400, 500, 600]);
    var p = U.pick([5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 75, 80, 90]);
    var label3 = topic3.labels[U.randInt(0, 3)];
    var count = total3 * p / 100;
    return numQ(
      (D ? D.pieSvg(p, label3) : '') + GH.word('圓形圖顯示全校 ' + total3 + ' 名學生最喜歡的' + topic3.thing + '，其中喜歡「' + label3 + '」的佔 ' + p + '%。喜歡「' + label3 + '」的學生有多少名？'),
      count,
      guide(total3 + ' 的 ' + p + '% 是多少？先求 ' + total3 + ' × ' + p + ' ÷ 100。',
        'fill', count,
        '對了！',
        '喜歡「' + label3 + '」的學生有 ' + total3 + ' × ' + p + '% = ' + count + ' 名。')
    );
  }

  /** Build a 5-day series with exact integer mean `avg` (for line charts). */
  function lineSeries(avg) {
    var nums = [];
    var remaining = avg * 5;
    for (var i = 0; i < 4; i++) {
      var v = U.randInt(Math.max(1, avg - 6), avg + 6);
      v = Math.max(1, Math.min(remaining - (4 - i), v));
      nums.push(v);
      remaining -= v;
    }
    nums.push(remaining);
    return nums;
  }

  // ---------- 挑戰 ----------
  function genHard() {
    var kind = U.randInt(1, 5);

    if (kind === 5) {
      // 折線圖兩組比較：兩組五日平均相差多少
      var days = ['星期一', '星期二', '星期三', '星期四', '星期五'];
      var avgA = U.randInt(15, 40);
      var avgB = U.randInt(10, 35);
      if (avgA === avgB) avgB = avgA + 5;
      var numsA = lineSeries(avgA);
      var numsB = lineSeries(avgB);
      var hi = Math.max(avgA, avgB), lo = Math.min(avgA, avgB);
      var hiName = avgA > avgB ? '甲組' : '乙組';
      var loName = avgA > avgB ? '乙組' : '甲組';
      return numQ(
        GH.lead('讀折線圖：') + '<div style="display:flex;gap:8px;justify-content:center"><div style="flex:1;max-width:330px">' + (D ? D.lineChartSvg(days, numsA) : tableHtml(days, numsA, '分鐘')) + '<p style="text-align:center">甲組</p></div><div style="flex:1;max-width:330px">' + (D ? D.lineChartSvg(days, numsB) : tableHtml(days, numsB, '分鐘')) + '<p style="text-align:center">乙組</p></div></div>' + GH.expr('兩組同學五日內每天做的運動分鐘如圖。平均來說，' + hiName + '比' + loName + '每天多做運動多少分鐘？'),
        hi - lo,
        guide('先求甲組平均：甲組五日總分鐘除以 5。',
          'fill', avgA,
          '對了！甲組平均 ' + avgA + ' 分鐘，乙組平均 ' + avgB + ' 分鐘。',
          '甲組平均 ' + avgA + ' 分鐘，乙組平均 ' + avgB + ' 分鐘；相差 ' + hi + ' − ' + lo + ' = ' + (hi - lo) + ' 分鐘。')
      );
    }

    if (kind === 4) {
      // Pre-S1 數據判斷：根據棒形圖，以下哪句正確？
      var topic = U.pick(CHART_TOPICS);
      var vals = barValues(40, 5);
      var total = vals.reduce(function (a, b) { return a + b; }, 0);
      var maxV = Math.max.apply(null, vals), minV = Math.min.apply(null, vals);
      if (maxV === minV) return genHard();
      var maxLabel = topic.labels[vals.indexOf(maxV)];
      var minLabel = topic.labels[vals.indexOf(minV)];
      var trueKind = U.pick(['max', 'min', 'total', 'one']);
      var trueText;
      if (trueKind === 'max') trueText = '最多人喜歡的是「' + maxLabel + '」';
      else if (trueKind === 'min') trueText = '最少人喜歡的是「' + minLabel + '」';
      else if (trueKind === 'total') trueText = '一共有 ' + total + ' 人接受調查';
      else { var li = U.randInt(0, 3); trueText = '喜歡「' + topic.labels[li] + '」的有 ' + vals[li] + ' 人'; }
      var falseTexts = [
        '最多人喜歡的是「' + minLabel + '」',
        '最少人喜歡的是「' + maxLabel + '」',
        '一共有 ' + (total + 10) + ' 人接受調查'
      ];
      var choices = [{ value: trueText, label: trueText }];
      falseTexts.forEach(function (t) { choices.push({ value: t, label: t }); });
      return mcQ(
        GH.lead('讀棒形圖：') + (D ? D.barChartSvg(topic.labels, vals) : tableHtml(topic.labels, vals, '人數')) + GH.expr('棒形圖顯示全班最喜歡的' + topic.thing + '，以下哪句正確？'),
        U.shuffle(choices),
        trueText,
        guide('先看哪一個最多、哪一個最少：最多那類有多少人？',
          'fill', maxV,
          '對了！再數總數。',
          '最多的是「' + maxLabel + '」' + maxV + ' 人；最少的是「' + minLabel + '」' + minV + ' 人；總共 ' + total + ' 人。')
      );
    }

    if (kind === 1) {
      // 兩步：由部分和百分率求總數（總數特意選成 100 的倍數，令 1% 是整數人）
      var topic = U.pick(CHART_TOPICS);
      var p = U.pick([10, 20, 25, 30, 40, 50]);
      var total = U.randInt(1, 4) * 100;
      var part = total * p / 100;
      var label = topic.labels[U.randInt(0, 3)];
      return numQ(
        (D ? D.pieSvg(p, label) : '') + GH.word('圓形圖顯示全班最喜歡的' + topic.thing + '，其中喜歡「' + label + '」的佔 ' + p + '%，共有 ' + part + ' 人。全班共有多少人？'),
        total,
        guide(part + ' 人佔 ' + p + '%：1% 是多少人？先求 ' + part + ' ÷ ' + p + '。',
          'fill', part / p,
          '對了！再乘 100 就是全班人數。',
          '1% = ' + part + ' ÷ ' + p + ' = ' + (part / p) + ' 人；全班 = ' + (part / p) + ' × 100 = ' + total + ' 人。')
      );
    }

    if (kind === 2) {
      // 折線圖平均數：五日數值求平均
      var days = ['星期一', '星期二', '星期三', '星期四', '星期五'];
      var avg = U.randInt(10, 40);
      var nums = [];
      var remaining = avg * 5;
      for (var i = 0; i < 4; i++) {
        var v = U.randInt(Math.max(1, avg - 6), avg + 6);
        v = Math.max(1, Math.min(remaining - (4 - i), v));
        nums.push(v);
        remaining -= v;
      }
      nums.push(remaining);
      var total2 = nums.reduce(function (s, x) { return s + x; }, 0);
      return numQ(
        GH.lead('讀折線圖：') + (D ? D.lineChartSvg(days, nums) : tableHtml(days, nums, '分鐘')) + GH.expr('折線圖顯示小文五日內每天做的運動分鐘，小文平均每天做運動多少分鐘？'),
        avg,
        guide('先求五日總分鐘：' + nums.join(' + ') + ' = ?',
          'fill', total2,
          '對了！再除以 5。',
          '平均每天 = ' + total2 + ' ÷ 5 = ' + avg + ' 分鐘。')
      );
    }

    // 統計圖的選擇
    var choice = U.pick([
      ['調查全班同學最喜歡的水果（每人選一類），用哪種統計圖最適合？', '棒形圖', '比較不同類別的數量，用棒形圖最清楚。'],
      ['記錄一星期內每天的氣溫變化，用哪種統計圖最適合？', '折線圖', '折線圖最能顯示數據隨時間的變化。'],
      ['顯示全班學生最喜歡的運動佔整體的比例，用哪種統計圖最適合？', '圓形圖', '圓形圖最能顯示各部分佔整體的比例。']
    ]);
    return mcQ(
      GH.lead('統計圖的選擇：') + GH.expr(choice[0]),
      U.shuffle([
        { value: '棒形圖', label: '棒形圖' },
        { value: '折線圖', label: '折線圖' },
        { value: '圓形圖', label: '圓形圖' },
        { value: '散點圖', label: '散點圖' }
      ]),
      choice[1],
      guide('想一想：要比較數量、看變化，還是看比例？',
        'mc', 'think',
        '三種圖各有用途。',
        choice[2],
        [
          { value: 'think', label: '想一想用途' },
          { value: 'guess', label: '憑感覺' }
        ])
    );
  }

  // ---------- 專家 ----------
  function genExpert() {
    var kind = U.randInt(1, 3);

    if (kind === 1) {
      // 雙棒形圖比較：甲班與乙班同一類別相差多少
      var topic = U.pick(CHART_TOPICS);
      var valsA = barValues(50, 5);
      var valsB = barValues(50, 5);
      var idx = U.randInt(0, 3);
      if (valsA[idx] === valsB[idx]) valsB[idx] = Math.max(5, valsB[idx] - 5);
      var label = topic.labels[idx];
      var diff = Math.abs(valsA[idx] - valsB[idx]);
      var more = valsA[idx] > valsB[idx] ? '甲班' : '乙班';
      var less = valsA[idx] > valsB[idx] ? '乙班' : '甲班';
      return numQ(
        GH.lead('讀棒形圖：') + '<div style="display:flex;gap:8px;justify-content:center"><div style="flex:1;max-width:330px">' + (D ? D.barChartSvg(topic.labels, valsA) : tableHtml(topic.labels, valsA)) + '<p style="text-align:center">甲班</p></div><div style="flex:1;max-width:330px">' + (D ? D.barChartSvg(topic.labels, valsB) : tableHtml(topic.labels, valsB)) + '<p style="text-align:center">乙班</p></div></div>' + GH.expr('兩班最喜歡的' + topic.thing + '如圖。喜歡「' + label + '」的，' + more + '比' + less + '多多少人？'),
        diff,
        guide('先看甲班「' + label + '」有多少人？',
          'fill', valsA[idx],
          '對了！乙班「' + label + '」有 ' + valsB[idx] + ' 人。',
          '甲班「' + label + '」有 ' + valsA[idx] + ' 人，乙班有 ' + valsB[idx] + ' 人；相差 ' + Math.max(valsA[idx], valsB[idx]) + ' − ' + Math.min(valsA[idx], valsB[idx]) + ' = ' + diff + ' 人。')
      );
    }

    if (kind === 2) {
      // 圓形圖兩部分求和
      var topic2 = U.pick(CHART_TOPICS);
      var total2 = U.pick([200, 300, 400, 500]);
      var p1 = U.pick([10, 20, 25, 30]);
      var p2 = U.pick([15, 25, 35, 40]);
      var l1 = topic2.labels[0], l2 = topic2.labels[1];
      var sum = total2 * (p1 + p2) / 100;
      return numQ(
        (D ? '<div style="display:flex;gap:8px;justify-content:center"><div style="flex:1;max-width:330px">' + D.pieSvg(p1, l1) + '</div><div style="flex:1;max-width:330px">' + D.pieSvg(p2, l2) + '</div></div>' : '') + GH.word('圓形圖顯示全校 ' + total2 + ' 名學生最喜歡的' + topic2.thing + '，其中喜歡「' + l1 + '」的佔 ' + p1 + '%，喜歡「' + l2 + '」的佔 ' + p2 + '%。喜歡「' + l1 + '」或「' + l2 + '」的學生共有多少名？'),
        sum,
        guide('先求喜歡「' + l1 + '」的有多少人：' + total2 + ' × ' + p1 + '% = ?',
          'fill', total2 * p1 / 100,
          '對了！再加喜歡「' + l2 + '」的 ' + (total2 * p2 / 100) + ' 人。',
          '喜歡「' + l1 + '」的有 ' + (total2 * p1 / 100) + ' 人，喜歡「' + l2 + '」的有 ' + (total2 * p2 / 100) + ' 人；合共 ' + sum + ' 人。')
      );
    }

    // 折線圖增減率：星期一到星期五的增減百分率
    var days = ['星期一', '星期五'];
    var start = U.pick([10, 20, 25, 40, 50]);
    var pct = U.pick([10, 20, 25, 50, 100]);
    var up = U.randInt(0, 1) === 1;
    var end = up ? start * (100 + pct) / 100 : start * (100 - pct) / 100;
    if (end !== Math.floor(end)) { start = 20; pct = 50; end = up ? 30 : 10; }
    return numQ(
      GH.lead('讀折線圖：') + (D ? D.lineChartSvg(days, [start, end]) : tableHtml(days, [start, end], '分鐘')) + GH.expr('折線圖顯示小文星期一和星期五每天做的運動分鐘。由星期一到星期五，運動時間' + (up ? '增加' : '減少') + '了百分之幾？'),
      pct,
      guide('先求變化了多少分鐘：' + Math.max(start, end) + ' − ' + Math.min(start, end) + ' = ?',
        'fill', Math.abs(end - start),
        '對了！再除以星期一的 ' + start + ' 分鐘。',
        '變化了 ' + Math.abs(end - start) + ' 分鐘；增減率 = ' + Math.abs(end - start) + ' ÷ ' + start + ' = ' + pct + '%。')
    );
  }

  function generate(diff) {
    if (diff === 'easy') return genEasy();
    if (diff === 'hard') return genHard();
    if (diff === 'expert') return genExpert();
    return genNormal();
  }

  global.GenStats = { generate: generate };
})(typeof window !== 'undefined' ? window : globalThis);
