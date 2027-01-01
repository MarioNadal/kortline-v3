"use strict";
// v3.0.0-dev.132 · "Un día de entrenador" (Mario: "úsala también como un
// entrenador durante su día a día para ver fallos"). Chromium a tamaño móvil,
// pulsando los botones reales, con una temporada ya rodada (septiembre a
// hoy): pasa lista desde Hoy (presentes, tarde, falta, justificada con
// motivo), añade un puntual, confirma, comparte por WhatsApp, cancela la
// tecnificación de hoy, mira Estadísticas e Historial, saca los informes de
// día/semana/mes/temporada en PDF y el Excel, y apunta un partido por
// cuartos con estadísticas manuales (cambiando de cuarto sin pulsar
// "Guardar", que antes perdía lo escrito).
// Comprueba los números contra un cálculo independiente hecho aquí, y falla
// con cualquier error de JavaScript. Todo en local: nunca toca Firebase.
// Uso: node e2e/coach_day.e2e.js [dispositivo]
const { openApp } = require("./_server.js");

(async () => {
  const { page, errors, close } = await openApp(process.argv[2] || "Pixel 7");
  const results = [];
  const ok = (c, m) => results.push((c ? "PASS " : "FAIL ") + m);
  const click = async (sel, desc) => {
    try { await page.locator(sel).first().click({ timeout: 4000 }); await page.waitForTimeout(250); return true; }
    catch (e) { ok(false, "no se pudo pulsar: " + desc); return false; }
  };
  const downloads = [];
  page.on("download", d => downloads.push(d.suggestedFilename()));

  // ── Temporada ya rodada ──
  const seed = await page.evaluate(() => {
    const today = td(), wi = _weekdayIdxForDate(today);
    const sched = {}; [0, 2, 4].forEach(i => sched[i] = "18:00"); sched[wi] = "18:00";
    S.teams = [{ id: "t1", name: "INFANTIL FEM", category: "Infantil", gender: "F", color: "#F06318", order: 0, schedule: sched, coaches: ["Mario"],
      optSchedules: { tecnificacion: { [wi]: "19:30" } } }];
    S.players = { t1: Array.from({ length: 10 }, (_, i) => ({ id: "p" + i, name: ["Ana", "Berta", "Carla", "Diana", "Elena", "Fátima", "Gala", "Helena", "Irene", "Julia"][i] + " Pérez", number: i + 4, addedAt: "2026-09-01" })) };
    S.players.t1.push({ id: "g1", name: "Lucía Cadete", number: 21, guest: true, attOnly: true, attDates: ["2026-10-05", "2026-11-09"] });
    S.sessions = {}; S.matches = { t1: [] }; S.events = {};
    S.cfg.seasonStart = "2026-09-01";
    let r = 12345; const rnd = () => (r = (r * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    for (let d = "2026-09-01"; d < today; d = _addDaysISO(d, 1)) {
      if (!Object.prototype.hasOwnProperty.call(sched, _weekdayIdxForDate(d))) continue;
      const s = {};
      S.players.t1.forEach(p => { if (p.guest) return; const x = rnd(); s[p.id] = x < 0.78 ? "present" : x < 0.86 ? "late" : x < 0.95 ? "absent" : "excused"; });
      if (S.players.t1[10].attDates.includes(d)) s.g1 = "present";
      S.sessions["t1_" + d] = s;
    }
    S.sessions["t1_2026-11-16"]._cancelled = { reason: "venue", note: "elecciones", at: "x" };
    S.teamId = "t1"; save(); navRoot("hoy");
    return { today, wi };
  });

  // Cálculo independiente: % de la plantilla en la temporada (sin cancelados ni puntuales)
  const expected = await page.evaluate(() => {
    let att = 0, tot = 0;
    Object.entries(S.sessions).forEach(([k, s]) => {
      if (!/^t1_\d{4}-\d\d-\d\d$/.test(k) || s._cancelled) return;
      S.players.t1.filter(p => !p.guest).forEach(p => { const v = s[p.id] || "present"; tot++; if (v === "present" || v === "late") att++; });
    });
    return Math.round(att / tot * 100);
  });

  // ── 1) Hoy → Pasar lista ──
  const hoyTxt = await page.locator("#root").innerText();
  ok(/ENTRENAMIENTO/.test(hoyTxt) && /TECNIFICACIÓN/.test(hoyTxt), "1) Hoy enseña el entreno y la tecnificación de hoy");
  await click(`button:has-text("Pasar lista")`, "Pasar lista");
  ok(await page.evaluate(() => S.screen) === "att", "1) abre el pase de lista");
  // Berta falta (1 toque), Carla tarde, Diana justificada
  const cycleTo = async (pid, want) => { for (let i = 0; i < 5; i++) { const v = await page.evaluate(id => (S._attDraft && S._attDraft.sess ? S._attDraft.sess[id] : null) || so(S.teamId, S.date)[id], pid); if (v === want) return true; await click(`button[onclick="cycleAtt('${pid}')"]`, "estado " + pid); } return false; };
  ok(await cycleTo("p1", "absent"), "1) Berta: falta");
  ok(await cycleTo("p2", "late"), "1) Carla: tarde");
  ok(await cycleTo("p3", "excused"), "1) Diana: justificada");
  // Puntual nuevo, a mano
  await click(`button:has-text("Invitado puntual")`, "+ Invitado puntual");
  if (!(await page.locator("#gp-name").isVisible().catch(() => false))) await page.evaluate(() => { window._guestPicker.manualOpen = true; document.getElementById("guest-picker-body").innerHTML = _guestPickerBodyHtml(); });
  await page.fill("#gp-name", "Marta Alevín"); await page.fill("#gp-num", "30");
  await click(`#m-guest-player button[onclick^="_guestPlayerCommit"]`, "Añadir nueva persona");
  ok(await page.evaluate(() => pl("t1").some(p => p.name === "Marta Alevín" && p.attOnly)), "1) puntual añadido al entreno de hoy");
  const conf = page.locator(`button:has-text("Confirmar sesión")`);
  if (await conf.count()) await click(`button:has-text("Confirmar sesión")`, "Confirmar sesión");
  await page.evaluate(() => { try { _attFlushDraft(); } catch (e) {} });
  const todayS = await page.evaluate(t => S.sessions["t1_" + t], seed.today);
  ok(todayS && todayS.p1 === "absent" && todayS.p2 === "late" && todayS.p3 === "excused" && (todayS.p0 || "present") === "present", "1) lista guardada: " + JSON.stringify(todayS || {}).slice(0, 160));

  // ── 2) Compartir por WhatsApp ──
  const daily = await page.evaluate(t => buildDailyText("t1", t, true, {}), seed.today);
  ok(/Asistencia del equipo: 80%/.test(daily) && /\(8\/10\)/.test(daily), "2) WhatsApp del día: 80% (8/10) de la plantilla");
  ok(/Puntuales/.test(daily) && /Marta Alevín/.test(daily) && !/Marta Alevín.*%/.test(daily), "2) el puntual sale aparte y sin %");

  // ── 3) Cancelar la tecnificación de hoy desde Hoy ──
  await page.evaluate(() => navRoot("hoy"));
  await page.waitForTimeout(300);
  const hoyCard = await page.locator("#root").innerText();
  ok(/80%/.test(hoyCard) && !/82%/.test(hoyCard), "3) tarjeta de Hoy: 80% como el WhatsApp (sin la puntual)");
  await click(`button[onclick*="openCancelTrainingModal("][onclick*="tecnificacion"]`, "🚫 de la tecnificación");
  await click(`#cxl-reasons button[data-r="players"]`, "motivo faltan jugadores");
  await click(`#m-cancel button.btn-p`, "Cancelar tecnificación");
  ok(await page.evaluate(t => !!(S.sessions["t1_" + t + "_opt_tec"] || {})._cancelled, seed.today), "3) tecnificación de hoy cancelada");
  ok(/Tecnificación cancelado/.test(await page.locator("#root").innerText()), "3) Hoy enseña la tecnificación cancelada");
  ok(!(await page.evaluate(t => S.sessions["t1_" + t]._cancelled, seed.today)), "3) el entreno oficial de hoy sigue intacto");

  // ── 4) Estadísticas: media de la plantilla = cálculo independiente ──
  const expectedNow = await page.evaluate(() => {
    let att = 0, tot = 0;
    Object.entries(S.sessions).forEach(([k, s]) => {
      if (!/^t1_\d{4}-\d\d-\d\d$/.test(k) || s._cancelled) return;
      S.players.t1.filter(p => !p.guest).forEach(p => { const v = s[p.id] || "present"; tot++; if (v === "present" || v === "late") att++; });
    });
    return Math.round(att / tot * 100);
  });
  await page.evaluate(() => { S.statsMonth = null; navRoot("stats"); });
  await page.waitForTimeout(500);
  const rd = await page.evaluate(() => _attReportData("t1", "season", null, { seasonOnly: true }));
  ok(rd.avg === expectedNow, `4) media de la plantilla ${rd.avg}% = cálculo independiente ${expectedNow}% (antes de hoy: ${expected}%)`);
  const stTxt = await page.locator("#root").innerText();
  ok(/PUNTUALES \(2\)/.test(stTxt), "4) Estadísticas: bloque de 2 puntuales");
  const guestCard = await page.evaluate(() => { const i = document.getElementById("root").innerText.indexOf("Lucía Cadete"); return document.getElementById("root").innerText.slice(i, i + 60); });
  ok(!/%/.test(guestCard) && /2\s*entrenos/.test(guestCard), "4) la puntual Lucía: 2 entrenos y sin % — " + guestCard.replace(/\n/g, " | "));

  // ── 5) Historial ──
  await page.evaluate(() => { S.histMonth = null; navRoot("hist"); });
  await page.waitForTimeout(300);
  const hist = await page.locator("#root").innerText();
  const hoyTx = await page.evaluate(t => fd(t, true), seed.today), iHoy = hist.indexOf(hoyTx), filaHoy = hist.slice(iHoy, iHoy + hoyTx.length + 60);
  ok(iHoy > -1 && /80%/.test(filaHoy) && !/82%/.test(filaHoy), "5) Historial: hoy al 80% (sin la puntual)");
  ok(/Cancelados \(2\)/i.test(hist) && /Tecnificación · .{0,4}Faltan jugadores/.test(hist), "5) Historial: entreno de las elecciones + tecnificación de hoy en Cancelados");

  // ── 6) Informes: día, semana, mes y temporada (PDF) + Excel ──
  // en el móvil se abre el menú de compartir: aquí se quita para poder contar las descargas
  await page.evaluate(() => { Object.defineProperty(navigator, "canShare", { value: undefined, configurable: true }); });
  await page.evaluate(() => openAttReportModal("day"));
  for (const tab of ["Día", "Semana", "Mes", "Temporada"]) {
    await click(`#m-att-report .view-tab:has-text("${tab}")`, "pestaña " + tab);
    const prev = await page.locator("#rep-preview").innerText();
    ok(prev.length > 40 && !/undefined|NaN|null/.test(prev), `6) informe ${tab}: texto sin undefined/NaN`);
    await click(`#m-att-report button:has-text("PDF")`, "PDF " + tab);
    await page.waitForTimeout(400);
  }
  await page.evaluate(() => document.getElementById("m-att-report")?.remove());
  await page.evaluate(() => { try { exportExcel(); } catch (e) { console.error("exportExcel: " + e.message); } });
  await page.waitForTimeout(600);
  ok(downloads.filter(f => /\.pdf$/.test(f)).length >= 4 && downloads.some(f => /\.xlsx$/.test(f)), "6) descargas: " + downloads.join(", "));

  // ── 7) Partido por cuartos con estadísticas manuales ──
  await page.evaluate(t => {
    S.matches.t1.push({ id: "m1", date: t, time: "12:00", rival: "CB Huesca", location: "away", quarters: 4, qMins: 10, matchMode: "quarters", countsForAttendance: true, rollCallAtt: true,
      q: [null, null, null, null, null, null, null, null, null, null], convocados: S.players.t1.filter(p => !p.guest).map(p => p.id), titulares: [], capitan: null, rivalPlayers: [], notes: "" });
    S.teamId = "t1"; S.matchId = "m1"; save(); navTo("matchDetail");
  }, seed.today);
  await page.waitForTimeout(400);
  ok(await page.evaluate(() => S.screen) === "matchDetail", "7) abre el detalle del partido");
  // Marcador Q1 a fuera: local 12, nosotras (visitante) 14 con los botones +
  for (let i = 0; i < 14; i++) await page.locator(`button[onclick="_qStep(1,1)"]`).first().click();
  for (let i = 0; i < 12; i++) await page.locator(`button[onclick="_qStep(0,1)"]`).first().click();
  ok(await page.evaluate(() => { const m = mById("t1", "m1"); return m.q[0] === 12 && m.q[1] === 14; }), "7) marcador del Q1 con los botones +");
  await page.evaluate(() => openManualStatsModal(0));
  const setStat = async (pid, k, v) => { await page.fill(`#m-manual-stats tr[data-ms-pid="${pid}"] [data-k="${k}"]`, String(v)); await page.locator(`#m-manual-stats tr[data-ms-pid="${pid}"] [data-k="${k}"]`).dispatchEvent("input"); };
  await setStat("p0", "p2m", 4); await setStat("p1", "p3m", 1); await setStat("p2", "p1m", 3); await setStat("p2", "p1a", 4);
  ok(/coincide/.test(await page.locator("#ms-check").innerText()), "7) 14 puntos sumados: coincide con el marcador del Q1");
  await click(`#m-manual-stats button:has-text("Q2")`, "pestaña Q2 sin pulsar Guardar");
  const q1 = await page.evaluate(() => (mById("t1", "m1").manualStats || {}).byQuarter?.[0] || null);
  ok(q1 && q1.p0 && q1.p0.p2m === 4 && q1.p2.p1m === 3 && q1.p2.p1a === 1, "7) cambiar a Q2 guarda el Q1 (antes se perdía) — " + JSON.stringify(q1));
  await setStat("p4", "p2m", 2);
  await click(`#m-manual-stats #ms-close`, "Cerrar con cambios");
  ok(await page.locator("#m-manual-stats").count() === 1, "7) Cerrar con cambios sin guardar avisa en vez de tirarlos");
  await click(`#m-manual-stats button.btn-p`, "Guardar Q2");
  const pst = await page.evaluate(() => { const s = _matchPlayerStats(mById("t1", "m1")); return Object.fromEntries(Object.entries(s).map(([k, v]) => [k, _msPts(v)])); });
  ok(pst.p0 === 8 && pst.p1 === 3 && pst.p2 === 3 && pst.p4 === 4, "7) puntos por jugadora sumando Q1+Q2: " + JSON.stringify(pst));
  const det = await page.locator("#root").innerText();
  ok(/CB Huesca/.test(det) && !/NaN|undefined/.test(det), "7) detalle del partido sin NaN/undefined");

  // ── 8) Recorrer todas las pantallas principales ──
  for (const sc of ["hoy", "equipos", "stats", "hist", "players", "matches"]) {
    await page.evaluate(s => { try { navRoot(s); } catch (e) { try { navTo(s); } catch (e2) {} } }, sc);
    await page.waitForTimeout(250);
    const tx = await page.locator("#root").innerText();
    ok(!/\bNaN\b|\bundefined\b/.test(tx), `8) pantalla ${sc} sin NaN/undefined`);
  }

  errors.forEach(e => ok(false, "ERROR JS " + e));
  results.forEach(r => console.log("  " + r));
  const fails = results.filter(r => r.startsWith("FAIL")).length;
  console.log(`\n${results.length - fails} OK / ${fails} fallo(s)`);
  await close();
  process.exit(fails ? 1 : 0);
})();
