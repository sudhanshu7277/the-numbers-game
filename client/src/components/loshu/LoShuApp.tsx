import { useCallback, useEffect, useMemo, useState } from 'react';
import '@fontsource-variable/gabarito/index.css';
import '@fontsource-variable/figtree/index.css';
import './loshu.css';
import { buildGrid, conductorOf, driverOf, isFuture, isValidDate, kuaOf } from '../../../../shared/loshu';
import type { BirthDate, Digit, Gender, Grid as GridData } from '../../../../shared/loshu';
import { nameNumber } from '../../../../shared/names';
import { ApiError, api, hasToken, setToken, takeTokenFromUrl } from '../../lib/api';
import type { Account, Profile, ProfileInput } from '../../lib/api';
import AccountDialog from './AccountDialog';
import DetailsForm from './DetailsForm';
import type { Details } from './DetailsForm';
import Grid from './Grid';
import NumberBand from './NumberBand';
import Patterns from './Patterns';
import NameLab from './NameLab';
import YearAhead from './YearAhead';
import NumberCheck from './NumberCheck';
import Method from './Method';

export interface Reading {
  /** name as typed; activeName is the respelling in use, if one was chosen */
  name: string; activeName: string; dob: BirthDate; gender: Gender | '';
  driver: Digit; conductor: Digit; kua: Digit | null; nameNo: Digit | null; grid: GridData;
}

const EMPTY: Details = { name: '', day: '', month: '', year: '', gender: '', chosenName: '' };
const EXAMPLE: Details = { name: 'Asha Verma', day: '27', month: '8', year: '1994', gender: 'female', chosenName: '' };
const KEY = 'loshu.details.v1';

function load(): Details {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '{}');
    return Object.fromEntries(Object.keys(EMPTY).map((k) => [k, typeof v[k] === 'string' ? v[k] : ''])) as unknown as Details;
  } catch { return EMPTY; }
}

const toDate = (d: Details): BirthDate => ({
  day: parseInt(d.day, 10), month: parseInt(d.month, 10), year: parseInt(d.year, 10),
});

const fromProfile = (p: Profile): Details => ({
  name: p.name, day: String(p.dob.day), month: String(p.dob.month), year: String(p.dob.year),
  gender: p.gender ?? '', chosenName: p.chosenName ?? '',
});

/** `accounts` turns on sign-in and saved readings, which need the API. */
export default function LoShuApp({ accounts = true }: { accounts?: boolean }) {
  const [details, setDetails] = useState<Details>(load);
  const [countKua, setCountKua] = useState(false);
  const [countName, setCountName] = useState(false);

  const [account, setAccount] = useState<Account | null>(null);
  const [saved, setSaved] = useState<Profile[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [dialog, setDialog] = useState(false);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  const signedOut = useCallback(() => { setAccount(null); setSaved([]); setActiveId(null); setDialog(false); setStatus(''); }, []);
  const failed = useCallback((e: unknown) => {
    if (e instanceof ApiError && e.status === 401) { setToken(null); signedOut(); setStatus('You were signed out. Sign in again to save.'); }
    else setStatus(e instanceof Error ? e.message : 'Something went wrong');
  }, [signedOut]);
  const loadAccount = useCallback(async () => {
    try {
      const [me, list] = await Promise.all([api.me(), api.profiles()]);
      setAccount(me); setSaved(list); setStatus('');
    } catch (e) { failed(e); }
  }, [failed]);
  useEffect(() => {
    if (!accounts) return;
    takeTokenFromUrl();
    if (hasToken()) loadAccount();
  }, [accounts, loadAccount]);

  useEffect(() => {
    try {
      if (Object.values(details).some(Boolean)) localStorage.setItem(KEY, JSON.stringify(details));
      else localStorage.removeItem(KEY);
    } catch { /* private mode: nothing is remembered */ }
  }, [details]);

  const dob = toDate(details);
  const complete = !!(details.day && details.month && details.year.length === 4);
  const valid = complete && isValidDate(dob) && !isFuture(dob);
  const error = !complete || valid ? '' : !isValidDate(dob)
    ? 'That date doesn’t exist in the calendar. Check the day, month and year (1900 or later).'
    : 'That date is in the future.';

  const shown = valid ? details : EXAMPLE;
  const reading: Reading = useMemo(() => {
    const b = toDate(shown);
    const kua = shown.gender ? kuaOf(b, shown.gender) : null;
    const name = shown.name.trim();
    const activeName = shown.chosenName || name;
    const nameNo = nameNumber(activeName);
    return {
      name, activeName, dob: b, gender: shown.gender,
      driver: driverOf(b), conductor: conductorOf(b), kua, nameNo,
      grid: buildGrid(b, { kua, name: nameNo, countKua, countName }),
    };
  }, [shown, countKua, countName]);

  const current: ProfileInput = {
    name: details.name.trim(), chosenName: details.chosenName, dob, gender: details.gender || null, settings: { countKua, countName },
  };
  const active = saved.find((p) => p._id === activeId);
  const dirty = !active || JSON.stringify(current) !== JSON.stringify({
    name: active.name, chosenName: active.chosenName ?? '', dob: { day: active.dob.day, month: active.dob.month, year: active.dob.year },
    gender: active.gender ?? null, settings: { countKua: active.settings.countKua, countName: active.settings.countName },
  });
  const open = (p: Profile) => {
    setDetails(fromProfile(p)); setCountKua(p.settings.countKua); setCountName(p.settings.countName); setActiveId(p._id); setStatus('');
  };
  const startNew = () => { setDetails(EMPTY); setCountKua(false); setCountName(false); setActiveId(null); setStatus(''); };
  const run = async (job: () => Promise<void>) => { setBusy(true); try { await job(); } catch (e) { failed(e); } setBusy(false); };
  const save = () => run(async () => {
    const p = active ? await api.updateProfile(active._id, current) : await api.createProfile(current);
    setSaved((l) => [p, ...l.filter((x) => x._id !== p._id)]); setActiveId(p._id); setStatus('Saved');
  });
  const remove = (p: Profile) => run(async () => {
    await api.deleteProfile(p._id);
    setSaved((l) => l.filter((x) => x._id !== p._id)); setActiveId(null); setStatus(`Removed ${p.name}. The details are still in the form.`);
  });

  return (
    <div className="ls">
      <header className="ls-top">
        <a href="#top" className="ls-brand">The Numbers Game</a>
        <nav aria-label="Sections">
          <a href="#numbers">Numbers</a><a href="#name">Name</a><a href="#patterns">Patterns</a>
          <a href="#year">Years</a><a href="#check">Check a number</a>
        </nav>
        {accounts && <button type="button" className="ls-account" onClick={() => setDialog(true)}>{account ? 'Account' : 'Sign in'}</button>}
      </header>
      {dialog && <AccountDialog account={account} onClose={() => setDialog(false)}
        onSignedIn={() => { setDialog(false); loadAccount(); }} onSignedOut={signedOut} />}
      <main id="top">
        <section className="ls-hero">
          <div className="ls-intro">
            <h1>Your Lo Shu grid</h1>
            <p className="ls-lead">Enter a birth date and a name. The grid fills in as you type.</p>
            <DetailsForm value={details} error={error} saved={!!active && !dirty} accounts={accounts} dob={valid ? dob : null}
              onChange={(d) => { setDetails(d); setStatus(''); }} onClear={startNew} />
            {accounts && (
              <div className="ls-saved">
                {valid && details.name.trim() && (!account
                  ? <button type="button" className="ls-btn" onClick={() => setDialog(true)}>Sign in to save this</button>
                  : dirty && <button type="button" className="ls-btn" disabled={busy} onClick={save}>{active ? 'Save changes' : 'Save this reading'}</button>)}
                {active && <button type="button" className="ls-link" disabled={busy} onClick={() => remove(active)}>Remove from saved</button>}
                <span role="status">{status}</span>
                {saved.length > 0 && <>
                  <h2>Saved readings</h2>
                  <ul>{saved.map((p) => (
                    <li key={p._id}><button type="button" aria-pressed={p._id === activeId} onClick={() => open(p)}>
                      {p.chosenName || p.name} <small>{p.numbers.driver} and {p.numbers.conductor}</small></button></li>
                  ))}</ul>
                </>}
              </div>
            )}
          </div>
          <Grid reading={reading} example={!valid}
            countKua={countKua} countName={countName} onCountKua={setCountKua} onCountName={setCountName} />
        </section>
        <NumberBand reading={reading} />
        <NameLab key={`${reading.name}|${reading.driver}|${reading.conductor}`} reading={reading} example={!valid}
          onChoose={(chosenName) => setDetails((d) => ({ ...d, chosenName }))} />
        <Patterns grid={reading.grid} />
        <YearAhead dob={reading.dob} />
        <NumberCheck driver={reading.driver} conductor={reading.conductor} />
        <Method />
      </main>
    </div>
  );
}
