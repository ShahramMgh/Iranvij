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
     GET    /api/v1/comments/recent       the latest posts of every page (admin token); ?state=held for the queue
     POST   /api/v1/comments/<id>/flag    a reader reports a post; after FLAGS_HIDE reports it waits for review
     POST   /api/v1/comments/<id>/approve the moderator lets a held post appear (admin token)

   Spam: every new post gets a score on this server (no outside service): links,
   link shorteners, words of advertising and gambling, a text already posted,
   markup, a name that is a link, shouting, long runs of one letter, phone or
   messenger numbers. A low score appears at once; a middling one waits for the
   moderator ("held", shown only to its writer); a high one is refused.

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
const HOLD_AT = 4, DROP_AT = 9, FLAGS_HIDE = 3;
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
    try {
      const ev = JSON.parse(l);
      if (ev.op === "add" && ev.post) posts.set(ev.post.id, ev.post);
      else if (ev.op === "del") posts.delete(ev.id);
      else if (ev.op === "set" && posts.has(ev.id)) Object.assign(posts.get(ev.id), ev.set);
    } catch (e) {}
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
const adm = p => Object.assign(pub(p), { st: p.st || "ok", flags: p.flags || 0, why: p.why || [] });
const shown = p => (p.st || "ok") === "ok";
const hash = s => crypto.createHash("sha256").update(s).digest("base64url");

/* ---------- spam score ---------- */
const SPAM_WORDS = new RegExp("\\b(" + [
  "casino", "betting", "bet365", "1xbet", "poker", "slots?", "jackpot", "viagra", "cialis", "porn", "xxx", "escort", "dating",
  "crypto ?(signal|pump)", "forex", "binary options", "loans?", "payday", "seo services?", "backlinks?", "guest posts?", "buy followers",
  "work from home", "earn \\$?\\d+", "make money", "free money", "click here", "limited offer", "replica", "essay writing"
].join("|") + ")\\b", "i");
const SPAM_WORDS_FA = /(کازینو|شرط[\s\u200c]?بندی|بت[\s\u200c]?فوروارد|پیش[\s\u200c]?بینی فوتبال|انفجار|سایت شرط|وام فوری|خرید فالوور|افزایش فالوور|سئو سایت|بک[\s\u200c]?لینک|کسب درآمد|درآمد دلاری|تبلیغات ارزان|سکس|صیغه|همسریابی|فیلتر[\s\u200c]?شکن رایگان)/;
const SHORT = /\b(bit\.ly|tinyurl|t\.co|goo\.gl|is\.gd|cutt\.ly|rebrand\.ly|shorturl|t\.me|wa\.me|telegram\.me)\b/i;
const norm = t => t.toLowerCase().replace(/[\s\u200c.,!?؟،:;"'()\-]+/g, " ").trim();
function spamScore(author, text) {
  const why = []; let s = 0;
  const add = (n, w) => { s += n; why.push(w); };
  const links = (text.match(/https?:\/\/|www\./gi) || []).length;
  if (links >= 1) add(links * 2, "links:" + links);
  if (SHORT.test(text)) add(4, "short link or messenger");
  if (SPAM_WORDS.test(text) || SPAM_WORDS.test(author)) add(5, "advertising words");
  if (SPAM_WORDS_FA.test(text) || SPAM_WORDS_FA.test(author)) add(5, "advertising words (fa)");
  if (/<\/?[a-z][^>]*>|\[url[=\]]|\[link/i.test(text)) add(4, "markup");
  if (/https?:|www\.|\.(com|net|ir|ru|xyz)\b/i.test(author)) add(5, "name is a link");
  if (/(\+?\d[\d\s\-]{8,}\d)|(واتس[\s\u200c]?اپ|تلگرام|whatsapp|telegram)[^\n]{0,20}\d{5,}/i.test(text)) add(3, "phone or messenger number");
  const latin = text.replace(/[^A-Za-z]/g, "");
  if (latin.length > 30 && latin.replace(/[^A-Z]/g, "").length / latin.length > .7) add(2, "shouting");
  if (/(.)\1{9,}/u.test(text)) add(2, "repeated letters");
  const n = norm(text);
  if (n.length > 15) {
    const dup = [...posts.values()].filter(p => Date.now() - p.t < 7 * 864e5 && norm(p.text) === n).length;
    if (dup) add(dup > 1 ? 9 : 5, "posted before");
  }
  if (!/[\p{L}]/u.test(text)) add(3, "no words");
  return { s, why };
}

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
const flagged = new Map();        // post id -> Set of hashed addresses that reported it (memory only)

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
    if (p === "/api/v1/comments/health") return send(res, 200, { ok: true, posts: posts.size, held: [...posts.values()].filter(x => !shown(x)).length });

    if (req.method === "GET" && p === "/api/v1/comments") {
      const page = u.searchParams.get("page") || "";
      if (!PAGE_RE.test(page)) return send(res, 400, { error: "unknown page" });
      return send(res, 200, { page, posts: [...posts.values()].filter(x => x.page === page && shown(x)).sort((a, b) => a.t - b.t).map(pub) });
    }

    if (req.method === "GET" && p === "/api/v1/comments/recent") {
      if (!isAdmin(req)) return send(res, 401, { error: "admin token needed" });
      const n = Math.min(500, Math.max(1, +u.searchParams.get("limit") || 100)), st = u.searchParams.get("state");
      const all = [...posts.values()], held = all.filter(x => !shown(x)).length;
      return send(res, 200, { total: posts.size, held, posts: all.filter(x => !st || (x.st || "ok") === st).sort((a, b) => b.t - a.t).slice(0, n).map(adm) });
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
      const sc = spamScore(author, text);
      if (sc.s >= DROP_AT) { console.log("comments: refused as spam (" + sc.why.join(", ") + ")"); return send(res, 422, { error: "spam" }); }
      const token = crypto.randomBytes(18).toString("base64url");
      const post = { id: Date.now().toString(36) + crypto.randomBytes(3).toString("hex"), page, author, text, t: Date.now(), del: hash(token) };
      if (sc.s >= HOLD_AT) { post.st = "held"; post.why = sc.why; }
      posts.set(post.id, post); append({ op: "add", post });
      return send(res, 201, { post: Object.assign(pub(post), { st: post.st || "ok" }), token });
    }

    const f = /^\/api\/v1\/comments\/([a-z0-9]{6,30})\/(flag|approve)$/.exec(p);
    if (req.method === "POST" && f) {
      const post = posts.get(f[1]);
      if (!post) return send(res, 404, { error: "not found" });
      if (f[2] === "approve") {
        if (!isAdmin(req)) return send(res, 401, { error: "admin token needed" });
        const set = { st: "ok", flags: 0, why: [], ok: true };   // ok: the moderator has seen it; readers' reports no longer hide it
        Object.assign(post, set); append({ op: "set", id: post.id, set }); flagged.delete(post.id);
        return send(res, 200, { approved: post.id });
      }
      const ip = String(req.headers["x-real-ip"] || req.socket.remoteAddress || ""), k = hash(SALT + ip);
      const who = flagged.get(post.id) || new Set();
      if (!who.has(k)) {
        who.add(k); flagged.set(post.id, who);
        const set = { flags: (post.flags || 0) + 1 };
        if (set.flags >= FLAGS_HIDE && !post.ok) { set.st = "held"; set.why = (post.why || []).concat("reported by readers"); }
        Object.assign(post, set); append({ op: "set", id: post.id, set });
      }
      return send(res, 200, { flagged: post.id });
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
