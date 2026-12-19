#!/usr/bin/env node
/* ============================================================
   IranVij — the contributors' service behind contribute.html (js/contribute.js).
   Plain Node, no packages. Runs in its own container ("iranvij-contrib",
   deploy/contrib-container.sh) behind the site's nginx at /api/v1/contrib,
   with one writable folder for its data.

   Registration is optional and only for people who want to suggest changes to
   the articles, propose new ones or send files. Reading and commenting never
   need it. A person registers; the moderator approves them and gets a personal
   sign-in key to send them (by email, by hand); with that key they can send
   contributions. Nothing sent here goes on the site by itself: every item waits
   for the moderator, who accepts or refuses it and may answer.

   Public
     POST   /api/v1/contrib/apply            {name, email, about, areas, langs, link, hp, ms, consent} → {id}
   With the contributor's key (header X-Contrib-Key)
     GET    /api/v1/contrib/me               → {name, state, items:[…]} (their own items and the answers)
     POST   /api/v1/contrib/items            {kind: edit|new|files, page, title, url, original, text, note, files:[{name, data(base64)}]} → {id}
     DELETE /api/v1/contrib/me               deletes their registration and everything they sent
   Moderator (Authorization: Bearer <admin token>)
     GET    /api/v1/contrib/people           every registration, newest first
     POST   /api/v1/contrib/people/<id>      {action: approve|refuse|revoke|newkey, reply} → {key} on approve/newkey
     GET    /api/v1/contrib/items?state=     every contribution, newest first
     POST   /api/v1/contrib/items/<id>       {state: new|accepted|refused, reply}
     GET    /api/v1/contrib/file/<id>/<n>    one file of an item, as a download

   Kept: <data>/people.json (registrations: name, email, what they told us, a hash of
   their key; never shown on the site) and <data>/items/<id>/ (meta.json and the files,
   in quarantine, outside the site, only given back to the moderator as downloads).
   No address is stored: a salted hash of the visitor's address is kept in memory only.
   The admin token: <data>/admin-token, or the file named by ADMIN_TOKEN_FILE (the same
   moderator key as the comments service).
   ============================================================ */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), crypto = require("crypto");
const { sniff, pdfProblem, TYPES } = require("./lib/filecheck");

const PORT = +process.argv[2] || 8083;
const DATA = process.argv[3] || "/data";
const PEOPLE = path.join(DATA, "people.json"), BOX = path.join(DATA, "items");
const TOKEN_FILE = process.env.ADMIN_TOKEN_FILE || path.join(DATA, "admin-token");

const MAX_FILE = 15 * 1024 * 1024, MAX_ALL = 20 * 1024 * 1024, MAX_FILES = 5;
const MAX_BODY = Math.ceil(MAX_ALL * 4 / 3) + 256 * 1024, MAX_JSON = 64 * 1024;
const MAX_DISK = 5 * 1024 * 1024 * 1024, MIN_MS = 6000;
const APPLY_HOUR = 3, APPLY_DAY = 6, APPLY_ALL_DAY = 100, ITEMS_DAY = 40;
const KINDS = ["edit", "new", "files"];

/* ---------- admin token ---------- */
fs.mkdirSync(BOX, { recursive: true });
let ADMIN = "";
try { ADMIN = fs.readFileSync(TOKEN_FILE, "utf8").trim(); } catch (e) {}
if (ADMIN.length < 24) {
  if (process.env.ADMIN_TOKEN_FILE) { console.error("contrib: no admin token at " + TOKEN_FILE); process.exit(1); }
  ADMIN = crypto.randomBytes(24).toString("base64url");
  fs.writeFileSync(TOKEN_FILE, ADMIN + "\n", { mode: 0o600 });
  console.log("contrib: new admin token written to " + TOKEN_FILE);
}
const same = (a, b) => { a = Buffer.from(String(a)); b = Buffer.from(String(b)); return a.length === b.length && crypto.timingSafeEqual(a, b); };
const isAdmin = req => { const m = /^Bearer\s+(.+)$/.exec(req.headers.authorization || ""); return !!m && same(m[1].trim(), ADMIN); };
const hash = s => crypto.createHash("sha256").update(s).digest("base64url");
const newId = () => Date.now().toString(36) + crypto.randomBytes(4).toString("hex");

/* ---------- registrations ---------- */
let people = [];
try { people = JSON.parse(fs.readFileSync(PEOPLE, "utf8")); } catch (e) {}
function savePeople() { const t = PEOPLE + ".tmp"; fs.writeFileSync(t, JSON.stringify(people, null, 1), { mode: 0o600 }); fs.renameSync(t, PEOPLE); }
const byKey = k => k && k.length >= 24 ? people.find(p => p.key && same(p.key, hash(k)) && p.state === "approved") : null;
const pubPerson = p => ({ id: p.id, t: p.t, name: p.name, email: p.email, about: p.about, areas: p.areas, langs: p.langs, link: p.link, state: p.state, reply: p.reply || "", tApproved: p.tApproved || 0, items: listItems().filter(i => i.who === p.id).length });

/* ---------- items ---------- */
const ID_RE = /^[a-z0-9]{8,30}$/;
const readMeta = id => JSON.parse(fs.readFileSync(path.join(BOX, id, "meta.json"), "utf8"));
const writeMeta = m => fs.writeFileSync(path.join(BOX, m.id, "meta.json"), JSON.stringify(m, null, 1), { mode: 0o600 });
const listItems = () => fs.readdirSync(BOX).filter(x => ID_RE.test(x)).map(x => { try { return readMeta(x); } catch (e) { return null; } }).filter(Boolean);
function diskUse(dir) {
  let n = 0;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const p = path.join(dir, e.name); n += e.isDirectory() ? diskUse(p) : fs.statSync(p).size; }
  return n;
}

/* ---------- limits (memory only) ---------- */
const SALT = crypto.randomBytes(16).toString("hex");
const seen = new Map(); let today = [];
function allowed(ip) {
  const k = hash(SALT + ip), now = Date.now();
  today = today.filter(t => now - t < 864e5);
  const ts = (seen.get(k) || []).filter(t => now - t < 864e5);
  if (today.length >= APPLY_ALL_DAY || ts.filter(t => now - t < 36e5).length >= APPLY_HOUR || ts.length >= APPLY_DAY) { seen.set(k, ts); return false; }
  ts.push(now); seen.set(k, ts); today.push(now); return true;
}
setInterval(() => { const now = Date.now(); for (const [k, ts] of seen) if (!ts.some(t => now - t < 864e5)) seen.delete(k); }, 36e5).unref();
let busy = 0;

/* ---------- http ---------- */
function send(res, code, obj) {
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" });
  res.end(JSON.stringify(obj));
}
function clean(s, max) {
  return String(s == null ? "" : s).normalize("NFC")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F‪-‮⁦-⁩]/g, "")
    .replace(/\r\n?/g, "\n").replace(/\n{4,}/g, "\n\n\n").trim().slice(0, max);
}
const line = (s, max) => clean(s, max).replace(/\n/g, " ");
function body(req, max) {
  return new Promise((ok, no) => {
    let n = 0; const ch = [];
    req.on("data", c => { n += c.length; if (n > max) { no(new Error("too big")); req.destroy(); } else ch.push(c); });
    req.on("end", () => { try { ok(JSON.parse(Buffer.concat(ch).toString("utf8") || "{}")); } catch (e) { no(e); } });
    req.on("error", no);
  });
}
const isJson = req => /^application\/json/.test(req.headers["content-type"] || "");
const EMAIL_RE = /^[^\s@<>"]{1,64}@[^\s@<>"]{1,180}\.[^\s@<>".]{2,24}$/;

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, "http://x"), p = u.pathname.replace(/\/+$/, "");
  try {
    if (p === "/api/v1/contrib/health") return send(res, 200, { ok: true });

    /* ----- register ----- */
    if (req.method === "POST" && p === "/api/v1/contrib/apply") {
      if (!isJson(req)) return send(res, 415, { error: "send JSON" });
      const b = await body(req, MAX_JSON);
      if (b.hp) return send(res, 400, { error: "rejected" });
      if (!(+b.ms >= MIN_MS)) return send(res, 400, { error: "too fast" });
      if (b.consent !== true) return send(res, 400, { error: "please agree to how we keep your details" });
      const a = { name: line(b.name, 80), email: line(b.email, 200).toLowerCase(), about: clean(b.about, 3000), areas: line(b.areas, 300), langs: line(b.langs, 300), link: line(b.link, 300) };
      if (a.name.length < 2) return send(res, 400, { error: "please give your name" });
      if (!EMAIL_RE.test(a.email)) return send(res, 400, { error: "please give an email address we can answer" });
      if (a.about.length < 20) return send(res, 400, { error: "please say in a few words what you would like to contribute" });
      if (((a.about + a.link).match(/https?:\/\/|www\./gi) || []).length > 4) return send(res, 400, { error: "too many links" });
      const ip = String(req.headers["x-real-ip"] || req.socket.remoteAddress || "");
      if (!allowed(ip)) return send(res, 429, { error: "too many registrations from here; try again later" });
      const old = people.find(x => x.email === a.email && (x.state === "pending" || x.state === "approved"));
      if (old) return send(res, 200, { id: old.id, state: old.state });             // already registered: no second record
      const rec = Object.assign({ id: newId(), t: Date.now(), state: "pending" }, a);
      people.push(rec); savePeople();
      console.log("contrib: registration " + rec.id);
      return send(res, 201, { id: rec.id, state: "pending" });
    }

    /* ----- the contributor ----- */
    const me = byKey(String(req.headers["x-contrib-key"] || ""));
    if (p === "/api/v1/contrib/me" && req.method === "GET") {
      if (!me) return send(res, 401, { error: "this sign-in link is not valid (any more)" });
      const items = listItems().filter(i => i.who === me.id).sort((a, b) => b.t - a.t)
        .map(i => ({ id: i.id, t: i.t, kind: i.kind, title: i.title, url: i.url, state: i.state, reply: i.reply || "", files: i.files.length }));
      return send(res, 200, { name: me.name, state: me.state, items });
    }
    if (p === "/api/v1/contrib/me" && req.method === "DELETE") {
      if (!me) return send(res, 401, { error: "this sign-in link is not valid (any more)" });
      listItems().filter(i => i.who === me.id).forEach(i => fs.rmSync(path.join(BOX, i.id), { recursive: true, force: true }));
      people = people.filter(x => x.id !== me.id); savePeople();
      console.log("contrib: registration deleted by its owner");
      return send(res, 200, { deleted: true });
    }
    if (p === "/api/v1/contrib/items" && req.method === "POST") {
      if (!me) return send(res, 401, { error: "this sign-in link is not valid (any more)" });
      if (!isJson(req)) return send(res, 415, { error: "send JSON" });
      if (+(req.headers["content-length"] || 0) > MAX_BODY) return send(res, 413, { error: "the files are too large (20 MB in all)" });
      if (busy >= 2) return send(res, 503, { error: "busy; try again in a minute" });
      busy++;
      try {
        const b = await body(req, MAX_BODY);
        const mine = listItems().filter(i => i.who === me.id && Date.now() - i.t < 864e5).length;
        if (mine >= ITEMS_DAY) return send(res, 429, { error: "that is a lot for one day; please send the rest tomorrow" });
        const m = { kind: KINDS.indexOf(b.kind) >= 0 ? b.kind : "edit", page: line(b.page, 200), title: line(b.title, 300), url: line(b.url, 600),
                    original: clean(b.original, 20000), text: clean(b.text, 200000), note: clean(b.note, 6000) };
        if (m.url && !/^https?:\/\/|^\//.test(m.url)) m.url = "";
        if (m.kind !== "files" && m.title.length < 2) return send(res, 400, { error: "please name the article" });
        if (m.kind !== "files" && m.text.length < 10) return send(res, 400, { error: "please write the change or the new text" });
        if (m.kind !== "files" && m.note.length < 5) return send(res, 400, { error: "please give your source or reason" });
        const files = Array.isArray(b.files) ? b.files.slice(0, MAX_FILES + 1) : [];
        if (files.length > MAX_FILES) return send(res, 400, { error: "at most " + MAX_FILES + " files at a time" });
        if (m.kind === "files" && !files.length) return send(res, 400, { error: "please choose a file" });
        const bufs = [], kept = []; let all = 0;
        for (const f of files) {
          const buf = Buffer.from(String(f && f.data || ""), "base64");
          if (!buf.length) return send(res, 400, { error: "an empty file" });
          if (buf.length > MAX_FILE) return send(res, 413, { error: "a file is larger than 15 MB" });
          all += buf.length; if (all > MAX_ALL) return send(res, 413, { error: "the files are too large (20 MB in all)" });
          const ext = sniff(buf);
          if (!ext) return send(res, 415, { error: "only " + TYPES + " files are accepted" });
          if (ext === "pdf") { const why = pdfProblem(buf); if (why) return send(res, 415, { error: why }); }
          bufs.push([buf, ext]); kept.push({ name: line(f.name, 120).replace(/[\/\\]/g, "_"), type: ext, size: buf.length, sha256: crypto.createHash("sha256").update(buf).digest("hex") });
        }
        if (diskUse(BOX) + all + m.text.length > MAX_DISK) return send(res, 507, { error: "we cannot take more files right now; please try again later" });
        const id = newId(), dir = path.join(BOX, id);
        fs.mkdirSync(dir, { mode: 0o700 });
        bufs.forEach((x, i) => fs.writeFileSync(path.join(dir, "f" + (i + 1) + "." + x[1]), x[0], { mode: 0o600 }));
        writeMeta(Object.assign({ id, t: Date.now(), who: me.id, whoName: me.name, state: "new", reply: "", files: kept }, m));
        console.log("contrib: item " + id + " (" + m.kind + ", " + kept.length + " files)");
        return send(res, 201, { id });
      } finally { busy--; }
    }

    /* ----- the moderator ----- */
    if (!p.startsWith("/api/v1/contrib/")) return send(res, 404, { error: "not found" });
    if (!isAdmin(req)) return send(res, 401, { error: "admin token needed" });

    if (req.method === "GET" && p === "/api/v1/contrib/people") {
      return send(res, 200, { total: people.length, people: people.slice().sort((a, b) => b.t - a.t).map(pubPerson) });
    }
    let m = /^\/api\/v1\/contrib\/people\/([a-z0-9]{8,30})$/.exec(p);
    if (req.method === "POST" && m) {
      const b = await body(req, MAX_JSON), rec = people.find(x => x.id === m[1]);
      if (!rec) return send(res, 404, { error: "not found" });
      let key = "";
      if (b.action === "approve" || b.action === "newkey") {
        key = crypto.randomBytes(24).toString("base64url");
        rec.key = hash(key); rec.state = "approved"; rec.tApproved = rec.tApproved || Date.now();
      } else if (b.action === "refuse") { rec.state = "refused"; delete rec.key; }
      else if (b.action === "revoke") { rec.state = "revoked"; delete rec.key; }
      else if (b.action === "delete") { listItems().filter(i => i.who === rec.id).forEach(i => fs.rmSync(path.join(BOX, i.id), { recursive: true, force: true })); people = people.filter(x => x !== rec); savePeople(); return send(res, 200, { deleted: m[1] }); }
      else return send(res, 400, { error: "action is approve, refuse, revoke, newkey or delete" });
      if (b.reply != null) rec.reply = clean(b.reply, 2000);
      savePeople();
      return send(res, 200, { id: rec.id, state: rec.state, key });
    }
    if (req.method === "GET" && p === "/api/v1/contrib/items") {
      const st = u.searchParams.get("state"), all = listItems();
      return send(res, 200, { total: all.length, items: all.filter(x => !st || x.state === st).sort((a, b) => b.t - a.t) });
    }
    m = /^\/api\/v1\/contrib\/items\/([a-z0-9]{8,30})$/.exec(p);
    if (req.method === "POST" && m) {
      const b = await body(req, MAX_JSON), meta = readMeta(m[1]);
      if (["new", "accepted", "refused"].indexOf(b.state) < 0) return send(res, 400, { error: "state is new, accepted or refused" });
      meta.state = b.state; if (b.reply != null) meta.reply = clean(b.reply, 3000); meta.tState = Date.now(); writeMeta(meta);
      return send(res, 200, { id: meta.id, state: meta.state });
    }
    m = /^\/api\/v1\/contrib\/file\/([a-z0-9]{8,30})\/(\d)$/.exec(p);
    if (req.method === "GET" && m) {
      const meta = readMeta(m[1]), f = meta.files[+m[2] - 1]; if (!f) return send(res, 404, { error: "not found" });
      const file = "f" + m[2] + "." + f.type;
      res.writeHead(200, { "Content-Type": "application/octet-stream", "Content-Disposition": 'attachment; filename="' + m[1] + "-" + file + '"', "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store" });
      return fs.createReadStream(path.join(BOX, m[1], file)).pipe(res);
    }
    send(res, 404, { error: "not found" });
  } catch (e) {
    send(res, 400, { error: "bad request" });
  }
});
server.requestTimeout = 120000;
server.listen(PORT, () => console.log("contrib: " + people.length + " registrations, listening on " + PORT));
