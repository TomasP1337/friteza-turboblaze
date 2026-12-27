// Čtení věty a sestavení postupu. Bez DOM, takže se dá testovat v Node.

const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

// Slova, která nejsou jídlo do koše (sloveso, koření, marináda…)
const STOP = /^(chci|chtel\w*|bych|dnes\w*|zitra|vecer\w*|obed\w*|snidan\w*|udel\w*|del\w*|var\w*|uvar\w*|upec\w*|pec\w*|peku|smaz\w*|usmaz\w*|gril\w*|ogril\w*|mas(o|a|em|u)|nejak\w*|neco|necem|koren\w*|okoren\w*|naloz\w*|nalozen\w*|marin\w*|jogur\w*|med(u|em|ov\w*)?|sojov\w*|omac\w*|cesne\w*|olej\w*|sul|soli|pepr\w*|papri\w*|kari|curry|bylin\w*|rozmaryn\w*|tymian\w*|oregan\w*|citron\w*|limet\w*|kecup\w*|horci\w*|smetan\w*|maslo\w*|masle\w*|parmez\w*|bude|budu|budou|mam|mit|mame|treba|proste|vlastne|jako|jakoby|nebo|take|taky|jeste|trochu|hodne|dva|dve|tri|ctyri|pro|lidi|osob\w*|porc\w*|kus\w*|kous\w*|kostk\w*|platk\w*|cerstv\w*|domac\w*|mrazen\w*|zmraz\w*|ohr\w*|rozpec\w*|pecen\w*|obal\w*|priloh\w*|spolu|dohromady|airfry\w*|frit\w*|rodin\w*|deti|kter\w*|tomu|toho|tom|kyn\w*|bez|kost\w*|asi|moc|dobr\w*|krupav\w*|kila|kilo|gram\w*|dkg)$/;
const RX_MAR = /naloz\w*|marin\w*|jogur\w*|\bmed(u|em|ov\w*)?\b|sojov\w*|teriyak\w*|bbq/;
const RX_SWEET = /jogur\w*|\bmed(u|em|ov\w*)?\b|teriyak\w*|bbq|cukr\w*|kecup\w*/;
const FROZEN_OF = { hrdomaci: 'hrmraz', pizzadom: 'pizzamraz', file: 'mrazryba', kapr: 'mrazryba' };
const REHEAT_OF = d => d.cat === 4 || ['kridla', 'nugety', 'kurerizek', 'veprrizek', 'krouzky', 'smazak'].includes(d.id) ? 'ohkrup' : d.fam === 'pizza' ? 'ohpizza' : d.cat === 7 ? 'ohpecivo' : 'ohjidlo';

function lev(a, b) {
  let p = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const c = [i];
    for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    p = c;
  }
  return p[b.length];
}
const VOCAB = [...new Set(DB.flatMap(d => norm(d.n + ' ' + d.a).split(' ')).filter(w => w.length > 4)), 'kureci', 'brambory', 'hranolky', 'kridylka', 'veprove', 'hovezi'];

function scan(t) {
  const hits = [];
  const take = (rx, id, generic) => {
    t = t.replace(new RegExp('\\b(' + rx + ')\\b', 'g'), (m, ...a) => {
      const pos = a[a.length - 2];
      hits.push({ id, pos, end: pos + m.length, generic });
      return '#'.repeat(m.length);
    });
  };
  // delší a přesnější výrazy mají přednost: nejdřív víceslovné, pak jednoslovné, nakonec obecná slova
  const multi = DB.filter(d => / /.test(d.rx));
  const order = [BY.susjablka, BY.sushouby, BY.stehnarizky, BY.veprrizek, BY.kousky, BY.veprnudle, BY.hrmraz, BY.pizzamraz, BY.rybiprsty, BY.mrazryba, BY.halloumi, BY.krouzky, ...multi, ...DB];
  // první průchod jen s výrazy, které v textu opravdu tvoří víc slov
  for (const d of new Set(order)) {
    const rx = new RegExp('\\b(' + d.rx + ')\\b', 'g');
    const m = t.match(rx);
    if (m && m.some(x => x.includes(' '))) take(d.rx, d.id);
  }
  take(FAM.bataty.rx, FAM.bataty.def, 1);
  for (const d of new Set(order)) take(d.rx, d.id);
  for (const f in FAM) take(FAM[f].rx, FAM[f].def, 1);
  return { hits: hits.sort((a, b) => a.pos - b.pos), rest: t.split(' ').filter(w => w.length > 3 && !w.includes('#') && !STOP.test(w) && !/^\d+$/.test(w)) };
}

function parse(text) {
  let t = norm(text);
  let r = scan(t);
  if (r.rest.length) { // překlepy
    let fixed = false;
    for (const w of r.rest) {
      if (w.length < 5) continue;
      const best = VOCAB.map(v => [lev(w, v), v]).sort((a, b) => a[0] - b[0])[0];
      if (best[0] <= (w.length > 7 ? 2 : 1)) { t = t.replace(w, best[1]); fixed = true; }
    }
    if (fixed) r = scan(t);
  }
  const reheat = /\b(ohr\w*|prihr\w*|zbytk\w*|vcerej\w*)\b/.test(t);
  const mar = RX_MAR.test(t), sweet = RX_SWEET.test(t);
  const frz = [...t.matchAll(/\b(z?mra[zz]en\w*)\b/g)].map(m => m.index);
  let out = [];
  for (const h of r.hits) {
    let id = h.id, d = BY[id], it = { id };
    if (h.generic && r.hits.some(o => !o.generic && d.fam && BY[o.id].fam === d.fam)) continue;
    if (reheat) it = { id: d.cat === 10 ? id : REHEAT_OF(d), label: d.cat === 10 ? '' : d.n };
    else {
      const f = frz.some(p => { const nx = r.hits.find(o => o.pos >= p) || r.hits[r.hits.length - 1]; return nx === h; });
      if (f && !d.frz) { if (FROZEN_OF[id]) it.id = FROZEN_OF[id]; else it.thaw = true; }
      if (mar && BY[it.id].meat) { it.mar = true; it.sweet = sweet; }
    }
    if (!out.some(o => o.id === it.id)) out.push(it);
  }
  const people = +(t.match(/\b([1-6]) (lid\w*|osob\w*|porc\w*)/) || [])[1] || null;
  if (out.length > 1 && reheat) out = out.filter(o => o.label || out.length === 1);
  return { items: out.slice(0, 4), rest: r.rest, people };
}

const r5 = x => Math.round(x / 5) * 5;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const preMin = C => C >= 175 ? 4 : C >= 115 ? 3 : 2;

// Čas jedné položky při teplotě T a zaplnění koše
function itemTime(it, T, load, crowd) {
  const d = it.d || BY[it.id];
  if (d.hi > 120) return d.t || Math.round((d.lo + d.hi) / 60) * 30;
  // syrové maso s povinnou teplotou bereme na horní mez, zbytek na střed rozsahu
  let t = d.t || (d.safe >= 74 ? d.hi : d.lo + (d.hi - d.lo) * .6);
  if (!d.solo && !d.t) t = Math.max(d.lo, t * (.88 + .12 * Math.min(1, load)));
  t *= (d.C - 60) / (T - 60);          // jiná teplota než v tabulce
  if (crowd) t *= 1.08;                // víc jídel najednou ochladí koš
  t *= it.adj || 1;                    // co ses o své porci naučil
  return Math.max(2, Math.round(t));
}

function plan(items, people) {
  const warn = [], groups = [];
  const arr = items.map(it => {
    const d = it.d || BY[it.id];
    // jogurt, med a cukr se v horku pálí
    const C = it.mar && it.sweet && d.C > 190 && d.fn !== 'GRILL' ? 190 : d.C;
    return { ...it, d, C, load: people / d.u };
  });
  for (const x of arr) {
    const g = groups.find(g => g.items.length < 3 && !x.d.solo && g.items.every(y => !y.d.solo && FN[y.d.fn].fan === FN[x.d.fn].fan && !!y.d.cold === !!x.d.cold && !!y.d.form === !!x.d.form && Math.abs(y.C - x.C) <= 25)
      && g.items.reduce((s, y) => s + y.load, x.load) <= 1.05);
    g ? g.items.push(x) : groups.push({ items: [x] });
  }
  for (const g of groups) {
    const multi = g.items.length > 1;
    g.T = r5(Math.min(...g.items.map(x => x.C)));
    const fns = [...new Set(g.items.map(x => x.d.fn))];
    g.fn = fns.length === 1 && g.T >= FN[fns[0]].lo && g.T <= FN[fns[0]].hi ? fns[0] : 'AIRFRY';
    g.items.forEach(x => x.t = itemTime(x, g.T, x.load, multi));
    // rozdíl do 2 minut nestojí za otevírání koše
    g.items.sort((a, b) => b.t - a.t);
    g.total = Math.min(g.fn === 'DRY' ? 1440 : 60, g.items[0].t);
    g.items.forEach(x => { x.t = Math.min(x.t, g.total); if (g.total - x.t <= 2) x.t = g.total; });
    g.batches = Math.ceil(Math.max(...g.items.map(x => x.load)) - .05) || 1;
    g.fragile = g.items.some(x => x.d.fn === 'GRILL' || x.d.cat === 3);
    g.events = events(g);
  }
  // co se musí jíst hned, jde poslední
  groups.sort((a, b) => (a.fragile - b.fragile) || (b.total - a.total));
  const pre = groups[0].items[0].d.cold ? 0 : preMin(groups[0].T);
  return { groups, people, minutes: pre + groups.reduce((s, g) => s + g.total * g.batches, 0) };
}

// Události podle zbývajícího času na displeji
function events(g) {
  const ev = [];
  const at = left => { let e = ev.find(e => Math.abs(e.left - left) <= 2); if (!e) ev.push(e = { left, add: [], turn: [] }); return e; };
  for (const x of g.items) if (x.t < g.total) at(x.t).add.push(x);
  for (const x of g.items) {
    if (!x.d.turn || x.t < 5) continue;
    const e = at(Math.round(x.t / 2));
    if (!e.add.includes(x)) e.turn.push(x);
  }
  // když už se koš otevírá, protřepou se i ostatní věci, co už v něm jsou
  for (const e of ev) if (e.add.length) for (const x of g.items) if (x.d.turn === 's' && x.t > e.left && !e.turn.includes(x) && !e.add.includes(x)) e.turn.push(x);
  return ev.filter(e => e.left > 0 && e.left < g.total).sort((a, b) => b.left - a.left);
}

const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' a ' + a[a.length - 1];
const dur = m => m >= 120 ? (Math.round(m / 30) / 2 + '').replace('.', ',') + '\u00a0h' : m + '\u00a0min';
const cap = s => s[0].toUpperCase() + s.slice(1);
const turnText = e => list([
  ...e.turn.filter(x => x.d.turn === 's').map(x => 'protřepej ' + x.d.a),
  ...e.turn.filter(x => x.d.turn === 'f').map(x => 'otoč ' + x.d.a)
]);

function steps(p) {
  const S = [];
  const add = (o) => S.push(o);
  p.groups.forEach((g, gi) => {
    const f = FN[g.fn], cold = g.items[0].d.cold, form = g.items.some(x => x.d.form);
    const first = g.items.filter(x => x.t === g.total);
    const prep = g.items.map(x => (g.items.length > 1 ? x.d.n + ': ' : '') + (x.mar ? 'Setři přebytek marinády, jinak bude prskat a kouřit. Dej kousky vedle sebe, ne na sebe.' : x.d.prep) + (x.thaw ? ' Nejdřív rozmraz a osuš.' : ''));
    add({ h: gi ? 'Připrav ' + list(g.items.map(x => x.d.a)) : 'Připrav si jídlo', d: prep, disp: {}, g: gi });
    if (gi === 0) add({ h: 'Zapni fritézu', d: ['Ťukni na tlačítko zapnutí vlevo dole.'], press: 'POWER', disp: { T: 195, M: 10, fan: 5 }, g: gi });
    if (!cold && gi === 0) {
      add({ h: 'Ťukni na PREHEAT', d: ['Naskočí 205 °C a 4 minuty.'], press: 'PREHEAT', disp: { fn: 'PREHEAT', T: 205, M: 4, fan: 4 }, g: gi });
      const PM = preMin(g.T);
      if (g.T !== 205) add({ h: `Nastav TEMP na ${g.T}\u00a0°C`, d: ['Čas předehřátí se upraví sám.'], press: g.T > 205 ? 'TEMPUP' : 'TEMPDN', disp: { fn: 'PREHEAT', T: g.T, M: PM, fan: 4 }, g: gi });
      add({ h: 'Spusť předehřátí', d: ['Ťukni na start a nech koš zavřený, dokud nepípne a neukáže End.'], press: 'START', disp: { fn: 'PREHEAT', T: g.T, M: PM, fan: 4, st: 'COOKING' }, wait: PM, waitFor: 'Předehřáto', g: gi });
    }
    const put = form ? `Vlož ${list(first.map(x => x.d.a))} ve formě` : `Vlož ${list(first.map(x => x.d.a))} do koše`;
    add({ h: put, d: [
      form || g.fn === 'PROOF' ? 'Tady rošt nepotřebuješ, vyndej ho.' : 'Rošt nech v koši a jídlo rozlož do jedné vrstvy.',
      g.items.length > 1 && first.length < g.items.length ? cap(list(g.items.filter(x => x.t < g.total).map(x => x.d.a))) + ' přidáš později.' : '',
      g.batches > 1 ? `Pro ${p.people} ${p.people > 4 ? 'lidí' : 'lidi'} je toho na jeden koš moc. Rozděl to na ${g.batches} dávky a celý postup zopakuj.` : '',
      gi ? 'Fritéza je ještě horká, předehřívat znovu nemusíš.' : ''].filter(Boolean), disp: gi || !cold ? { msg: 'End', st: 'READY' } : { T: 195, M: 10, fan: 5 }, g: gi });
    add({ h: `Ťukni na ${f.label}`, d: [g.fn === 'GRILL' ? 'Na některých kusech je místo GRILL napsáno BROIL.' : '', f.C === g.T && f.min === g.total ? 'Teplota i čas už sedí.' : `Naskočí ${f.C} °C a ${dur(f.min)}, hned to upravíš.`].filter(Boolean), press: g.fn, disp: { fn: g.fn, T: f.C, M: f.min, fan: f.fan }, g: gi });
    if (f.C !== g.T) add({ h: `Nastav TEMP na ${g.T}\u00a0°C`, d: [`Šipkou ${g.T > f.C ? 'nahoru' : 'dolů'} vlevo.`], press: g.T > f.C ? 'TEMPUP' : 'TEMPDN', disp: { fn: g.fn, T: g.T, M: f.min, fan: f.fan }, g: gi });
    if (f.min !== g.total) add({ h: `Nastav TIME na ${dur(g.total)}`, d: [`Šipkou ${g.total > f.min ? 'nahoru' : 'dolů'} vpravo. Podržením běží rychleji.`], press: g.total > f.min ? 'TIMEUP' : 'TIMEDN', disp: { fn: g.fn, T: g.T, M: g.total, fan: f.fan }, g: gi });
    let left = g.total;
    const next = g.events[0];
    add({ h: 'Spusť pečení', d: [next ? `První zastávka bude, až na displeji zbude ${dur(next.left)}.` : 'Teď už se jen čeká, až pípne.'], press: 'START', disp: { fn: g.fn, T: g.T, M: g.total, fan: f.fan, st: 'COOKING' }, wait: g.total - (next ? next.left : 0), waitFor: next ? 'Vytáhni koš' : 'Hotovo', main: 1, g: gi });
    g.events.forEach((e, i) => {
      const n = g.events[i + 1];
      const adds = e.add.length ? 'přidej ' + list(e.add.map(x => x.d.a)) : '';
      const tt = turnText(e);
      add({ h: `Zbývá ${dur(e.left)}: ${[adds, tt].filter(Boolean).join(' a ')}`, d: ['Vytáhni koš, fritéza se sama zastaví. Po zasunutí sama pokračuje.'], disp: { fn: g.fn, T: g.T, M: e.left, fan: f.fan, st: 'COOKING' }, wait: e.left - (n ? n.left : 0), waitFor: n ? 'Vytáhni koš' : 'Hotovo', ev: 1, g: gi });
    });
    const safe = g.items.filter(x => x.d.safe), rest = Math.max(0, ...g.items.map(x => x.d.rest || 0));
    const byT = {};
    safe.forEach(x => (byT[x.d.safe] ??= []).push(x.d.n.toLowerCase()));
    const last = gi === p.groups.length - 1;
    add({ h: last ? 'Zkontroluj a podávej' : 'Vyndej a nech v teple', d: [
      ...Object.entries(byT).map(([c, n]) => `${cap(list(n))}: uprostřed aspoň ${c} °C.`),
      safe.length ? 'Bez teploměru rozřízni nejsilnější kus. Když není propečený, přidej 3 minuty.' : 'Když to chce víc barvy, přidej 2 až 3 minuty.',
      rest ? `Nech ${rest} minut odpočinout.` : '',
      last ? (gi ? 'Když první jídlo vystydlo, vrať ho do koše na 2 minuty.' : '') : 'Přikryj alobalem, než dojede další jídlo.'].filter(Boolean), disp: { msg: 'End', st: 'READY' }, end: last, g: gi });
  });
  return S;
}

if (typeof module !== 'undefined') module.exports = { parse, plan, steps, norm };
