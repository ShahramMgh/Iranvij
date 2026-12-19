/* histoviz — what a sent file really is, by its first bytes (not by its name or claimed type).
   Used by tools/contrib-server.js. Accepted: PDF, JPEG, PNG, WebP, plain UTF-8 text, and sound
   recordings (MP3, OGG/Opus, WAV, FLAC, M4A). */
"use strict";
function isText(b) {
  const s = b.toString("utf8");
  if (Buffer.byteLength(s) !== b.length || s.indexOf("�") >= 0) return false;      // not valid UTF-8
  return !/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(s);
}
function sniff(b) {
  const a = (i, n) => b.slice(i, i + n).toString("latin1");
  if (b.length > 5 && a(0, 5) === "%PDF-") return "pdf";
  if (b.length > 3 && b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return "jpg";
  if (b.length > 8 && b.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]))) return "png";
  if (b.length > 12 && a(0, 4) === "RIFF" && a(8, 4) === "WEBP") return "webp";
  if (b.length > 12 && a(0, 4) === "RIFF" && a(8, 4) === "WAVE") return "wav";
  if (b.length > 4 && a(0, 4) === "OggS") return "ogg";
  if (b.length > 4 && a(0, 4) === "fLaC") return "flac";
  if (b.length > 3 && a(0, 3) === "ID3") return "mp3";
  if (b.length > 2 && b[0] === 0xFF && (b[1] & 0xE0) === 0xE0) return "mp3";
  if (b.length > 12 && a(4, 4) === "ftyp" && /^(M4A |M4B |mp42|isom)/.test(a(8, 4))) return "m4a";
  if (isText(b)) return "txt";
  return null;
}
function pdfProblem(b) {
  const s = b.toString("latin1");
  if (/\/(JavaScript|JS|Launch|EmbeddedFile|RichMedia|XFA|SubmitForm|ImportData)\b/.test(s)) return "this PDF carries scripts or embedded files; please send a plain one";
  if (s.indexOf("%%EOF") < 0) return "this PDF looks broken";
  return "";
}
module.exports = { sniff, isText, pdfProblem, TYPES: "PDF, JPEG, PNG, WebP, plain text, MP3, OGG, WAV, FLAC or M4A" };
