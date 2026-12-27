import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { startMiniMongo } from "./mini-mongo.js";

let mongo, server, base, User;
const sent = [];
const realLog = console.log;

before(async () => {
  mongo = await startMiniMongo();
  Object.assign(process.env, { MONGODB_URI: mongo.uri, DB_NAME: "test", JWT_SECRET: "test-only", NODE_ENV: "development", SMTP_HOST: "", TWILIO_SID: "" });
  console.log = (...a) => (String(a[0]).startsWith("[dev sign-in]") ? sent.push(a[0]) : realLog(...a));
  const { default: app } = await import("../src/app.js");
  User = (await import("../src/models/User.js")).default;
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}/api`;
});
after(async () => { console.log = realLog; await mongoose.disconnect(); server.closeAllConnections(); server.close(); mongo.close(); });

const call = async (method, path, { token, body } = {}) => {
  const r = await fetch(base + path, {
    method, headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body && JSON.stringify(body), redirect: "manual",
  });
  const text = await r.text();
  return { status: r.status, headers: r.headers, data: text.startsWith("{") || text.startsWith("[") ? JSON.parse(text) : text };
};
const signIn = async (identifier) => {
  assert.equal((await call("POST", "/auth/request-otp", { body: { identifier } })).status, 200);
  const code = sent.at(-1).match(/code is (\d{6})/)[1];
  const r = await call("POST", "/auth/verify-otp", { body: { identifier, code } });
  assert.equal(r.status, 200);
  return r.data.token;
};
const asha = { name: "Asha Verma", dob: { day: 27, month: 8, year: 1994 }, gender: "female" };

test("personal data needs a sign-in", async () => {
  for (const p of ["/users", "/users/me", "/profiles", "/profiles/all"]) assert.equal((await call("GET", p)).status, 401, p);
  assert.equal((await call("GET", "/users", { token: "x.y.z" })).status, 401);
});

test("sign in, save, edit and delete a reading", async () => {
  const token = await signIn("Asha@Example.com");
  const me = await call("GET", "/users/me", { token });
  assert.equal(me.data.email, "asha@example.com");
  assert.ok(!JSON.stringify(me.data).toLowerCase().includes("otp"));

  const made = await call("POST", "/profiles", { token, body: { ...asha, numbers: { driver: 1 }, userId: "0".repeat(24) } });
  assert.equal(made.status, 201);
  const n = made.data.numbers;
  assert.deepEqual([n.driver, n.conductor, n.kua, n.nameTotal, n.nameNumber], [9, 4, 9, 28, 1]);
  assert.deepEqual(n.missing, [3, 5, 6]);
  assert.equal(made.data.userId, me.data.id);

  const put = await call("PUT", `/profiles/${made.data._id}`, { token, body: { chosenName: "Ashaa Verma" } });
  assert.equal(put.data.numbers.chosenNameTotal, 29);
  assert.deepEqual([put.data.numbers.chosenNameNumber, put.data.numbers.counts[1]], [2, 2]); // the name number counts in the grid
  assert.equal(put.data.name, "Asha Verma");
  assert.deepEqual(put.data.dob, asha.dob);

  const other = await signIn("other@example.com");
  assert.equal((await call("PUT", `/profiles/${made.data._id}`, { token: other, body: { name: "Hacked" } })).status, 404);
  assert.equal((await call("DELETE", `/profiles/${made.data._id}`, { token: other })).status, 404);
  assert.equal((await call("GET", "/profiles", { token: other })).data.length, 0);
  assert.equal((await call("GET", "/users", { token: other })).status, 403);

  assert.equal((await call("GET", "/profiles", { token })).data.length, 1);
  assert.equal((await call("DELETE", `/profiles/${made.data._id}`, { token })).status, 204);
  assert.equal((await call("GET", "/profiles", { token })).data.length, 0);
});

test("bad input is refused with a readable message", async () => {
  const token = await signIn("bad@example.com");
  for (const body of [{ ...asha, dob: { day: 31, month: 2, year: 1994 } }, { ...asha, dob: undefined }, { ...asha, dob: { day: 1, month: 1, year: 2090 } }, { ...asha, name: "" }, { ...asha, gender: "x" }]) {
    const r = await call("POST", "/profiles", { token, body });
    assert.equal(r.status, 400, JSON.stringify(body));
    assert.ok(r.data.error);
  }
  assert.equal((await call("PUT", "/profiles/nope", { token, body: {} })).status, 404);
  assert.equal((await call("POST", "/auth/verify-otp", { body: { identifier: { $gt: "" }, code: "123456" } })).status, 400);
});

test("codes lock after five wrong tries, work once, and are rate limited", async () => {
  const identifier = "lock@example.com";
  await call("POST", "/auth/request-otp", { body: { identifier } });
  const code = sent.at(-1).match(/(\d{6})/)[1];
  assert.equal((await call("POST", "/auth/request-otp", { body: { identifier } })).status, 429);
  const wrong = code === "111111" ? "222222" : "111111";
  for (let i = 0; i < 5; i++) assert.equal((await call("POST", "/auth/verify-otp", { body: { identifier, code: wrong } })).status, 400);
  assert.equal((await call("POST", "/auth/verify-otp", { body: { identifier, code } })).status, 400);

  await signIn("once@example.com");
  const used = sent.at(-1).match(/(\d{6})/)[1];
  assert.equal((await call("POST", "/auth/verify-otp", { body: { identifier: "once@example.com", code: used } })).status, 400);
});

test("magic link signs in once", async () => {
  await call("POST", "/auth/request-otp", { body: { identifier: "magic@example.com", magic: true } });
  const t = sent.at(-1).match(/token=(\w+)/)[1];
  const r = await call("GET", `/auth/magic?token=${t}`);
  assert.equal(r.status, 302);
  const token = r.headers.get("location").split("#token=")[1];
  assert.equal((await call("GET", "/users/me", { token })).status, 200);
  assert.equal((await call("GET", `/auth/magic?token=${t}`)).status, 400);
});

test("admins can list users and readings; deleting an account removes its readings", async () => {
  const token = await signIn("+14165550123");
  await call("POST", "/profiles", { token, body: asha });
  await User.updateOne({ phone: "+14165550123" }, { role: "admin" });
  assert.ok((await call("GET", "/users", { token })).data.length > 1);
  const all = await call("GET", "/profiles/all", { token });
  assert.equal(all.data[0].userId.phone, "+14165550123");
  assert.equal((await call("DELETE", "/users/me", { token })).status, 204);
  assert.equal((await call("GET", "/profiles", { token })).status, 401);
  assert.equal(mongo.db.get("profiles").length, 0);
});
