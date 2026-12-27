import { DIGITS, LAYOUT } from '../../../../shared/loshu';
import type { Digit } from '../../../../shared/loshu';
import { CROSSINGS, NUMBERS, PLANES } from '../../lib/content';
import type { Plane } from '../../lib/content';
import type { Reading } from './LoShuApp';

const join = (a: (string | number)[]) => a.length < 2 ? String(a[0] ?? '') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`;
const at = (d: Digit) => { const i = LAYOUT.indexOf(d); return [30 + (i % 3) * 60, 30 + Math.floor(i / 3) * 60]; };

/** The grid with the given lines drawn through it. */
function LineArt({ lines, cross, counts }: { lines: Plane[]; cross?: Digit; counts: Record<Digit, number> }) {
  const on = new Set(lines.flatMap((l) => l.digits));
  return (
    <svg viewBox="0 0 180 180" aria-hidden="true">
      {lines.map((l) => {
        const [x1, y1] = at(l.digits[0]), [x2, y2] = at(l.digits[2]);
        return <line key={l.name} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#1a63d8" strokeWidth="46" strokeLinecap="round" />;
      })}
      {cross && <circle cx={at(cross)[0]} cy={at(cross)[1]} r="27" fill="#fbbc05" />}
      {DIGITS.map((d) => (
        <text key={d} x={at(d)[0]} y={at(d)[1]} textAnchor="middle" dominantBaseline="central" fontSize="32" fontWeight="800"
          fontFamily="'Gabarito Variable',Gabarito,sans-serif" fill={d === cross ? '#202124' : on.has(d) ? '#fff' : counts[d] ? '#9aa0a6' : '#dadce0'}>{d}</text>
      ))}
    </svg>
  );
}

/** The part of a line's reading that depends on this person's own numbers. */
function personal(plane: Plane, { grid, driver, conductor }: Reading): string {
  const out: string[] = [];
  const has = (d: Digit) => plane.digits.includes(d);
  if (driver === conductor && has(driver)) out.push(`Your driver and conductor are both ${driver}, which sits on this line, so it colours your nature and your path.`);
  else if (has(driver) && has(conductor)) out.push(`Your driver ${driver} and conductor ${conductor} both sit on this line, so it is central to who you are.`);
  else if (has(driver)) out.push(`Your driver ${driver} sits on this line, so it shows in your everyday nature.`);
  else if (has(conductor)) out.push(`Your conductor ${conductor} sits on this line, so expect it to grow stronger as life goes on.`);

  const heavy = plane.digits.filter((d) => grid.counts[d] >= 3);
  const double = plane.digits.filter((d) => grid.counts[d] === 2);
  if (heavy.length) out.push(`${join(heavy)} ${heavy.length > 1 ? 'appear' : 'appears'} three times or more, so ${heavy.length > 1 ? 'they lead' : 'it leads'} the line and can drown out the others.`);
  else if (double.length) out.push(`${join(double)} ${double.length > 1 ? 'each appear' : 'appears'} twice, which makes the line stronger.`);

  const onlyFrom = (s: 'name' | 'kua') => plane.digits.find((d) => grid.counts[d] > 0 && grid.tokens.every((t) => t.digit !== d || t.source === s));
  const viaName = onlyFrom('name'), viaKua = onlyFrom('kua');
  if (viaName) out.push(`Your name number ${viaName} is what completes it, so a different spelling could open this line again.`);
  if (viaKua) out.push(`Your Kua number ${viaKua} is what completes it.`);
  return out.join(' ');
}

export default function Patterns({ reading }: { reading: Reading }) {
  const { grid } = reading;
  const planes = PLANES.map((p) => ({ ...p, gaps: p.digits.filter((d) => grid.counts[d] === 0) }));
  const full = planes.filter((p) => p.gaps.length === 0);
  const open = planes.filter((p) => p.gaps.length > 0).sort((a, b) => a.gaps.length - b.gaps.length);
  const crossings = DIGITS
    .map((d) => ({ d, lines: full.filter((p) => p.digits.includes(d)) }))
    .filter((c) => c.lines.length > 1)
    .sort((a, b) => b.lines.length - a.lines.length || grid.counts[b.d] - grid.counts[a.d]);

  return (
    <section id="patterns" className="ls-sec">
      <h2>{full.length ? `${full.length} of 8 lines ${full.length === 1 ? 'forms' : 'form'} in your grid` : 'No full line in your grid yet'}</h2>
      <p className="ls-lead">{full.length
        ? 'A line forms when all three of its numbers are present, straight or diagonal. These are your built-in strengths.'
        : 'That is common, and it isn’t a bad sign. Your strengths work as single numbers, and the lines below show which ones are closest to joining up.'}</p>
      {full.length > 0 && (
        <ul className="ls-lines">
          {full.map((p) => {
            const own = personal(p, reading);
            return (
              <li key={p.name}>
                <LineArt lines={[p]} counts={grid.counts} />
                <div>
                  <h3>{p.name}: {p.digits.join('-')}</h3>
                  <p className="ls-quiet">{p.shape}</p>
                  <p>{p.reading}</p>
                  {own && <p>{own}</p>}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {crossings.length > 0 && <>
        <h2 className="ls-sub">Where your lines cross</h2>
        <ul className="ls-lines">
          {crossings.slice(0, 3).map(({ d, lines }) => (
            <li key={d}>
              <LineArt lines={lines} cross={d} counts={grid.counts} />
              <div>
                <h3>{d} joins {lines.length} lines</h3>
                <p className="ls-quiet">{join(lines.map((l) => l.name))}</p>
                <p>{CROSSINGS[d]}</p>
              </div>
            </li>
          ))}
        </ul>
      </>}

      {open.length > 0 && <>
        <h2 className="ls-sub">{full.length ? 'Lines still open' : 'Your closest lines'}</h2>
        <ul className="ls-planes">
          {open.map((p) => (
            <li key={p.name}>
              <span className="ls-mini" aria-hidden="true">
                {LAYOUT.map((d) => <i key={d} className={p.digits.includes(d) ? (grid.counts[d] ? 'on' : 'gap') : ''}>{p.digits.includes(d) ? d : ''}</i>)}
              </span>
              <div><h3>{p.name}</h3><p>{p.about}</p><p className="ls-state">{p.gaps.length === 3 ? 'All three missing' : `Needs ${join(p.gaps)}`}</p></div>
            </li>
          ))}
        </ul>
      </>}

      <h2 className="ls-sub">{grid.missing.length ? 'Working with your missing numbers' : 'No missing numbers'}</h2>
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
