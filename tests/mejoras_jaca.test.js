"use strict";
// Mejoras de dev.136: pantalla «Club», lista a un toque, pegar jugadores y
// partes que se apagan. Y que nada de eso cambie los datos de siempre.
const { loadApp } = require("./harness");
async function run() {
  let passed = 0, failed = 0;
  const A = (c, m) => { if (c) passed++; else { failed++; console.log("  FAIL: " + m); } };
  const x = await loadApp(), w = x.win || x, S = w.S, $ = i => w.document.getElementById(i);
  const today = w.td(), ti = w._weekdayIdxForDate(today), day = n => w._addDaysISO(today, n);
  const P = (p, n) => Array.from({ length: n }, (_, k) => ({ id: p + k, name: "Jug " + p + k, number: 4 + k, addedAt: day(-40) }));
  S.cfg.coaches = []; S.cfg.seasonStart = null;
  S.teams = [{ id: "a", name: "INFANTIL", color: "#22c55e", category: "Infantil", schedule: { [ti]: "00:00" }, optSchedules: { voluntario: {}, tecnificacion: { [ti]: "17:00" } } }, { id: "b", name: "CADETE", color: "#3b82f6", category: "Cadete", schedule: {} }];
  S.players = { a: P("a", 5), b: P("b", 3) }; S.sessions = {}; S.matches = {}; S.events = {};
  for (const n of [-7, -14, -21]) S.sessions[w.sk("a", day(n))] = { a0: "present", a1: n === -7 ? "absent" : "present", a2: "absent", a3: "late", a4: "present" };
  // ── partes ──
  A(S.cfg.modules === undefined && w._mod("matches") && w._mod("loquesea"), "sin tocar nada, todo está encendido y no se guarda nada nuevo");
  const before = JSON.stringify(S.sessions), pct = () => JSON.stringify(w._attReportData("a", "season").team.map(z => [z.p.id, z.pct]));
  const p0 = pct();
  w.togglePart("matches");
  A(JSON.stringify(S.cfg.modules) === '{"matches":false}', "apagar una parte solo anota esa parte");
  A(!w._mod("live") && w._mod("optional"), "sin partidos no hay marcador en vivo; las tecnificaciones siguen");
  A(before === JSON.stringify(S.sessions) && p0 === pct(), "apagar no cambia ni listas ni porcentajes");
  w.togglePart("live");
  A(w._mod("matches") && w._mod("live"), "encender el directo enciende también los partidos");
  S.cfg.modules = undefined;
  // ── pantalla Club: solo lee ──
  S.screen = "club"; w.render();
  const html = $("root").innerHTML;
  A(/Listas sin pasar/.test(html) && /INFANTIL/.test(html), "la pantalla Club enseña las listas sin pasar");
  A(before === JSON.stringify(S.sessions), "abrir la pantalla Club no escribe nada");
  A(w._missingLists(S.teams, day(-6), today).some(m => m.tid === "a" && m.date === today), "el entreno de hoy sale como lista sin pasar");
  A(!/Jug/.test(w.missingText()), "el aviso para entrenadores no lleva nombres de jugadores");
  // ── lista a un toque ──
  w.quickAllPresent("a", today, false);
  const k = w.sk("a", today);
  A(Object.keys(S.sessions[k]).length === 5 && S.players.a.every(p => S.sessions[k][p.id] === "present"), "«Han venido todos» marca a los cinco");
  w.document.querySelector(".toast button").click();
  A(S.sessions[k] === undefined && before === JSON.stringify(S.sessions), "«Deshacer» lo deja como estaba");
  S.sessions[k] = { a2: "absent" }; w.quickAllPresent("a", today, false);
  A(S.sessions[k].a2 === "absent" && S.sessions[k].a0 === "present", "respeta a quien ya estaba marcado");
  // ── tecnificación a un toque: va a su sitio y no toca el % oficial ──
  const off = JSON.stringify(S.sessions[k]), p1 = pct();
  w.quickAllPresent("a", today, "tecnificacion");
  A(S.sessions[w.skO("a", today, "tecnificacion")].a1 === "present", "la tecnificación se guarda en su propia lista");
  A(off === JSON.stringify(S.sessions[k]) && p1 === pct(), "la tecnificación no toca el entreno oficial ni su %");
  // ── pegar lista ──
  S.teamId = "b"; w.openPasteRoster(); $("wz-list").value = "7 Ana García\n2) Bea\nSANZ RUIZ, EVA\nJug b0\n\n9 <b>x</b>"; w.savePasteRoster();
  const names = S.players.b.map(p => p.name);
  A(names.length === 7 && names.includes("Ana García") && names.includes("Eva Sanz Ruiz"), "pegar lista añade solo a los nuevos: " + names.join("|"));
  A(S.players.b.slice(0, 3).every((p, i) => p.id === "b" + i), "los que ya estaban no cambian");
  S.screen = "team"; w.render(); A(![...$("root").querySelectorAll("b")].some(e => e.textContent === "x"), "un nombre con código se enseña como texto");
  // ── solo ver ──
  S.cfg.coaches = [{ id: "c1", name: "A", role: "superadmin", teamsEdit: [], teamsView: [] }, { id: "c2", name: "B", role: "entrenador", teamsEdit: ["b"], teamsView: ["a"] }];
  w._setCurrentCoachId("c2"); const s2 = JSON.stringify(S.sessions);
  A(w.quickAllPresent("a", day(-1), false) === false && s2 === JSON.stringify(S.sessions), "quien solo puede ver no pasa lista");
  A(w.togglePart("matches") === false && !S.cfg.modules, "un entrenador no apaga partes del club");
  A(w._isCoord() === false, "un entrenador no ve la pantalla Club");
  return { passed, failed };
}
module.exports = { run };
if (require.main === module) run().then(r => { console.log(r); process.exit(r.failed ? 1 : 0); });
