// No-repeat test: 16 topics x 4 difficulties x 5 rounds of 10 via
// Topics.generateRound — zero duplicates inside any round, and no two
// consecutive rounds identical (same topic + difficulty).
// Usage: node test-norepeat.js
require('./js/fractions.js');
require('./js/utils.js');
require('./js/generators/helpers.js');
require('./js/diagrams.js');
['dec4','frac4','conv','avg','pct','ratio','speed','circle','stats','capvol','alg','solids','nets','sym','mixper','cross'].forEach(function (t) {
  require('./js/generators/' + t + '.js');
});
require('./js/generators/index.js');
var Topics = globalThis.Topics;

var bad = [];
var rounds = 0, dups = 0, shortRounds = 0, identicalPairs = 0;
Topics.TOPIC_ORDER.forEach(function (tid) {
  ['easy', 'normal', 'hard', 'expert'].forEach(function (diff) {
    var prev = null;
    for (var r = 0; r < 5; r++) {
      var list = Topics.generateRound(tid, 10, diff);
      rounds++;
      if (list.length !== 10) { shortRounds++; bad.push(tid + '/' + diff + ' round ' + r + ' has ' + list.length + ' questions'); }
      var seen = {};
      list.forEach(function (q) {
        var k = Topics.questionKey(q);
        if (seen[k]) { dups++; bad.push(tid + '/' + diff + ' round ' + r + ' duplicate: ' + k.slice(0, 90)); }
        seen[k] = true;
      });
      var sig = list.map(function (q) { return Topics.questionKey(q); }).join('||');
      if (prev !== null && prev === sig) { identicalPairs++; bad.push(tid + '/' + diff + ' rounds ' + (r - 1) + ' and ' + r + ' identical'); }
      prev = sig;
    }
  });
});
console.log('rounds: ' + rounds + ', duplicates inside rounds: ' + dups + ', short rounds: ' + shortRounds + ', identical consecutive rounds: ' + identicalPairs);
if (bad.length) {
  console.log('=== BAD (' + bad.length + ') ===');
  bad.slice(0, 20).forEach(function (b) { console.log('- ' + b); });
  process.exit(1);
}
console.log('0 bad — no repeats inside any round, consecutive rounds differ');
