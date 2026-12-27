import { useEffect, useRef, useState } from 'react';
import { api, setToken } from '../../lib/api';
import type { Account } from '../../lib/api';

interface Props { account: Account | null; onClose: () => void; onSignedIn: () => void; onSignedOut: () => void }

export default function AccountDialog({ account, onClose, onSignedIn, onSignedOut }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [who, setWho] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sure, setSure] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { ref.current?.showModal(); }, []);

  const run = async (job: () => Promise<void>) => {
    setBusy(true); setError('');
    try { await job(); } catch (e) { setError(e instanceof Error ? e.message : 'Something went wrong'); }
    setBusy(false);
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    run(async () => {
      if (!sent) { await api.requestCode(who.trim()); setSent(true); return; }
      const { token } = await api.verifyCode(who.trim(), code);
      setToken(token); onSignedIn();
    });
  };

  return (
    <dialog ref={ref} className="ls-dialog" aria-labelledby="ls-dt" onClose={onClose}>
      <button type="button" className="ls-close" aria-label="Close" onClick={() => ref.current?.close()}>
        <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
      </button>
      {account ? <>
        <h2 id="ls-dt">Your account</h2>
        <p>Signed in as <b>{account.email || account.phone}</b></p>
        {account.role === 'admin' && <p><a href="/admin">Open the admin page</a></p>}
        <button type="button" className="ls-btn" onClick={() => { setToken(null); onSignedOut(); }}>Sign out</button>
        {sure
          ? <p>This deletes your account and every saved reading, for good.{' '}
              <button type="button" className="ls-link is-danger" disabled={busy}
                onClick={() => run(async () => { await api.deleteAccount(); setToken(null); onSignedOut(); })}>Delete everything</button></p>
          : <button type="button" className="ls-link" onClick={() => setSure(true)}>Delete my account</button>}
      </> : (
        <form onSubmit={submit}>
          <h2 id="ls-dt">{sent ? 'Enter your code' : 'Sign in to save readings'}</h2>
          <p>{sent ? <>We sent six digits to <b>{who}</b>. They work for 10 minutes.</> : 'We’ll send you a code. There is no password, and a new account is made the first time.'}</p>
          {sent
            ? <label className="ls-field" htmlFor="ls-code"><span>Code</span>
                <input key="code" id="ls-code" autoFocus inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} /></label>
            : <label className="ls-field" htmlFor="ls-who"><span>Email, or phone with country code</span>
                <input key="who" id="ls-who" autoFocus autoComplete="email" value={who} onChange={(e) => setWho(e.target.value)} /></label>}
          <button className="ls-btn" disabled={busy || (sent ? code.length !== 6 : !who.trim())}>{busy ? 'One moment…' : sent ? 'Sign in' : 'Send code'}</button>
          {sent && <button type="button" className="ls-link" onClick={() => { setSent(false); setCode(''); setError(''); }}>Use a different address</button>}
        </form>
      )}
      {error && <p className="ls-error" role="alert">{error}</p>}
    </dialog>
  );
}
