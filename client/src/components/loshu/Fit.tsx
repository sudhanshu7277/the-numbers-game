import { relation } from '../../../../shared/loshu';
import type { Digit } from '../../../../shared/loshu';

const WORD = { friend: 'Friendly', neutral: 'Neutral', enemy: 'Clashes' } as const;
const MARK = { friend: 'M4 10.5l4 4 8-9', neutral: 'M4 10h12', enemy: 'M5 5l10 10M15 5L5 15' } as const;

/** How a number sits with the driver and the conductor. Icon plus words, never colour alone. */
export default function Fit({ n, driver, conductor }: { n: Digit; driver: Digit; conductor: Digit }) {
  return (
    <ul className="ls-fit">
      {([['driver', driver], ['conductor', conductor]] as const).map(([who, d]) => {
        const r = relation(d, n);
        return (
          <li key={who} className={`r-${r}`}>
            <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d={MARK[r]} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            {WORD[r]} {r === 'enemy' ? 'with' : 'to'} {who} {d}
          </li>
        );
      })}
    </ul>
  );
}
