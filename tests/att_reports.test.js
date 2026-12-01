"use strict";
// v3.0.0-dev.130 · B-REPORT1 (informes de asistencia unificados + puntuales
// aparte) y B-ROLES3 (editar y ver un equipo no se pueden marcar a la vez).
const { loadApp, newReporter } = require("./harness");

async function run() {
  const r = newReporter("att_reports");
  const win = await loadApp();
  const S = win.S;
  // Semana del lunes 2026-11-02 al domingo 2026-11-08 + otra el 2026-11-10
  S.teams = [{ id: "t1", name: "Cadete Fem", color: "#F06318", category: "Cadete", coaches: ["Laura"], schedule: {} }];
  S.players = { t1: [
    { id: "a", name: "Ana Uno", number: 4, addedAt: "2026-09-01" },
    { id: "b", name: "Bea Dos", number: 5, addedAt: "2026-09-01" },
    { id: "c", name: "Cris Tres", number: 6, addedAt: "2026-09-01" },
    { id: "g", name: "Gema Puntual", number: 30, addedAt: "2026-11-04", guest: true, attOnly: true, attDates: ["2026-11-04"], guestNote: "Infantil" }
  ] };
  S.sessions = {
    "t1_2026-11-02": { a: "present", b: "absent", c: "present" },
    "t1_2026-11-04": { a: "present", b: "absent", c: "excused", c_jr: "medico", g: "present", _notes: "Nota interna secreta" },
    "t1_2026-11-06": { a: "present", b: "late", c: "present" },
    "t1_2026-11-10": { a: "present", b: "present", c: "present" }
  };
  S.matches = {}; S.events = {}; S.teamId = "t1"; S.cfg.seasonStart = "2026-09-01"; S.cfg.riskThreshold = 75;

  // ── Motor: puntuales aparte y fuera de la media ──
  const wk = win._attReportData("t1", "week", "2026-11-05");
  r.assert(wk.R.from === "2026-11-02" && wk.R.to === "2026-11-08", "semana natural de lunes a domingo");
  r.assert(wk.sess.length === 3, "la semana tiene sus 3 entrenamientos (no el del 10)");
  r.assert(wk.team.length === 3 && wk.guests.length === 1 && wk.guests[0].p.id === "g", "la puntual va en guests, no en la plantilla");
  // a 3/3, b 1/3 (tarde cuenta), c 2/3 (justificada cuenta en el total) -> 6/9 = 67%
  r.assert(wk.avg === 67, "media del equipo solo con la plantilla (67%) — dio " + wk.avg);
  r.assert(wk.team[0].p.id === "a" && wk.team[2].p.id === "b", "plantilla ordenada por %");
  r.assert(wk.low.length === 2 && !wk.low.some(x => x.p.id === "g"), "por debajo del umbral: solo plantilla");
  r.assert(wk.perSess[1].tot === 3 && wk.perSess[1].att === 1, "día a día: la puntual no cuenta en el % del día");
  const season = win._attReportData("t1", "season");
  r.assert(season.sess.length === 4 && season.months.length === 1, "temporada: 4 entrenos, 1 mes");
  r.assert(win._attReportData("t1", "month", "2026-11-01").avg === season.avg, "mes y temporada coinciden cuando es el mismo periodo");

  // ── Textos: misma estructura en los 4 periodos ──
  const kinds = [["day", "2026-11-04"], ["week", "2026-11-04"], ["month", "2026-11-01"], ["season", null]];
  kinds.forEach(([k, ref]) => {
    const d = win._attReportData("t1", k, ref);
    const ti = win._attReportText(d, { internal: true }), tp = win._attReportText(d, { internal: false });
    r.assert(ti.startsWith("🏀 *Cadete Fem* · Cadete") && ti.includes("👟 Laura"), `${k}: misma cabecera`);
    r.assert(!/undefined|NaN|\bnull\b/.test(ti + tp), `${k}: sin undefined/NaN/null`);
    const pi = ti.indexOf("Puntuales"), gi = ti.indexOf("Gema Puntual");
    r.assert(pi > 0 && gi > pi, `${k}: la puntual sale al final, en su sección`);
    r.assert(!tp.includes("Nota interna secreta") && !tp.includes("A vigilar"), `${k}: la versión para familias no lleva notas ni avisos internos`);
  });
  const dayI = win.buildDailyText("t1", "2026-11-04", true, {}), dayP = win.buildDailyText("t1", "2026-11-04", false, {});
  r.assert(/Asistencia del equipo: 33%\* \(1\/3\)/.test(dayP), "día: % solo de la plantilla (1/3)");
  r.assert(dayI.includes("Nota interna secreta") && !dayP.includes("Nota interna secreta"), "día: notas solo en interno");
  const wkTxt = win.buildWeeklyText("t1", true, { date: "2026-11-04" });
  r.assert(wkTxt.includes("Semana del 2 nov al 8 nov") && wkTxt.includes("Día a día") && !wkTxt.includes("10 nov"), "buildWeeklyText usa la semana de la fecha");
  r.assert(win.buildWeeklyText("t1", false, {}).includes("Semana del 9 nov"), "buildWeeklyText sin fecha: la semana del último entreno");

  // ── PDF: los 4 periodos, interno y familias, sin errores ──
  win.URL.createObjectURL = () => "blob:mock"; win.URL.revokeObjectURL = () => {};
  const warns = []; const ow = win.console.warn, oe = win.console.error, ol = win.console.log;
  win.console.warn = win.console.error = win.console.log = (...a) => warns.push(a.join(" "));
  kinds.forEach(([k, ref]) => [true, false].forEach(internal => {
    let doc = null, err = null;
    try { doc = win._attReportPDF(win._attReportData("t1", k, ref), { internal }); } catch (e) { err = e; }
    r.assert(!err && doc, `PDF ${k} (${internal ? "interno" : "familias"}) se genera${err ? ": " + err.message : ""}`);
    if (doc) {
      const out = doc.output();
      r.assert(out.includes("PUNTUALES") && out.includes("Gema Puntual"), `PDF ${k}: sección de puntuales`);
      r.assert(internal || !out.includes("Nota interna secreta"), `PDF ${k}: familias sin notas internas`);
    }
  }));

  win.console.warn = ow; win.console.error = oe; win.console.log = ol;
  r.assert(!warns.some(w => /could not fit/.test(w)), "PDF: ninguna tabla se sale de la página" + (warns.length ? " — " + warns.join(" | ").slice(0, 300) : ""));
  // ── Pantalla de Estadísticas: puntuales abajo y fuera de la media ──
  S.screen = "stats"; S.statsView = "table"; S.sf = "all"; S.statsMonth = null;
  const html = win.stats();
  const iP = html.indexOf("PUNTUALES ("), iG = html.indexOf("Gema Puntual"), iB = html.indexOf("Bea Dos");
  r.assert(iP > 0 && iG > iP && iB > 0 && iB < iP, "Estadísticas: plantilla arriba y puntuales en su bloque al final");
  r.assert(html.includes("Plantilla (3) + 1 punt."), "Estadísticas: el contador separa plantilla y puntuales");
  r.assert(html.includes(`>${season.avg}<span`), "Estadísticas: la media coincide con el informe de temporada");
  S.sf = "risk";
  r.assert(!win.stats().includes("Gema Puntual"), "Estadísticas · Riesgo: la puntual no aparece");
  S.sf = "all";
  win.openAttReportModal("week", "2026-11-04");
  r.assert(win.document.getElementById("rep-preview").textContent.includes("Semana del 2 nov"), "la ventana de informes abre en la semana pedida");
  win.document.getElementById("m-att-report").remove();

  // ── B-ROLES3: editar y ver no se pueden marcar a la vez ──
  S.cfg.coaches = [{ id: "sa", name: "Mario", role: "superadmin", teamsEdit: [], teamsView: [] },
    { id: "e", name: "Laura", role: "entrenador", teamsEdit: ["t1"], teamsView: ["t1"] }];
  S.teams.push({ id: "t2", name: "Otro", color: "#333" });
  win._setCurrentCoachId("sa");
  win.openCoachEditModal("e");
  const q = (cls, v) => win.document.querySelector(`.${cls}[value="${v}"]`);
  r.assert(q("coach-edit-teamedit", "t1").checked && !q("coach-edit-teamview", "t1").checked && q("coach-edit-teamview", "t1").disabled, "si edita el equipo, 'solo ver' sale desmarcado y bloqueado");
  q("coach-edit-teamview", "t2").checked = true; win._coachTeamCbSync();
  r.assert(q("coach-edit-teamedit", "t2").disabled, "si solo ve un equipo, 'edita' queda bloqueado");
  q("coach-edit-teamview", "t2").checked = false; win._coachTeamCbSync();
  r.assert(!q("coach-edit-teamedit", "t2").disabled, "al desmarcar 'ver', se puede volver a marcar 'edita'");
  q("coach-edit-teamview", "t2").checked = true; win._coachTeamCbSync();
  win.saveCoachEdit("e");
  const e = S.cfg.coaches.find(c => c.id === "e");
  r.assert(JSON.stringify(e.teamsEdit) === '["t1"]' && JSON.stringify(e.teamsView) === '["t2"]', "al guardar, un equipo nunca queda en las dos listas — " + JSON.stringify(e));
  return r.summary();
}
module.exports = { run };
if (require.main === module) run().then(({ failed }) => process.exit(failed ? 1 : 0));
