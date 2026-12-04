const test = require('node:test');
const assert = require('node:assert');
const { getSpoilingItems, buildEmailText } = require('../notifications/notifs');

const items = [
  { name: 'cilantro', status: 'Use Soon', addedOn: '2026-11-10' },
  { name: 'broccoli', status: 'Past Typical Window', addedOn: '2026-11-01' },
  { name: 'mango', status: 'Fresh', addedOn: '2026-12-01' },
];

//this checks only use soon items are picked
test('getSpoilingItems keeps only Use Soon items', () => {
  const result = getSpoilingItems(items);
  assert.strictEqual(result.length, 1);
  assert.strictEqual(result[0].name, 'cilantro');
});

//this checks nothing is picked when nothing is spoiling
test('getSpoilingItems returns empty list when nothing is spoiling', () => {
  const fresh = [{ name: 'mango', status: 'Fresh', addedOn: '2026-12-01' }];
  assert.deepStrictEqual(getSpoilingItems(fresh), []);
});

//this checks an empty pantry does not crash
test('getSpoilingItems handles an empty pantry', () => {
  assert.deepStrictEqual(getSpoilingItems([]), []);
});

//this checks the email greets the user and lists each item with its date
test('buildEmailText includes username and each item', () => {
  const text = buildEmailText('nour', getSpoilingItems(items));
  assert.ok(text.includes('Hello nour'));
  assert.ok(text.includes('- cilantro (added 2026-11-10)'));
  assert.ok(!text.includes('broccoli'));
});