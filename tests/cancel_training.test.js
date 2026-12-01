"use strict";
// v3.0.0-dev.131 · B-CANCEL1 (cancelar entrenos) + B-NORELOAD1 (ficheros y
// ventanas sin "salirse" ni volver a subir).
const { loadApp, newReporter } = require("./harness");

async function run() {
  const r = newReporter("cancel_training");
  const win = await loadApp();
  const S = win.S;
  // Lunes, miércoles y viernes
  S.teams = [{ id: "t1", name: "Infantil Masc", color: "#F06318", category: "Infantil", schedule: { 0: "18:00", 2: "18:00", 4: "18:00" } }];
  S.players = { t1: [
    { id: "a", name: "Álex Uno", number: 4, addedAt: "2026-09-01" },
    { id: "b", name: "Bruno Dos", number: 5, addedAt: "2026-09-01" }
  ] };
  S.sessions = {
    "t1_2026-11-02": { a: "present", b: "absent" },
    "t1_2026-11-04": { a: "present", b: "present" }
  };
  S.matches = {}; S.events = {}; S.teamId = "t1"; S.cfg.seasonStart = "2026-09-01";
  win.URL.createObjectURL = () => "blob:mock"; win.URL.revokeObjectURL = () => {};
  const avgBefore = win._attReportData("t1", "month", "2026-11-01").avg; // (1+0+1+1)/4 = 75
  r.assert(avgBefore === 75, "antes: 75% — dio " + avgBefore);

  // ── Cancelar el lunes 02 (ya con lista pasada) y lo que queda de semana ──
  win.openCancelTrainingModal("t1", "2026-11-02");
  const m = win.document.getElementById("m-cancel");
  r.assert(!!m && /ya tiene lista pasada/.test(m.textContent), "la ventana avisa de que ese día ya tenía lista");
  win.confirmCancelTraining("t1", "2026-11-02");
  r.assert(!!win.document.getElementById("m-cancel") && !S.sessions["t1_2026-11-02"]._cancelled, "sin motivo no cancela");
  win._cxlPick("venue");
  win.document.getElementById("cxl-note").value = "elecciones";
  win.document.getElementById("cxl-multi").checked = true;
  win.document.getElementById("cxl-until").value = "2026-11-08";
  win.confirmCancelTraining("t1", "2026-11-02");
  const k = d => "t1_" + d;
  r.assert(S.sessions[k("2026-11-02")]._cancelled.reason === "venue" && S.sessions[k("2026-11-02")].a === "present", "cancelado, sin borrar la lista que había");
  r.assert(!!S.sessions[k("2026-11-04")]._cancelled && !!S.sessions[k("2026-11-06")]._cancelled, "varios días: miércoles y viernes de su horario");
  r.assert(!S.sessions[k("2026-11-03")] && !S.sessions[k("2026-11-05")] && !S.sessions[k("2026-11-07")], "los días sin entreno no se tocan");

  // ── No cuenta en nada ──
  r.assert(win._teamSessionEntries("t1").length === 0, "fuera del listado común de sesiones");
  const md = win._attReportData("t1", "month", "2026-11-01");
  r.assert(md.sess.length === 0 && md.cancelled.length === 3, "informe del mes: 0 entrenos y 3 cancelados");
  const txt = win._attReportText(md, { internal: false });
  r.assert(/Cancelados:\* 3/.test(txt) && txt.includes("Pista no disponible · elecciones"), "el texto lista los cancelados con su motivo");
  const day = win.buildDailyText("t1", "2026-11-04", false, {});
  r.assert(day.includes("Entrenamiento cancelado") && day.includes("elecciones") && !day.includes("Presentes"), "WhatsApp del día: aviso de cancelado para las familias");
  r.assert(typeof win.buildWeeklyText("t1", false, { date: "2026-11-04" }) === "string", "el resumen semanal sale aunque todo esté cancelado");
  let doc = null, err = null;
  try { doc = win._attReportPDF(win._attReportData("t1", "day", "2026-11-04"), {}); } catch (e) { err = e; }
  r.assert(!err && doc && doc.output().includes("Entrenamiento cancelado"), "PDF del día cancelado" + (err ? ": " + err.message : ""));
  try { doc = win._attReportPDF(md, {}); } catch (e) { err = e; }
  r.assert(!err && doc.output().includes("ENTRENOS CANCELADOS"), "PDF del mes con su sección de cancelados");

  // ── Pantallas ──
  S.date = "2026-11-04"; S.attOpt = false; S.screen = "att"; win.render();
  const att = win.document.getElementById("root").innerHTML;
  r.assert(att.includes("Entreno cancelado") && att.includes("Deshacer") && !att.includes('class="agrid"'), "pase de lista: aviso en lugar de la lista");
  S.hoyDate = "2026-11-04"; S.screen = "hoy"; win.render();
  r.assert(win.document.getElementById("root").textContent.includes("Entreno cancelado"), "Hoy: tarjeta de cancelado");
  S.hoyDate = null;
  S.screen = "hist"; S.histMonth = null; win.render();
  r.assert(/Cancelados \(3\)/.test(win.document.getElementById("root").textContent), "Historial: bloque de cancelados");

  // ── Deshacer ──
  win.undoCancelTraining("t1", "2026-11-02");
  r.assert(!S.sessions[k("2026-11-02")]._cancelled && S.sessions[k("2026-11-02")].b === "absent", "deshacer: vuelve a contar con su lista");
  win.undoCancelTraining("t1", "2026-11-06");
  r.assert(!S.sessions[k("2026-11-06")], "deshacer un día sin lista no deja una sesión vacía");

  // ── Solo lectura: no se puede cancelar ──
  S.cfg.coaches = [{ id: "sa", name: "Mario", role: "superadmin", teamsEdit: [], teamsView: [] }, { id: "v", name: "Ver", role: "entrenador", teamsEdit: [], teamsView: ["t1"] }];
  win._setCurrentCoachId("v");
  win.openCancelTrainingModal("t1", "2026-11-09");
  r.assert(!win.document.getElementById("m-cancel"), "quien solo ve el equipo no puede cancelar");
  S.cfg.coaches = []; win._setCurrentCoachId("");

  // ── B-NORELOAD1 ──
  win.openAttReportModal("month", "2026-11-01");
  const modal1 = win.document.querySelector("#m-att-report .modal");
  [...win.document.querySelectorAll("#m-att-report .view-tab")].find(b => b.textContent === "Semana").click();
  r.assert(win.document.querySelector("#m-att-report .modal") === modal1, "ventana de informes: cambiar de pestaña no la vuelve a crear");
  win.document.getElementById("m-att-report").remove();
  let viaAnchor = null; const origClick = win.HTMLAnchorElement.prototype.click;
  win.HTMLAnchorElement.prototype.click = function () { viaAnchor = this.download; };
  win._attReportPDF(win._attReportData("t1", "season"), {});
  win.HTMLAnchorElement.prototype.click = origClick;
  r.assert(/_asistencia_temporada\.pdf$/.test(viaAnchor || ""), "el PDF se guarda con un enlace dentro de la app (sin abrir otra página) — " + viaAnchor);
  return r.summary();
}
module.exports = { run };
if (require.main === module) run().then(({ failed }) => process.exit(failed ? 1 : 0));
