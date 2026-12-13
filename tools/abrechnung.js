#!/usr/bin/env node
/* Monatsabrechnung der Muenzkasse.

   Aufruf:  node tools/abrechnung.js <datenordner> [--monat YYYY-MM] [--json]

   Der Datenordner ist der Ordner, in dem die App ihre Daten hat:
   profiles.json und der Unterordner logs/. Das Skript rechnet nach
   denselben Regeln wie die App (kasseStand in index.html) und schreibt
   den Text der Abrechnung auf die Standardausgabe. Es aendert nichts.

   Die Spielprotokolle der Kinder bleiben lokal. Dieses Skript laedt
   nichts hoch und schreibt nichts in den Datenordner. */

const fs = require('fs');
const path = require('path');

const MUENZ_PRO_FRANKEN = 1000;
const MUENZ_WOCHEN = 4;

function lies(p, standard) {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (_) { return standard; }
}

function alterJahre(p, jetzt) {
  if (!p || !p.geb) return null;
  const g = new Date(String(p.geb) + 'T00:00:00');
  if (isNaN(g.getTime())) return null;
  const d = jetzt || new Date();
  let j = d.getFullYear() - g.getFullYear();
  const schonGehabt = (d.getMonth() > g.getMonth())
    || (d.getMonth() === g.getMonth() && d.getDate() >= g.getDate());
  if (!schonGehabt) j--;
  return j;
}

function grenzeFr(p, jetzt) { const j = alterJahre(p, jetzt); return j && j > 0 ? j : 0; }

function zwei(n) { return ('0' + n).slice(-2); }

function vormonat(jetzt) {
  const d = new Date(jetzt);
  d.setDate(1); d.setMonth(d.getMonth() - 1);
  const j = d.getFullYear(), m = d.getMonth();
  const letzter = new Date(j, m + 1, 0).getDate();
  return { m: j + '-' + zwei(m + 1), von: j + '-' + zwei(m + 1) + '-01',
           bis: j + '-' + zwei(m + 1) + '-' + zwei(letzter) };
}

function spanne(mKey) {
  const [j, m] = mKey.split('-').map(Number);
  const letzter = new Date(j, m, 0).getDate();
  return { m: mKey, von: mKey + '-01', bis: mKey + '-' + zwei(letzter) };
}

/* Protokolle einlesen und nach l.id entdoppeln, wie uniqLogs() in der App. */
function logsLesen(ordner) {
  const dir = path.join(ordner, 'logs');
  let namen = [];
  try { namen = fs.readdirSync(dir).filter(n => n.endsWith('.json')); } catch (_) { return []; }
  const gesehen = new Set(), out = [];
  for (const n of namen) {
    const l = lies(path.join(dir, n), null);
    if (!l || !l.id || gesehen.has(l.id)) continue;
    gesehen.add(l.id); out.push(l);
  }
  return out;
}

function chf(muenzen) { return 'CHF ' + (muenzen / MUENZ_PRO_FRANKEN).toFixed(2); }

function note1(x) { return Math.round(x * 100) / 100; }

function abrechnen(ordner, mKey, jetzt) {
  const prof = lies(path.join(ordner, 'profiles.json'), null);
  const profile = Array.isArray(prof) ? prof : (prof && prof.profiles) || [];
  const logs = logsLesen(ordner);
  const sp = mKey ? spanne(mKey) : vormonat(jetzt);
  const kinder = [];

  for (const p of profile) {
    const grenze = grenzeFr(p, jetzt);
    if (!grenze) continue;                      /* kein Geburtsdatum, keine Kasse */
    const k = p.kasse || {};
    let verdient = 0, imMonat = 0, betrug = 0;
    const tage = new Set();
    for (const l of logs) {
      const d = String(l.started || '').slice(0, 10);
      for (const pl of (l.players || [])) {
        if (pl.id !== p.id) continue;
        const g = pl.gold || 0;
        verdient += g;
        if (d >= sp.von && d <= sp.bis) {
          imMonat += g;
          if (g > 0) tage.add(d);
          if (pl.betrug) betrug++;
        }
      }
    }
    const bezahlt = (k.monate || []).reduce((a, x) => a + (x.muenzen || 0), 0);
    const frei = Math.max(0, verdient - bezahlt);
    const grenzeMonat = grenze * MUENZ_WOCHEN * MUENZ_PRO_FRANKEN;
    const schon = (k.monate || []).some(x => x.m === sp.m);
    const faellig = schon ? 0 : Math.min(frei, grenzeMonat);

    const noten = (p.noten || []).filter(n => n.d >= sp.von && n.d <= sp.bis)
      .sort((a, b) => String(a.d).localeCompare(String(b.d)));
    let gw = 0, gs = 0;
    for (const n of noten) { const w = +n.gewicht || 1; gw += w; gs += (+n.note || 0) * w; }

    kinder.push({
      id: p.id, name: p.name, alter: alterJahre(p, jetzt),
      grenzeWocheFr: grenze, grenzeMonatMuenzen: grenzeMonat,
      imMonat, verdient, bezahlt, frei, faellig, betrug,
      tage: tage.size, schonAbgerechnet: schon,
      ueberhang: Math.max(0, frei - faellig),
      noten: noten.map(n => ({ d: n.d, fach: n.fach, note: n.note, gewicht: +n.gewicht || 1 })),
      notenSchnitt: gw ? note1(gs / gw) : null
    });
  }
  kinder.sort((a, b) => (b.alter || 0) - (a.alter || 0));
  return { monat: sp.m, von: sp.von, bis: sp.bis, kinder,
           summeMuenzen: kinder.reduce((a, x) => a + x.faellig, 0) };
}

/* Der Text geht an die Eltern. Er traegt darum Umlaute, nicht ae/oe/ue. */
function text(a) {
  const z = [];
  z.push('Abrechnung Münzkasse, Monat ' + a.monat);
  z.push('Kurs: ' + MUENZ_PRO_FRANKEN + ' Münzen = CHF 1.00');
  z.push('');
  for (const k of a.kinder) {
    z.push(k.name + ' (' + k.alter + ' Jahre)');
    z.push('  Auszahlung: ' + chf(k.faellig) + ' (' + k.faellig + ' Münzen)');
    z.push('  Im Monat verdient: ' + k.imMonat + ' Münzen an ' + k.tage
      + (k.tage === 1 ? ' Übungstag' : ' Übungstagen'));
    z.push('  Monatsgrenze: ' + chf(k.grenzeMonatMuenzen)
      + ' (' + k.grenzeWocheFr + ' Franken pro Woche)');
    if (k.ueberhang > 0) z.push('  Bleibt stehen: ' + k.ueberhang + ' Münzen');
    if (k.betrug > 0) z.push('  Auffällige Durchgänge: ' + k.betrug);
    if (k.schonAbgerechnet) z.push('  Dieser Monat ist bereits abgerechnet.');
    if (k.noten.length) {
      z.push('  Noten im Monat (Schnitt ' + k.notenSchnitt + '):');
      for (const n of k.noten)
        z.push('    ' + n.d + '  ' + n.fach + '  ' + n.note
          + (n.gewicht !== 1 ? '  (Gewicht ' + n.gewicht + ')' : ''));
    }
    z.push('');
  }
  z.push('Total Auszahlung: ' + chf(a.summeMuenzen));
  return z.join('\n');
}

function main() {
  const args = process.argv.slice(2);
  const ordner = args.find(x => !x.startsWith('--'));
  if (!ordner) {
    console.error('Aufruf: node tools/abrechnung.js <datenordner> [--monat YYYY-MM] [--json]');
    process.exit(2);
  }
  const iM = args.indexOf('--monat');
  const mKey = iM >= 0 ? args[iM + 1] : null;
  const a = abrechnen(ordner, mKey, new Date());
  console.log(args.includes('--json') ? JSON.stringify(a, null, 2) : text(a));
}

if (require.main === module) main();
module.exports = { abrechnen, text, alterJahre, vormonat, spanne };
