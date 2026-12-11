"use strict";
// v3.0.0-dev.133 · Casos raros del marcador (Mario: "cosas raras... del
// marcador... varios partidos, ya que cambiamos todo el sistema"). Cubre:
//  - B-OT3: la prórroga manual en un partido por cuartos ya no crea un
//    m.live falso (que bloqueaba el partido como si estuviera en directo),
//    y los partidos ya guardados con ese m.live falso se arreglan al cargar.
//  - B-LIVEOT2: las ventanas de fin de periodo/prórroga/fin de partido que
//    salen con retraso no aparecen si ya no estás en ese directo.
//  - B-MATCHMODE2: pasar de "por cuartos" a "resultado final" junta los
//    cuartos en el marcador final en lugar de esconderlos.
const { loadApp, newReporter } = require("./harness");

async function run() {
  const r = newReporter("scoreboard_weird_cases");
  const win = await loadApp();
  const S = win.S;
  S.teams = [{ id: "t1", name: "Infantil Fem", color: "#F06318", category: "Infantil", schedule: { 0: "18:00" } }];
  S.players = { t1: [{ id: "a", name: "Ana", number: 4 }, { id: "b", name: "Berta", number: 5 }] };
  S.sessions = {}; S.events = {}; S.teamId = "t1";
  const q8 = () => [null, null, null, null, null, null, null, null];
  S.matches = { t1: [
    { id: "mq", date: "2026-11-07", rival: "Huesca", location: "home", quarters: 4, matchMode: "quarters", q: q8(), convocados: ["a", "b"] },
    { id: "mf", date: "2026-11-14", rival: "Monzón", location: "away", quarters: 4, matchMode: "quarters", q: [10, 8, 12, 10, 15, 20, 21, 13], convocados: ["a", "b"] }
  ] };

  // ── B-OT3: prórroga manual en un partido por cuartos ──
  S.matchId = "mq";
  const m = win.mById("t1", "mq");
  [[10, 12], [11, 10], [12, 13], [12, 10]].forEach(([h, a], i) => { m.q[i * 2] = h; m.q[i * 2 + 1] = a; });
  r.assert(win.mScore(m).h === 45 && win.mScore(m).a === 45, "45-45 al final del 4º");
  win.addManualOT();
  r.assert(!m.live && m.otCount === 1 && win._otCountOf(m) === 1, "añadir prórroga: m.otCount=1 y SIN m.live");
  m.q[8] = 6; m.q[9] = 3;
  r.assert(win.mResult(m) === "W" && win.mScore(m).h === 51, "con la prórroga 6-3 gana 51-48");
  S.screen = "matchDetail"; win.render();
  const det = win.document.getElementById("root").textContent;
  r.assert(/Pr[oó]rroga|OT/.test(det) && !/NaN|undefined/.test(det), "el detalle enseña la prórroga sin NaN");
  r.assert(!/Continuar en vivo/.test(det), "no aparece como partido en directo");
  win.openManualStatsModal(4);
  r.assert(!!win.document.getElementById("m-manual-stats"), "se pueden meter estadísticas de la prórroga a mano");
  win.document.getElementById("m-manual-stats")?.remove();
  win.addManualOT();
  r.assert(m.otCount === 2, "segunda prórroga");
  win.removeLastOT();
  r.assert(m.otCount === 1 && m.q[8] === 6 && m.q[10] == null, "quitar la última prórroga deja la primera");
  win.removeLastOT();
  r.assert(m.otCount === 0 && m.q[8] == null && win.mResult(m) === "D", "quitar la otra: vuelve a 45-45");

  // ── B-OT3: un partido guardado con el m.live falso se arregla al cargar ──
  const stub = { id: "ms", date: "2026-10-31", rival: "Barbastro", location: "home", quarters: 4, matchMode: "quarters", q: [10, 10, 10, 10, 10, 10, 10, 10, 5, 2], live: { otCount: 1 }, convocados: ["a"] };
  const all = JSON.parse(JSON.stringify(S.matches)); all.t1.push(stub);
  win.lsSet("cbj:m", all); win.lsSet("cbj:t", S.teams); win.lsSet("cbj:p", S.players);
  win.load();
  const ms = win.mById("t1", "ms");
  r.assert(ms && !ms.live && ms.otCount === 1, "al cargar: m.live falso → m.otCount=1 — " + JSON.stringify(ms && { live: ms.live, ot: ms.otCount }));
  r.assert(win.mResult(ms) === "W" && win.mScore(ms).h === 45, "y el resultado sigue siendo 45-42");
  const real = { id: "mr", date: "2026-10-24", rival: "Fraga", location: "home", quarters: 4, matchMode: "live", q: q8(), live: { otCount: 0, q: 2, qScores: [[4, 2], [0, 0]], stats: {}, log: [], onCourt: [] }, convocados: ["a"] };
  r.assert(!win._fixOtStub(real) && !!real.live, "un directo de verdad no se toca");

  // ── B-LIVEOT2: ventanas que llegan tarde ──
  const live = { id: "ml", finished: false };
  S.screen = "liveGame"; S.matchId = "ml";
  r.assert(win._stillLive(live), "en el directo: sí se enseña la ventana");
  S.screen = "matchDetail";
  r.assert(!win._stillLive(live), "si ya te has ido del directo: no");
  S.screen = "liveGame"; S.matchId = "otro";
  r.assert(!win._stillLive(live), "si estás en el directo de otro partido: no");
  S.matchId = "ml"; live.finished = true;
  r.assert(!win._stillLive(live), "si el partido ya se terminó: no");

  // ── B-MATCHMODE2: de "por cuartos" a "resultado final" ──
  S.matches = JSON.parse(JSON.stringify(all)); S.matchId = "mf"; S.screen = "matchDetail";
  const before = win.mScore(win.mById("t1", "mf"));
  r.assert(before.h === 58 && before.a === 51, "por cuartos: 58-51");
  const out = win._collapseQForFinal({ ...win.mById("t1", "mf"), matchMode: "final" });
  r.assert(out.q[0] === 58 && out.q[1] === 51 && out.q.slice(2).every(v => v == null), "al pasar a final: 58-51 en el marcador final y el resto vacío");
  r.assert(win.mResult(out) === win.mResult(win.mById("t1", "mf")), "el resultado no cambia");
  r.assert(win._collapseQForFinal({ ...win.mById("t1", "mf"), matchMode: "quarters" }).q[2] === 12, "si sigue por cuartos no se toca");
  const lv = { ...win.mById("t1", "mf"), matchMode: "final", live: { qScores: [] } };
  r.assert(win._collapseQForFinal(lv) === lv, "con directo no se toca");

  // Y por la ventana de verdad: Editar partido → "Resultado final" → Guardar
  win.openMatchModal(win.mById("t1", "mf"));
  const modal = [...win.document.querySelectorAll("body > div")].find(d => d.querySelector(".match-mode-btn"));
  const fb = modal && modal.querySelector('.match-mode-btn[data-k="final"]');
  if (fb) fb.click();
  [...modal.querySelectorAll(".match-mode-btn")].forEach(b => b.classList.toggle("sel", b === fb));
  [...modal.querySelectorAll("button.btn-p")].find(b => /Guardar/.test(b.textContent))?.click();
  const mf2 = win.mById("t1", "mf");
  r.assert(mf2.matchMode === "final" && mf2.q[0] === 58 && mf2.q[1] === 51 && mf2.q[2] == null, "editar el partido a 'Resultado final' guarda 58-51 — " + JSON.stringify(mf2.q));
  S.screen = "matchDetail"; win.render();
  r.assert(/58/.test(win.document.getElementById("qv-0")?.textContent || ""), "el editor de resultado final enseña 58");

  // ── Pantallas con todo lo anterior ──
  for (const scr of ["matches", "matchDetail", "stats"]) {
    S.screen = scr; let e = null; try { win.render(); } catch (x) { e = x; }
    const t = win.document.getElementById("root").textContent;
    r.assert(!e && !/\bNaN\b|undefined/.test(t), "pantalla " + scr + " sin errores ni NaN" + (e ? ": " + e.message : ""));
  }
  return r.summary();
}
module.exports = { run };
if (require.main === module) run().then(({ failed }) => process.exit(failed ? 1 : 0));
