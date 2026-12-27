import type { BirthDate, Digit, Gender } from '../../../shared/loshu';
import type { Verdict } from '../../../shared/names';

export interface Account { id: string; email?: string; phone?: string; role: 'user' | 'admin'; createdAt: string; lastLoginAt?: string }
export interface ProfileInput {
  name: string; chosenName: string; dob: BirthDate; gender: Gender | null;
  settings: { countKua: boolean; countName: boolean };
}
export interface Profile extends ProfileInput {
  _id: string; createdAt: string; updatedAt: string;
  numbers: {
    driver: Digit; conductor: Digit; kua: Digit | null; nameTotal: number; nameNumber: Digit | null;
    chosenNameTotal: number | null; chosenNameNumber: Digit | null; nameFit: Verdict | null;
    counts: number[]; missing: Digit[]; completePlanes: string[];
  };
}
export type ProfileWithOwner = Omit<Profile, 'userId'> & { userId: { email?: string; phone?: string } | null };

const KEY = 'loshu.token';
let token: string | null = null;
try { token = localStorage.getItem(KEY); } catch { /* not remembered */ }

export const hasToken = () => !!token;
export function setToken(t: string | null) {
  token = t;
  try { if (t) localStorage.setItem(KEY, t); else localStorage.removeItem(KEY); } catch { /* this visit only */ }
}
/** Picks up the token a magic link leaves in the address, then removes it from view. */
export function takeTokenFromUrl() {
  const m = location.hash.match(/^#token=([\w.-]+)$/);
  if (!m) return;
  setToken(m[1]);
  history.replaceState(null, '', location.pathname);
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) { super(message); this.status = status; }
}

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch { throw new ApiError('Can’t reach the server. Check your connection and try again.', 0); }
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => null);
  if (!res.ok || data === null) throw new ApiError(data?.error || 'The server didn’t answer properly. Try again in a moment.', res.status);
  return data as T;
}

export const api = {
  requestCode: (identifier: string) => call<{ ok: true }>('POST', '/auth/request-otp', { identifier }),
  verifyCode: (identifier: string, code: string) => call<{ token: string }>('POST', '/auth/verify-otp', { identifier, code }),
  me: () => call<Account>('GET', '/users/me'),
  deleteAccount: () => call<void>('DELETE', '/users/me'),
  profiles: () => call<Profile[]>('GET', '/profiles'),
  createProfile: (p: ProfileInput) => call<Profile>('POST', '/profiles', p),
  updateProfile: (id: string, p: ProfileInput) => call<Profile>('PUT', `/profiles/${id}`, p),
  deleteProfile: (id: string) => call<void>('DELETE', `/profiles/${id}`),
  allUsers: () => call<Account[]>('GET', '/users'),
  allProfiles: () => call<ProfileWithOwner[]>('GET', '/profiles/all'),
};
