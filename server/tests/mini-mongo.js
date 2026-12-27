// A tiny in-memory server that speaks enough of the MongoDB wire protocol for
// these tests. It is not MongoDB: indexes, transactions and errors are not modelled.
import net from "node:net";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { Query, aggregate } = require("mingo");
const { updateObject } = require("mingo/updater");
require("mingo/init/system");
const { BSON } = require("mongodb");

export async function startMiniMongo() {
  const db = new Map();
  const coll = (n) => db.get(n) ?? db.set(n, []).get(n);
  // mingo compares ObjectIds by value only as strings, so match on a plain copy.
  const flat = (v) => v?._bsontype === "ObjectId" ? `oid:${v}` : v instanceof Date || v === null || typeof v !== "object" ? v
    : Array.isArray(v) ? v.map(flat) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, flat(x)]));
  const match = (docs, q) => { const query = new Query(flat(q || {})); return docs.filter((d) => query.test(flat(d))); };
  const sortBy = (docs, s) => !s ? docs : [...docs].sort((a, b) => {
    for (const [k, dir] of Object.entries(s)) { if (a[k] < b[k]) return -dir; if (a[k] > b[k]) return dir; } return 0; });
  const apply = (doc, u) => {
    for (const [op, v] of Object.entries(u)) if (op !== "$setOnInsert") updateObject(doc, { [op]: v });
  };
  const cursor = (ns, firstBatch) => ({ ok: 1, cursor: { id: BSON.Long.fromNumber(0), ns, firstBatch } });

  function run(c) {
    const [op] = Object.keys(c);
    const ns = `${c.$db}.${c[op]}`;
    switch (op) {
      case "hello": case "ismaster": case "isMaster":
        return { ok: 1, helloOk: true, isWritablePrimary: true, ismaster: true, maxWireVersion: 21, minWireVersion: 0,
          maxBsonObjectSize: 16777216, maxMessageSizeBytes: 48000000, maxWriteBatchSize: 100000, localTime: new Date() };
      case "insert": coll(c.insert).push(...c.documents); return { ok: 1, n: c.documents.length };
      case "find": {
        let r = sortBy(match(coll(c.find), c.filter), c.sort);
        if (c.limit) r = r.slice(0, c.limit);
        return cursor(ns, r);
      }
      case "aggregate": {
        if (c.pipeline[0]?.$match) {
          const r = match(coll(c.aggregate), c.pipeline[0].$match);
          return cursor(ns, aggregate(r, c.pipeline.slice(1)));
        }
        return cursor(ns, aggregate(coll(c.aggregate), c.pipeline));
      }
      case "update": {
        let n = 0;
        for (const u of c.updates) for (const d of match(coll(c.update), u.q).slice(0, u.multi ? undefined : 1)) { apply(d, u.u); n++; }
        return { ok: 1, n, nModified: n };
      }
      case "findAndModify": {
        const [d] = match(coll(c.findAndModify), c.query);
        const before = d && { ...d };
        if (d) apply(d, c.update);
        return { ok: 1, value: d ? (c.new ? d : before) : null };
      }
      case "delete": {
        let n = 0;
        for (const x of c.deletes) {
          const hit = new Set(match(coll(c.delete), x.q).slice(0, x.limit || undefined));
          db.set(c.delete, coll(c.delete).filter((d) => !hit.has(d))); n += hit.size;
        }
        return { ok: 1, n };
      }
      default: return { ok: 1 }; // createIndexes, endSessions, ping...
    }
  }

  const server = net.createServer((sock) => {
    let buf = Buffer.alloc(0);
    sock.on("error", () => {});
    sock.on("data", (chunk) => {
      buf = Buffer.concat([buf, chunk]);
      while (buf.length >= 4 && buf.length >= buf.readInt32LE(0)) {
        const len = buf.readInt32LE(0), msg = buf.subarray(0, len);
        buf = buf.subarray(len);
        const id = msg.readInt32LE(4), opcode = msg.readInt32LE(12);
        const opts = { promoteValues: true };
        let cmd;
        if (opcode === 2004) cmd = BSON.deserialize(msg.subarray(msg.indexOf(0, 20) + 9), opts);
        else {
          for (let p = 20; p < len;) {
            const kind = msg[p++], size = msg.readInt32LE(p);
            if (kind === 0) cmd = { ...BSON.deserialize(msg.subarray(p, p + size), opts), ...cmd };
            else {
              const end = msg.indexOf(0, p + 4), key = msg.toString("utf8", p + 4, end), docs = [];
              for (let q = end + 1; q < p + size;) { const s = msg.readInt32LE(q); docs.push(BSON.deserialize(msg.subarray(q, q + s), opts)); q += s; }
              cmd = { ...cmd, [key]: docs };
            }
            p += size;
          }
        }
        let out;
        try { out = run(cmd); } catch (e) { out = { ok: 0, errmsg: e.message, code: 1 }; }
        const body = Buffer.from(BSON.serialize(out, { ignoreUndefined: true }));
        const extra = opcode === 2004 ? 20 : 5;
        const head = Buffer.alloc(16 + extra);
        head.writeInt32LE(16 + extra + body.length, 0); head.writeInt32LE(id, 8);
        head.writeInt32LE(opcode === 2004 ? 1 : 2013, 12);
        if (opcode === 2004) head.writeInt32LE(1, 32);
        sock.write(Buffer.concat([head, body]));
      }
    });
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  return { uri: `mongodb://127.0.0.1:${server.address().port}/test?directConnection=true`, db, close: () => server.close() };
}
