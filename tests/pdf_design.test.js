"use strict";
// dev.137 · B-PDFKIT1: el diseño común de los PDF. Aquí se comprueba lo que
// no se ve mirando una hoja: qué sale para quién y que nada se desborda.
const { loadApp } = require("./harness");
async function run() {
  let passed = 0, failed = 0;
  const A = (c, m) => { if (c) passed++; else { failed++; console.log("  FAIL: " + m); } };
  const x = await loadApp(), w = x.win || x, S = w.S;
  w.URL.createObjectURL = () => "blob:x"; w.URL.revokeObjectURL = () => {};
  for (let i = 0; i < 100 && !(w.jspdf && w.jspdf.jsPDF.API.autoTable); i++) await new Promise(r => setTimeout(r, 50));
  const warns = []; const cw = w.console.warn, ce = w.console.error; w.console.warn = w.console.error = (...a) => warns.push(a.join(" "));
  const names = ["Ana Uno", "Bea Dos", "Cleo Tres", "Dora Cuatro", "Eva Cinco"];
  S.clubName = "Club Río"; S.cfg.coaches = []; S.cfg.seasonStart = null;
  S.teams = [{ id: "a", name: "INFANTIL", color: "#22c55e", category: "Infantil", schedule: {}, coaches: ["Marta"] }, { id: "b", name: "VACÍO", color: "raro", category: "", schedule: {} }];
  S.players = { a: names.map((n, i) => ({ id: "p" + i, name: n, number: i ? i : null, addedAt: "2026-09-01" })), b: [] };
  S.sessions = {}; S.matches = {}; S.events = {};
  const fill = n => { S.sessions = {}; for (let i = 1; i <= n; i++) { const s = {}; names.forEach((_, k) => s["p" + k] = k === 4 ? "absent" : k === 3 ? "excused" : k === 2 ? "late" : "present"); s._notes = i === 2 ? "Nota privada" : ""; S.sessions[w.sk("a", "2026-10-" + String(i).padStart(2, "0"))] = s; } };
  const txt = d => d.output(), pages = d => d.internal.getNumberOfPages();
  const rep = (k, internal, ref) => w._attReportPDF(w._attReportData("a", k, ref || "2026-10-05"), { internal });
  fill(12);
  const before = JSON.stringify(S.sessions) + JSON.stringify(S.players);
  let d = rep("month", true), o = txt(d);
  A(o.includes("venido cada d") && o.includes("A vigilar") && o.includes("Nota privada"), "mes interno: cuadro por días, avisos y notas");
  A(o.includes("(0 de 12") || o.includes("0 de 12"), "el aviso dice a cuántos ha venido");
  o = txt(rep("month", false));
  A(!o.includes("venido cada d") && !o.includes("A vigilar") && !o.includes("Nota privada") && !o.includes("Uso interno"), "mes para familias: sin el cuadro de qué día faltó cada uno, sin avisos y sin notas");
  A(o.includes("Ana Uno") && o.includes("D\\355a a d") || o.includes("Día a d") || /D.a a d.a/.test(o), "mes para familias: sigue el día a día del equipo");
  A(pages(rep("week", true)) === 1, "una semana normal cabe en una hoja");
  A(pages(rep("day", true)) === 1, "un día normal cabe en una hoja");
  o = txt(rep("day", true)); A(/No han venido \\?\(2/.test(o) && /Han venido \\?\(3/.test(o), "el día separa quién falta y quién viene");
  fill(27); A(txt(rep("month", true)).includes("venido cada d"), "27 entrenos en un mes: el cuadro sigue cabiendo");
  fill(31); o = txt(rep("month", true)); A(!o.includes("venido cada d") && /D.{1,4}a a d.{1,4}a/.test(o), "31 entrenos: pasa a la lista y al día a día en columnas");
  A(!!rep("season", true), "temporada"); fill(0); A(!!rep("month", true), "mes sin entrenos no falla");
  A(!!w._attReportPDF(w._attReportData("b", "season"), {}), "equipo vacío y color mal escrito no fallan");
  fill(12); A(before === JSON.stringify(S.sessions) + JSON.stringify(S.players), "generar PDF no cambia ningún dato");
  A(w.clubReportPDF() !== null, "informe del club");
  const real = S.clubLogo; S.clubLogo = "data:image/png;base64,ESTO-NO-ES-UNA-IMAGEN"; A(!!rep("week", true), "un escudo estropeado no impide el PDF"); S.clubLogo = real;
  A(!warns.some(z => /could not fit/.test(z)), "ninguna tabla se sale: " + warns.filter(z => /fit/.test(z)).join("|").slice(0, 200));
  w.console.warn = cw; w.console.error = ce;
  return { passed, failed };
}
module.exports = { run };
if (require.main === module) run().then(r => { console.log(r); process.exit(r.failed ? 1 : 0); });
