export type Digit = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type Gender = 'female' | 'male';
export type Relation = 'friend' | 'neutral' | 'enemy';
export interface BirthDate {
    day: number;
    month: number;
    year: number;
}
export declare const DIGITS: Digit[];
/** Reading order of the Lo Shu square: every row, column and diagonal sums to 15. */
export declare const LAYOUT: Digit[];
export declare const digitSum: (n: number) => number;
/** Reduce to 1-9. Lo Shu practice does not stop at master numbers 11, 22, 33. */
export declare function reduce(n: number): Digit;
export declare function isValidDate({ day, month, year }: BirthDate): boolean;
export declare const isFuture: ({ day, month, year }: BirthDate, now?: Date) => boolean;
export declare const driverOf: (dob: BirthDate) => Digit;
export declare const conductorTotal: (dob: BirthDate) => number;
export declare const conductorOf: (dob: BirthDate) => Digit;
/** Births before Chinese New Year belong to the previous year in the Kua formula. */
export declare function chineseYear({ day, month, year }: BirthDate): number;
export declare function kuaOf(dob: BirthDate, gender: Gender): Digit;
export type Source = 'date' | 'driver' | 'conductor' | 'kua' | 'name';
export interface Token {
    digit: Digit;
    source: Source;
    counted: boolean;
}
export interface GridOptions {
    kua?: Digit | null;
    name?: Digit | null;
    countKua?: boolean;
    countName?: boolean;
}
export interface Grid {
    tokens: Token[];
    counts: Record<Digit, number>;
    present: Digit[];
    missing: Digit[];
}
/**
 * Every non-zero digit of the date, plus the conductor, plus the driver when the
 * day has two digits (for days 1-9 the driver is already in the date).
 * Kua and name number are shown, and only counted when asked.
 */
export declare function buildGrid(dob: BirthDate, opts?: GridOptions): Grid;
export declare const relation: (of: Digit, to: Digit) => Relation;
/** best: friendly to both birth numbers. fair: clashes with neither. avoid: clashes with at least one. */
export declare function bestNumbers(driver: Digit, conductor: Digit): {
    best: Digit[];
    fair: Digit[];
    avoid: Digit[];
};
export declare const personalYear: (dob: BirthDate, year: number) => Digit;
export declare const personalMonth: (dob: BirthDate, year: number, month: number) => Digit;
