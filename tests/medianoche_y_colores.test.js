"use strict";
// dev.140 · B-TZ1: de 00:00 a 1:00 (2:00 en verano) «Hoy» seguía en el día anterior.
//           B-COLOR1: Mario prefiere los colores de siempre (números en degradado y en blanco).
const { loadApp } = require("./harness");
async function run() {
  let passed = 0, failed = 0; const A = (c, m) => { if (c) passed++; else { failed++; console.log("  FAIL: " + m); } };
  const tz = process.env.TZ; process.env.TZ = "Europe/Madrid";
  try {
    const x = await loadApp(), w = x.win || x, S = w.S, D = w.Date;
    const at = iso => { const ms = D.parse(iso); w.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(ms); } static now() { return ms; } }; };
    for (const [iso, dia, m] of [["2027-01-01T23:14:00Z", "2027-01-02", "invierno 00:14"], ["2027-06-30T23:30:00Z", "2027-07-01", "verano 01:30"], ["2027-01-02T22:59:00Z", "2027-01-02", "23:59 sigue siendo hoy"], ["2027-01-02T11:00:00Z", "2027-01-02", "mediodía"], ["2026-12-31T23:00:00Z", "2027-01-01", "Nochevieja 00:00"]]) { at(iso); A(w.td() === dia, m + ": " + w.td()); }
    at("2027-01-01T23:14:00Z"); // sábado 2 de enero, 00:14
    S.teams = [{ id: "s", name: "Del Sabado", color: "#facc15", schedule: { 5: "10:00" } }, { id: "v", name: "Del Viernes", color: "#1d4ed8", schedule: { 4: "18:00" } }]; S.players = { s: [{ id: "p1", name: "Uno", number: 4 }], v: [{ id: "p2", name: "Dos", number: 5 }] }; S.sessions = {}; S.matches = {}; S.screen = "hoy"; S.hoyDate = undefined; w.render();
    const h = w.document.getElementById("root").textContent; A(/2 de enero/.test(h) && h.includes("Del Sabado"), "Hoy enseña el sábado y su entreno"); 
    S.teamId = "s"; S.date = w.td(); S.screen = "att"; w.render();
    const n = w.document.querySelector(".pnum"), st = n && n.getAttribute("style"); A(!!st && /linear-gradient/.test(st) && !/;color:/.test(st), "número con degradado y en blanco: " + st);
    w.Date = D;
  } finally { if (tz === undefined) delete process.env.TZ; else process.env.TZ = tz; }
  return { passed, failed };
}
module.exports = { run };
if (require.main === module) run().then(r => { console.log(r); process.exit(r.failed ? 1 : 0); });
