// 弱觀念跟進題測試：模擬作答觸發弱觀念，驗證跟進題只屬同一觀念、4-8題、新題唔重用錯題。
// Usage: node test-followup.js [--record <path.md>]
require('./js/fractions.js');
require('./js/utils.js');
require('./js/generators/helpers.js');
require('./js/diagrams.js');
require('./js/generators/dec4.js');
require('./js/generators/frac4.js');
require('./js/generators/pct.js');
require('./js/generators/index.js');
require('./js/analysis.js');

var TOPIC_NAMES = { dec4: '小數四則', frac4: '分數四則', pct: '百分數' };
var DIFFS = ['easy', 'normal', 'hard', 'expert'];
var strip = function (s) { return String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60); };
var failures = [];
var rows = [];

// 1) 每題都有觀念標記
['dec4', 'frac4', 'pct'].forEach(function (topic) {
  DIFFS.forEach(function (diff) {
    for (var i = 0; i < 200; i++) {
      var q = Topics.generateOne(topic, diff);
      if (!q.concept || !Analysis.conceptOf(q) || Analysis.conceptOf(q).id !== q.concept) {
        failures.push(topic + '/' + diff + ' 無觀念標記: ' + strip(q.promptHtml));
      }
    }
  });
});

// 2) 模擬作答：每課題每個觀念錯2題、其他觀念答啱 -> 分析卡弱觀念 -> 跟進題
['dec4', 'frac4', 'pct'].forEach(function (topic) {
  Analysis.CONCEPTS[topic].forEach(function (concept) {
    // 搵兩題弱觀念題做「答錯原題」
    var wrongQs = Analysis.generateFollowUp(topic, concept.id, 4, DIFFS, []).slice(0, 2);
    if (wrongQs.length < 2) { failures.push(topic + '/' + concept.id + ' 搵唔到原題'); return; }
    var events = wrongQs.map(function (q) { return { question: q, ok: false }; });
    // 其他觀念各答啱一題（搵到先加）
    Analysis.CONCEPTS[topic].forEach(function (other) {
      if (other.id === concept.id) return;
      var qs = Analysis.generateFollowUp(topic, other.id, 4, DIFFS, []);
      if (qs.length) events.push({ question: qs[0], ok: true });
    });
    var ana = Analysis.analyse(topic, events, []);
    if (!ana || !ana.weakConcept || ana.weakConcept.id !== concept.id) {
      failures.push(topic + '/' + concept.id + ' 分析卡弱觀念唔啱: ' + (ana && ana.weakConcept && ana.weakConcept.id));
      return;
    }
    var follow = Analysis.generateFollowUp(topic, ana.weakConcept.id, ana.followCount,
      ['normal', 'hard'], wrongQs);
    var wrongKeys = {};
    wrongQs.forEach(function (q) { wrongKeys[Topics.questionKey(q)] = true; });
    var mixed = follow.filter(function (q) { return q.concept !== concept.id; });
    var reused = follow.filter(function (q) { return wrongKeys[Topics.questionKey(q)]; });
    var keys = {};
    var dup = follow.filter(function (q) {
      var k = Topics.questionKey(q);
      if (keys[k]) return true; keys[k] = true; return false;
    });
    if (follow.length < 4 || follow.length > 8) failures.push(topic + '/' + concept.id + ' 題數 ' + follow.length);
    if (mixed.length) failures.push(topic + '/' + concept.id + ' 混題 ' + mixed.length);
    if (reused.length) failures.push(topic + '/' + concept.id + ' 重用錯題 ' + reused.length);
    if (dup.length) failures.push(topic + '/' + concept.id + ' 跟進題重複 ' + dup.length);
    rows.push({
      topic: TOPIC_NAMES[topic], concept: concept.name, conceptId: concept.id,
      count: follow.length, mixed: mixed.length, reused: reused.length,
      questions: follow.map(function (q) { return strip(q.promptHtml); })
    });
  });
});

console.log('跟進題測試：' + rows.length + ' 組（3課題 × 每個觀念）');
rows.forEach(function (r) {
  console.log('- ' + r.topic + '｜弱觀念：' + r.concept + '｜' + r.count + '題｜混題' + r.mixed + '｜重用錯題' + r.reused);
});
if (failures.length) {
  console.log('FAILURES:\n' + failures.join('\n'));
  process.exit(1);
}
console.log('全部通過：每組4-8題、全部同一弱觀念、無混題、無重用錯題、無重複。');

var recIdx = process.argv.indexOf('--record');
if (recIdx >= 0 && process.argv[recIdx + 1]) {
  var fs = require('fs');
  var md = '# 小六競技場弱觀念跟進題測試紀錄\n\n' +
    '日期：' + new Date().toISOString().slice(0, 10) + '　方法：模擬作答（弱觀念錯2題、其他觀念答啱），經分析卡判定弱觀念後抽跟進題。\n\n' +
    '| 課題 | 模擬弱觀念 | 跟進題數 | 每題所屬觀念 | 混題 | 重用錯題 |\n|---|---|---|---|---|---|\n' +
    rows.map(function (r) {
      return '| ' + r.topic + ' | ' + r.concept + ' | ' + r.count + ' | 全部「' + r.concept + '」 | ' + r.mixed + ' | ' + r.reused + ' |';
    }).join('\n') +
    '\n\n## 每組跟進題目（抽查）\n\n' +
    rows.map(function (r) {
      return '### ' + r.topic + '｜' + r.concept + '\n' +
        r.questions.map(function (q, i) { return (i + 1) + '. ' + q; }).join('\n');
    }).join('\n\n') +
    '\n\n結論：' + rows.length + ' 組全部通過——每組4至8題、全部屬於同一弱觀念、無混入其他觀念、無重用答錯原題、組內無重複。\n\n設計及製作：沈美玉主任\n';
  fs.writeFileSync(process.argv[recIdx + 1], md);
  console.log('紀錄已寫：' + process.argv[recIdx + 1]);
}
