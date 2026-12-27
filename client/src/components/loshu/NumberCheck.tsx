import { useState } from 'react';
import { bestNumbers, reduce } from '../../../../shared/loshu';
import type { Digit } from '../../../../shared/loshu';
import { letterValue, verdictFor } from '../../../../shared/names';
import { NUMBERS } from '../../lib/content';
import Fit from './Fit';

export default function NumberCheck({ driver, conductor }: { driver: Digit; conductor: Digit }) {
  const [text, setText] = useState('');
  const total = [...text].reduce((s, c) => s + (/\d/.test(c) ? Number(c) : letterValue(c)), 0);
  const n = total ? reduce(total) : null;
  const { best, fair, avoid } = bestNumbers(driver, conductor);
  const groups = [['Best', best], ['Fine', fair], ['Avoid', avoid]] as const;
  return (
    <section id="check" className="ls-sec ls-check">
      <div>
        <h2>Check any number</h2>
        <p className="ls-lead">A mobile, a car plate, a house or an account name. Letters use the same values as your name.</p>
        <label className="ls-field" htmlFor="ls-any"><span>Number to check</span>
          <input id="ls-any" value={text} maxLength={40} placeholder="MH 12 AB 3456" autoComplete="off" spellCheck={false} onChange={(e) => setText(e.target.value)} />
        </label>
        <div className="ls-out" aria-live="polite">
          {n ? <>
            <b className="ls-big">{n}</b>
            <div>
              <h3>{{ aligned: 'A good match', fair: 'Fine to use', clash: 'Not a match' }[verdictFor(n, driver, conductor)]}</h3>
              <Fit n={n} driver={driver} conductor={conductor} />
              <p className="ls-quiet">Adds to {total}. {NUMBERS[n].planet}: {NUMBERS[n].area.toLowerCase()}.</p>
            </div>
          </> : <p className="ls-quiet">The result shows here as you type. Nothing you enter is saved.</p>}
        </div>
      </div>
      <dl className="ls-groups">
        {groups.map(([t, ds]) => (
          <div key={t} className={`g-${t.toLowerCase()}`}><dt>{t}</dt>
            <dd>{ds.length ? ds.map((d) => <b key={d}>{d}</b>) : <span className="ls-quiet">None</span>}</dd></div>
        ))}
        <p className="ls-quiet">Good days for driver {driver} and conductor {conductor}: {[...new Set([NUMBERS[driver].day, NUMBERS[conductor].day])].join(' and ')}.</p>
      </dl>
    </section>
  );
}
