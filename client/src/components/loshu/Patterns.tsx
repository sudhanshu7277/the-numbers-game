import { LAYOUT } from '../../../../shared/loshu';
import type { Grid } from '../../../../shared/loshu';
import { NUMBERS, PLANES } from '../../lib/content';

const STATE = ['Empty', '1 of 3', '2 of 3', 'Complete'];

export default function Patterns({ grid }: { grid: Grid }) {
  const planes = PLANES.map((p) => ({ ...p, have: p.digits.filter((d) => grid.counts[d] > 0).length }))
    .sort((a, b) => b.have - a.have);
  const full = planes.filter((p) => p.have === 3).length;
  return (
    <section id="patterns" className="ls-sec">
      <h2>{full ? `${full} of 8 lines ${full === 1 ? 'is' : 'are'} complete` : 'No line is complete yet'}</h2>
      <ul className="ls-planes">
        {planes.map((p) => (
          <li key={p.name} className={`have-${p.have}`}>
            <span className="ls-mini" aria-hidden="true">
              {LAYOUT.map((d) => <i key={d} className={p.digits.includes(d) ? (grid.counts[d] ? 'on' : 'gap') : ''}>{p.digits.includes(d) ? d : ''}</i>)}
            </span>
            <div><h3>{p.name}</h3><p>{p.about}</p><p className="ls-state">{STATE[p.have]}</p></div>
          </li>
        ))}
      </ul>
      <h2 className="ls-gaph">{grid.missing.length ? 'Working with your missing numbers' : 'No missing numbers'}</h2>
      {grid.missing.length > 0 && (
        <ul className="ls-gaps">
          {grid.missing.map((d) => (
            <li key={d}>
              <b className="ls-big">{d}</b>
              <div>
                <h3>{NUMBERS[d].area}</h3>
                <p>{NUMBERS[d].missing}</p>
                <p><strong>Try this:</strong> {NUMBERS[d].habit}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
