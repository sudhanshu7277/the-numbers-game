import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LAYOUT, bestNumbers, buildGrid, chineseYear, conductorOf, driverOf, isValidDate, kuaOf, personalYear, relation, DIGITS,
} from '../loshu.js';
import { changedLetters, nameNumber, nameTotal, suggestNames, verdictFor } from '../names.js';

const d = (day: number, month: number, year: number) => ({ day, month, year });

test('every line of the square sums to 15', () => {
  for (const l of [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]])
    assert.equal(l.reduce((s, i) => s + LAYOUT[i], 0), 15);
});

test('published case study: 16 July 1989, male', () => {
  const dob = d(16, 7, 1989);
  assert.equal(driverOf(dob), 7);
  assert.equal(conductorOf(dob), 5);
  assert.equal(kuaOf(dob, 'male'), 2);
  const g = buildGrid(dob);
  assert.deepEqual(g.missing, [2, 3, 4]);
  assert.deepEqual([g.counts[9], g.counts[7], g.counts[1], g.counts[5]], [2, 2, 2, 1]);
  // Kua and name number always count once known
  assert.deepEqual(buildGrid(dob, { kua: 2 }).missing, [3, 4]);
  assert.deepEqual(buildGrid(dob, { kua: 2, name: 3 }).missing, [4]);
});

test('single-digit days do not add the driver twice', () => {
  assert.equal(buildGrid(d(5, 1, 1996)).counts[5], 1);
});

test('kua examples from published formulas', () => {
  assert.equal(kuaOf(d(1, 6, 1985), 'male'), 6);
  assert.equal(kuaOf(d(1, 6, 1985), 'female'), 9);
  assert.equal(kuaOf(d(1, 6, 1981), 'male'), 1);
  assert.equal(kuaOf(d(1, 6, 2003), 'female'), 9);
  assert.equal(kuaOf(d(1, 6, 2003), 'male'), 6);
  assert.equal(kuaOf(d(1, 6, 2000), 'male'), 9);
  for (let y = 1900; y < 2100; y++) for (const g of ['male', 'female'] as const) {
    const k = kuaOf(d(1, 6, y), g);
    assert.ok(k >= 1 && k <= 9 && k !== 5);
  }
});

test('births before Chinese New Year use the previous year', () => {
  assert.equal(chineseYear(d(26, 1, 1941)), 1940);
  assert.equal(chineseYear(d(27, 1, 1941)), 1941);
});

test('date validation', () => {
  assert.ok(isValidDate(d(29, 2, 2000)));
  assert.ok(!isValidDate(d(29, 2, 1999)));
  assert.ok(!isValidDate(d(31, 4, 1990)));
  assert.ok(!isValidDate(d(NaN, 4, 1990)));
});

test('personal year', () => assert.equal(personalYear(d(27, 8, 1994), 2026), 9)); // 9+8+10=27

test('every driver and conductor pair has a best number', () => {
  for (const a of DIGITS) for (const b of DIGITS) {
    const { best, avoid } = bestNumbers(a, b);
    assert.ok(best.includes(5));
    assert.ok(!best.some((n) => avoid.includes(n)));
  }
  assert.equal(relation(1, 8), 'enemy');
});

test('Chaldean totals', () => {
  assert.equal(nameTotal('MIKE JONES'), 12 - 0 + 21); // 4+1+2+5, 1+7+5+5+3
  assert.equal(nameNumber('Zoë'), 1); // 7+7+5=19
  assert.equal(nameNumber('123'), null);
});

test('suggestions never clash, change the name, and match their own totals', () => {
  for (const name of ['Asha Verma', 'Sudhanshu', 'Vikram Singh', 'Li Wei', 'Priya', 'Mohammed Khan', 'X'])
    for (const a of DIGITS) for (const b of DIGITS)
      for (const s of suggestNames(name, { driver: a, conductor: b, missing: [5], includeSurname: true })) {
        assert.notEqual(verdictFor(s.root, a, b), 'clash');
        assert.equal(nameTotal(s.name), s.total);
        assert.notEqual(s.name, name);
      }
});

test('surname stays put unless included', () => {
  const s = suggestNames('Asha Verma', { driver: 9, conductor: 4, missing: [] });
  assert.ok(s.length > 0 && s.every((x) => x.name.endsWith(' Verma')));
});

test('changed letters', () => {
  assert.equal(changedLetters('Neha', 'Nehaa').filter((x) => x.changed).length, 1);
});
