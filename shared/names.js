// Chaldean name numbers and same-sound spelling suggestions.
import { reduce, relation } from "./loshu.js";
const VALUES = {};
[[1, 'AIJQY'], [2, 'BKR'], [3, 'CGLS'], [4, 'DMT'], [5, 'EHNX'], [6, 'UVW'], [7, 'OZ'], [8, 'FP']]
    .forEach(([v, ls]) => String(ls).split('').forEach((l) => { VALUES[l] = Number(v); }));
const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const letterValue = (ch) => VALUES[plain(ch).toUpperCase()] ?? 0;
export const letters = (name) => [...plain(name)].filter((c) => letterValue(c) > 0).map((ch) => ({ ch, value: letterValue(ch) }));
export const nameTotal = (name) => letters(name).reduce((s, l) => s + l.value, 0);
export const nameNumber = (name) => {
    const t = nameTotal(name);
    return t ? reduce(t) : null;
};
/** Compound numbers 10-52 after Cheiro, in our own words. Beyond 52 only the root is read. */
export const COMPOUNDS = {
    10: ['good', 'Wheel of Fortune'], 11: ['hard', 'hidden trials'], 12: ['hard', 'sacrifice for others'],
    13: ['mixed', 'upheaval and change'], 14: ['mixed', 'movement and risk'], 15: ['good', 'charm and gifts'],
    16: ['hard', 'the Shattered Citadel'], 17: ['good', 'Star of the Magi'], 18: ['hard', 'inner conflict'],
    19: ['good', 'Prince of Heaven'], 20: ['mixed', 'the Awakening'], 21: ['good', 'Crown of the Magi'],
    22: ['hard', 'misplaced trust'], 23: ['good', 'Royal Star of the Lion'], 24: ['good', 'love and support'],
    25: ['good', 'strength through experience'], 26: ['hard', 'risky partnerships'], 27: ['good', 'the Sceptre'],
    28: ['hard', 'loss through trust'], 29: ['hard', 'uncertainty'], 30: ['mixed', 'the thinker'],
    31: ['mixed', 'the recluse'], 32: ['good', 'communication'], 33: ['good', 'love and support'],
    34: ['good', 'strength through experience'], 35: ['hard', 'risky partnerships'], 36: ['good', 'the Sceptre'],
    37: ['good', 'friendship and partnership'], 38: ['hard', 'uncertainty'], 39: ['mixed', 'the thinker'],
    40: ['mixed', 'the recluse'], 41: ['good', 'communication'], 42: ['good', 'love and support'],
    43: ['hard', 'upheaval'], 44: ['hard', 'risky partnerships'], 45: ['good', 'the Sceptre'],
    46: ['good', 'friendship and partnership'], 47: ['mixed', 'the thinker'], 48: ['mixed', 'the recluse'],
    49: ['good', 'communication'], 50: ['good', 'communication'], 51: ['good', 'sudden advancement'],
    52: ['hard', 'upheaval'],
};
export function verdictFor(n, driver, conductor) {
    const r = [relation(driver, n), relation(conductor, n)];
    if (r.includes('enemy'))
        return 'clash';
    return r.every((x) => x === 'friend') ? 'aligned' : 'fair';
}
const RULES = [
    [/(?<!a)a(?![aeiouy])/g, 'aa', 1],
    [/aa/g, 'a', 0.6],
    [/(?<!a)a$/g, 'ah', 1],
    [/(?<=[^aeiou])i(?![aeiouy])/g, 'ee', 1],
    [/(?<=[^aeiou])i(?![aeiouy])/g, 'y', 1.1],
    [/(?<=[^aeiou])i$/g, 'ie', 1.2],
    [/(?<=[^aeiouy])y$/g, 'i', 1],
    [/(?<=[^aeiouy])y$/g, 'ie', 1.2],
    [/(?<=[^aeiouy])y$/g, 'ey', 1.2],
    [/ee/g, 'i', 0.9],
    [/ee$/g, 'ie', 1.1],
    [/(?<=[^aeiouq])u(?![aeiouy])/g, 'oo', 1.1],
    [/oo/g, 'u', 1],
    [/(?<=[aeiou])([lnrstmpk])(?=[aeiouy])/g, (m) => m + m, 0.9],
    [/(?<=[aeiou])([lnst])$/g, (m) => m + m, 1.1],
    [/([lnrstmpkdg])\1/g, (m) => m[0], 0.6],
    [/(?<=[aeiou])([nk])$/g, (m) => `${m}e`, 1.6],
    [/(?<=.)v/g, 'w', 1.3],
    [/w(?=[aeiou])/g, 'v', 1.3],
    [/ph/g, 'f', 0.9],
    [/f/g, 'ph', 1.2],
    [/ck/g, 'k', 0.9],
    [/(?<=[aeiou])k$/g, 'ck', 1.1],
    [/c(?=[aour])/g, 'k', 1],
    [/k(?=[aour])/g, 'c', 1.4],
    [/h(?=n)/g, '', 1],
    [/(?<=h)n$/g, 'nn', 1.4],
    [/ed$/g, 'ad', 0.9],
    [/(?<=.)o(?=h[aeiou])/g, 'u', 1],
    [/x/g, 'ks', 1],
    [/ks(?!h)/g, 'x', 1],
    [/(?<=[aeiou])t(?=[aeiou])/g, 'th', 1.4],
    [/(?<=[aeiou])z(?=[aeiou])/g, 's', 1.2],
];
const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);
const readable = (w) => !/(.)\1\1/.test(w) && !/[aeiou]{4}/.test(w) && !/(.)\1(.)\2/.test(w) && !/hh|ahe|yh|aah$/.test(w);
function oneEdit(word) {
    const out = new Map();
    for (const [re, to, cost] of RULES) {
        for (const m of word.matchAll(re)) {
            const next = word.slice(0, m.index) + (typeof to === 'string' ? to : to(m[0])) + word.slice(m.index + m[0].length);
            if (next !== word && readable(next))
                out.set(next, Math.min(cost, out.get(next) ?? 9));
        }
    }
    return out;
}
/** All spellings of a word reachable in up to two edits, with their cost. */
export function variants(word) {
    const base = word.toLowerCase();
    const all = new Map([[base, 0]]);
    for (const [w1, c1] of oneEdit(base)) {
        all.set(w1, Math.min(c1, all.get(w1) ?? 9));
        for (const [w2, c2] of oneEdit(w1)) {
            const cost = c1 + c2 + 0.5;
            if (cost < (all.get(w2) ?? 9))
                all.set(w2, cost);
        }
    }
    return all;
}
/**
 * Rank respellings: friendly to driver and conductor first, then numbers missing
 * from the grid, then a favourable compound total, then the smallest change.
 */
export function suggestNames(name, { driver, conductor, missing, includeSurname = false, limit = 6 }) {
    const words = plain(name).trim().split(/\s+/).filter((w) => nameTotal(w) > 0);
    if (!words.length)
        return [];
    const slots = words.map((w, i) => {
        const editable = /^[a-z]{3,}$/i.test(w) && (i === 0 || (includeSurname && i === words.length - 1));
        if (!editable)
            return [[w, 0]];
        return [...variants(w)].map(([v, c]) => [c === 0 ? w : cap(v), c]);
    });
    let combos = [[[], 0]];
    for (const slot of slots) {
        combos = combos.flatMap(([ws, c]) => slot
            .filter(([, k]) => slots.length < 2 || c === 0 || k === 0 || c + k <= 2.6)
            .map(([w, k]) => [[...ws, w], c + k]));
    }
    const current = nameTotal(name);
    const seen = new Set();
    const perRoot = new Map();
    return combos
        .filter(([, cost]) => cost > 0)
        .map(([ws, cost]) => {
        const full = ws.join(' ');
        const total = nameTotal(full);
        const root = reduce(total);
        const compound = COMPOUNDS[total] ?? null;
        const fillsMissing = missing.includes(root);
        const pts = { friend: 3, neutral: 0, enemy: -9 };
        const score = pts[relation(driver, root)] * 1.2 + pts[relation(conductor, root)]
            + (fillsMissing ? 1.8 : 0)
            + (compound ? { good: 1.2, mixed: 0, hard: -3 }[compound[0]] : 0)
            - cost * 1.2;
        return { name: full, total, root, verdict: verdictFor(root, driver, conductor), fillsMissing, compound, score };
    })
        .filter((s) => s.total !== current && s.verdict !== 'clash' && s.compound?.[0] !== 'hard')
        .sort((a, b) => b.score - a.score)
        .filter((s) => {
        // Keep the list varied: no duplicates, at most three per name number.
        const n = perRoot.get(s.root) ?? 0;
        if (seen.has(s.name) || n >= 3)
            return false;
        seen.add(s.name);
        perRoot.set(s.root, n + 1);
        return true;
    })
        .slice(0, limit);
}
/** Marks which letters of `next` are new compared with `prev` (longest common subsequence). */
export function changedLetters(prev, next) {
    const a = plain(prev).toLowerCase(), b = next.toLowerCase();
    const t = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
    for (let i = a.length - 1; i >= 0; i--)
        for (let j = b.length - 1; j >= 0; j--)
            t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
    const out = [];
    for (let i = 0, j = 0; j < b.length;) {
        if (i < a.length && a[i] === b[j]) {
            out.push({ ch: next[j], changed: false });
            i++;
            j++;
        }
        else if (i < a.length && t[i + 1][j] >= t[i][j + 1])
            i++;
        else {
            out.push({ ch: next[j], changed: true });
            j++;
        }
    }
    return out;
}
