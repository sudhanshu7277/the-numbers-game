import { useState } from 'react';
import { LAYOUT } from '../../../../shared/loshu';
import type { Digit, Source } from '../../../../shared/loshu';
import { MONTHS, NUMBERS } from '../../lib/content';
import type { Reading } from './LoShuApp';

const LABEL: Record<Source, string> = { date: 'birth date', driver: 'driver', conductor: 'conductor', kua: 'Kua', name: 'name' };

interface Props {
  reading: Reading; example: boolean; countKua: boolean; countName: boolean;
  onCountKua: (v: boolean) => void; onCountName: (v: boolean) => void;
}

export default function Grid({ reading, example, countKua, countName, onCountKua, onCountName }: Props) {
  const { grid, dob, activeName: name, driver, kua, nameNo } = reading;
  const [picked, setPicked] = useState<Digit | null>(null);
  const sel: Digit = picked ?? driver;
  const info = NUMBERS[sel];
  const n = grid.counts[sel];

  return (
    <div className="ls-board">
      <p className="ls-who">
        {example && <b>Example</b>} {name ? `${name}, ` : ''}{dob.day} {MONTHS[dob.month - 1]} {dob.year}
      </p>
      <div className="ls-grid" role="group" aria-label="Lo Shu grid. Choose a square to read it.">
        {LAYOUT.map((d) => {
          const all = grid.tokens.filter((t) => t.digit === d);
          const main = all.filter((t) => t.counted);
          const extra = all.filter((t) => !t.counted);
          const label = main.length
            ? `${d}, present ${main.length === 1 ? 'once' : `${main.length} times`}: ${main.map((t) => LABEL[t.source]).join(', ')}`
            : `${d}, missing`;
          return (
            <button type="button" key={d} aria-pressed={sel === d} aria-label={label}
              className={main.length ? 'ls-cell' : 'ls-cell is-missing'} onClick={() => setPicked(d)}>
              {main.length
                ? <span className="ls-digits" data-n={Math.min(main.length, 6)}>
                    {main.map((t, i) => <i key={i} className={`from-${t.source}`}>{d}</i>)}
                  </span>
                : <span className="ls-ghost">{d}</span>}
              {extra.length > 0 && <span className="ls-extra">
                {extra.map((t) => <i key={t.source} className={`tag-${t.source}`}>{t.source === 'kua' ? 'Kua' : 'Name'}</i>)}
              </span>}
            </button>
          );
        })}
      </div>
      <p className="ls-key" aria-label="Colour key">
        <span className="k-date">Birth date</span><span className="k-driver">Driver</span>
        <span className="k-conductor">Conductor</span><span className="k-kua">Kua</span><span className="k-name">Name</span>
      </p>
      <div className="ls-detail" aria-live="polite">
        <b className="ls-big">{sel}</b>
        <div>
          <h2>{info.area}</h2>
          <p>{n === 0 ? info.missing : n === 1 ? info.one : info.many}</p>
          <p className="ls-quiet">{n === 0 ? 'Missing' : n === 1 ? 'Appears once' : `Appears ${n} times`}. {info.planet}, {info.element.toLowerCase()}, {info.direction.toLowerCase()}.</p>
        </div>
      </div>
      <div className="ls-opts">
        <label htmlFor="ls-ck"><input id="ls-ck" type="checkbox" checked={countKua} disabled={!kua} onChange={(e) => onCountKua(e.target.checked)} /> Count Kua in the grid</label>
        <label htmlFor="ls-cn"><input id="ls-cn" type="checkbox" checked={countName} disabled={!nameNo} onChange={(e) => onCountName(e.target.checked)} /> Count the name number</label>
      </div>
    </div>
  );
}
