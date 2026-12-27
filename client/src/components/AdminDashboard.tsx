import { useEffect, useState } from 'react';
import '@fontsource-variable/gabarito/index.css';
import '@fontsource-variable/figtree/index.css';
import './loshu/loshu.css';
import { api } from '../lib/api';
import type { Account, ProfileWithOwner } from '../lib/api';

const day = (s?: string) => (s ? new Date(s).toLocaleDateString() : 'Never');

export default function AdminDashboard() {
  const [data, setData] = useState<{ users: Account[]; profiles: ProfileWithOwner[] } | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    Promise.all([api.allUsers(), api.allProfiles()])
      .then(([users, profiles]) => setData({ users, profiles }))
      .catch((e: Error) => setError(e.message));
  }, []);

  return (
    <div className="ls">
      <main className="ls-admin">
        <p><a href="/">Back to the app</a></p>
        <h1>Admin</h1>
        {error && <p className="ls-error" role="alert">{error}</p>}
        {!data && !error && <p>Loading…</p>}
        {data && <>
          <h2>Readings ({data.profiles.length})</h2>
          <div className="scroll"><table>
            <thead><tr><th>Name</th><th>Spelling in use</th><th>Birth date</th><th>Driver</th><th>Conductor</th><th>Kua</th><th>Name no.</th><th>Missing</th><th>Account</th><th>Saved</th></tr></thead>
            <tbody>{data.profiles.map((p) => (
              <tr key={p._id}><td>{p.name}</td><td>{p.chosenName || 'Same'}</td><td>{p.dob.day}/{p.dob.month}/{p.dob.year}</td>
                <td>{p.numbers.driver}</td><td>{p.numbers.conductor}</td><td>{p.numbers.kua ?? '–'}</td>
                <td>{p.numbers.chosenNameNumber ?? p.numbers.nameNumber ?? '–'}</td><td>{p.numbers.missing.join(', ') || 'None'}</td>
                <td>{p.userId?.email || p.userId?.phone || '–'}</td><td>{day(p.createdAt)}</td></tr>))}</tbody>
          </table></div>
          <h2>Accounts ({data.users.length})</h2>
          <div className="scroll"><table>
            <thead><tr><th>Email</th><th>Phone</th><th>Role</th><th>Created</th><th>Last sign-in</th></tr></thead>
            <tbody>{data.users.map((u) => (
              <tr key={u.id}><td>{u.email || '–'}</td><td>{u.phone || '–'}</td><td>{u.role}</td><td>{day(u.createdAt)}</td><td>{day(u.lastLoginAt)}</td></tr>))}</tbody>
          </table></div>
        </>}
      </main>
    </div>
  );
}
