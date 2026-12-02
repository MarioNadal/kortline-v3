"use strict";
// Utilidades para jugar un partido en directo pulsando los botones reales,
// como un entrenador, sobre CUALQUIER partido (live_game.e2e.js usa siempre
// "m1"). Mismo criterio que live_game: resuelve cada ventana que aparezca y
// comprueba después de cada jugada que el marcador cuadra con las jugadoras,
// que hay 5 en pista y que nada es negativo.
function makeLive(page, tid, mid, rnd, bad) {
  const pick = a => a[Math.floor(rnd() * a.length)];
  const modalsSeen = {};
  const closeBreak = () => page.evaluate(() => { const b = document.querySelector("#break-overlay [onclick*='break-overlay']"); if (b) b.click(); });
  const resolve = async () => {
    await page.waitForTimeout(350);
    await closeBreak();
    for (let i = 0; i < 10; i++) {
      const top = await page.evaluate(() => {
        const ms = [...document.querySelectorAll("body > div[id^='m-']")].filter(d => d.offsetParent !== null || getComputedStyle(d).display !== "none");
        const d = ms[ms.length - 1]; if (!d) return null;
        const btns = [...d.querySelectorAll("button,[onclick]")].filter(b => b.offsetParent !== null && !b.disabled && getComputedStyle(b).pointerEvents !== "none")
          .map((b, k) => ({ k, oc: b.getAttribute("onclick") || "", tx: (b.innerText || "").replace(/\s+/g, " ").trim().slice(0, 40), cls: b.className || "" }));
        return { id: d.id, btns };
      });
      if (!top) return;
      modalsSeen[top.id] = (modalsSeen[top.id] || 0) + 1;
      const B = top.btns;
      const players = B.filter(b => /_pick|Pid|pid|\('p\d+'/.test(b.oc) && !/remove\(\)$/.test(b.oc));
      const none = B.filter(b => /^(Sin|Nadie|No|Ninguno|Saltar|Omitir|Sin asistencia|Sin rebote)/i.test(b.tx));
      const confirm = B.filter(b => /btn-p/.test(b.cls) || /^(Confirmar|Guardar|Aceptar|Listo|Continuar|Sí|Si,|Cambiar|Terminar|Fin)/i.test(b.tx));
      const counts = B.filter(b => /^[0-3]$/.test(b.tx));
      const enders = B.filter(b => /_resumeFromTm\(|_eopStartBreak\(|confirm[A-Z]\w*\(|save[A-Z]\w*\(|_convFinish/.test(b.oc) || /-confirm$/.test(b.cls));
      let ch = null;
      if (enders.length && (i >= 2 || /m-tm-overlay|m-end-period/.test(top.id) && rnd() < 0.7)) ch = enders[0];
      else if (counts.length && rnd() < 0.9) ch = pick(counts);
      else if (players.length && rnd() < 0.7) ch = pick(players);
      else if (none.length) ch = pick(none);
      else if (confirm.length) ch = confirm[0];
      else if (players.length) ch = pick(players);
      else ch = B.find(b => !/Cancelar|Pausar|✕|remove\(\)/.test(b.tx + b.oc)) || B[0];
      if (!ch) { await page.evaluate(id => document.getElementById(id)?.remove(), top.id); continue; }
      await page.evaluate(([id, k]) => { const d = document.getElementById(id); const b = [...d.querySelectorAll("button,[onclick]")].filter(b => b.offsetParent !== null && !b.disabled && getComputedStyle(b).pointerEvents !== "none")[k]; b && b.click(); }, [top.id, ch.k]);
      await page.waitForTimeout(60);
      await closeBreak();
    }
    const left = await page.evaluate(() => [...document.querySelectorAll("body > div[id^='m-']")].map(d => d.id));
    if (left.length) { bad(mid + ": ventana que no se cierra tras 10 pasos: " + left.join(",")); await page.evaluate(() => document.querySelectorAll("body > div[id^='m-']").forEach(d => d.remove())); }
  };
  const invariants = async (ctx) => {
    const r = await page.evaluate(([tid, mid]) => {
      const m = mById(tid, mid); const L = m && m.live; const out = [];
      if (!L) return ["no hay m.live"];
      let pts = 0; Object.values(L.stats || {}).forEach(s => { pts += (s.p1m || 0) + 2 * (s.p2m || 0) + 3 * (s.p3m || 0); Object.entries(s).forEach(([k, v]) => { if (typeof v === "number" && v < 0) out.push("estadística negativa " + k + "=" + v); }); });
      const our = (L.qScores || []).reduce((a, q) => a + ((q && q[0]) || 0), 0);
      const teamPts = (L.teamStats && ((L.teamStats.p1m || 0) + 2 * (L.teamStats.p2m || 0) + 3 * (L.teamStats.p3m || 0))) || 0;
      if (our !== pts + teamPts) out.push(`marcador propio ${our} ≠ puntos de las jugadoras ${pts}${teamPts ? " + equipo " + teamPts : ""}`);
      const oc = L.onCourt || [];
      const benchOk = (m.convocados || []).filter(pid => !oc.includes(pid)).every(pid => typeof _isDQ === "function" && _isDQ((L.stats || {})[pid]));
      if (oc.length > 5 || (oc.length < 5 && !benchOk)) out.push("en pista hay " + oc.length + " jugadoras");
      if (new Set(oc).size !== oc.length) out.push("jugadora repetida en pista");
      oc.forEach(pid => { if (!(m.convocados || []).includes(pid)) out.push("en pista una no convocada " + pid); });
      (L.qScores || []).forEach((q, i) => { if (q && (q[0] < 0 || q[1] < 0)) out.push("marcador negativo en el periodo " + (i + 1)); });
      if (/NaN|undefined/.test(document.getElementById("root").innerText)) out.push("texto roto en pantalla");
      return out;
    }, [tid, mid]);
    r.forEach(x => bad(mid + " " + ctx + ": " + x));
  };
  const ACTIONS = ["p2m", "p2m", "p3m", "p1m", "p2a", "p2a", "p3a", "p1a", "ro", "rd", "rd", "ast", "stl", "blk", "to", "foul", "foul", "ftech", "funsport"];
  let n = 0;
  const play = async (count, opts) => {
    opts = opts || {};
    // Si una ventana con retraso (fin de periodo, descanso) aparece justo
    // entre resolve() y el toque, se resuelve y se reintenta una vez.
    const tap = async (sel, msg) => {
      try { await page.click(sel, { timeout: 3000 }); }
      catch (e) { await resolve(); await page.click(sel, { timeout: 3000 }).catch(() => bad(mid + ": " + msg)); }
    };
    for (let i = 0; i < count; i++) {
      n++;
      await resolve();
      const r = rnd();
      let what;
      if (r < 0.70) { what = pick(ACTIONS); const pts = { p2m: 2, p3m: 3, p1m: 1 }[what] || 0; await tap(`[onclick="openActionPicker('${what}',${pts})"]`, "no se puede pulsar " + what); }
      else if (r < 0.80) { what = "rival+"; await tap('[onclick="rivalScoreLive(1)"]', "no se puede pulsar +1 rival"); }
      else if (r < 0.85) { what = "falta rival"; await tap('[onclick="rivalFoulLive(1)"]', "no se puede pulsar falta rival"); }
      else if (r < 0.92) { what = "cambio"; const subs = await page.$$('[onclick^="openSubModal("]'); if (subs.length) await pick(subs).click({ timeout: 3000 }).catch(() => bad(mid + ": no se puede pulsar cambio")); }
      else if (r < 0.95 && !opts.noUndo) { what = "deshacer"; await page.click('[onclick="undoLiveAction()"]', { timeout: 3000 }).catch(() => {}); }
      else { what = "tiempo muerto"; await page.click('[onclick="openTimeoutModal()"] >> nth=0', { timeout: 3000 }).catch(() => {}); }
      await page.waitForTimeout(40);
      await resolve();
      await invariants(`jugada ${n} (${what})`);
    }
  };
  // Agota el reloj del periodo en curso pulsando play (el reloj real corre).
  const endPeriod = async () => {
    await resolve();
    const q0 = await page.evaluate(([t, m]) => mById(t, m).live.q, [tid, mid]);
    await page.evaluate(([t, m]) => { const x = mById(t, m); x.live.clockSec = 1; x.live.clockRunning = false; save(); render(); }, [tid, mid]);
    await page.click('[onclick="toggleClock()"] >> nth=0', { timeout: 3000 }).catch(() => bad(mid + ": no se puede pulsar el reloj"));
    await page.waitForTimeout(2600);
    await page.waitForSelector("#m-end-period, #ot-prompt, #m-endmatch", { timeout: 4000 }).catch(() => {});
    await resolve();
    return q0;
  };
  const score = () => page.evaluate(([t, m]) => { const L = mById(t, m).live; return [L.qScores.reduce((a, q) => a + (q ? q[0] : 0), 0), L.qScores.reduce((a, q) => a + (q ? q[1] : 0), 0)]; }, [tid, mid]);
  return { resolve, play, invariants, endPeriod, score, modalsSeen, closeBreak, get n() { return n; } };
}
module.exports = { makeLive };
