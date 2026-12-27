{
const $ = i => document.getElementById(i);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('friteza.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('friteza.' + k, JSON.stringify(v)); } catch {} } };
const calm = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- panel fritézy ---------- */
const SEG = { a: [4, 0, 16, 4], b: [18, 2, 4, 15], c: [18, 19, 4, 15], d: [4, 32, 16, 4], e: [2, 19, 4, 15], f: [2, 2, 4, 15], g: [4, 16, 16, 4] };
const GLY = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', E: 'afged', n: 'egc', d: 'bcdeg', '-': 'g', ' ': '' };
const digit = (x, y, ch) => Object.entries(SEG).map(([k, [a, b, w, h]]) => `<rect class="${GLY[ch].includes(k) ? 'lit' : 'off'}" x="${x + a}" y="${y + b}" width="${w}" height="${h}" rx="1.4"/>`).join('');

function drawPanel(s = {}, press = '') {
  const fn = s.fn || '';
  const btn = (id, x, y, w, h, inner, name) => {
    const tap = press === id, on = tap || fn === id;
    return `<g class="b${on ? ' on' : ''}${tap ? ' tap' : ''}" data-b="${id}"${tap ? ` role="button" aria-label="${name || id}, další krok"` : ''}><rect class="halo" x="${x}" y="${y}" width="${w}" height="${h}" rx="9"/><rect class="hit" x="${x}" y="${y}" width="${w}" height="${h}" rx="9"/>${inner}</g>`;
  };
  const word = (id, t, x, y, w) => btn(id, x, y, w, 25, `<text x="${x + w / 2}" y="${y + 16.3}" text-anchor="middle">${t}</text>`);
  let T = '   ', M = '  ', h = 0;
  if (s.msg) T = s.msg;
  else if (s.T) { T = String(s.T).padStart(3); h = s.M >= 100; M = h ? String(Math.round(s.M / 60)).padStart(2) : String(s.M).padStart(2, s.M < 10 ? ' ' : ''); }
  const idle = !s.T && !s.msg;
  const st = (n, x) => `<text class="u${s.st === n ? ' y' : ''}" x="${x}" y="21" text-anchor="middle" style="font-size:8.5px">${n}</text>`;
  const top = ['PREHEAT', 'REHEAT', 'DRY', 'BAKE', 'PROOF', 'WARM'], tw = [66, 60, 44, 48, 54, 52];
  let x = 18;
  const row = top.map((n, i) => { const r = word(n, n, x, 104, tw[i]); x += tw[i]; return r; }).join('');
  const tur = [['AIRFRY', 'AIR FRY'], ['ROAST', 'ROAST'], ['GRILL', 'GRILL'], ['FROZEN', 'FROZEN']].map(([id, t], i) => word(id, t, 82 + i * 49.5, 160, 48)).join('');
  $('panel').innerHTML = `<svg viewBox="0 0 360 200" role="img" aria-label="${idle ? 'Panel je zhasnutý' : s.msg ? 'Displej ukazuje End' : `Displej: ${s.T} stupňů, ${dur(s.M)}`}">
  ${btn('TEMPUP', 18, 6, 56, 28, '<path d="M37 24l9-8 9 8"/>', 'TEMP nahoru')}<text x="46" y="51" text-anchor="middle">TEMP</text>${btn('TEMPDN', 18, 60, 56, 28, '<path d="M37 70l9 8 9-8"/>', 'TEMP dolů')}
  ${btn('TIMEUP', 286, 6, 56, 28, '<path d="M305 24l9-8 9 8"/>', 'TIME nahoru')}<text x="314" y="51" text-anchor="middle">TIME</text>${btn('TIMEDN', 286, 60, 56, 28, '<path d="M305 70l9 8 9-8"/>', 'TIME dolů')}
  <rect x="90" y="4" width="180" height="88" rx="10" fill="#161618"/>
  ${st('COOKING', 118)}${st('PAUSED', 172)}${st('READY', 232)}
  ${[0, 1, 2].map(i => digit(97 + i * 25, 29, T[i])).join('')}<text class="u${s.T ? ' y' : ''}" x="174" y="38">°C</text>
  ${[0, 1].map(i => digit(192 + i * 25, 29, M[i])).join('')}<text class="u${s.T && h ? ' y' : ''}" x="243" y="38">H</text><text class="u${s.T && !h ? ' y' : ''}" x="243" y="65">MIN</text>
  <text class="u${s.fan ? ' y' : ''}" x="99" y="83" style="font-size:8.5px">FAN SPEED</text>${[1, 2, 3, 4, 5].map(i => `<rect class="${i <= (s.fan || 0) ? 'lit' : 'off'}" x="${150 + (i - 1) * 22}" y="77" width="20" height="4" rx="1"/>`).join('')}
  ${row}
  <rect x="80" y="138" width="201" height="50" rx="11" fill="none" stroke="#636366" stroke-width="1.4"/><path d="M80 157v-8a11 11 0 0 1 11-11h179a11 11 0 0 1 11 11v8z" fill="#3a3a3c"/><text x="180.5" y="151.5" text-anchor="middle" style="font-size:9.5px">TURBO MODES</text>${tur}
  ${btn('POWER', 18, 150, 50, 34, '<path d="M43 158v8M38 161a8 8 0 1 0 10 0"/>', 'Zapnout')}
  ${btn('START', 292, 150, 50, 34, '<path class="solid" d="M307 161v12l10-6z"/><path d="M323 161v12M328 161v12"/>', 'Start')}
  </svg>`;
}

/* ---------- stav ---------- */
let S = { items: [], people: store.get('people', 2), text: '' }; // co se vaří
let P = null, L = [], step = -1, timer = null, cat = 0, wake = null;
const adj = store.get('adj', {});
const withAdj = a => a.map(x => ({ ...x, adj: adj[x.id] || 1 }));
const build = () => { if (S.rec) { P = null; L = recSteps(RBY[S.rec], S.serv); return; } P = plan(withAdj(S.items), S.people); L = steps(P); };
const names = a => cap(list(a.map((x, i) => { const n = x.label || (x.d || BY[x.id]).n; return i ? n[0].toLowerCase() + n.slice(1) : n; })));
// přehled postupu: jednotlivá ťuknutí se sloučí do jednoho řádku s programem, teplotou a časem
const over = det => L.map((s, i) => {
  if (s.press && s.press !== 'START') return '';
  let k = i; while (s.press && k && L[k - 1].press && L[k - 1].press !== 'START') k--;
  const h = !s.press ? s.h : s.disp.fn === 'PREHEAT' ? `Předehřej na ${s.disp.T}\u00a0°C` : `${FN[s.disp.fn].label}, ${s.disp.T}\u00a0°C, ${dur(s.disp.M)}`;
  const d = det && !s.press && !s.ev ? s.d.join(' ') : '';
  return `<li><button data-s="${k}" class="${s.press || s.ev ? 'm' : ''}">${esc(h)}${d ? `<small style="display:block">${esc(d)}</small>` : ''}</button></li>`;
}).join('');
const mac = r => `asi ${r.pr}\u00a0g bílkovin, ${r.kc}\u00a0kcal`;
const recRow = r => `<button class="row" data-r="${r.id}"><b>${r.n}<small>${r.kc ? mac(r) : CHEFS[r.c].by}</small></b><span>${dur(r.min)}</span></button>`;
const ckRow = (attr, on, n, am) => `<button class="ck" role="checkbox" aria-checked="${on}" ${attr}><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg></i><span>${esc(n)}</span><em>${am}</em></button>`;
const save = () => store.set('session', open ? { S: { ...S }, step, timer, at: Date.now() } : null);

/* ---------- domů ---------- */
function preview() {
  const r = parse($('q').value);
  $('got').innerHTML = r.items.map(x => `<span>${esc(x.label || BY[x.id].n)}${x.mar ? ', naložené' : ''}</span>`).join('') +
    (r.rest.length ? `<span class="no">${r.items.length ? 'Tohle neznám' : 'V databázi není'}: ${esc(r.rest.join(', '))}.${r.items.length ? '' : ' Zkus podobné jídlo ze seznamu.'}</span>` : '');
  $('go').disabled = !r.items.length;
  drawRecent(r.items);
  if (!open) {
    if (r.items.length) { const g = plan(withAdj(r.items), r.people || S.people).groups[0]; drawPanel({ fn: g.fn, T: g.T, M: g.total, fan: FN[g.fn].fan }); }
    else drawPanel();
  }
  return r;
}
function submit() {
  const r = preview(), text = $('q').value.trim();
  if (!r.items.length) return;
  $('q').blur();
  store.set('recent', [text, ...store.get('recent', []).filter(x => x !== text)].slice(0, 5));
  start(r.items, text, r.people);
}
function start(items, text, people) {
  S = { items, text, people: people || S.people };
  step = -1; timer = null; build(); render(); openSheet(); drawRecent();
}
function drawRecent(items = []) {
  const m = items.length ? matchRec(items).slice(0, 4) : [], r = store.get('recent', []).slice(0, 3);
  // bez zadání: poslední jídla a tři recepty, které se každý den střídají
  const day = Math.floor(Date.now() / 864e5) * 3, fit = REC.filter(r => r.kc), rest = REC.filter(r => !r.kc), tips = [fit[day / 3 % fit.length], rest[day % rest.length], rest[(day + 13) % rest.length]];
  $('recent').innerHTML = m.length ? '<h2>Celé recepty k tomu</h2>' + m.map(recRow).join('') : items.length ? '' :
    `<h2>Dneska třeba</h2>${tips.map(recRow).join('')}` + (r.length ? `<h2 style="margin-top:34px">Naposledy</h2>` + r.map(x => { const p = parse(x); if (!p.items.length) return ''; const g = plan(withAdj(p.items), p.people || S.people); return `<button class="row" data-t="${esc(x)}"><b>${esc(x)}</b><span>${dur(g.minutes)}</span></button>`; }).join('') : '');
}
let tab = 'home', chef = '';
function showPanel() {
  const c = L[step], on = open ? !S.rec || !!(c && (c.press || c.disp.T || c.disp.msg)) : tab === 'home';
  $('app').classList.toggle('np', !on);
  if (!open && !raf) { y = H(); place(); }
}
function goTab(t) {
  const same = t === tab; tab = t;
  ['home', 'recipes', 'shop', 'clean'].forEach(x => $(x).hidden = x !== t);
  $('tabs').querySelectorAll('button').forEach(b => b.dataset.tab === t ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  if (same) $(t).scrollTop = 0;
  showPanel();
}
function drawRecs() {
  $('chefs').innerHTML = [['', 'Všechno'], ...Object.entries(CHEFS).map(([k, c]) => [k, c.n])].map(([k, n]) => `<button data-k="${k}" aria-pressed="${k === chef}">${n}</button>`).join('');
  $('recs').innerHTML = [6, 8, 7, 0, 1, 2, 3, 4, 5].map(i => { const g = RG[i], a = REC.filter(r => r.g === i && (!chef || r.c === chef)); return a.length ? `<h2 style="margin-top:26px">${g}</h2>${i === 6 ? '<small>Pár surovin, všechno se peče ve fritéze. Hodnoty jsou na porci.</small>' : ''}${a.map(recRow).join('')}` : ''; }).join('');
}

/* ---------- nákup ---------- */
let shop = store.get('shop', []), gone = null;
const key = x => x.a + '|' + x.n.toLowerCase() + '|' + ukey(x.u || '');
function groups() { const m = new Map(); shop.forEach(x => { const k = key(x), o = m.get(k); if (o) { o.q += x.q; o.ok = o.ok && x.ok; } else m.set(k, { ...x, k }); }); return [...m.values()]; }
function drawShop() {
  store.set('shop', shop);
  const G = groups(), left = G.filter(x => !x.ok).length, done = G.length - left;
  $('bdg').hidden = !left; $('bdg').textContent = left;
  $('list').innerHTML = !G.length ? `<p class="lead" style="margin-top:22px">Zatím tu nic není. Otevři recept a ťukni na Dát do nákupu.</p><div class="acts">${gone ? '<button class="sec" data-x="undo">Vrátit smazané</button>' : ''}<button class="sec" data-x="rec">Vybrat recept</button></div>` :
    Object.entries(AISLE).map(([a, n]) => { const l = G.filter(x => x.a === a).sort((p, q) => p.ok - q.ok); return l.length ? `<h3 class="gt">${a === 'd' ? 'Zásoby' : n}</h3>${l.map(x => ckRow(`data-k="${esc(x.k)}"`, !!x.ok, x.n, amount(x.q, x.u))).join('')}` : ''; }).join('') +
    `<div class="acts">${left ? '<button class="sec" data-x="send">Poslat seznam</button>' : ''}${done ? '<button class="sec" data-x="done">Smazat koupené</button>' : ''}<button class="sec" data-x="all">Smazat všechno</button>${gone ? '<button class="sec" data-x="undo">Vrátit smazané</button>' : ''}</div><small id="shmsg" role="status"></small>`;
}
async function shopAct(x) {
  if (x === 'rec') return goTab('recipes');
  if (x === 'undo') { shop = gone; gone = null; return drawShop(); }
  if (x === 'send') {
    const t = groups().filter(i => !i.ok).map(i => (i.n + ' ' + amount(i.q, i.u)).trim()).join('\n');
    try { if (navigator.share) await navigator.share({ text: t }); else { await navigator.clipboard.writeText(t); $('shmsg').textContent = 'Seznam je zkopírovaný, můžeš ho vložit do zprávy.'; } }
    catch (e) { if (e.name !== 'AbortError') $('shmsg').textContent = 'Tady to poslat nejde, otevři aplikaci přímo v prohlížeči.'; }
    return;
  }
  gone = shop; shop = x === 'done' ? shop.filter(i => !i.ok) : []; drawShop();
}

/* ---------- recept ---------- */
function openRec(id) {
  const r = RBY[id];
  S = { items: [], text: '', people: S.people, rec: id, serv: r.fix || r.serv > 4 ? r.serv : S.people, off: ings(r, 1).map(i => i.a === 'd' ? 1 : 0) };
  step = -1; timer = null; build(); render(); openSheet();
}
function renderRec() {
  const r = RBY[S.rec], c = CHEFS[r.c], I = ings(r, S.serv), T = Math.max(...r.st.map(s => s.T)), lo = Math.min(...r.st.map(s => s.T));
  const block = a => { const l = I.map((x, i) => [x, i]).filter(([x]) => a.includes(x.a)); return l.map(([x, i]) => ckRow(`data-o="${i}"`, !S.off[i], x.n, amount(x.q, x.u))).join(''); };
  $('body').innerHTML = `<div class="in"><h1>${r.n}</h1><p class="lead">${r.url ? `${cap(c.by)}, upraveno pro fritézu` : cap(c.by)}${r.kc ? `<br>Na porci ${mac(r)}` : ''}</p>
    <div class="key"><div><b>${dur(r.min)}</b><small>celkem</small></div><div><b>${dur(r.st.reduce((s, x) => s + x.m, 0))}</b><small>ve fritéze</small></div><div><b>${lo === T ? T : lo + '–' + T} °C</b><small>teplota</small></div></div>
    <div class="pair"><span>${r.fix ? 'Počet porcí' : 'Pro kolik porcí'}</span>${r.fix ? `<b>${r.serv}</b>` : '<div class="stp" id="ppl"></div>'}</div>
    <h2 style="margin-top:30px">Co koupit</h2><small>Zaškrtnuté se přidá do nákupu. Co máš, odškrtni.</small>
    <div>${block('mzlo')}</div>
    <h3 class="gt">${AISLE.d}</h3><div>${block('d')}</div>
    <h2 style="margin-top:30px">Postup</h2>
    <ol>${over(1)}</ol>
    <div class="src"><small>${c.note}</small>${r.note ? `<small>${r.note}</small>` : ''}${r.url ? `<small><a href="${r.url}" target="_blank" rel="noopener">Původní recept</a></small>` : ''}</div></div>`;
  if ($('ppl')) stepper('ppl', S.serv, 1, 6, 1, '', v => { S.serv = v; S.added = 0; const t = $('body').scrollTop; build(); render(); $('body').scrollTop = t; });
  $('foot').innerHTML = `<button class="sec" id="buy">${S.added ? 'Otevřít nákup' : 'Dát do nákupu'}</button><button class="go" id="nx">Začít vařit</button>`;
}
function buy() {
  if (S.added) { closeSheet(); goTab('shop'); return; }
  shop = shop.filter(x => x.r !== S.rec).concat(ings(RBY[S.rec], S.serv).filter((x, i) => !S.off[i]).map(x => ({ ...x, r: S.rec })));
  gone = null; S.added = 1; drawShop(); const t = $('body').scrollTop; render(); $('body').scrollTop = t;
}
function drawCats() {
  $('cats').innerHTML = CATS.map((c, i) => `<button data-c="${i}" aria-pressed="${i === cat}">${c}</button>`).join('');
  $('cat').innerHTML = DB.filter(d => d.cat === cat).map(d => `<button class="row" data-id="${d.id}"><b>${d.n}</b><span>${d.C} °C, ${d.lo === d.hi ? dur(d.lo) : d.hi > 120 ? `${d.lo / 60}–${d.hi / 60} h` : `${d.lo}–${d.hi} min`}</span></button>`).join('');
}

/* ---------- postup ---------- */
function render() {
  const cur = L[step];
  $('cnt').textContent = cur ? `${step + 1} z ${L.length}` : '';
  if (!cur && S.rec) renderRec();
  else if (!cur) {
    const g0 = P.groups[0];
    drawPanel({ fn: g0.fn, T: g0.T, M: g0.total, fan: FN[g0.fn].fan });
    const opts = S.items.map((it, i) => {
      const d = it.d || BY[it.id], vs = d.fam && !it.label ? DB.filter(x => x.fam === d.fam) : [];
      return (vs.length > 1 ? `<div class="opt"><h3 class="gt" style="margin:0">${d.n}</h3><div class="chips">${vs.map(v => `<button data-i="${i}" data-v="${v.id}" aria-pressed="${v.id === d.id}">${v.v}</button>`).join('')}</div></div>` : '') +
        (d.meat ? `<button class="sw" role="switch" data-m="${i}" aria-checked="${!!it.mar}"><span>${d.n}: naložené v marinádě</span><i></i></button>` : '');
    }).join('');
    const full = S.items[0].d ? [] : matchRec(S.items).slice(0, 2);
    $('body').innerHTML = `<div class="in"><h1>${esc(names(S.items))}</h1>
      ${P.groups.map((g, i) => `${P.groups.length > 1 ? `<h3 class="gt">${i ? 'Potom' : 'Nejdřív'} ${esc(list(g.items.map(x => x.d.a)))}</h3>` : ''}<div class="key"><div><b>${FN[g.fn].label}</b><small>program</small></div><div><b>${g.T} °C</b><small>teplota</small></div><div><b>${dur(g.total)}</b><small>${g.batches > 1 ? g.batches + '× po sobě' : 'pečení'}</small></div></div>`).join('')}
      ${P.groups.length > 1 ? '<small>Každé chce něco jiného, proto jdou po sobě.</small>' : ''}
      ${S.items[0].d ? '' : `<div class="pair"><span>Pro kolik lidí</span><div class="stp" id="ppl"></div></div>`}
      ${opts}
      ${full.length ? `<h2 style="margin-top:30px">Celé recepty k tomu</h2>${full.map(recRow).join('')}` : ''}
      <h2 style="margin-top:30px">Postup</h2>
      <ol>${over()}</ol>
      <div class="src">${[...new Set(P.groups.flatMap(g => g.items.map(x => x.d.src)))].map(k => `<small>${SRC[k]}</small>`).join('')}${P.groups.some(g => g.items.length > 1) ? '<small>Společnou teplotu a časy pro víc jídel najednou dopočítala aplikace.</small>' : ''}</div></div>`;
    if ($('ppl')) stepper('ppl', S.people, 1, 6, 1, '', v => { S.people = v; store.set('people', v); const y = $('body').scrollTop; build(); render(); $('body').scrollTop = y; });
    $('foot').innerHTML = `<button class="go" id="nx">Začít vařit</button>`;
  } else {
    drawPanel(cur.disp, cur.press);
    const nx = L[step + 1];
    $('body').innerHTML = `<div class="in"><p class="now" aria-live="polite">${esc(cur.h)}</p><div class="why">${cur.d.map(x => `<p>${esc(x)}</p>`).join('')}</div>
      ${cur.wait ? '<div id="clock"></div>' : ''}
      ${cur.end && !S.rec && !S.items[0].d ? `<div class="opt"><h3 class="gt">Jak to dopadlo?</h3><div class="chips"><button data-f="1.1">Chtělo to déle</button><button data-f="1">Akorát</button><button data-f="0.92">Bylo to moc</button></div><small id="fb"></small></div>` : ''}
      ${cur.end ? '<p style="margin-top:22px"><button class="plain" data-w>Jak potom umýt koš</button></p>' : ''}
      ${nx ? `<p class="nxt">Potom: ${esc(nx.h)}</p>` : ''}</div>`;
    $('foot').innerHTML = `<button class="back" id="bk" aria-label="Zpět">‹</button><button class="go" id="nx">${cur.end ? 'Hotovo' : cur.press ? 'Mám naťukáno' : 'Další'}</button>`;
    tick();
  }
  showPanel(); save();
}
function go(n) {
  step = Math.max(-1, Math.min(L.length - 1, n));
  if (timer && timer.step !== step) timer = null;
  awake(step >= 0);
  render(); $('body').scrollTop = 0;
}
function next() {
  if (step >= 0 && L[step].end) { step = -1; timer = null; awake(false); closeSheet(); return; }
  // u startu jeden ťuk spustí odpočet, další pokračuje
  if (step >= 0 && L[step].wait && !timer) { beep(0); timer = { step, end: Date.now() + L[step].wait * 6e4 }; tick(); save(); return; }
  go(step + 1);
}

/* ---------- odpočet ---------- */
let ac;
function beep(v = .25) {
  try {
    ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
    if (!v) return;
    [0, .25, .5, 1.1, 1.35, 1.6].forEach(t => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 988; g.gain.setValueAtTime(v, ac.currentTime + t); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + t + .2); o.connect(g).connect(ac.destination); o.start(ac.currentTime + t); o.stop(ac.currentTime + t + .22); });
    if (navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.([200, 100, 200, 100, 400]);
  } catch {}
}
function tick() {
  const c = $('clock'), cur = L[step];
  if (!c || !cur || !cur.wait) return;
  const on = timer && timer.step === step, s = on ? Math.max(0, Math.ceil((timer.end - Date.now()) / 1000)) : cur.wait * 60;
  const done = on && !s;
  c.className = done ? 'done' : '';
  const tx = s >= 7200 ? dur(Math.ceil(s / 60)) : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  c.innerHTML = `<small>${done ? 'Teď' : on ? 'Nech aplikaci otevřenou, pípne' : cur.press ? 'Po startu fritézy spusť i odpočet' : 'Až zasuneš koš, spusť odpočet'}</small><b>${done ? cur.waitFor : tx}</b>`;
  $('nx').textContent = !on ? 'Spustit odpočet' : 'Další';
  if (on && !done && cur.disp.T) drawPanel({ ...cur.disp, M: Math.max(1, cur.disp.M - Math.floor((cur.wait * 60 - s) / 60)) });
  if (done && !timer.rang) { timer.rang = 1; beep(); save(); }
}
setInterval(tick, 500);
async function awake(on) {
  try { if (on && !wake) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => wake = null); } else if (!on && wake) { wake.release(); wake = null; } } catch {}
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && open && step >= 0) { awake(true); tick(); } });

/* ---------- vysouvací list: pružina, kterou jde chytit v pohybu ---------- */
const sheet = $('sheet');
let open = false, y = 1e4, v = 0, raf = 0;
const H = () => $('stage').clientHeight;
const place = () => { sheet.style.transform = `translateY(${Math.max(0, y)}px)`; sheet.style.visibility = y >= H() - 1 ? 'hidden' : 'visible'; };
function spring(to, damp = 1, resp = .36) {
  cancelAnimationFrame(raf);
  if (calm.matches || document.hidden) { y = to; v = 0; raf = 0; place(); return; }
  const w = 2 * Math.PI / resp; let t0 = performance.now();
  const f = t => {
    const dt = Math.max(0, Math.min(.5, (t - t0) / 1000)), n = Math.ceil(dt / .004) || 1, h = dt / n; t0 = t;
    for (let i = 0; i < n; i++) { v += (-w * w * (y - to) - 2 * damp * w * v) * h; y += v * h; }
    if (Math.abs(y - to) < .4 && Math.abs(v) < 8) { y = to; v = 0; raf = 0; place(); return; }
    place(); raf = requestAnimationFrame(f);
  };
  raf = requestAnimationFrame(f);
}
function openSheet() { if (!open) { y = Math.min(y, H()); try { if (!history.state?.s) history.pushState({ s: 1 }, ''); } catch {} } open = true; sheet.inert = false; $('pages').inert = true; showPanel(); spring(0); $('body').scrollTop = 0; save(); }
function closeSheet(pop) { open = false; sheet.inert = true; $('pages').inert = false; preview(); $('app').classList.toggle('np', tab !== 'home'); spring(H()); awake(false); save(); try { if (pop !== true && history.state?.s) history.back(); } catch {} }
addEventListener('popstate', () => { if (open) closeSheet(true); }); // tlačítko Zpět na telefonu zavře postup, ne aplikaci
const grab = $('grab'); let drag = null;
grab.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; cancelAnimationFrame(raf); grab.setPointerCapture(e.pointerId); drag = { o: e.clientY - y, h: [[e.timeStamp, e.clientY]] }; });
grab.addEventListener('pointermove', e => { if (!drag) return; const n = e.clientY - drag.o; y = Math.max(0, n); drag.h.push([e.timeStamp, e.clientY]); if (drag.h.length > 5) drag.h.shift(); place(); });
const drop = () => { if (!drag) return; const a = drag.h[0], b = drag.h[drag.h.length - 1]; v = b[0] > a[0] ? (b[1] - a[1]) / (b[0] - a[0]) * 1000 : 0; drag = null; const end = y + v / 1000 * .99 / .01; end > H() / 2 ? closeSheet() : spring(0, .82, .34); };
grab.addEventListener('pointerup', drop); grab.addEventListener('pointercancel', drop);
addEventListener('resize', () => { if (!open) { y = H(); place(); } });

/* ---------- ovládání ---------- */
function stepper(id, val, lo, hi, by, unit, cb) {
  const el = $(id);
  const draw = () => { el.innerHTML = `<button aria-label="Méně">−</button><output>${val}${unit}</output><button aria-label="Více">+</button>`; };
  draw();
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; const n = val + (b === el.lastElementChild ? by : -by); if (n < lo || n > hi) return; val = n; draw(); cb(val); };
}
$('q').addEventListener('input', () => { preview(); store.set('draft', $('q').value); });
$('q').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); } });
$('go').addEventListener('click', submit);
$('close').addEventListener('click', () => closeSheet());
addEventListener('keydown', e => { if (e.key === 'Escape' && open) closeSheet(); });
$('recent').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) { $('q').value = b.dataset.t; store.set('draft', b.dataset.t); submit(); } });
$('cats').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) { cat = +b.dataset.c; const x = $('cats').scrollLeft; drawCats(); $('cats').scrollLeft = x; } });
$('cat').addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) start([{ id: b.dataset.id }], BY[b.dataset.id].n); });
$('panel').addEventListener('click', e => { if (e.target.closest('.tap')) next(); });
$('foot').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; b.id === 'bk' ? go(step - 1) : b.id === 'buy' ? buy() : next(); });
$('body').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const D = b.dataset, keep = () => { const t = $('body').scrollTop, x = [...$('body').querySelectorAll('.chips')].map(c => c.scrollLeft); build(); render(); $('body').scrollTop = t; $('body').querySelectorAll('.chips').forEach((c, i) => c.scrollLeft = x[i] || 0); };
  if (D.r) openRec(D.r);
  else if ('w' in D) { step = -1; timer = null; closeSheet(); goTab('clean'); }
  else if (D.o) { S.off[D.o] = S.off[D.o] ? 0 : 1; b.setAttribute('aria-checked', !S.off[D.o]); S.added = 0; $('buy').textContent = 'Dát do nákupu'; save(); }
  else if (D.s) go(+D.s);
  else if (D.v) { const it = S.items[D.i]; S.items[D.i] = { id: D.v, ...(BY[D.v].meat && it.mar ? { mar: it.mar, sweet: it.sweet } : {}) }; keep(); }
  else if (D.m) { const it = S.items[D.m]; it.mar = !it.mar; it.sweet = it.mar; keep(); }
  else if (D.f) {
    const f = +D.f;
    if (f !== 1) { S.items.forEach(x => adj[x.id] = clamp((adj[x.id] || 1) * f, .75, 1.4)); store.set('adj', adj); }
    b.parentElement.querySelectorAll('button').forEach(o => { o.disabled = true; o.setAttribute('aria-pressed', o === b); });
    $('fb').textContent = f === 1 ? 'Příště to bude stejně.' : f > 1 ? 'Příště nastavím delší čas.' : 'Příště nastavím kratší čas.';
  }
});
$('tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) goTab(b.dataset.tab); });
$('pages').addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (b) openRec(b.dataset.r); });
$('chefs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { chef = b.dataset.k; const x = $('chefs').scrollLeft; drawRecs(); $('chefs').scrollLeft = x; } });
$('seg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const t = b.dataset.g === 't'; $('gt').hidden = !t; $('gr').hidden = t; $('seg').querySelectorAll('button').forEach(o => o.setAttribute('aria-pressed', o === b)); });
$('list').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.x) shopAct(b.dataset.x); else { const on = b.getAttribute('aria-checked') !== 'true'; shop.forEach(x => { if (key(x) === b.dataset.k) x.ok = on; }); drawShop(); } });
$('addf').addEventListener('submit', e => { e.preventDefault(); const n = $('addi').value.trim(); if (!n) return; shop.push({ a: 'o', n, q: 0, u: '', r: '' }); $('addi').value = ''; gone = null; drawShop(); });
let ov = { C: 180, M: 30 };
stepper('ovC', ov.C, 100, 250, 5, ' °C', v => ov.C = v);
stepper('ovM', ov.M, 5, 75, 5, ' min', v => ov.M = v);
$('ovGo').addEventListener('click', () => {
  const C = r5(clamp(ov.C - 20, 125, 230)), M = Math.max(3, Math.round(ov.M * .8));
  start([{ id: 'trouba', d: { id: 'trouba', fam: '', n: 'Recept z trouby', a: 'jídlo', fn: C <= 205 ? 'BAKE' : 'AIRFRY', C, lo: M, hi: M, turn: '', safe: 0, u: 6, src: 'X', solo: 1, prep: `Z trouby ${ov.C} °C a ${ov.M} min. Maso vždycky zkontroluj uvnitř.` } }], '');
});

/* ---------- instalace a běh bez internetu ---------- */
let bip;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); bip = e; $('instGo').hidden = false; });
$('instGo').addEventListener('click', () => bip?.prompt());
if (matchMedia('(display-mode: standalone)').matches || navigator.standalone || self !== top) $('inst').hidden = true;
if ('serviceWorker' in navigator && self === top && /^https?:/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});

$('q').value = store.get('draft', '');
y = H(); place(); drawCats(); drawRecs(); drawShop(); preview();
const ses = store.get('session', null); // rozvařený postup se po návratu otevře tam, kde skončil
if (ses && Date.now() - ses.at < 4 * 36e5) { S = ses.S; step = ses.step; timer = ses.timer; build(); render(); y = 0; openSheet(); place(); }
else showPanel();
}
