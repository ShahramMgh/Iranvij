#!/usr/bin/env node
/* ============================================================
   IranVij — the "send us a source" service behind the form of sources.html
   (js/submit.js). Plain Node, no packages. Runs in its own container
   ("iranvij-submit", deploy/submit-container.sh) behind the site's nginx at
   /api/v1/submit, with one writable folder for its data.

     POST /api/v1/submit                 {kind, title, dialect, author, year, origin, note, name, contact,
                                          rights, hp, ms, files:[{name, data(base64)}], text} → {id}
     GET  /api/v1/submit/list            the submissions, newest first          (admin token)
     GET  /api/v1/submit/file/<id>/<n>   one file of a submission, as a download (admin token)
     POST /api/v1/submit/mark/<id>       {state: "new"|"kept"|"refused"}          (admin token)

   Nothing sent here is ever shown on the site: every file waits in quarantine
   until a person has looked at it. The checks only keep the queue clean:
   - files are accepted by their first bytes, not by their name or claimed type:
     PDF, JPEG, PNG, WebP, or plain UTF-8 text; at most 3 files, 15 MB each, 20 MB in all;
   - a PDF that carries scripts, launch actions or embedded files is refused;
   - a text must be valid UTF-8 without control bytes;
   - a hidden field robots fill in, a minimum time to fill the form, a required
     statement about the rights, and a cap per visitor (3 an hour, 8 a day) and for
     everyone (60 a day, and the folder never grows past 3 GB);
   - files are kept under random names, outside the site, and are only given back
     to the admin, as downloads (never displayed in the browser).
   No address is stored: a salted hash of the visitor's address is kept in memory only.
   The admin token is read from <data>/admin-token, made on first start.
   ============================================================ */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), crypto = require("crypto");

const PORT = +process.argv[2] || 8082;
const DATA = process.argv[3] || "/data";
const BOX = path.join(DATA, "submissions");
const TOKEN_FILE = path.join(DATA, "admin-token");

const MAX_FILE = 15 * 1024 * 1024, MAX_ALL = 20 * 1024 * 1024, MAX_FILES = 3;
const MAX_BODY = Math.ceil(MAX_ALL * 4 / 3) + 64 * 1024;
const MAX_DISK = 3 * 1024 * 1024 * 1024, PER_HOUR = 3, PER_DAY = 8, ALL_DAY = 60, MIN_MS = 8000;
const KINDS = ["book", "wordlist", "recording-notes", "article", "map", "other"];

fs.mkdirSync(BOX, { recursive: true });
let ADMIN = "";
try { ADMIN = fs.readFileSync(TOKEN_FILE, "utf8").trim(); } catch (e) {}
if (ADMIN.length < 24) {
  ADMIN = crypto.randomBytes(24).toString("base64url");
  fs.writeFileSync(TOKEN_FILE, ADMIN + "\n", { mode: 0o600 });
  console.log("submit: new admin token written to " + TOKEN_FILE);
}
const same = (a, b) => { a = Buffer.from(String(a)); b = Buffer.from(String(b)); return a.length === b.length && crypto.timingSafeEqual(a, b); };
const isAdmin = req => { const m = /^Bearer\s+(.+)$/.exec(req.headers.authorization || ""); return !!m && same(m[1].trim(), ADMIN); };
const hash = s => crypto.createHash("sha256").update(s).digest("base64url");

/* ---------- what a file is, by its first bytes ---------- */
function sniff(b) {
  if (b.length > 5 && b.slice(0, 5).toString("latin1") === "%PDF-") return "pdf";
  if (b.length > 3 && b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return "jpg";
  if (b.length > 8 && b.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]))) return "png";
  if (b.length > 12 && b.slice(0, 4).toString("latin1") === "RIFF" && b.slice(8, 12).toString("latin1") === "WEBP") return "webp";
  if (isText(b)) return "txt";
  return null;
}
function isText(b) {
  const s = b.toString("utf8");
  if (Buffer.byteLength(s) !== b.length || s.indexOf("�") >= 0) return false;           // not valid UTF-8
  return !/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(s);
}
function pdfProblem(b) {
  const s = b.toString("latin1");
  if (/\/(JavaScript|JS|Launch|EmbeddedFile|RichMedia|XFA|SubmitForm|ImportData)\b/.test(s)) return "this PDF carries scripts or embedded files; please send a plain one";
  if (s.indexOf("%%EOF") < 0) return "this PDF looks broken";
  return "";
}

/* ---------- limits (memory only) ---------- */
const SALT = crypto.randomBytes(16).toString("hex");
const seen = new Map(); let today = [];
function allowed(ip) {
  const k = hash(SALT + ip), now = Date.now();
  today = today.filter(t => now - t < 864e5);
  const ts = (seen.get(k) || []).filter(t => now - t < 864e5);
  if (today.length >= ALL_DAY || ts.filter(t => now - t < 36e5).length >= PER_HOUR || ts.length >= PER_DAY) { seen.set(k, ts); return false; }
  ts.push(now); seen.set(k, ts); today.push(now); return true;
}
setInterval(() => { const now = Date.now(); for (const [k, ts] of seen) if (!ts.some(t => now - t < 864e5)) seen.delete(k); }, 36e5).unref();
function diskUse(dir) {
  let n = 0;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const p = path.join(dir, e.name); n += e.isDirectory() ? diskUse(p) : fs.statSync(p).size; }
  return n;
}
let busy = 0;

/* ---------- http ---------- */
function send(res, code, obj) {
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" });
  res.end(JSON.stringify(obj));
}
function clean(s, max) {
  return String(s == null ? "" : s).normalize("NFC")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F‪-‮⁦-⁩]/g, "")
    .replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n").trim().slice(0, max);
}
function body(req) {
  return new Promise((ok, no) => {
    let n = 0; const ch = [];
    req.on("data", c => { n += c.length; if (n > MAX_BODY) { no(new Error("too big")); req.destroy(); } else ch.push(c); });
    req.on("end", () => { try { ok(JSON.parse(Buffer.concat(ch).toString("utf8") || "{}")); } catch (e) { no(e); } });
    req.on("error", no);
  });
}
const ID_RE = /^[a-z0-9]{8,30}$/;
const readMeta = id => JSON.parse(fs.readFileSync(path.join(BOX, id, "meta.json"), "utf8"));

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, "http://x"), p = u.pathname.replace(/\/+$/, "");
  try {
    if (p === "/api/v1/submit/health") return send(res, 200, { ok: true });

    if (req.method === "POST" && p === "/api/v1/submit") {
      if (!/^application\/json/.test(req.headers["content-type"] || "")) return send(res, 415, { error: "send JSON" });
      if (+(req.headers["content-length"] || 0) > MAX_BODY) return send(res, 413, { error: "the files are too large (20 MB in all)" });
      if (busy >= 2) return send(res, 503, { error: "busy; try again in a minute" });
      busy++;
      try {
        const b = await body(req);
        if (b.hp) return send(res, 400, { error: "rejected" });
        if (!(+b.ms >= MIN_MS)) return send(res, 400, { error: "too fast" });
        if (b.rights !== true) return send(res, 400, { error: "please confirm the statement about the rights" });
        const m = {
          kind: KINDS.indexOf(b.kind) >= 0 ? b.kind : "other",
          title: clean(b.title, 300), dialect: clean(b.dialect, 160), author: clean(b.author, 200), year: clean(b.year, 20),
          origin: clean(b.origin, 600), note: clean(b.note, 3000), name: clean(b.name, 80).replace(/\n/g, " "),
          contact: clean(b.contact, 160).replace(/\n/g, " "), want: clean(b.want, 20)
        };
        const text = clean(b.text, 200000);
        if (m.title.length < 3) return send(res, 400, { error: "please give the title or a short name of the source" });
        if (m.dialect.length < 2) return send(res, 400, { error: "please say which language or dialect it is about" });
        if ((m.note + m.origin).match(/https?:\/\/|www\./gi) && (m.note + m.origin).match(/https?:\/\/|www\./gi).length > 4) return send(res, 400, { error: "too many links" });
        const files = Array.isArray(b.files) ? b.files.slice(0, MAX_FILES + 1) : [];
        if (files.length > MAX_FILES) return send(res, 400, { error: "at most 3 files" });
        const bufs = [], kept = []; let all = 0;
        for (const f of files) {
          const buf = Buffer.from(String(f && f.data || ""), "base64");
          if (!buf.length) return send(res, 400, { error: "an empty file" });
          if (buf.length > MAX_FILE) return send(res, 413, { error: "a file is larger than 15 MB" });
          all += buf.length; if (all > MAX_ALL) return send(res, 413, { error: "the files are too large (20 MB in all)" });
          const ext = sniff(buf);
          if (!ext) return send(res, 415, { error: "only PDF, JPEG, PNG, WebP and plain text files are accepted" });
          if (ext === "pdf") { const why = pdfProblem(buf); if (why) return send(res, 415, { error: why }); }
          bufs.push([buf, ext]); kept.push({ name: clean(f.name, 120).replace(/[\/\\\n]/g, "_"), type: ext, size: buf.length, sha256: crypto.createHash("sha256").update(buf).digest("hex") });
        }
        if (!bufs.length && text.length < 20 && m.note.length < 20) return send(res, 400, { error: "please attach a file or write the words or the details" });
        if (diskUse(BOX) + all + text.length > MAX_DISK) return send(res, 507, { error: "we cannot take more files right now; please try again later" });
        const ip = String(req.headers["x-real-ip"] || req.socket.remoteAddress || "");
        if (!allowed(ip)) return send(res, 429, { error: "too many sendings; try again later" });
        const id = Date.now().toString(36) + crypto.randomBytes(4).toString("hex"), dir = path.join(BOX, id);
        fs.mkdirSync(dir, { mode: 0o700 });
        bufs.forEach((x, i) => fs.writeFileSync(path.join(dir, "f" + (i + 1) + "." + x[1]), x[0], { mode: 0o600 }));
        if (text) { fs.writeFileSync(path.join(dir, "text.txt"), text, { mode: 0o600 }); kept.push({ name: "text.txt", type: "txt", size: Buffer.byteLength(text), typed: true }); }
        fs.writeFileSync(path.join(dir, "meta.json"), JSON.stringify(Object.assign({ id, t: Date.now(), state: "new", files: kept }, m), null, 1), { mode: 0o600 });
        console.log("submit: " + id + " (" + kept.length + " files, " + all + " bytes)");
        return send(res, 201, { id });
      } finally { busy--; }
    }

    if (!p.startsWith("/api/v1/submit/")) return send(res, 404, { error: "not found" });
    if (!isAdmin(req)) return send(res, 401, { error: "admin token needed" });

    if (req.method === "GET" && p === "/api/v1/submit/list") {
      const all = fs.readdirSync(BOX).filter(x => ID_RE.test(x)).map(x => { try { return readMeta(x); } catch (e) { return null; } }).filter(Boolean);
      const st = u.searchParams.get("state");
      return send(res, 200, { total: all.length, items: all.filter(x => !st || x.state === st).sort((a, b) => b.t - a.t) });
    }
    let m = /^\/api\/v1\/submit\/file\/([a-z0-9]{8,30})\/(\d)$/.exec(p);
    if (req.method === "GET" && m) {
      const meta = readMeta(m[1]), f = meta.files[+m[2] - 1]; if (!f) return send(res, 404, { error: "not found" });
      const file = f.typed ? "text.txt" : "f" + m[2] + "." + f.type;
      res.writeHead(200, { "Content-Type": "application/octet-stream", "Content-Disposition": 'attachment; filename="' + m[1] + "-" + file + '"', "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store" });
      return fs.createReadStream(path.join(BOX, m[1], file)).pipe(res);
    }
    m = /^\/api\/v1\/submit\/mark\/([a-z0-9]{8,30})$/.exec(p);
    if (req.method === "POST" && m) {
      const b = await body(req), meta = readMeta(m[1]);
      if (["new", "kept", "refused"].indexOf(b.state) < 0) return send(res, 400, { error: "state is new, kept or refused" });
      meta.state = b.state; fs.writeFileSync(path.join(BOX, m[1], "meta.json"), JSON.stringify(meta, null, 1), { mode: 0o600 });
      return send(res, 200, { id: m[1], state: b.state });
    }
    send(res, 404, { error: "not found" });
  } catch (e) {
    send(res, 400, { error: "bad request" });
  }
});
server.requestTimeout = 120000;
server.listen(PORT, () => console.log("submit: listening on " + PORT));
