import { useMemo, useState } from 'react';
import { DIGITS, bestNumbers, reduce } from '../../../../shared/loshu';
import { COMPOUNDS, changedLetters, letterValue, nameTotal, suggestNames, verdictFor } from '../../../../shared/names';
import Fit from './Fit';
import type { Reading } from './LoShuApp';

const list = (a: number[]) => a.join(', ').replace(/, (\d)$/, ' and $1');

export default function NameLab({ reading, example, onChoose }: { reading: Reading; example: boolean; onChoose: (name: string) => void }) {
  const { name, activeName, driver, conductor, grid } = reading;
  const [trial, setTrial] = useState(activeName);
  const [surname, setSurname] = useState(false);
  const [copied, setCopied] = useState('');
  // Judge gaps without the current name's own number, since a new spelling would replace it.
  const missing = useMemo(
    () => DIGITS.filter((d) => !grid.tokens.some((t) => t.digit === d && t.source !== 'name')), [grid]);
  const targets = bestNumbers(driver, conductor);
  const suggestions = useMemo(
    () => suggestNames(name, { driver, conductor, missing, includeSurname: surname }),
    [name, driver, conductor, missing, surname],
  );
  const multi = name.split(/\s+/).filter((w) => nameTotal(w) > 0).length > 1;

  const total = nameTotal(trial);
  const root = total ? reduce(total) : null;
  const compound = COMPOUNDS[total];
  const verdict = root && verdictFor(root, driver, conductor);
  const heavy = compound?.[0] === 'hard';
  const own = trial.trim() === name;
  const headline = !root ? 'Type a name to see its number'
    : verdict === 'clash' ? `${own ? 'This name' : 'This spelling'} clashes with your birth numbers`
    : verdict === 'aligned' && !heavy ? `${own ? 'This name already fits. No change needed' : 'This spelling fits both numbers'}`
    : verdict === 'aligned' ? 'The number fits, but the total is a heavy one'
    : heavy ? 'Workable, with a heavy total' : 'Workable, but not the strongest fit';

  const copy = async (s: string) => {
    try { await navigator.clipboard.writeText(s); setCopied(s); } catch { setCopied(''); }
  };

  return (
    <section id="name" className="ls-sec">
      <h2>{example ? 'Your name, letter by letter' : 'Does your name fit your numbers?'}</h2>
      {!name && <p className="ls-lead">Add your name in the form at the top to get spelling suggestions, or try one here.</p>}
      <div className="ls-lab">
        <label className="ls-field" htmlFor="ls-trial"><span>Try a spelling</span>
          <input id="ls-trial" value={trial} maxLength={60} spellCheck={false} onChange={(e) => setTrial(e.target.value)} />
        </label>
        <div className="ls-tiles" aria-hidden="true">
          {trial.trim().split(/\s+/).filter(Boolean).map((w, i) => (
            <span key={i} className="ls-word">
              {[...w].map((ch, j) => <span key={j} className="ls-tile"><b>{ch}</b><i>{letterValue(ch) || '·'}</i></span>)}
            </span>
          ))}
        </div>
        <div className="ls-result" aria-live="polite">
          <p className="ls-sum"><span>{total || '–'}</span>{total > 9 && <><em>becomes</em><strong>{root}</strong></>}</p>
          <div>
            <h3>{headline}</h3>
            {root && <Fit n={root} driver={driver} conductor={conductor} />}
            {compound && <p className="ls-quiet">Total {total}: {compound[1]}{heavy ? ', a total practitioners usually avoid' : compound[0] === 'good' ? ', read as favourable' : ''}.</p>}
            {!own && name && <p className="ls-acts">
              {!example && root && (trial.trim() === activeName
                ? <b className="ls-inuse">In use in your reading</b>
                : <button type="button" className="ls-btn" onClick={() => onChoose(trial.trim())}>Use this spelling</button>)}
              <button type="button" className="ls-link" onClick={() => { setTrial(name); if (activeName !== name) onChoose(''); }}>Back to {name}</button>
            </p>}
          </div>
        </div>
      </div>

      <div className="ls-sughead">
        <div>
          <h3>Suggested spellings</h3>
          <p>
            Best name numbers for driver {driver} and conductor {conductor}: <b>{list(targets.best)}</b>.
            {targets.avoid.length > 0 && <> Avoid {list(targets.avoid)}.</>}
          </p>
        </div>
        {multi && <label htmlFor="ls-sur"><input id="ls-sur" type="checkbox" checked={surname} onChange={(e) => setSurname(e.target.checked)} /> Also change the surname</label>}
      </div>
      {suggestions.length > 0 ? (
        <ol className="ls-sugs">
          {suggestions.map((s) => (
            <li key={s.name}>
              <p className="ls-newname">{changedLetters(name, s.name).map((l, i) => l.changed ? <mark key={i}>{l.ch}</mark> : l.ch)}</p>
              <p className="ls-math"><span>{s.total}</span> becomes <strong>{s.root}</strong></p>
              <div className="ls-why">
                <Fit n={s.root} driver={driver} conductor={conductor} />
                <p className="ls-quiet">
                  {[s.fillsMissing && `Brings in ${s.root}, missing from your birth numbers`, s.compound && `${s.total} is ${s.compound[1]}`].filter(Boolean).join('. ')}
                </p>
              </div>
              <p className="ls-acts">
                <button type="button" className="ls-btn" onClick={() => { setTrial(s.name); document.getElementById('name')?.scrollIntoView(); }}>Try it</button>
                <button type="button" className="ls-link" onClick={() => copy(s.name)}>{copied === s.name ? 'Copied' : 'Copy'}</button>
              </p>
            </li>
          ))}
        </ol>
      ) : name && (
        <p className="ls-none">No small change to this name lands on a good number. {multi && !surname ? 'Try including the surname, or' : 'Try'} adding a middle name or initial in the box above.</p>
      )}
      <p className="ls-quiet ls-note">Suggestions keep the sound of the name and follow numerology tradition, not evidence. Many people use a new spelling only in signatures and online, and leave legal documents as they are.</p>
    </section>
  );
}
