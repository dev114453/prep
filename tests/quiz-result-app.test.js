const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../practice/quiz.js'), 'utf8');
const mapping = source.match(/^  function quizResultApp\(id\) \{[\s\S]*?^  \}/m);
assert.ok(mapping, 'quizResultApp must be available for extraction');
const quizResultApp = vm.runInNewContext(`(${mapping[0]})`);

const packages = {
  grol: 'grol',
  part107: 'dronepilot',
  epa608: 'trades',
  canada: 'canham',
  tech: 'hamtech',
  general: 'hamgeneral',
  extra: 'hamextra',
  gmdss: 'gmdss',
  cdl: 'cdl',
  captain: 'radiomarine'
};
for (const [id, suffix] of Object.entries(packages)) {
  assert.equal(quizResultApp(id)?.packageId, 'com.developer1021.' + suffix, id);
}
for (const id of ['ebt', 'unknown', 'constructor', '__proto__', undefined]) {
  assert.equal(quizResultApp(id), null, String(id));
}
