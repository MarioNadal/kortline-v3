"use strict";
// dev.139 · B-NOMISS1: sin tiros fallados anotados no se inventa un 100 %.
const { loadApp } = require("./harness");
async function run() {
  let passed = 0, failed = 0; const A = (c, m) => { if (c) passed++; else { failed++; console.log("  FAIL: " + m); } };
  const x = await loadApp(), w = x.win || x, S = w.S;
  S.teams = [{ id: "a", name: "A", category: "Junior", color: "#f60", schedule: {} }]; S.players = { a: [{ id: "p1", name: "Uno", number: 4 }, { id: "p2", name: "Dos", number: 5 }] }; S.sessions = {}; S.teamId = "a";
  const st = o => ({ ...w._msEmpty(), ...o }), mk = (id, a, b, extra) => ({ id, rival: "R", date: "2026-10-0" + id, location: "home", q: [20, 10], manualStats: { byQuarter: { 0: { p1: st(a), p2: st(b) } }, otCount: 0 }, ...extra });
  const base = mk("1", { min: 20, p2m: 5, p1m: 1, p1a: 1 }, { min: 10, p3m: 2 }), full = mk("2", { min: 20, p2m: 5, p2a: 5, rd: 3 }, { min: 10, p3m: 2, p3a: 2 });
  S.matches = { a: [base] }; let r = w._matchAggRows().rows;
  A(w._noMisses(base) && !w._noMisses(full) && !w._noMisses({ live: { stats: {} } }) && !w._noMisses(null), "reconoce el partido sin fallos");
  A(r.every(z => z.a.nx) && r[0].a.pts === 11 && r[0].tlpct === 50, "puntos y tiros libres siguen igual"); A(w.computeTeamKPIs([base]).fga === 0, "no cuenta en el % del equipo");
  S.screen = "stats"; S.statsView = "matches"; w.render(); let h = w.document.body.innerHTML; A(!/<td>100%<\/td>/.test(h) && h.includes("<td>—</td>"), "la pantalla enseña un guion");
  S.matches = { a: [full] }; r = w._matchAggRows().rows; A(!r[0].a.nx && r.find(z => z.p.id === "p1").t2pct === 50, "con fallos anotados, el % sale como siempre"); A(w.computeTeamKPIs([full]).fga === 14, "y cuenta en el equipo");
  w.render(); h = w.document.body.innerHTML; A(h.includes("<td>50%</td>"), "la pantalla enseña el 50 %");
  return { passed, failed };
}
module.exports = { run };
if (require.main === module) run().then(r => { console.log(r); process.exit(r.failed ? 1 : 0); });
