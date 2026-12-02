"use strict";
// v3.0.0-dev.132 · B-CANCEL2 (cancelar voluntarios y tecnificaciones) +
// B-GUEST13 (los puntuales no tienen % de asistencia).
const { loadApp, newReporter } = require("./harness");

async function run() {
  const r = newReporter("cancel_optional_and_guest_pct");
  const win = await loadApp();
  const S = win.S;
  // Oficial lunes y miércoles; tecnificación fija los martes.
  S.teams = [{ id: "t1", name: "Infantil Masc", color: "#F06318", category: "Infantil", schedule: { 0: "18:00", 2: "18:00" },
    optSchedules: { tecnificacion: { 1: "19:00" } } }];
  S.players = { t1: [
    { id: "a", name: "Álex Uno", number: 4, addedAt: "2026-09-01" },
    { id: "b", name: "Bruno Dos", number: 5, addedAt: "2026-09-01" },
    { id: "g", name: "Gael Puntual", number: 12, guest: true, attOnly: true, attDates: ["2026-11-02"] }
  ] };
  S.sessions = {
    "t1_2026-11-02": { a: "present", b: "absent", g: "present" },
    "t1_2026-11-03_opt_tec": { _optType: "tecnificacion", a: "present", b: "present" }
  };
  S.matches = {}; S.events = {}; S.teamId = "t1"; S.cfg.seasonStart = "2026-09-01";
  win.URL.createObjectURL = () => "blob:mock"; win.URL.revokeObjectURL = () => {};
  const k = d => "t1_" + d + "_opt_tec";

  // ── B-GUEST13: puntual sin % ──
  const md = win._attReportData("t1", "month", "2026-11-01");
  r.assert(md.guests.length === 1 && md.guests[0].att === 1, "el puntual sale aparte con 1 entreno");
  const txt = win._attReportText(md, { internal: true });
  const gLine = txt.split("\n").find(l => l.includes("Gael Puntual")) || "";
  r.assert(gLine.includes("1 entreno") && !/%|\d+\/\d+/.test(gLine), "WhatsApp: el puntual sin % ni x/y — " + gLine);
  S.screen = "stats"; S.statsMonth = null; win.render();
  const stHtml = win.document.getElementById("root").innerHTML;
  const gi = stHtml.indexOf("Gael Puntual");
  r.assert(gi > 0 && !/%/.test(stHtml.slice(gi, gi + 500).split("</div>\n    </div>")[0]), "Estadísticas: la tarjeta del puntual no enseña %");
  let doc = null, err = null;
  try { doc = win._attReportPDF(md, {}); } catch (e) { err = e; }
  r.assert(!err && doc && doc.output().includes("PUNTUALES"), "PDF del mes con la tabla de puntuales" + (err ? ": " + err.message : ""));

  // ── B-CANCEL2: cancelar una tecnificación (con lista) y la siguiente ──
  win.openCancelTrainingModal("t1", "2026-11-03", "tecnificacion");
  const m = win.document.getElementById("m-cancel");
  r.assert(!!m && /Cancelar tecnificación/.test(m.textContent) && /Mar/.test(m.textContent), "la ventana es de tecnificación y usa su horario (martes)");
  win._cxlPick("venue");
  win.document.getElementById("cxl-multi").checked = true;
  win.document.getElementById("cxl-until").value = "2026-11-10";
  win.confirmCancelTraining("t1", "2026-11-03", "tecnificacion");
  r.assert(S.sessions[k("2026-11-03")]._cancelled.reason === "venue" && S.sessions[k("2026-11-03")].a === "present", "tecnificación cancelada sin borrar su lista");
  r.assert(!!S.sessions[k("2026-11-10")]._cancelled && S.sessions[k("2026-11-10")]._optType === "tecnificacion", "también el martes siguiente de su horario");
  r.assert(!S.sessions["t1_2026-11-04"] && !S.sessions["t1_2026-11-09"], "no toca los entrenos oficiales");
  r.assert(!S.sessions["t1_2026-11-02"]._cancelled, "el entreno oficial del lunes sigue igual");
  r.assert(win._optionalAttCount(S.players.t1[0], "t1").asistidas === 0, "una tecnificación cancelada no suma en el contador de opcionales");
  const md2 = win._attReportData("t1", "month", "2026-11-01");
  r.assert(md2.opt.length === 0 && md2.cancelled.length === 2 && md2.cancelled.every(x => x.optType === "tecnificacion"), "informe: 2 cancelados de tipo tecnificación");
  r.assert(win._attReportText(md2, {}).includes("(tecnificación)"), "el texto marca que es tecnificación");
  const dayTxt = win._attReportText(win._attReportData("t1", "day", "2026-11-03", { isOpt: "tecnificacion" }), {});
  r.assert(dayTxt.includes("Tecnificación cancelado") || dayTxt.includes("Tecnificación cancelad"), "aviso del día para las familias");
  r.assert(!win._calendarItems("t1", 3).some(x => x.uid.includes("tecnificacion-2026-11-10")), "el calendario .ics no incluye la tecnificación cancelada");

  // ── Pantallas ──
  S.date = "2026-11-03"; S.attOpt = "tecnificacion"; S.screen = "att"; win.render();
  const att = win.document.getElementById("root").innerHTML;
  r.assert(att.includes("Tecnificación cancelado") && att.includes("Deshacer") && !att.includes('class="agrid"'), "pase de lista: aviso en lugar de la lista");
  S.hoyDate = "2026-11-03"; S.screen = "hoy"; win.render();
  r.assert(win.document.getElementById("root").textContent.includes("Tecnificación cancelado"), "Hoy: tarjeta de cancelada");
  S.hoyDate = null; S.attOpt = false;
  S.screen = "hist"; S.histMonth = null; win.render();
  r.assert(/Cancelados \(2\)/.test(win.document.getElementById("root").textContent), "Historial: las tecnificaciones canceladas salen en el bloque");

  // ── Deshacer ──
  win.undoCancelTraining("t1", "2026-11-03", "tecnificacion");
  r.assert(!S.sessions[k("2026-11-03")]._cancelled && win._optionalAttCount(S.players.t1[0], "t1").asistidas === 1, "deshacer: vuelve a contar");

  // ── Voluntario puntual (creado a mano) ──
  S.sessions["t1_2026-11-05_opt"] = { _optType: "voluntario", _time: "17:00" };
  win.openCancelTrainingModal("t1", "2026-11-05", "voluntario");
  win._cxlPick("players");
  win.confirmCancelTraining("t1", "2026-11-05", "voluntario");
  r.assert(S.sessions["t1_2026-11-05_opt"]._cancelled.reason === "players" && S.sessions["t1_2026-11-05_opt"]._time === "17:00", "voluntario cancelado, conserva su hora");

  // ── B-GUEST14: Historial sin puntuales en el % (lunes 02: a sí, b no, g puntual) ──
  S.screen = "hist"; S.histMonth = "2026-11"; win.render();
  const hTxt = win.document.getElementById("root").textContent;
  r.assert(/lun, 2 nov[\s\S]{0,200}50%/.test(hTxt) && !/67%/.test(hTxt), "Historial: el día 02 al 50% (1 de 2), sin contar a la puntual");
  S.histMonth = null;

  // ── B-MANUALSTATS5: cambiar de cuarto guarda lo escrito ──
  S.matches = { t1: [{ id: "m1", date: "2026-11-07", rival: "Rival", location: "home", quarters: 4, matchMode: "quarters", q: [null, null, null, null, null, null, null, null], convocados: ["a", "b"] }] };
  S.matchId = "m1";
  win.openManualStatsModal(0);
  const inp = win.document.querySelector('#m-manual-stats tr[data-ms-pid="a"] [data-k="p2m"]');
  inp.value = "3"; inp.dispatchEvent(new win.Event("input"));
  win._msGoQ(0, 1);
  const q0 = (win.mById("t1", "m1").manualStats || {}).byQuarter?.[0] || {};
  r.assert(q0.a && q0.a.p2m === 3 && !!win.document.getElementById("m-manual-stats"), "cambiar a Q2 sin pulsar Guardar no pierde lo escrito en Q1");
  const inp2 = win.document.querySelector('#m-manual-stats tr[data-ms-pid="b"] [data-k="p3m"]');
  inp2.value = "1"; inp2.dispatchEvent(new win.Event("input"));
  win._msClose();
  r.assert(!!win.document.getElementById("m-manual-stats"), "Cerrar con cambios: primer toque avisa, no cierra");
  win._msClose();
  r.assert(!win.document.getElementById("m-manual-stats") && !(win.mById("t1", "m1").manualStats.byQuarter[1] || {}).b, "segundo toque: cierra y descarta");
  return r.summary();
}
module.exports = { run };
if (require.main === module) run().then(({ failed }) => process.exit(failed ? 1 : 0));
