import { useRef } from 'react';
import { conductorOf, driverOf, kuaOf } from '../../../../shared/loshu';
import type { BirthDate, Gender } from '../../../../shared/loshu';
import { nameNumber } from '../../../../shared/names';
import { MONTHS } from '../../lib/content';

export interface Details { name: string; day: string; month: string; year: string; gender: Gender | ''; chosenName: string }

interface Props { value: Details; error: string; saved: boolean; accounts: boolean; dob: BirthDate | null; onChange: (d: Details) => void; onClear: () => void }

/** The number a field produces, shown inside the field's own block as soon as it is known. */
function Answer({ label, n, tone }: { label: string; n: number | null; tone: string }) {
  return (
    <span className={`ls-ans a-${tone}`}>
      <b key={String(n)} className={n ? 'is-in' : ''}>{n ?? '?'}</b>{label}
    </span>
  );
}

export default function DetailsForm({ value, error, saved, accounts, dob, onChange, onClear }: Props) {
  const month = useRef<HTMLSelectElement>(null);
  const set = (patch: Partial<Details>) => onChange({ ...value, ...patch });
  const day = parseInt(value.day, 10);
  const driver = day >= 1 && day <= 31 ? driverOf({ day, month: 1, year: 2000 }) : null;
  const digits = (s: string, n: number) => s.replace(/\D/g, '').slice(0, n);

  return (
    <form className="ls-form" onSubmit={(e) => e.preventDefault()} autoComplete="off">
      <label className="ls-block f-name" htmlFor="ls-name">
        <span className="ls-bhead"><span className="ls-btitle">Full name <small>As you spell it</small></span>
          <Answer label="Name" n={nameNumber(value.chosenName || value.name)} tone="name" /></span>
        <input id="ls-name" value={value.name} maxLength={60} placeholder="Asha Verma" spellCheck={false}
          onChange={(e) => set({ name: e.target.value, chosenName: '' })} />
      </label>
      <div className="ls-block f-date" role="group" aria-labelledby="ls-dob-title" aria-describedby={error ? 'ls-dob-error' : undefined}>
        <div className="ls-bhead"><span className="ls-btitle" id="ls-dob-title">Date of birth</span>
          <span className="ls-answers"><Answer label="Driver" n={driver} tone="driver" /><Answer label="Conductor" n={dob && conductorOf(dob)} tone="conductor" /></span></div>
        <div className="ls-dob">
          <label htmlFor="ls-day"><span>Day</span>
            <input id="ls-day" inputMode="numeric" placeholder="27" value={value.day} aria-invalid={!!error}
              onChange={(e) => {
                const day = digits(e.target.value, 2);
                set({ day });
                if (day.length === 2 && day.length > value.day.length) month.current?.focus();
              }} />
          </label>
          <label htmlFor="ls-month"><span>Month</span>
            <select id="ls-month" ref={month} value={value.month} aria-invalid={!!error}
              onChange={(e) => set({ month: e.target.value })}>
              <option value="">Choose</option>
              {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
            </select>
          </label>
          <label htmlFor="ls-year"><span>Year</span>
            <input id="ls-year" inputMode="numeric" placeholder="1994" value={value.year} aria-invalid={!!error}
              onChange={(e) => set({ year: digits(e.target.value, 4) })} />
          </label>
        </div>
        {error && <p id="ls-dob-error" className="ls-error" role="alert">{error}</p>}
      </div>
      <div className="ls-block f-kua" role="radiogroup" aria-labelledby="ls-kua-title">
        <div className="ls-bhead"><span className="ls-btitle" id="ls-kua-title">Kua formula <small>Differs for women and men. Optional</small></span>
          <Answer label="Kua" n={dob && value.gender ? kuaOf(dob, value.gender) : null} tone="kua" /></div>
        <div className="ls-seg">
          {(['female', 'male'] as const).map((g) => (
            <label key={g} htmlFor={`ls-${g}`}>
              <input type="radio" id={`ls-${g}`} name="ls-gender" checked={value.gender === g} onChange={() => set({ gender: g })} />
              <span>{g === 'female' ? 'Female' : 'Male'}</span>
            </label>
          ))}
        </div>
      </div>
      <p className="ls-quiet">
        {saved ? 'This reading is saved to your account.' : accounts ? 'Your details stay in this browser unless you save them to an account.' : 'Your details stay in this browser.'}{' '}
        {Object.values(value).some(Boolean) && <button type="button" className="ls-link" onClick={onClear}>Start a new one</button>}
      </p>
    </form>
  );
}
