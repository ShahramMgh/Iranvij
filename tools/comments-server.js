#!/usr/bin/env node
/* ============================================================
   IranVij — the comments service behind the "Discussion" box of every page
   (js/discuss.js). Plain Node, no packages. Runs in its own container
   ("iranvij-comments", deploy/comments-container.sh) behind the site's nginx
   at /api/v1/comments, with one writable folder for its data.

     GET    /api/v1/comments?page=<key>   the posts of one page, oldest first
     POST   /api/v1/comments              {page, author, text, hp, ms} → {post, token}
     DELETE /api/v1/comments/<id>         header X-Delete-Token: the token given at posting
                                          (the writer's own post), or the admin token
     GET    /api/v1/comments/recent       the latest posts of every page (admin token)

   The admin token is read from <data>/admin-token, made on first start
   (readable only on the server). It is sent as "Authorization: Bearer <token>".

   Storage: <data>/comments.jsonl, one line per event ({op:"add",post} or
   {op:"del",id}), replayed at start and compacted when it grows.
   No address is stored: a salted hash of the visitor's address is kept in
   memory only, to limit how often one visitor can post.
   ============================================================ */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), crypto = require("crypto");

const PORT = +process.argv[2] || 8081;
const DATA = process.argv[3] || "/data";
const LOG = path.join(DATA, "comments.jsonl");
const TOKEN_FILE = path.join(DATA, "admin-token");

/* ---------- limits ---------- */
const MAX_BODY = 16 * 1024, MAX_TEXT = 4000, MIN_TEXT = 2, MAX_NAME = 60, MAX_LINKS = 3;
const PER_HOUR = 6, PER_DAY = 30, MIN_MS = 3000;       // posts per visitor; seconds a person needs to write
const PAGE_RE = /^(page|full|kingdom|topic|people|year):[\p{L}\p{N}_\-.:,'()%~ ]{1,160}$/u;

/* ---------- admin token ---------- */
fs.mkdirSync(DATA, { recursive: true });
let ADMIN = "";
try { ADMIN = fs.readFileSync(TOKEN_FILE, "utf8").trim(); } catch (e) {}
if (ADMIN.length < 24) {
  ADMIN = crypto.randomBytes(24).toString("base64url");
  fs.writeFileSync(TOKEN_FILE, ADMIN + "\n", { mode: 0o600 });
  console.log("comments: new admin token written to " + TOKEN_FILE);
}
const same = (a, b) => { a = Buffer.from(String(a)); b = Buffer.from(String(b)); return a.length === b.length && crypto.timingSafeEqual(a, b); };

/* ---------- store ---------- */
const posts = new Map();          // id -> post (with its hashed delete token)
let lines = 0;
function replay() {
  let txt = ""; try { txt = fs.readFileSync(LOG, "utf8"); } catch (e) { return; }
  txt.split("\n").forEach(l => {
    if (!l.trim()) return;
    lines++;
    try { const ev = JSON.parse(l); if (ev.op === "add" && ev.post) posts.set(ev.post.id, ev.post); else if (ev.op === "del") posts.delete(ev.id); } catch (e) {}
  });
}
function append(ev) { fs.appendFileSync(LOG, JSON.stringify(ev) + "\n"); if (++lines > posts.size * 2 + 200) compact(); }
function compact() {
  const tmp = LOG + ".tmp";
  fs.writeFileSync(tmp, [...posts.values()].map(p => JSON.stringify({ op: "add", post: p })).join("\n") + (posts.size ? "\n" : ""));
  fs.renameSync(tmp, LOG); lines = posts.size;
}
replay(); compact();
const pub = p => ({ id: p.id, page: p.page, author: p.author, text: p.text, t: p.t });
const hash = s => crypto.createHash("sha256").update(s).digest("base64url");

/* ---------- per-visitor limits (memory only) ---------- */
const SALT = crypto.randomBytes(16).toString("hex");
const seen = new Map();           // hashed address -> [times]
function allowed(ip) {
  const k = hash(SALT + ip), now = Date.now();
  const ts = (seen.get(k) || []).filter(t => now - t < 864e5);
  if (ts.filter(t => now - t < 36e5).length >= PER_HOUR || ts.length >= PER_DAY) { seen.set(k, ts); return false; }
  ts.push(now); seen.set(k, ts); return true;
}
setInterval(() => { const now = Date.now(); for (const [k, ts] of seen) if (!ts.some(t => now - t < 864e5)) seen.delete(k); }, 36e5).unref();

/* ---------- http ---------- */
function send(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" });
  res.end(body);
}
function clean(s, max) {
  return String(s == null ? "" : s).normalize("NFC")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F‪-‮⁦-⁩]/g, "")   // control and bidi-override characters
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
const isAdmin = req => { const m = /^Bearer\s+(.+)$/.exec(req.headers.authorization || ""); return !!m && same(m[1].trim(), ADMIN); };

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, "http://x");
  const p = u.pathname.replace(/\/+$/, "");
  try {
    if (p === "/api/v1/comments/health") return send(res, 200, { ok: true, posts: posts.size });

    if (req.method === "GET" && p === "/api/v1/comments") {
      const page = u.searchParams.get("page") || "";
      if (!PAGE_RE.test(page)) return send(res, 400, { error: "unknown page" });
      return send(res, 200, { page, posts: [...posts.values()].filter(x => x.page === page).sort((a, b) => a.t - b.t).map(pub) });
    }

    if (req.method === "GET" && p === "/api/v1/comments/recent") {
      if (!isAdmin(req)) return send(res, 401, { error: "admin token needed" });
      const n = Math.min(500, Math.max(1, +u.searchParams.get("limit") || 100));
      return send(res, 200, { total: posts.size, posts: [...posts.values()].sort((a, b) => b.t - a.t).slice(0, n).map(pub) });
    }

    if (req.method === "POST" && p === "/api/v1/comments") {
      if (!/^application\/json/.test(req.headers["content-type"] || "")) return send(res, 415, { error: "send JSON" });
      const b = await body(req);
      if (b.hp) return send(res, 400, { error: "rejected" });                       // the hidden field robots fill in
      if (!(+b.ms >= MIN_MS)) return send(res, 400, { error: "too fast" });
      const page = String(b.page || ""), text = clean(b.text, MAX_TEXT), author = clean(b.author, MAX_NAME).replace(/\n/g, " ");
      if (!PAGE_RE.test(page)) return send(res, 400, { error: "unknown page" });
      if (text.length < MIN_TEXT) return send(res, 400, { error: "empty" });
      if ((text.match(/https?:\/\/|www\./gi) || []).length > MAX_LINKS) return send(res, 400, { error: "too many links" });
      const ip = String(req.headers["x-real-ip"] || req.socket.remoteAddress || "");
      if (!allowed(ip)) return send(res, 429, { error: "too many posts; try again later" });
      const token = crypto.randomBytes(18).toString("base64url");
      const post = { id: Date.now().toString(36) + crypto.randomBytes(3).toString("hex"), page, author, text, t: Date.now(), del: hash(token) };
      posts.set(post.id, post); append({ op: "add", post });
      return send(res, 201, { post: pub(post), token });
    }

    const m = /^\/api\/v1\/comments\/([a-z0-9]{6,30})$/.exec(p);
    if (req.method === "DELETE" && m) {
      const post = posts.get(m[1]);
      if (!post) return send(res, 404, { error: "not found" });
      const tok = String(req.headers["x-delete-token"] || "");
      if (!isAdmin(req) && !(tok && same(hash(tok), post.del))) return send(res, 403, { error: "not allowed" });
      posts.delete(post.id); append({ op: "del", id: post.id });
      return send(res, 200, { deleted: post.id });
    }
    send(res, 404, { error: "not found" });
  } catch (e) {
    send(res, 400, { error: "bad request" });
  }
});
server.requestTimeout = 10000;
server.listen(PORT, () => console.log("comments: " + posts.size + " posts, listening on " + PORT));
