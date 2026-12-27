import { useState } from 'react';
import { personalMonth, personalYear } from '../../../../shared/loshu';
import type { BirthDate } from '../../../../shared/loshu';
import { MONTHS, NUMBERS } from '../../lib/content';

export default function YearAhead({ dob }: { dob: BirthDate }) {
  const now = new Date();
  const thisYear = now.getFullYear();
  const [picked, setPicked] = useState(thisYear);
  const years = Array.from({ length: 9 }, (_, i) => thisYear - 1 + i);
  const year = years.includes(picked) ? picked : thisYear;
  const n = personalYear(dob, year);
  return (
    <section id="year" className="ls-sec">
      <h2>{year} is a personal year {n}</h2>
      <p className="ls-lead">{NUMBERS[n].year}</p>
      <div className="ls-years" role="group" aria-label="Choose a year">
        {years.map((y) => (
          <button type="button" key={y} aria-pressed={y === year} onClick={() => setPicked(y)}>
            <b>{personalYear(dob, y)}</b><span>{y}</span>{y === thisYear && <small>This year</small>}
          </button>
        ))}
      </div>
      <h3>Month by month in {year}</h3>
      <ol className="ls-months">
        {MONTHS.map((m, i) => (
          <li key={m} className={year === thisYear && i === now.getMonth() ? 'is-now' : ''}>
            <span>{m.slice(0, 3)}</span><b>{personalMonth(dob, year, i + 1)}</b>
          </li>
        ))}
      </ol>
    </section>
  );
}
