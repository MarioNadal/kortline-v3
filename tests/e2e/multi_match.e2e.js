"use strict";
// v3.0.0-dev.133 · Varios partidos seguidos y casos raros del marcador
// (Mario: "pruebas con varios partidos, que cambiamos todo el sistema y
// ahora igual cosas que iban bien ya no"). Chromium a tamaño móvil, una
// sola sesión de la app, con la temporada acumulándose partido a partido:
//   M1  directo normal, 4 cuartos, se termina.
//   M2  directo con RECARGA de la página a mitad (como cerrar la app y
//       volver), empate forzado al final → prórroga → se termina.
//   M3  por cuartos (sin directo) con estadísticas a mano y una prórroga.
//   M4  solo resultado final.
//   M5  directo, se deshace TODO hasta 0-0 y se BORRA el partido.
//   M6  por cuartos que se pasa a directo a mitad (sus estadísticas a mano
//       dejan de contar y manda el directo).
//   M7  directo con el rival en blanco y una sola anotadora (paliza 40-0).
// Después de cada partido se comprueba contra un cálculo hecho aquí: puntos
// de cada jugadora en la temporada, victorias/derrotas, que el borrado no
// deja rastro, y que las pantallas y exportaciones no tienen errores.
// Todo en local: nunca toca Firebase. Uso: node e2e/multi_match.e2e.js [dispositivo] [semilla]
const { openApp } = require("./_server.js");
const { makeLive } = require("./_live.js");

(async () => {
  const { page, errors, close } = await openApp(process.argv[2] || "Pixel 7");
  let seed = parseInt(process.argv[3] || "31", 10);
  const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const problems = [], log = [];
  const bad = m => { if (problems.length < 60) problems.push(m); };
  const ok = (c, m) => { if (!c) bad(m); else log.push("PASS " + m); };
  page.on("dialog", d => d.accept());

  await page.evaluate(() => {
    S.cfg.features = Object.assign({}, S.cfg.features, { chainPrompt: true });
    S.teams = [{ id: "t1", name: "CADETE FEM", category: "Cadete", color: "#F06318", order: 0, schedule: {} }];
    S.players = { t1: Array.from({ length: 10 }, (_, i) => ({ id: "p" + i, name: "Jugadora " + (i + 1), number: i + 4, addedAt: "2026-09-01" })) };
    S.matches = { t1: [] }; S.sessions = {}; S.cfg.seasonStart = "2026-09-01"; S.teamId = "t1";
    save(); navRoot("hoy");
  });
  const conv = Array.from({ length: 10 }, (_, i) => "p" + i);
  const addMatch = (o) => page.evaluate(o => {
    S.matches.t1.push(Object.assign({ time: "12:00", location: "home", quarters: 4, qMins: 10, stopOnFoul: true, countsForAttendance: true, rollCallAtt: true,
      q: [null, null, null, null, null, null, null, null, null, null], titulares: [], capitan: null, rivalPlayers: [], notes: "" }, o));
    save();
  }, o);
  const startLive = async (mid) => {
    await page.evaluate(mid => { S.teamId = "t1"; S.matchId = mid; navTo("matchDetail"); }, mid);
    await page.waitForTimeout(250);
    await page.evaluate(mid => startLiveGameConfirm(mid), mid);
    await page.click("#m-confirm button >> nth=0", { timeout: 3000 }).catch(() => bad(mid + ": no aparece la confirmación de empezar en directo"));
    await page.waitForTimeout(400);
    await page.evaluate(() => { const b = document.querySelector("#break-overlay [onclick*='break-overlay']"); if (b) b.click(); });
    ok(await page.evaluate(mid => S.screen === "liveGame" && !!mById("t1", mid).live, mid), mid + ": entra en directo");
  };
  const finish = async (L, mid) => {
    await L.resolve();
    await page.evaluate(() => document.getElementById("ot-prompt")?.remove());
    await page.click(`[onclick="_finishAndShowSummary('t1','${mid}')"]`, { timeout: 3000 }).catch(() => bad(mid + ": no se puede pulsar 🏁 terminar"));
    await page.waitForTimeout(250);
    await L.resolve();
    await page.waitForTimeout(250);
    const f = await page.evaluate(mid => { const m = mById("t1", mid); return { fin: !!m.finished, res: mResult(m), sc: mScore(m) }; }, mid);
    ok(f.fin, mid + ": queda terminado");
    return f;
  };
  // Cálculo independiente de la temporada, leyendo los datos tal cual
  const indep = () => page.evaluate(() => {
    const pts = {}, res = { W: 0, L: 0, D: 0 };
    (S.matches.t1 || []).forEach(m => {
      let st = null;
      if (m.live && m.live.stats) st = m.live.stats;
      else if (!m.live && m.manualStats && m.manualStats.byQuarter) { st = {}; Object.values(m.manualStats.byQuarter).forEach(q => Object.entries(q || {}).forEach(([pid, s]) => { st[pid] = st[pid] || { p1m: 0, p2m: 0, p3m: 0 }; st[pid].p1m += s.p1m || 0; st[pid].p2m += s.p2m || 0; st[pid].p3m += s.p3m || 0; })); }
      if (st) Object.entries(st).forEach(([pid, s]) => { const v = (s.p1m || 0) + 2 * (s.p2m || 0) + 3 * (s.p3m || 0); if (v) pts[pid] = (pts[pid] || 0) + v; });
      let o = 0, r = 0, any = false;
      if (m.live) { (m.live.qScores || []).forEach(q => { if (q) { o += q[0] || 0; r += q[1] || 0; any = true; } }); }
      else { const q = m.q || []; for (let i = 0; i < q.length; i += 2) { if (q[i] != null || q[i + 1] != null) { any = true; const h = +q[i] || 0, a = +q[i + 1] || 0; if (m.location === "away") { o += a; r += h; } else { o += h; r += a; } } } }
      if (any && (m.finished || !m.live)) res[o > r ? "W" : o < r ? "L" : "D"]++;
    });
    return { pts, res };
  });
  const checkSeason = async (ctx) => {
    const exp = await indep();
    const app = await page.evaluate(() => {
      S.teamId = "t1"; S.statsMonth = null; S.statsSeason = "current";
      const rows = {}; const ms = _statsMatches("t1");
      ms.forEach(m => { const st = _matchPlayerStats(m) || {}; Object.entries(st).forEach(([pid, s]) => { const v = _msPts(s); if (v) rows[pid] = (rows[pid] || 0) + v; }); });
      const res = { W: 0, L: 0, D: 0 }; (S.matches.t1 || []).forEach(m => { const r = mResult(m); if (res[r] !== undefined) res[r]++; });
      let agg = null; try { const a = _matchAggRows(); agg = a; } catch (e) { agg = "ERROR " + e.message; }
      return { rows, res, agg: typeof agg === "string" ? agg : null };
    });
    ok(!app.agg, ctx + ": _matchAggRows sin errores " + (app.agg || ""));
    ok(JSON.stringify(Object.entries(exp.pts).sort()) === JSON.stringify(Object.entries(app.rows).sort()), ctx + ": puntos por jugadora en la temporada cuadran " + JSON.stringify(exp.pts) + " vs " + JSON.stringify(app.rows));
    ok(JSON.stringify(exp.res) === JSON.stringify(app.res), ctx + ": victorias/derrotas " + JSON.stringify(app.res) + " (esperado " + JSON.stringify(exp.res) + ")");
    for (const v of ["table", "matches", "team"]) {
      await page.evaluate(v => { S.teamId = "t1"; S.statsView = v; S.screen = "stats"; render(); }, v);
      await page.waitForTimeout(150);
      const t = await page.locator("#root").innerText();
      ok(!/\bNaN\b|undefined|Infinity/.test(t), ctx + ": Estadísticas/" + v + " sin texto roto");
    }
  };

  // ── M1: directo normal ──
  await addMatch({ id: "m1", date: "2026-11-07", rival: "CB Huesca", matchMode: "live", convocados: conv, titulares: conv.slice(0, 5) });
  await startLive("m1");
  let L = makeLive(page, "t1", "m1", rnd, bad);
  for (let q = 1; q <= 4; q++) { await L.play(18); if (q < 4) await L.endPeriod(); }
  const f1 = await finish(L, "m1");
  await checkSeason("tras M1");

  // ── M2: recarga a mitad + empate → prórroga ──
  await addMatch({ id: "m2", date: "2026-11-14", rival: "CB Monzón", location: "away", matchMode: "live", convocados: conv, titulares: conv.slice(5, 10) });
  await startLive("m2");
  L = makeLive(page, "t1", "m2", rnd, bad);
  await L.play(15); await L.endPeriod(); await L.play(10);
  const before = await page.evaluate(() => JSON.stringify({ q: mById("t1", "m2").live.qScores, st: mById("t1", "m2").live.stats, oc: mById("t1", "m2").live.onCourt }));
  await page.reload(); await page.waitForTimeout(900);
  const after = await page.evaluate(() => JSON.stringify({ q: mById("t1", "m2").live.qScores, st: mById("t1", "m2").live.stats, oc: mById("t1", "m2").live.onCourt }));
  ok(before === after, "M2: tras recargar la app el directo conserva marcador, estadísticas y quinteto");
  await page.evaluate(() => { S.teamId = "t1"; S.matchId = "m2"; navTo("matchDetail"); });
  await page.waitForTimeout(200);
  await page.click(`button:has-text("Continuar en vivo")`, { timeout: 3000 }).catch(() => bad("M2: no aparece 'Continuar en vivo' tras recargar"));
  await page.waitForTimeout(300);
  ok(await page.evaluate(() => S.screen) === "liveGame", "M2: se puede seguir el directo tras recargar");
  await L.play(10); await L.endPeriod(); await L.play(15); await L.endPeriod(); await L.play(12);
  // Empate forzado: el rival anota hasta igualar
  let [o2, r2] = await L.score();
  for (let i = 0; i < 80 && r2 < o2; i++) { await L.resolve(); await page.click('[onclick="rivalScoreLive(1)"]', { timeout: 3000 }).catch(() => {}); await page.waitForTimeout(30); [o2, r2] = await L.score(); }
  while (r2 > o2) { await page.evaluate(() => rivalScoreLive(-1)); [o2, r2] = await L.score(); }
  ok(o2 === r2, `M2: empate forzado ${o2}-${r2}`);
  await L.resolve();
  await page.evaluate(() => { const x = mById("t1", "m2"); x.live.clockSec = 1; x.live.clockRunning = false; save(); render(); });
  await page.click('[onclick="toggleClock()"] >> nth=0', { timeout: 3000 }).catch(() => {});
  await page.waitForSelector("#ot-prompt", { timeout: 6000 }).catch(() => {});
  for (let i = 0; i < 6 && !(await page.locator("#ot-prompt").count()); i++) {
    const top = await page.evaluate(() => [...document.querySelectorAll("body > div[id^='m-']")].map(d => d.id));
    if (!top.length) break;
    const enders = await page.$$("#m-end-period button[onclick*='_eop'], #m-end-period button.btn-p");
    if (enders.length) await enders[enders.length - 1].click().catch(() => {}); else await page.evaluate(() => document.querySelectorAll("body > div[id^='m-']").forEach(d => d.remove()));
    await page.waitForTimeout(300);
  }
  const hasOT = await page.locator("#ot-prompt").count();
  ok(hasOT > 0, "M2: con empate al final aparece la pregunta de prórroga");
  if (hasOT) {
    await page.click(`#ot-prompt button:has-text("Jugar")`);
    await page.waitForTimeout(300);
    ok(await page.evaluate(() => mById("t1", "m2").live.q === 5 && mById("t1", "m2").live.clockSec === 300), "M2: prórroga de 5 minutos activada (periodo 5)");
    await L.play(12, { noUndo: true });
    let [o, r] = await L.score();
    if (o === r) { await page.evaluate(() => rivalScoreLive(1)); await page.waitForTimeout(100); }
  }
  const f2 = await finish(L, "m2");
  const sc2 = await page.evaluate(() => { const L = mById("t1", "m2").live; return { o: L.qScores.reduce((a, q) => a + (q ? q[0] : 0), 0), r: L.qScores.reduce((a, q) => a + (q ? q[1] : 0), 0), n: L.qScores.length }; });
  ok(f2.res === (sc2.o > sc2.r ? "W" : sc2.o < sc2.r ? "L" : "D"), `M2: resultado con prórroga ${sc2.o}-${sc2.r} = ${f2.res}`);
  await checkSeason("tras M2");
  // el detalle del partido enseña la prórroga
  await page.evaluate(() => { S.matchId = "m2"; navTo("matchDetail"); });
  await page.waitForTimeout(200);
  ok(/OT/.test(await page.locator("#root").innerText()), "M2: el detalle enseña la prórroga (OT)");

  // ── M3: por cuartos con estadísticas a mano y prórroga ──
  await addMatch({ id: "m3", date: "2026-11-21", rival: "CB Barbastro", location: "away", matchMode: "quarters", convocados: conv });
  await page.evaluate(() => { S.matchId = "m3"; navTo("matchDetail"); });
  await page.waitForTimeout(200);
  const qs = [[10, 12], [8, 9], [15, 11], [12, 13]]; // [local, visitante] -- a fuera: nosotras somos visitante
  for (let i = 0; i < 4; i++) {
    for (let k = 0; k < qs[i][0]; k++) await page.locator(`button[onclick="_qStep(${2 * i},1)"]`).first().click();
    for (let k = 0; k < qs[i][1]; k++) await page.locator(`button[onclick="_qStep(${2 * i + 1},1)"]`).first().click();
  }
  // empate 45-45 → prórroga manual
  await page.click(`button[onclick="addManualOT()"]`, { timeout: 3000 }).catch(() => bad("M3: no se puede añadir prórroga a mano"));
  await page.waitForTimeout(200);
  for (let k = 0; k < 6; k++) await page.locator(`button[onclick="_qStep(8,1)"]`).first().click().catch(() => bad("M3: no aparece el marcador de la prórroga"));
  for (let k = 0; k < 9; k++) await page.locator(`button[onclick="_qStep(9,1)"]`).first().click().catch(() => {});
  const m3 = await page.evaluate(() => { const m = mById("t1", "m3"); return { q: m.q, sc: mScore(m), res: mResult(m), our: mOurScore(m), their: mTheirScore(m) }; });
  ok(m3.our === 54 && m3.their === 51 && m3.res === "W", "M3: a fuera 51-54 con prórroga = victoria " + JSON.stringify(m3));
  await page.evaluate(() => openManualStatsModal(0));
  const fill = async (vals) => { for (const [pid, k, v] of vals) { const s = `#m-manual-stats tr[data-ms-pid="${pid}"] [data-k="${k}"]`; await page.fill(s, String(v)); await page.locator(s).dispatchEvent("input"); } };
  await fill([["p0", "p2m", 3], ["p1", "p3m", 2]]);           // Q1: 12
  await page.click(`#m-manual-stats button:has-text("Q2")`);
  await fill([["p0", "p2m", 2], ["p2", "p1m", 5], ["p2", "p1a", 7]]); // Q2: 9
  await page.click(`#m-manual-stats button:has-text("Q3")`);
  await fill([["p3", "p3m", 3], ["p4", "p2m", 1]]);           // Q3: 11 (parcial)
  await page.click(`#m-manual-stats button.btn-p`);
  const m3s = await page.evaluate(() => { const s = _matchPlayerStats(mById("t1", "m3")); return Object.fromEntries(Object.entries(s).map(([k, v]) => [k, [_msPts(v), v.p1m, v.p1a]])); });
  ok(m3s.p0[0] === 10 && m3s.p1[0] === 6 && m3s.p2[0] === 5 && m3s.p2[2] === 2 && m3s.p3[0] === 9, "M3: estadísticas a mano de 3 cuartos sumadas (TL 5 de 7 → 2 fallos) " + JSON.stringify(m3s));
  await checkSeason("tras M3");

  // ── M4: solo resultado final ──
  await addMatch({ id: "m4", date: "2026-11-28", rival: "CB Jaca B", matchMode: "final", convocados: conv });
  await page.evaluate(() => { S.matchId = "m4"; navTo("matchDetail"); });
  await page.waitForTimeout(200);
  for (let k = 0; k < 38; k++) await page.locator(`button[onclick="_qStep(0,1)"]`).first().click();
  for (let k = 0; k < 41; k++) await page.locator(`button[onclick="_qStep(1,1)"]`).first().click();
  for (let k = 0; k < 3; k++) await page.locator(`button[onclick="_qStep(1,-1)"]`).first().click();
  ok(await page.evaluate(() => mResult(mById("t1", "m4")) === "D" && mOurScore(mById("t1", "m4")) === 38), "M4: resultado final 38-38 (con restas) = empate");
  await page.locator(`button[onclick="_qStep(0,1)"]`).first().click();
  ok(await page.evaluate(() => mResult(mById("t1", "m4"))) === "W", "M4: 39-38 = victoria");
  await checkSeason("tras M4");

  // ── M5: directo, deshacer TODO y borrar el partido ──
  await addMatch({ id: "m5", date: "2026-11-29", rival: "Borrar FC", matchMode: "live", convocados: conv, titulares: conv.slice(0, 5) });
  await startLive("m5");
  L = makeLive(page, "t1", "m5", rnd, bad);
  await L.play(20, { noUndo: true });
  for (let i = 0; i < 200; i++) {
    const n = await page.evaluate(() => (mById("t1", "m5").live.log || []).length);
    if (!n) break;
    await page.click('[onclick="undoLiveAction()"]', { timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(40);
    await L.resolve();
  }
  const z = await page.evaluate(() => { const L = mById("t1", "m5").live; let p = 0; Object.values(L.stats || {}).forEach(s => p += (s.p1m || 0) + 2 * (s.p2m || 0) + 3 * (s.p3m || 0)); return { log: (L.log || []).length, o: L.qScores.reduce((a, q) => a + (q ? q[0] : 0), 0), pts: p, fouls: (L.teamFouls || []).reduce((a, b) => a + (b || 0), 0) }; });
  ok(z.log === 0 && z.o === 0 && z.pts === 0, "M5: deshacerlo todo deja nuestro marcador y estadísticas a 0 " + JSON.stringify(z));
  await page.evaluate(() => { S.matchId = "m5"; navTo("matchDetail"); });
  await page.waitForTimeout(200);
  await page.evaluate(() => deleteMatchConfirm("m5"));
  await page.waitForTimeout(200);
  const typed = await page.locator("#m-confirm-typed input").count();
  if (typed) { const req = await page.evaluate(() => document.querySelector("#m-confirm-typed")?.innerText.match(/«([^»]+)»|"([^"]+)"/)); await page.fill("#m-confirm-typed input", (req && (req[1] || req[2])) || "BORRAR"); await page.click("#m-confirm-typed button >> nth=0").catch(() => {}); }
  else await page.click("#m-confirm button >> nth=0", { timeout: 3000 }).catch(() => bad("M5: no aparece la confirmación de borrar"));
  await page.waitForTimeout(300);
  ok(await page.evaluate(() => !mById("t1", "m5")), "M5: partido borrado");
  ok(await page.evaluate(() => !_statsMatches("t1").some(m => m.id === "m5")), "M5: el borrado no queda en Estadísticas");
  await checkSeason("tras borrar M5");

  // ── M6: por cuartos con stats a mano → pasa a directo ──
  await addMatch({ id: "m6", date: "2026-11-30", rival: "Cambio Modo", matchMode: "quarters", convocados: conv, titulares: conv.slice(0, 5),
    manualStats: { byQuarter: { 0: { p9: { p2m: 50 } } }, otCount: 0 }, q: [20, 5, null, null, null, null, null, null, null, null] });
  await startLive("m6");
  L = makeLive(page, "t1", "m6", rnd, bad);
  await L.play(10, { noUndo: true });
  const m6 = await page.evaluate(() => { const m = mById("t1", "m6"); const s = _matchPlayerStats(m); return { p9: _msPts(s.p9), hasLive: !!m.live }; });
  ok(m6.hasLive && m6.p9 < 50, "M6: al pasar a directo, las estadísticas a mano antiguas ya no cuentan (p9 " + m6.p9 + " pts)");
  await finish(L, "m6");
  await checkSeason("tras M6");

  // ── M7: el rival no anota y solo anota una ──
  await addMatch({ id: "m7", date: "2026-12-01", rival: "Paliza CB", matchMode: "live", convocados: conv, titulares: conv.slice(0, 5) });
  await startLive("m7");
  L = makeLive(page, "t1", "m7", rnd, bad);
  for (let i = 0; i < 20; i++) {
    await page.click(`[onclick="openActionPicker('p2m',2)"]`).catch(() => bad("M7: no se puede pulsar +2"));
    await page.waitForTimeout(150);
    const pBtn = await page.$(`#m-actpicker [onclick*="'p0'"]`);
    if (pBtn) await pBtn.click(); else await L.resolve();
    await page.waitForTimeout(100);
    // asistencia/rebote encadenados: "Sin ..."
    for (let k = 0; k < 3; k++) { const s = await page.$(`body > div[id^='m-'] button:text-matches("^(Sin|Nadie|No|Omitir|Saltar)", "i")`); if (!s) break; await s.click(); await page.waitForTimeout(80); }
    await L.resolve();
  }
  const m7 = await page.evaluate(() => { const L = mById("t1", "m7").live; return { o: L.qScores.reduce((a, q) => a + (q ? q[0] : 0), 0), r: L.qScores.reduce((a, q) => a + (q ? q[1] : 0), 0), p0: _msPts(L.stats.p0) }; });
  ok(m7.o === m7.p0 && m7.r === 0 && m7.o >= 30, "M7: paliza " + m7.o + "-" + m7.r + ", todos los puntos de la nº4 (" + m7.p0 + ")");
  await finish(L, "m7");
  await checkSeason("tras M7");

  // ── Asistencia de partidos: cuentan las convocadas ──
  const att = await page.evaluate(() => { const r = _attReportData("t1", "season"); return r.team.map(x => [x.p.id, x.matchTot]); });
  ok(att.every(([, n]) => n === 6), "los 6 partidos que quedan cuentan para la asistencia de cada convocada " + JSON.stringify(att.slice(0, 3)));
  // Exportaciones
  for (const fn of ["exportPDF", "exportExcel", "exportMatchesPDF", "exportMatchesExcel", "exportTeamKPIsPDF", "exportTeamKPIsExcel"]) {
    const e = await page.evaluate(fn => { try { S.teamId = "t1"; window[fn](); return ""; } catch (e) { return fn + ": " + e.message; } }, fn);
    ok(!e, "exportación " + fn + (e ? " — " + e : ""));
    await page.waitForTimeout(300);
  }
  for (const mid of ["m1", "m2", "m3", "m4", "m6", "m7"]) {
    for (const scr of ["matchDetail", "matchSummary"]) {
      await page.evaluate(([mid, s]) => { S.teamId = "t1"; S.matchId = mid; S.screen = s; render(); }, [mid, scr]);
      await page.waitForTimeout(80);
      ok(!/\bNaN\b|undefined|Infinity/.test(await page.locator("#root").innerText()), `${mid} ${scr}: sin texto roto`);
    }
    const e = await page.evaluate(mid => { try { S.matchId = mid; exportMatchStatsPDF(); return ""; } catch (e) { return e.message; } }, mid);
    ok(!e, mid + ": PDF del partido" + (e ? " — " + e : ""));
  }
  errors.forEach(e => problems.push("ERROR JS " + e));
  await close();
  console.log(log.length + " comprobaciones OK");
  console.log(problems.length ? "PROBLEMAS:\n - " + problems.join("\n - ") : "SIN PROBLEMAS");
  process.exit(problems.length ? 1 : 0);
})();
