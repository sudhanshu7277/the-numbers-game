# The Numbers Game

A Lo Shu grid app: driver, conductor, Kua and name numbers from a birth date and name,
spelling suggestions, the eight planes, missing numbers, personal years, and a checker for
phone, plate and house numbers. People can sign in to save readings.

## Run it

```
npm install
cp server/.env.example server/.env   # set MONGODB_URI and JWT_SECRET
npm run dev                          # client on :5173, API on :8080
npm test
```

The calculator works without the API. Only sign-in and saved readings need it.
Sign-in is hidden for now. To show it, build the client with `VITE_ACCOUNTS=true`
(locally: `VITE_ACCOUNTS=true npm run dev`; on Vercel: add it as an environment variable and redeploy).
In development, sign-in codes are printed in the server's terminal if no email is set up.

## Layout

- `shared/` – the Lo Shu engine (`loshu.js`, `names.js`), used by both sides. Types are in the `.d.ts` files beside it; update both.
- `client/src/components/loshu/` – the app. `client/src/lib/content.ts` holds the meanings.
- `server/src/` – Express API and Mongoose models.
- `api/index.js` – the same API as a Vercel function. Set the variables from `server/.env.example` in the Vercel project.

## Database

`users`: how someone signs in (email or phone, role, hashed one-time codes).

`profiles`: one saved reading; an account can hold up to 50.

| Field | Notes |
| --- | --- |
| `userId` | owner |
| `name`, `chosenName` | as typed, and the respelling they kept |
| `dob.day/month/year` | separate numbers, so a birthday can't shift with the time zone |
| `gender` | `female`, `male` or null; only for the Kua formula |
| `numbers` | driver, conductor, Kua, name totals, fit, counts, missing, complete planes. Computed by the server on every save |

To make someone an admin, set `role: "admin"` on their `users` document. The admin page is `/admin`.

## API

| Route | Access |
| --- | --- |
| `POST /api/auth/request-otp`, `POST /api/auth/verify-otp`, `GET /api/auth/magic` | open |
| `GET`, `DELETE /api/users/me` | signed in |
| `GET`, `POST /api/profiles`; `PUT`, `DELETE /api/profiles/:id` | signed in, own readings only |
| `GET /api/users`, `GET /api/profiles/all` | admin |

## Rules used

- **Driver**: birth day reduced. **Conductor**: all date digits reduced. Master numbers are reduced too.
- **Grid**: non-zero date digits + conductor + driver when the day has two digits + Kua + name number.
- **Kua**: men 10 − s (9 − s from 2000), women s + 5 (s + 6 from 2000), where s is the reduced last two digits of the year; 5 becomes 2 (men) or 8 (women). Births before Chinese New Year use the previous year.
- **Name**: Chaldean values; compound totals to 52 after Cheiro.
- **Friendly numbers**: the common Indian driver–conductor table. Sources contradict each other on 4–4, 4–8 and 8–8, so those are neutral.
- **Name suggestions**: same-sound edits, ranked by fit with driver and conductor, then missing numbers, compound total and size of change.
- **Personal year**: day + month + calendar year.
