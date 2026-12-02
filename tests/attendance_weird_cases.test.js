"use strict";
// v3.0.0-dev.133 · Casos raros de asistencia (Mario: "haz también de cosas
// raras... cambiamos todo el sistema y ahora igual cosas que iban bien ya
// no"). Cada bloque es una situación real que un entrenador se puede
// encontrar, comprobada contra la cuenta hecha a mano.
const { loadApp, newReporter } = require("./harness");

async function run() {
  const r = newReporter("attendance_weird_cases");
  const win = await loadApp();
  const S = win.S;
  win.URL.createObjectURL = () => "blob:mock"; win.URL.revokeObjectURL = () => {};
  // t1: lunes/miércoles/viernes · t2: martes/jueves
  S.teams = [
    { id: "t1", name: "Infantil Fem", color: "#F06318", category: "Infantil", schedule: { 0: "18:00", 2: "18:00", 4: "18:00" }, optSchedules: { voluntario: { 5: "11:00" } } },
    { id: "t2", name: "Cadete Fem", color: "#2563eb", category: "Cadete", schedule: { 1: "19:00", 3: "19:00" } }
  ];
  S.players = {
    t1: [
      { id: "a", name: "Ana", number: 4, addedAt: "2026-09-01" },
      { id: "b", name: "Berta", number: 5, addedAt: "2026-09-01" },
      { id: "c", name: "Carla", number: 6, addedAt: "2026-11-01" },             // alta a mitad de temporada
      { id: "d", name: "Diana", number: 7, addedAt: "2026-09-01", injury: { active: true, startDate: "2026-11-09", origin: "training" } }
    ],
    t2: [{ id: "x", name: "Xenia", number: 8, addedAt: "2026-09-01" }, { id: "y", name: "Yolanda", number: 9, addedAt: "2026-09-01" }]
  };
  S.matches = {}; S.events = {}; S.cfg.seasonStart = "2026-09-07";
  S.sessions = {
    "t1_2026-09-02": { a: "present", b: "absent" },                 // pretemporada: no cuenta en la temporada
    "t1_2026-11-02": { a: "present", b: "absent", c: "present", d: "present" },
    "t1_2026-11-04": { a: "late", b: "present", c: "absent", d: "present" },
    "t1_2026-11-11": { a: "present", b: "present", c: "present" },  // d sin marca y lesionada → justificada
    "t1_2026-11-13": { a: "absent", b: "present", c: "present", d: "present" } // d marcada presente aunque lesionada
  };
  S.teamId = "t1";
  const row = (d, id) => d.rows.find(x => x.p.id === id);

  // ── Pretemporada, alta a mitad y lesión ──
  let d = win._attReportData("t1", "season");
  r.assert(d.sess.length === 4, "temporada: 4 entrenos (el de pretemporada no cuenta) — " + d.sess.length);
  r.assert(row(d, "a").tot === 4 && row(d, "a").att === 3, "Ana: 3 de 4 (tarde cuenta como asistencia)");
  r.assert(row(d, "c").tot === 4 && row(d, "c").att === 3, "Carla (alta el 01/11): cuenta desde su alta, 3 de 4");
  r.assert(row(d, "d").ex === 1 && row(d, "d").att === 3 && row(d, "d").tot === 4, "Diana lesionada: el día sin marcar sale justificado, el marcado presente cuenta");
  const dSep = win._attReportData("t1", "day", "2026-09-02");
  r.assert(dSep.sess.length === 1 && dSep.team.length >= 2, "el informe del día de pretemporada sigue saliendo");

  // ── Entreno sorpresa en un día sin horario (martes) ──
  S.date = "2026-11-17"; S.attOpt = false;
  win.cycleAtt("b"); // b: present → absent
  r.assert(S.sessions["t1_2026-11-17"] && S.sessions["t1_2026-11-17"].b === "absent", "martes sin horario: el pase de lista crea la sesión");
  d = win._attReportData("t1", "season");
  r.assert(d.sess.length === 5, "el entreno sorpresa cuenta en la temporada");

  // ── Dos equipos el mismo día: lo de uno no se cuela en el otro ──
  S.date = "2026-11-19"; S.teamId = "t2"; win.cycleAtt("x");
  S.teamId = "t1"; win.cycleAtt("a");
  r.assert(S.sessions["t2_2026-11-19"].x === "absent" && !S.sessions["t2_2026-11-19"].a, "Cadete: solo su marca");
  r.assert(S.sessions["t1_2026-11-19"].a === "absent" && !S.sessions["t1_2026-11-19"].x, "Infantil: solo su marca");

  // ── Todos ausentes y después corregir a una ──
  S.date = "2026-11-20"; win.setAll("absent");
  r.assert(["a", "b", "c", "d"].every(id => S.sessions["t1_2026-11-20"][id] === "absent"), "setAll(ausente) marca a toda la plantilla");
  win.cycleAtt("a"); win.cycleAtt("a"); // absent → late → excused
  r.assert(S.sessions["t1_2026-11-20"].a === "excused", "después se puede corregir una a una (ausente → tarde → justificada)");
  win.cycleAtt("a");
  r.assert(S.sessions["t1_2026-11-20"].a === "present" && !S.sessions["t1_2026-11-20"].a_jr, "vuelve a presente y se borra el motivo de justificación");

  // ── Cancelar un día con lista y un voluntario ese mismo día ──
  S.sessions["t1_2026-11-21_opt"] = { _optType: "voluntario", a: "present", b: "absent" };
  S.sessions["t1_2026-11-21"] = { a: "present", b: "present" }; // sábado, sorpresa
  const before = win._attReportData("t1", "season").sess.length;
  win.openCancelTrainingModal("t1", "2026-11-21"); win._cxlPick("other"); win.confirmCancelTraining("t1", "2026-11-21");
  r.assert(win._attReportData("t1", "season").sess.length === before - 1, "el oficial cancelado sale de la temporada");
  r.assert(!S.sessions["t1_2026-11-21_opt"]._cancelled && win._optionalAttCount(S.players.t1[0], "t1").asistidas === 1, "el voluntario de ese día sigue contando");
  win.undoCancelTraining("t1", "2026-11-21");
  r.assert(win._attReportData("t1", "season").sess.length === before && S.sessions["t1_2026-11-21"].b === "present", "deshacer: vuelve con su lista");

  // ── Cancelar varios días que cruzan de mes ──
  win.openCancelTrainingModal("t1", "2026-11-27"); win._cxlPick("holiday");
  win.document.getElementById("cxl-multi").checked = true; win.document.getElementById("cxl-until").value = "2026-12-04";
  win.confirmCancelTraining("t1", "2026-11-27");
  const cx = Object.keys(S.sessions).filter(k => S.sessions[k]._cancelled).sort();
  r.assert(JSON.stringify(cx) === JSON.stringify(["t1_2026-11-27", "t1_2026-11-30", "t1_2026-12-02", "t1_2026-12-04"]), "vacaciones del 27/11 al 04/12: viernes, lunes, miércoles y viernes — " + cx.join(","));
  r.assert(win._attReportData("t1", "month", "2026-12-01").cancelled.length === 2 && win._attReportData("t1", "month", "2026-11-01").cancelled.length === 2, "cada mes enseña solo sus cancelados (2 y 2)");
  const wk = win._attReportData("t1", "week", "2026-11-30");
  r.assert(wk.cancelled.length === 3 && wk.sess.length === 0, "semana del 30/11 (cruza de mes): 3 cancelados, 0 entrenos");
  r.assert(win._attReportText(wk, {}).includes("Sin entrenamientos"), "el informe de esa semana lo dice claro");

  // ── Puntual: dos días distintos y el nombre repetido ──
  S.date = "2026-11-18"; S.attOpt = false;
  win.openGuestPlayerModal({ mode: "att" });
  win._guestPicker.manualOpen = true; win.document.getElementById("guest-picker-body").innerHTML = win._guestPickerBodyHtml();
  win.document.getElementById("gp-name").value = "Lucía Alevín"; win._guestPlayerCommit("att");
  const g = S.players.t1.find(p => p.name === "Lucía Alevín");
  r.assert(g && g.guest && g.attOnly, "puntual creado");
  S.date = "2026-11-25";
  win.openGuestPlayerModal({ mode: "att" });
  win._guestPicker.manualOpen = true; win.document.getElementById("guest-picker-body").innerHTML = win._guestPickerBodyHtml();
  win.document.getElementById("gp-name").value = "lucía alevín"; win._guestPlayerCommit("att");
  const gs = S.players.t1.filter(p => /luc[ií]a alev[ií]n/i.test(p.name));
  r.assert(gs.length === 1 && (gs[0].attDates || []).length === 2, "mismo nombre otro día (en minúsculas): no se duplica, suma el día — " + gs.length + " / " + JSON.stringify(gs[0].attDates));
  d = win._attReportData("t1", "season");
  const gr = d.guests.find(x => x.p.id === g.id);
  r.assert(gr && gr.att === 2 && !d.team.some(x => x.p.id === g.id), "la puntual: 2 entrenos, aparte de la plantilla");
  const day18 = win._attReportData("t1", "day", "2026-11-18");
  r.assert(day18.guests.some(x => x.p.id === g.id) && !win._attReportData("t1", "day", "2026-11-16").guests.some(x => x.p.id === g.id), "solo sale los días que vino");

  // ── Borrar una sesión entera ──
  const n0 = win._attReportData("t1", "season").sess.length;
  win.execDelete("t1", "2026-11-20", false);
  r.assert(!S.sessions["t1_2026-11-20"] && win._attReportData("t1", "season").sess.length === n0 - 1, "borrar la sesión del 20/11 la quita de todo");

  // ── Solo lectura: no puede tocar nada ──
  S.cfg.coaches = [{ id: "sa", name: "Mario", role: "superadmin", teamsEdit: [], teamsView: [] }, { id: "v", name: "Ver", role: "entrenador", teamsEdit: [], teamsView: ["t1"] }];
  win._setCurrentCoachId("v");
  const snap = JSON.stringify(S.sessions);
  S.date = "2026-11-23"; win.cycleAtt("a"); win.setAll("absent"); win.execDelete("t1", "2026-11-02", false); win.undoCancelTraining("t1", "2026-11-27");
  r.assert(JSON.stringify(S.sessions) === snap, "quien solo ve: ni marcar, ni todos ausentes, ni borrar, ni deshacer cancelados");
  S.cfg.coaches = []; win._setCurrentCoachId("");

  // ── Borrar una jugadora con historial ──
  S.teamId = "t1";
  win.delPlayer("b");
  const conf = win.document.querySelector("#m-confirm button, #m-confirm-typed button");
  if (win.document.getElementById("m-confirm-typed")) { const inp = win.document.querySelector("#m-confirm-typed input"); const want = (win.document.getElementById("m-confirm-typed").textContent.match(/«([^»]+)»/) || [])[1]; if (inp) { inp.value = want || "BORRAR"; inp.dispatchEvent(new win.Event("input")); } }
  [...win.document.querySelectorAll("#m-confirm button, #m-confirm-typed button")].find(b => !/Cancelar/.test(b.textContent))?.click();
  const gone = !S.players.t1.some(p => p.id === "b");
  r.assert(gone, "jugadora borrada de la plantilla");
  let err = null; try { d = win._attReportData("t1", "season"); win._attReportText(d, { internal: true }); win._attReportPDF(d, {}); win.exportExcel(); } catch (e) { err = e; }
  r.assert(!err && !d.rows.some(x => x.p.id === "b"), "informes, PDF y Excel siguen bien sin ella" + (err ? ": " + err.message : ""));

  // ── Pantallas con todo lo anterior ──
  for (const scr of ["hoy", "att", "hist", "stats", "players"]) {
    S.screen = scr; S.date = "2026-11-18"; S.attOpt = false;
    let e2 = null; try { win.render(); } catch (e) { e2 = e; }
    const t = win.document.getElementById("root").textContent;
    r.assert(!e2 && !/\bNaN\b|undefined/.test(t), "pantalla " + scr + " sin errores ni NaN" + (e2 ? ": " + e2.message : ""));
  }
  return r.summary();
}
module.exports = { run };
if (require.main === module) run().then(({ failed }) => process.exit(failed ? 1 : 0));
