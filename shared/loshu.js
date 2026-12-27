// Lo Shu grid engine, shared by the client and the API. Pure functions, no UI.
// Conventions are explained in README.md. Types live next to this file in loshu.d.ts.
export const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
/** Reading order of the Lo Shu square: every row, column and diagonal sums to 15. */
export const LAYOUT = [4, 9, 2, 3, 5, 7, 8, 1, 6];
export const digitSum = (n) => String(Math.abs(Math.trunc(n))).split('').reduce((s, d) => s + Number(d), 0);
/** Reduce to 1-9. Lo Shu practice does not stop at master numbers 11, 22, 33. */
export function reduce(n) {
    while (n > 9)
        n = digitSum(n);
    return n;
}
export function isValidDate({ day, month, year }) {
    if (![day, month, year].every(Number.isInteger))
        return false;
    if (year < 1900 || year > 2099)
        return false;
    const d = new Date(year, month - 1, day);
    return d.getFullYear() === year && d.getMonth() === month - 1 && d.getDate() === day;
}
export const isFuture = ({ day, month, year }, now = new Date()) => new Date(year, month - 1, day) > now;
const dobDigits = ({ day, month, year }) => `${day}${month}${year}`.split('').map(Number);
export const driverOf = (dob) => reduce(dob.day);
export const conductorTotal = (dob) => dobDigits(dob).reduce((a, b) => a + b, 0);
export const conductorOf = (dob) => reduce(conductorTotal(dob));
/** Births before Chinese New Year belong to the previous year in the Kua formula. */
export function chineseYear({ day, month, year }) {
    if (month > 2)
        return year;
    try {
        const parts = new Intl.DateTimeFormat('en-u-ca-chinese', { year: 'numeric' })
            .formatToParts(new Date(year, month - 1, day, 12));
        const related = parts.find((p) => p.type === 'relatedYear')?.value;
        if (related && /^\d{4}$/.test(related))
            return Number(related);
    }
    catch { /* fall through to the solar date */ }
    return month === 1 || day < 4 ? year - 1 : year;
}
export function kuaOf(dob, gender) {
    const year = chineseYear(dob);
    const s = year % 100 === 0 ? 0 : reduce(year % 100);
    const from2000 = year >= 2000;
    const raw = gender === 'male' ? (from2000 ? 9 : 10) - s : s + (from2000 ? 6 : 5);
    const kua = raw === 0 ? 9 : reduce(raw);
    if (kua === 5)
        return gender === 'male' ? 2 : 8;
    return kua;
}
/**
 * Every non-zero digit of the date, plus the conductor, plus the driver when the
 * day has two digits (for days 1-9 the driver is already in the date).
 * Kua and name number are shown, and only counted when asked.
 */
export function buildGrid(dob, opts = {}) {
    const tokens = dobDigits(dob).filter((d) => d !== 0)
        .map((d) => ({ digit: d, source: 'date', counted: true }));
    if (dob.day > 9)
        tokens.push({ digit: driverOf(dob), source: 'driver', counted: true });
    tokens.push({ digit: conductorOf(dob), source: 'conductor', counted: true });
    if (opts.kua)
        tokens.push({ digit: opts.kua, source: 'kua', counted: !!opts.countKua });
    if (opts.name)
        tokens.push({ digit: opts.name, source: 'name', counted: !!opts.countName });
    const counts = Object.fromEntries(DIGITS.map((d) => [d, tokens.filter((t) => t.counted && t.digit === d).length]));
    return {
        tokens, counts,
        present: DIGITS.filter((d) => counts[d] > 0),
        missing: DIGITS.filter((d) => counts[d] === 0),
    };
}
// Friendly / clashing numbers, seen from the row's number. Published tables differ;
// this is the common Indian driver-conductor table. Its 4 and 8 pairings (4-4, 4-8,
// 8-4, 8-8) are listed as both friend and enemy, so they are treated as neutral here.
const FRIENDS = {
    1: [1, 2, 3, 5, 6, 9], 2: [1, 2, 3, 5], 3: [1, 2, 3, 5, 7], 4: [1, 5, 6, 7], 5: [1, 2, 3, 5, 6],
    6: [1, 4, 5, 6, 7], 7: [1, 3, 4, 5, 6], 8: [3, 5, 6, 7], 9: [1, 3, 5],
};
const ENEMIES = {
    1: [8], 2: [4, 8, 9], 3: [6], 4: [2, 9], 5: [], 6: [3], 7: [], 8: [1, 2], 9: [2, 4],
};
export const relation = (of, to) => FRIENDS[of].includes(to) ? 'friend' : ENEMIES[of].includes(to) ? 'enemy' : 'neutral';
/** best: friendly to both birth numbers. fair: clashes with neither. avoid: clashes with at least one. */
export function bestNumbers(driver, conductor) {
    const rel = (d) => [relation(driver, d), relation(conductor, d)];
    return {
        best: DIGITS.filter((d) => rel(d).every((r) => r === 'friend')),
        fair: DIGITS.filter((d) => !rel(d).includes('enemy') && !rel(d).every((r) => r === 'friend')),
        avoid: DIGITS.filter((d) => rel(d).includes('enemy')),
    };
}
// Personal year: birth day + birth month + the calendar year, reduced.
export const personalYear = (dob, year) => reduce(digitSum(dob.day) + digitSum(dob.month) + digitSum(year));
export const personalMonth = (dob, year, month) => reduce(personalYear(dob, year) + month);
