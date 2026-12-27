import type { Digit } from './loshu.js';
export declare const letterValue: (ch: string) => number;
export declare const letters: (name: string) => {
    ch: string;
    value: number;
}[];
export declare const nameTotal: (name: string) => number;
export declare const nameNumber: (name: string) => Digit | null;
export type Tone = 'good' | 'mixed' | 'hard';
/** Compound numbers 10-52 after Cheiro, in our own words. Beyond 52 only the root is read. */
export declare const COMPOUNDS: Record<number, [Tone, string]>;
export type Verdict = 'aligned' | 'fair' | 'clash';
export declare function verdictFor(n: Digit, driver: Digit, conductor: Digit): Verdict;
/** All spellings of a word reachable in up to two edits, with their cost. */
export declare function variants(word: string): Map<string, number>;
export interface Suggestion {
    name: string;
    total: number;
    root: Digit;
    verdict: Verdict;
    fillsMissing: boolean;
    compound: [Tone, string] | null;
    score: number;
}
/**
 * Rank respellings: friendly to driver and conductor first, then numbers missing
 * from the grid, then a favourable compound total, then the smallest change.
 */
export declare function suggestNames(name: string, { driver, conductor, missing, includeSurname, limit }: {
    driver: Digit;
    conductor: Digit;
    missing: Digit[];
    includeSurname?: boolean;
    limit?: number;
}): Suggestion[];
/** Marks which letters of `next` are new compared with `prev` (longest common subsequence). */
export declare function changedLetters(prev: string, next: string): {
    ch: string;
    changed: boolean;
}[];
