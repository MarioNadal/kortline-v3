"use strict";
// v3.0.0-dev.133 · "Una semana de entrenador" (Mario: "haz más pruebas de
// manera más exhaustiva del día a día del entrenador"). Chromium a tamaño
// móvil, pulsando los botones reales:
//  - dos equipos (Infantil L/X/V con Mario, Cadete M/J con Eva), de lunes a
//    viernes moviéndose con las flechas de fecha del pase de lista;
//  - marcas al azar (con semilla) en cada entreno, y volver atrás a
//    corregir el lunes el miércoles;
//  - una lesión que empieza el miércoles (sin marcar ese día → justificada);
//  - una jugadora nueva que se da de alta el jueves (no cuenta antes);
//  - mirar un día futuro sin tocar nada no crea un entreno vacío;
//  - Eva entra: marca su equipo pero el de Mario solo lo puede ver.
// Al final, el informe de la semana, Estadísticas, Historial, PDF y Excel
// se comparan con una cuenta hecha aquí. Todo en local: nunca toca Firebase.
// Uso: node e2e/coach_week.e2e.js [dispositivo] [semilla]
const { openApp } = require("./_server.js");

(async () => {
  const { page, errors, close } = await openApp(process.argv[2] || "Pixel 7");
  let seedN = parseInt(process.argv[3] || "7", 10);
  const rnd = () => (seedN = (seedN * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const results = [];
  const ok = (c, m) => results.push((c ? "PASS " : "FAIL ") + m);
  const click = async (sel, desc) => {
    try { await page.locator(sel).first().click({ timeout: 4000 }); await page.waitForTimeout(120); return true; }
    catch (e) { ok(false, "no se pudo pulsar: " + desc); return false; }
  };
  const downloads = [];
  page.on("download", d => downloads.push(d.suggestedFilename()));

  const NAMES = ["Ana", "Berta", "Carla", "Diana", "Elena", "Fátima", "Gala", "Helena"];
  await page.evaluate((NAMES) => {
    S.teams = [
      { id: "t1", name: "INFANTIL FEM", category: "Infantil", gender: "F", color: "#F06318", order: 0, schedule: { 0: "18:00", 2: "18:00", 4: "18:00" }, coaches: ["Mario"] },
      { id: "t2", name: "CADETE FEM", category: "Cadete", gender: "F", color: "#2563eb", order: 1, schedule: { 1: "19:00", 3: "19:00" }, coaches: ["Eva"] }
    ];
    S.players = {
      t1: NAMES.map((n, i) => ({ id: "p" + i, name: n + " Jaca", number: i + 4, addedAt: "2026-09-01" })),
      t2: ["Xenia", "Yolanda", "Zoe", "Wendy", "Vera"].map((n, i) => ({ id: "c" + i, name: n + " Jaca", number: i + 10, addedAt: "2026-09-01" }))
    };
    S.sessions = {}; S.matches = {}; S.events = {}; S.cfg.seasonStart = "2026-09-01";
    S.cfg.coaches = [
      { id: "mario", name: "Mario", role: "superadmin", teamsEdit: [], teamsView: [] },
      { id: "eva", name: "Eva", role: "entrenador", teamsEdit: ["t2"], teamsView: ["t1"] }
    ];
    _setCurrentCoachId("mario");
    S.teamId = "t1"; S.date = "2026-11-23"; save(); navRoot("att");
  }, NAMES);

  // Estado de cada jugadora según la app (borrador incluido) y helpers
  const cur = pid => page.evaluate(id => (S._attDraft && S._attDraft.sess && S._attDraft.sess[id]) || so(S.teamId, S.date)[id] || null, pid);
  const cycleTo = async (pid, want) => {
    for (let i = 0; i < 5; i++) {
      const v = await cur(pid);
      const eff = v || await page.evaluate(id => { const p = pl(S.teamId).find(x => x.id === id); return p && isInjuredOn(p, S.date) ? "excused" : "present"; }, pid);
      if (eff === want) return true;
      await click(`button[onclick="cycleAtt('${pid}')"]`, "estado " + pid);
    }
    return false;
  };
  const commit = async () => {
    const conf = page.locator(`button:has-text("Confirmar sesión")`);
    if (await conf.count()) await conf.first().click({ timeout: 3000 }).catch(() => {});
    await page.evaluate(() => { try { _attFlushDraft(); } catch (e) {} });
  };
  const goDate = async (target) => {
    for (let i = 0; i < 20; i++) {
      const d = await page.evaluate(() => S.date);
      if (d === target) return true;
      await click(`[onclick="chgDate(${d < target ? 1 : -1})"]`, "flecha de fecha");
    }
    return false;
  };
  const STATES = ["present", "present", "present", "present", "late", "absent", "excused"];
  const expect = {};   // expect[tid][date][pid] = estado
  const mark = async (tid, date, ids) => {
    await goDate(date);
    expect[tid] = expect[tid] || {}; expect[tid][date] = {};
    for (const pid of ids) {
      const st = STATES[Math.floor(rnd() * STATES.length)];
      const done = await cycleTo(pid, st);
      if (!done) ok(false, `${date} ${pid}: no llega a ${st}`);
      expect[tid][date][pid] = st;
    }
    await commit();
  };
  const ids1 = () => page.evaluate(() => pl("t1").filter(p => !p.guest && (!p.addedAt || p.addedAt <= S.date)).map(p => p.id));

  // ── Lunes 23: Infantil ──
  await mark("t1", "2026-11-23", await ids1());
  // ── Martes 24: Cadete (Mario también lo lleva) ──
  await page.evaluate(() => { S.teamId = "t2"; render(); });
  await mark("t2", "2026-11-24", ["c0", "c1", "c2", "c3", "c4"]);
  // ── Miércoles 25: Diana se lesiona hoy; no se marca (debe salir justificada) ──
  await page.evaluate(() => { S.teamId = "t1"; const d = pl("t1").find(p => p.id === "p3"); d.injury = { active: true, startDate: "2026-11-25", origin: "training" }; save(); render(); });
  const wedIds = (await ids1()).filter(id => id !== "p3");
  await mark("t1", "2026-11-25", wedIds);
  expect.t1["2026-11-25"].p3 = "excused";
  const p3Wed = await page.evaluate(() => so("t1", "2026-11-25").p3 || null);
  ok(p3Wed === null || p3Wed === "excused", "miércoles: la lesionada sin marcar queda justificada (" + p3Wed + ")");
  // ── Miércoles por la tarde: corrige el lunes (Ana llegó tarde) ──
  await goDate("2026-11-23");
  ok(await cycleTo("p0", "late"), "corregir el lunes desde el miércoles");
  expect.t1["2026-11-23"].p0 = "late";
  await commit();
  // ── Jueves 26: alta nueva en Infantil; Cadete entrena ──
  await page.evaluate(() => { pl("t1").push({ id: "p8", name: "Irene Nueva", number: 30, addedAt: "2026-11-26" }); save(); S.teamId = "t2"; render(); });
  await goDate("2026-11-25"); // pasa por el miércoles en el Cadete (no entrena): no toca nada
  await mark("t2", "2026-11-26", ["c0", "c1", "c2", "c3", "c4"]);
  // ── Viernes 27: Infantil con la nueva (Diana sigue lesionada pero viene a mirar: presente) ──
  await page.evaluate(() => { S.teamId = "t1"; render(); });
  const friIds = (await ids1()).filter(id => id !== "p3");
  await mark("t1", "2026-11-27", friIds);
  await cycleTo("p3", "present"); expect.t1["2026-11-27"].p3 = "present"; await commit();
  ok(expect.t1["2026-11-27"].p8 !== undefined, "la nueva aparece en la lista del viernes");
  // ── Mirar el lunes que viene sin tocar nada ──
  await goDate("2026-11-30");
  await goDate("2026-11-27");
  ok(await page.evaluate(() => !S.sessions["t1_2026-11-30"] && !S.sessions["t1_2026-11-28"] && !S.sessions["t1_2026-11-29"]), "mirar días sin tocar nada no crea entrenos");
  ok(await page.evaluate(() => !S.sessions["t2_2026-11-25"] && !S.sessions["t2_2026-11-27"]), "pasar por días sin entreno del Cadete no los crea");

  // ── Cuenta independiente ──
  const calc = (tid, ids) => {
    const out = {};
    ids.forEach(pid => {
      let att = 0, ex = 0, tot = 0;
      Object.entries(expect[tid] || {}).forEach(([d, s]) => {
        if (!(pid in s)) return;
        tot++; const v = s[pid];
        if (v === "present" || v === "late") att++; else if (v === "excused") ex++;
      });
      out[pid] = { att, ex, tot };
    });
    return out;
  };
  const want1 = calc("t1", ["p0", "p1", "p2", "p3", "p4", "p5", "p6", "p7", "p8"]);
  const want2 = calc("t2", ["c0", "c1", "c2", "c3", "c4"]);

  // Lo guardado coincide con lo marcado
  const stored = await page.evaluate(() => S.sessions);
  let mism = [];
  for (const tid of ["t1", "t2"]) for (const [d, s] of Object.entries(expect[tid])) for (const [pid, st] of Object.entries(s)) {
    const v = (stored[tid + "_" + d] || {})[pid] || (pid === "p3" && d === "2026-11-25" ? "excused" : "present");
    if (v !== st) mism.push(`${tid} ${d} ${pid}: ${v}≠${st}`);
  }
  ok(!mism.length, "lo guardado es lo que se marcó" + (mism.length ? " — " + mism.slice(0, 4).join("; ") : ""));

  // Informe semanal
  const rep = await page.evaluate(() => ["t1", "t2"].map(t => { const d = _attReportData(t, "week", "2026-11-23"); return { n: d.sess.length, rows: d.rows.map(r => ({ id: r.p.id, att: r.att, ex: r.ex, tot: r.tot, pct: r.pct })) }; }));
  ok(rep[0].n === 3 && rep[1].n === 2, `semana: Infantil 3 entrenos, Cadete 2 (${rep[0].n}, ${rep[1].n})`);
  const cmp = (rows, want, tag) => {
    const bad = [];
    Object.entries(want).forEach(([pid, w]) => {
      const g = rows.find(r => r.id === pid);
      if (!g) { bad.push(pid + " falta"); return; }
      if (g.att !== w.att || g.tot !== w.tot || g.ex !== w.ex || (w.tot && g.pct !== Math.round(w.att / w.tot * 100))) bad.push(`${pid} app ${g.att}/${g.tot} (j${g.ex}) ≠ ${w.att}/${w.tot} (j${w.ex})`);
    });
    ok(!bad.length, tag + ": cada jugadora cuadra" + (bad.length ? " — " + bad.join("; ") : ""));
  };
  cmp(rep[0].rows, want1, "informe semanal Infantil");
  cmp(rep[1].rows, want2, "informe semanal Cadete");
  ok(want1.p8.tot === 1, "la nueva solo cuenta desde el jueves (1 entreno)");

  // Texto del informe (WhatsApp) y PDF/Excel
  const txt = await page.evaluate(() => _attReportText(_attReportData("t1", "week", "2026-11-23"), { internal: true }));
  ok(/Irene Nueva/.test(txt) && !/NaN|undefined/.test(txt), "texto del informe semanal bien");
  const pdfErr = await page.evaluate(() => { try { ["week", "month", "season"].forEach(k => ["t1", "t2"].forEach(t => _attReportPDF(_attReportData(t, k, "2026-11-23"), {}))); exportExcel(); return null; } catch (e) { return e.message; } });
  ok(!pdfErr, "PDF de semana/mes/temporada y Excel de los dos equipos" + (pdfErr ? ": " + pdfErr : ""));

  // Pantallas: Estadísticas, Historial y Hoy sin NaN, y el % de cada jugadora como la cuenta
  for (const [tid, want] of [["t1", want1], ["t2", want2]]) {
    await page.evaluate(t => { S.teamId = t; S.statsMonth = null; navRoot("stats"); }, tid);
    await page.waitForTimeout(200);
    const st = await page.locator("#root").innerText();
    ok(!/\bNaN\b|undefined/.test(st), tid + ": Estadísticas sin NaN");
    const pctBad = [];
    for (const [pid, w] of Object.entries(want)) {
      const name = await page.evaluate(([t, id]) => pl(t).find(p => p.id === id).name, [tid, pid]);
      // Criterio de la app en todas partes: asistencias / entrenos (la
      // justificada no suma, pero se ve aparte).
      if (!w.tot) continue;
      const pct = Math.round(w.att / w.tot * 100);
      const i = st.indexOf(name);
      if (i < 0) { pctBad.push(name + " no sale"); continue; }
      const nums = (st.slice(i, i + 160).match(/(\d+)%/g) || []).map(x => parseInt(x));
      if (!nums.includes(pct)) pctBad.push(`${name}: espera ${pct}% y sale ${nums.join(",") || "nada"}`);
    }
    ok(!pctBad.length, tid + ": el % de cada jugadora en Estadísticas cuadra con la cuenta" + (pctBad.length ? " — " + pctBad.join("; ") : ""));
    await page.evaluate(() => { S.histMonth = "2026-11"; navRoot("hist"); });
    await page.waitForTimeout(150);
    ok(!/\bNaN\b|undefined/.test(await page.locator("#root").innerText()), tid + ": Historial sin NaN");
  }
  await page.evaluate(() => { S.hoyDate = "2026-11-27"; navRoot("hoy"); });
  ok(!/\bNaN\b|undefined/.test(await page.locator("#root").innerText()), "Hoy del viernes sin NaN");
  await page.evaluate(() => { S.hoyDate = null; });

  // ── Eva entra: marca su equipo, el de Mario solo lo ve ──
  await page.evaluate(() => { _setCurrentCoachId("eva"); S.teamId = "t2"; S.date = "2026-11-26"; navRoot("att"); });
  const before2 = await cur("c0");
  await click(`button[onclick="cycleAtt('c0')"]`, "Eva marca a Xenia");
  await commit();
  ok((await page.evaluate(() => so("t2", "2026-11-26").c0)) !== before2, "Eva puede cambiar su equipo");
  await page.evaluate(() => { S.teamId = "t1"; S.date = "2026-11-27"; navRoot("att"); });
  const snap = await page.evaluate(() => JSON.stringify(S.sessions["t1_2026-11-27"]));
  await page.locator(`button[onclick="cycleAtt('p0')"]`).first().click({ timeout: 1500 }).catch(() => {});
  await page.evaluate(() => { try { cycleAtt("p1"); setAll("absent"); } catch (e) {} });
  await commit();
  ok(await page.evaluate(s => JSON.stringify(S.sessions["t1_2026-11-27"]) === s, snap), "Eva no puede cambiar el Infantil (solo verlo)");
  ok(!/\bNaN\b|undefined/.test(await page.locator("#root").innerText()), "la vista de solo lectura sin NaN");

  // ── Resultado ──
  const jsErr = errors.filter(e => !/firebase|gstatic|net::|Failed to load resource|analytics/i.test(e));
  ok(!jsErr.length, "sin errores de JavaScript" + (jsErr.length ? ": " + jsErr.slice(0, 3).join(" | ") : ""));
  await close();
  const fails = results.filter(x => x.startsWith("FAIL"));
  console.log(results.join("\n"));
  console.log(`\n${results.length - fails.length} OK / ${fails.length} fallo(s)`);
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
