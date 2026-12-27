import { useRef } from 'react';
import type { Gender } from '../../../../shared/loshu';
import { MONTHS } from '../../lib/content';

export interface Details { name: string; day: string; month: string; year: string; gender: Gender | ''; chosenName: string }

interface Props { value: Details; error: string; saved: boolean; onChange: (d: Details) => void; onClear: () => void }

export default function DetailsForm({ value, error, saved, onChange, onClear }: Props) {
  const month = useRef<HTMLSelectElement>(null);
  const set = (patch: Partial<Details>) => onChange({ ...value, ...patch });
  const digits = (s: string, n: number) => s.replace(/\D/g, '').slice(0, n);

  return (
    <form className="ls-form" onSubmit={(e) => e.preventDefault()} autoComplete="off">
      <label className="ls-field" htmlFor="ls-name">
        <span>Full name, as you spell it</span>
        <input id="ls-name" value={value.name} maxLength={60} placeholder="Asha Verma" spellCheck={false}
          onChange={(e) => set({ name: e.target.value, chosenName: '' })} />
      </label>
      <fieldset aria-describedby={error ? 'ls-dob-error' : undefined}>
        <legend>Date of birth</legend>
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
      </fieldset>
      <fieldset>
        <legend>Kua formula <small>The traditional sum differs for women and men. Optional.</small></legend>
        <div className="ls-seg">
          {(['female', 'male'] as const).map((g) => (
            <label key={g} htmlFor={`ls-${g}`}>
              <input type="radio" id={`ls-${g}`} name="ls-gender" checked={value.gender === g} onChange={() => set({ gender: g })} />
              <span>{g === 'female' ? 'Female' : 'Male'}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="ls-quiet">
        {saved ? 'This reading is saved to your account.' : 'Your details stay in this browser unless you save them to an account.'}{' '}
        {Object.values(value).some(Boolean) && <button type="button" className="ls-link" onClick={onClear}>Start a new one</button>}
      </p>
    </form>
  );
}
