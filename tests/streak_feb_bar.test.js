"use strict";
// v3.0.0-dev.134 · B-STREAK1 (la justificada ni suma ni corta la racha) +
// B-FEB2 (barra verde/gris/rojo del riesgo FEB y el motivo en los informes).
const { loadApp, newReporter } = require("./harness");

async function run() {
  const r = newReporter("streak_feb_bar");
  const win = await loadApp();
  const S = win.S;
  win.URL.createObjectURL = () => "blob:mock"; win.URL.revokeObjectURL = () => {};
  S.teams = [{ id: "t1", name: "Infantil Fem", color: "#F06318", category: "Infantil", schedule: { 0: "18:00", 2: "18:00", 4: "18:00" } }];
  S.players = { t1: [
    { id: "a", name: "Ana Jaca", number: 4, addedAt: "2026-09-01" },   // falta, justificada, falta → racha 2
    { id: "b", name: "Berta Jaca", number: 5, addedAt: "2026-09-01" }, // muchas justificadas → riesgo por justificadas
    { id: "c", name: "Carla Jaca", number: 6, addedAt: "2026-09-01" }  // siempre viene
  ] };
  const days = ["2026-11-02", "2026-11-04", "2026-11-06", "2026-11-09", "2026-11-11", "2026-11-13", "2026-11-16", "2026-11-18"];
  const A = ["present", "present", "present", "present", "present", "absent", "excused", "absent"];
  const B = ["present", "excused", "excused", "excused", "present", "present", "excused", "present"];
  S.sessions = {}; days.forEach((d, i) => { S.sessions["t1_" + d] = { a: A[i], b: B[i], c: "present" }; });
  S.matches = {}; S.events = {}; S.teamId = "t1"; S.cfg.seasonStart = "2026-09-01"; S.cfg.riskThreshold = 75;

  // ── Racha ──
  let d = win._attReportData("t1", "season");
  const row = id => d.rows.find(x => x.p.id === id);
  r.assert(row("a").streak === 2, "falta, justificada, falta: racha de 2 (la justificada se salta) — " + row("a").streak);
  r.assert(row("b").streak === 0 && row("c").streak === 0, "sin faltas al final: racha 0");
  S.sessions["t1_2026-11-20"] = { a: "late", b: "present", c: "present" };
  d = win._attReportData("t1", "season");
  r.assert(row("a").streak === 0, "venir (aunque tarde) corta la racha");
  delete S.sessions["t1_2026-11-20"];
  d = win._attReportData("t1", "season");
  // Lesionada sin marca = justificada → se salta también
  S.players.t1[0].injury = { active: true, startDate: "2026-11-20", origin: "training" };
  S.sessions["t1_2026-11-20"] = { b: "present", c: "present" };
  r.assert(win._attReportData("t1", "season").rows.find(x => x.p.id === "a").streak === 2, "día lesionada sin marcar no corta la racha");
  delete S.sessions["t1_2026-11-20"]; delete S.players.t1[0].injury;
  d = win._attReportData("t1", "season");

  // ── Riesgo FEB: el % no cambia (justificada = no venir) ──
  r.assert(row("b").pct === 50 && d.low.some(x => x.p.id === "b"), "Berta: 4 de 8 = 50%, en riesgo (las justificadas cuentan como no venir)");

  // ── Barra en Estadísticas ──
  S.screen = "stats"; S.statsMonth = null; win.render();
  const root = win.document.getElementById("root");
  const card = [...root.querySelectorAll("div")].filter(x => x.querySelector(".feb-bar") && x.textContent.includes("Berta Jaca")).pop();
  const segs = card ? [...card.querySelector(".feb-bar").children].filter(x => !/Mínimo/.test(x.title)) : [];
  r.assert(segs.length === 2 && parseFloat(segs[0].style.width) === 50 && parseFloat(segs[1].style.width) === 50 && /Justificadas: 4/.test(segs[1].title), "barra de Berta: 50% verde y 50% gris, sin rojo");
  const why = card && card.querySelector(".feb-why");
  r.assert(why && /4\s*vino/.test(why.textContent) && /4\s*justificadas/.test(why.textContent) && /0\s*sin justificar/.test(why.textContent) && /mínimo 75%/.test(why.textContent), "debajo de la barra explica por qué no llega — " + (why ? why.textContent.replace(/\s+/g, " ") : "nada"));
  const cardC = [...root.querySelectorAll("div")].filter(x => x.querySelector(".feb-bar") && x.textContent.includes("Carla Jaca")).pop();
  r.assert(cardC && !cardC.querySelector(".feb-why"), "quien llega al mínimo no lleva la explicación");
  r.assert(!/\bNaN\b|undefined/.test(root.textContent), "Estadísticas sin NaN");

  // ── Informes ──
  const txt = win._attReportText(d, { internal: true });
  r.assert(/Berta Jaca — 50%.*4 justificadas, 0 sin justificar/.test(txt), "WhatsApp interno: el motivo junto al %");
  r.assert(/Ana Jaca — 2 faltas seguidas/.test(txt), "WhatsApp interno: racha de Ana");
  let err = null; try { win._attReportPDF(d, {}); win.exportExcel(); } catch (e) { err = e; }
  r.assert(!err, "PDF y Excel sin errores" + (err ? ": " + err.message : ""));
  win.showFebRiskInfo();
  r.assert(/Gris/.test(win.document.getElementById("m-feb-info").textContent), "la ayuda de Riesgo FEB explica los colores");
  return r.summary();
}
module.exports = { run };
if (require.main === module) run().then(({ failed }) => process.exit(failed ? 1 : 0));
