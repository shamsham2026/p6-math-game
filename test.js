// Harness: load the real arena files in dependency order and stress-test
// all 16 generators (300 questions per difficulty each).
// Usage: node test.js   (run from ~/workspace/p6-math-game-build)
require('./js/fractions.js');
require('./js/utils.js');
require('./js/generators/helpers.js');
require('./js/diagrams.js');
require('./js/generators/dec4.js');
require('./js/generators/frac4.js');
require('./js/generators/conv.js');
require('./js/generators/avg.js');
require('./js/generators/pct.js');
require('./js/generators/ratio.js');
require('./js/generators/speed.js');
require('./js/generators/circle.js');
require('./js/generators/stats.js');
require('./js/generators/capvol.js');
require('./js/generators/alg.js');
require('./js/generators/solids.js');
require('./js/generators/nets.js');
require('./js/generators/sym.js');
require('./js/generators/mixper.js');
require('./js/generators/cross.js');
require('./js/generators/index.js');

var TOPICS = [
  ['dec4', globalThis.GenDec4], ['frac4', globalThis.GenFrac4],
  ['conv', globalThis.GenConv], ['avg', globalThis.GenAvg],
  ['pct', globalThis.GenPct], ['ratio', globalThis.GenRatio],
  ['speed', globalThis.GenSpeed], ['circle', globalThis.GenCircle],
  ['stats', globalThis.GenStats], ['capvol', globalThis.GenCapVol],
  ['alg', globalThis.GenAlg], ['solids', globalThis.GenSolids],
  ['nets', globalThis.GenNets], ['sym', globalThis.GenSym],
  ['mixper', globalThis.GenMixper], ['cross', globalThis.GenCross]
];

var bad = [];
var report = {};
var N = 300;

function gcd(a, b) {
  a = Math.abs(a); b = Math.abs(b);
  while (b !== 0) { var t = a % b; a = b; b = t; }
  return a === 0 ? 1 : a;
}

/** Convert a decimal answer to a lowest-terms {whole, n, d} object. */
function decimalToFrac(value) {
  var whole = Math.floor(value + 1e-9);
  var frac = value - whole;
  if (frac < 1e-9) return { whole: whole, n: 0, d: 1 };
  for (var d = 2; d <= 200; d++) {
    var n = Math.round(frac * d);
    if (n > 0 && Math.abs(n / d - frac) < 1e-9) {
      var g = gcd(n, d);
      return { whole: whole, n: n / g, d: d / g };
    }
  }
  return null;
}

TOPICS.forEach(function (entry) {
  var topicId = entry[0];
  var Gen = entry[1];
  if (!Gen) { bad.push(topicId + ' generator missing'); return; }
  report[topicId] = {};
  ['easy', 'normal', 'hard', 'expert'].forEach(function (diff) {
    var counts = { total: 0, fill: 0, mc: 0, tf: 0, multi: 0, word: 0, noGuide: 0 };
    var prompts = {};
    var maxDup = 0;
    for (var i = 0; i < N; i++) {
      var q;
      try { q = Gen.generate(diff); } catch (e) { bad.push(topicId + '/' + diff + ' throw: ' + e.message); continue; }
      counts.total++;
      if (!q) { bad.push(topicId + '/' + diff + ' null question'); continue; }
      if (q.topic !== topicId) bad.push(topicId + '/' + diff + ' wrong topic: ' + q.topic);
      if (!q.promptHtml) bad.push(topicId + '/' + diff + ' empty prompt');
      if (typeof q.answer === 'undefined' || q.answer === null) { bad.push(topicId + '/' + diff + ' no answer'); continue; }
      if (typeof q.accept !== 'function') { bad.push(topicId + '/' + diff + ' no accept()'); continue; }
      counts[q.type] = (counts[q.type] || 0) + 1;
      if (q.type !== 'fill' && q.type !== 'mc' && q.type !== 'tf' && q.type !== 'multi' && q.type !== 'compare') {
        bad.push(topicId + '/' + diff + ' unknown type ' + q.type);
      }
      // --- accept() accepts its own answer ---
      if (q.type === 'fill') {
        if (typeof q.answer === 'number') {
          if (!isFinite(q.answer)) bad.push(topicId + '/' + diff + ' non-finite answer');
          if (q.answer < 0) bad.push(topicId + '/' + diff + ' negative answer ' + q.answer + ' :: ' + q.promptHtml.replace(/<[^>]+>/g, ''));
          if (q.answer > 100000) bad.push(topicId + '/' + diff + ' answer too big ' + q.answer);
          if (!q.accept(String(q.answer))) bad.push(topicId + '/' + diff + ' accept() rejects own answer (string) :: ' + q.promptHtml.replace(/<[^>]+>/g, ''));
          if (!q.accept(q.answer)) bad.push(topicId + '/' + diff + ' accept() rejects own answer (number)');
          if (q.inputMode === 'fraction') {
            var obj = decimalToFrac(q.answer);
            if (!obj) bad.push(topicId + '/' + diff + ' cannot build fraction object for ' + q.answer);
            else if (!q.accept(obj)) bad.push(topicId + '/' + diff + ' accept() rejects own fraction object ' + JSON.stringify(obj) + ' :: ' + q.promptHtml.replace(/<[^>]+>/g, ''));
            // 最簡分數題：未約簡的等值分數必須被拒絕
            if (topicId === 'conv' && q.promptHtml.indexOf('最簡分數') >= 0) {
              var n100 = Math.round(q.answer * 100);
              if (gcd(n100, 100) > 1) {
                if (q.accept({ whole: 0, n: n100, d: 100 })) bad.push(topicId + '/' + diff + ' accept() takes unsimplified ' + n100 + '/100');
              }
            }
          }
        } else if (typeof q.answer === 'string') {
          if (!q.accept(q.answer)) bad.push(topicId + '/' + diff + ' accept() rejects own string answer ' + q.answer);
          // 比：未化簡的比必須被拒絕
          if (topicId === 'ratio' && q.promptHtml.indexOf('化為最簡整數比') >= 0) {
            var parts = q.answer.split(':');
            var doubled = (Number(parts[0]) * 2) + ':' + (Number(parts[1]) * 2);
            if (q.accept(doubled)) bad.push(topicId + '/' + diff + ' ratio accept() takes unsimplified ' + doubled);
          }
        } else {
          bad.push(topicId + '/' + diff + ' fill answer bad type ' + typeof q.answer);
        }
      } else if (q.type === 'mc' || q.type === 'tf' || q.type === 'compare') {
        if (!q.accept(q.answer)) bad.push(topicId + '/' + diff + ' accept() rejects own answer (' + q.type + ')');
      } else if (q.type === 'multi') {
        if (!q.accept(q.answer)) bad.push(topicId + '/' + diff + ' accept() rejects own answer (multi)');
      }
      // --- MC integrity ---
      if (q.type === 'mc') {
        if (!q.choices || q.choices.length < 2) bad.push(topicId + '/' + diff + ' mc with <2 choices');
        else {
          var vals = q.choices.map(function (c) { return String(c.value); });
          var uniqVals = {};
          vals.forEach(function (v) { uniqVals[v] = 1; });
          if (Object.keys(uniqVals).length !== vals.length) bad.push(topicId + '/' + diff + ' mc duplicate choice values');
          if (vals.indexOf(String(q.answer)) === -1) bad.push(topicId + '/' + diff + ' mc answer not among choices: ' + q.answer);
          q.choices.forEach(function (c) {
            if (!c.label && !c.labelHtml) bad.push(topicId + '/' + diff + ' mc choice without label');
          });
          if (q.answerHtml === undefined || q.answerHtml === 'undefined') bad.push(topicId + '/' + diff + ' mc answerHtml undefined');
        }
      }
      // --- guide ---
      if (q.guide) {
        if (typeof q.guide.stepAnswer === 'undefined') bad.push(topicId + '/' + diff + ' guide missing stepAnswer');
        else if (typeof q.guide.stepAnswer !== 'number' && typeof q.guide.stepAnswer !== 'string') bad.push(topicId + '/' + diff + ' guide stepAnswer bad type');
        if (!q.guide.explainHtml) bad.push(topicId + '/' + diff + ' guide missing explainHtml');
        if (!q.guide.stepPromptHtml) bad.push(topicId + '/' + diff + ' guide missing stepPromptHtml');
      } else {
        counts.noGuide++;
      }
      if (q.promptHtml && q.promptHtml.indexOf('q-word') >= 0) counts.word++;
      prompts[q.promptHtml] = (prompts[q.promptHtml] || 0) + 1;
    }
    var uniq = Object.keys(prompts).length;
    Object.keys(prompts).forEach(function (k) { if (prompts[k] > maxDup) maxDup = prompts[k]; });
    counts.uniquePrompts = uniq + '/' + N;
    counts.maxDup = maxDup;
    report[topicId][diff] = counts;
  });
});

// --- registry smoke test ---
var order = globalThis.Topics.TOPIC_ORDER;
var regBad = [];
if (order.length !== 16) regBad.push('TOPIC_ORDER length ' + order.length + ' (want 16)');
TOPICS.forEach(function (entry) {
  if (order.indexOf(entry[0]) === -1) regBad.push('missing from TOPIC_ORDER: ' + entry[0]);
  if (!globalThis.Topics.TOPICS[entry[0]]) regBad.push('missing from TOPICS: ' + entry[0]);
  ['easy', 'normal', 'hard', 'expert'].forEach(function (diff) {
    try { globalThis.Topics.generateOne(entry[0], diff); }
    catch (e) { regBad.push('generateOne fails ' + entry[0] + '/' + diff + ': ' + e.message); }
  });
});
try { globalThis.Topics.generateRound('sym', 10, 'normal'); }
catch (e) { regBad.push('generateRound fails: ' + e.message); }

console.log('=== per-topic results (300/difficulty) ===');
console.log(JSON.stringify(report, null, 2));
console.log('=== registry ===');
console.log(regBad.length === 0 ? 'OK: 16 topics, all generateOne + generateRound work' : 'REGISTRY FAILURES: ' + JSON.stringify(regBad));
console.log('=== BAD (' + bad.length + ') ===');
if (bad.length) {
  var shown = {};
  bad.forEach(function (b) {
    var key = b.split(' :: ')[0];
    if (!shown[key]) { shown[key] = 1; console.log('- ' + b); }
  });
  console.log('(deduped to ' + Object.keys(shown).length + ' distinct messages)');
} else {
  console.log('0 bad — all checks passed');
}
process.exit(bad.length || regBad.length ? 1 : 0);
