(() => {
const APP = document.body.dataset.app;             // individuel | team | prof | demo (les trois réunies)
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const PF = [['but', 'But'], ['roles', 'Rôles'], ['mat', 'Matériel'], ['place', 'Mise en place'], ['cons', 'Consignes'], ['stop', 'Validation et arrêt'], ['rem', 'Remarque'], ['src', 'Source']];
const AGES = ['Moins de 18 ans', '18-29 ans', '30-39 ans', '40-49 ans', '50-59 ans', '60 ans et plus'];
const MIN_REF = 10;                                // pas de repères par sexe sous ce nombre de résultats
const MIN_STATS = 5;                               // pas de comparaison de groupe sous ce nombre de résultats
const code22 = () => { const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'; let o = ''; while (o.length < 22) for (const x of crypto.getRandomValues(new Uint8Array(32))) if (x < 228 && o.length < 22) o += abc[x % 57]; return o; };
const ls = { get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }, set(k, v) { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) {} } };
const T = (n, u, dec, low, tr, rank) => ({ n, u, dec, low, tr, rank, mat: '', place: '', cons: '', stop: '', src: '' });
const TESTS = {
  nav: T('Test navette', 'paliers', 0, false, 1, 1), saut: T('Saut en longueur', 'cm', 0, false, 2, 2), grip: T('Handgrip', 'kg', 1, false, 2, 3),
  smbt: T('Lancer de médecine-ball assis (SMBT)', 'm', 1, false, 2, 4), v30: T('Sprint 30 mètres', 's', 2, true, 2, 5), terrain: T('Sprint 3/4 de terrain', 's', 2, true, 2, 6),
  sit: T('Sit and reach', 'cm', 1, false, 2, 7), fla: T('Équilibre flamant sur poutre', 'pertes', 0, true, 1, 8)
};
// Les six qualités du bilan individuel, dans l'ordre du modèle, et le test qui les mesure
const DOMS = ['Endurance', 'Force Inf', 'Force Sup', 'Vitesse', 'Souplesse', 'Équilibre'];
for (const [id, dom, short] of [['nav', 0, 'Navette'], ['saut', 1, 'Saut'], ['grip', 2, 'Handgrip'], ['v30', 3, 'Sprint 30'], ['sit', 4, 'Sit and reach'], ['fla', 5, 'Flamant']]) Object.assign(TESTS[id], { dom: DOMS[dom], short, lv: window.CP_LEVELS?.[id] || null });
for (const [id, f] of Object.entries(window.CP_FICHES || {})) Object.assign(TESTS[id], f, { src: 'Fiche de poste, UFR STAPS Reims' });
const DEMO = { me: 'DemoParticipant1', team: 'DemoTeamA' };

// Données fictives de la démonstration
function seed() {
  const m = {}, R = window.CP_REF.t, mine = { nav: 11, saut: 232, grip: 50.5, v30: 4.28, sit: 7, fla: 4 };
  m['refs/base'] = window.CP_REF;
  for (const [id, t] of Object.entries(TESTS)) m['tests/' + id] = t;
  m['groups/g1'] = { name: 'Groupe 1', pub: 'demoStats', at: 1 };
  const codes = [];
  [3, 7, 1, 5, 8, 2, 6, 4].forEach((k, i) => {
    const c = 'DemoParticipant' + (i + 1); codes.push(c);
    m['profiles/' + c] = { num: i + 1, group: 'g1', pub: 'demoStats', age: AGES[1], sex: i % 2 ? 'F' : 'H', consent: i !== 5, active: true };
    Object.keys(TESTS).forEach((t, j) => { if (i ? i > 5 && j > 4 : !(t in mine)) return;
      const v = i ? +R[t][i % 2 ? 'F' : 'H'].q[(k * (j + 2)) % 19].toFixed(TESTS[t].dec) : mine[t], at = Date.now() - 36e5;
      m[`profiles/${c}/results/${t}-1`] = { test: t, v, ok: !(i === 2 && j === 1), at, by: 'team' }; });
  });
  m['teams/a'] = { name: 'Team A', group: 'g1', members: codes.slice(0, 4), key: DEMO.team };
  m['teamAccess/' + DEMO.team] = { name: 'Team A', members: codes.slice(0, 4) };
  return m;
}

// Démonstration déjà ouverte avec une version précédente : ajoute les fiches sans toucher aux textes saisis
function upgrade(m) {
  const n = m['meta/v']?.n || 0; if (n === 5) return;
  // Barème exact : remplace les seuils déduits, garde ceux saisis à la main
  for (const [id, lv] of Object.entries(window.CP_LEVELS || {})) { const t = m['tests/' + id]; if (t) t.lv = Object.fromEntries(['F', 'H'].map(s => [s, lv[s].map((h, i) => { const o = t.lv?.[s]?.[i]; return o?.s != null && !['nav', 'fla'].includes(id) ? { s: o.s } : h; })])); }
  if (n < 4) for (const [id, f] of Object.entries(TESTS)) { const t = m['tests/' + id]; if (!t) continue; for (const k of ['u', 'tr', 'mode', 'imgs']) if (f[k] != null) t[k] = f[k]; for (const [k] of PF) if (!t[k] && f[k]) t[k] = f[k]; }
  m['meta/v'] = { n: 5 };
}

let db, note = '', draft = {}, el = 0, t0 = 0, tick = 0, busy = false;
let tests = [], cur = APP === 'demo' ? 'smbt' : '', me = null, stats = null, ref = null, cmp = 'base', team = null, mates = [], itab = 'tests';
let P = { tab: 'resultats', gid: ls.get('cp-group'), groups: [], teams: [], people: [], old: [], archives: [], ed: '', qr: null };
const say = m => { note = m; const e = $('.msg'); if (e) e.textContent = m; };
const errTxt = e => /permission/i.test(e?.code || e?.message) ? 'Accès refusé : le QR a peut-être été renouvelé.' : /unavailable|offline/i.test(e?.code || e?.message) ? 'Pas de réseau : réessayez une fois connecté.' : 'Erreur : ' + (e?.code || e?.message || e);
const test = id => tests.find(t => t.id === id) || tests[0];
const fmt = (v, t) => v.toLocaleString('fr-FR', { minimumFractionDigits: t.dec, maximumFractionDigits: Math.max(t.dec, 2) });
const unit = (t, v) => Math.abs(v) < 2 ? t.u.replace(/^(palier|perte)s$/, '$1') : t.u;
const num = s => { const x = String(s).trim().replace(',', '.').replace('−', '-'); return x === '' || !isFinite(x) ? null : +x; };
const last = (p, id) => p.res.filter(r => r.test === id).sort((a, b) => b.at - a.at)[0];
const recent = (p, id) => { const r = last(p, id); return r && Date.now() - r.at < 432e5 ? r : null; };   // passage en cours (moins de 12 h)
const secs = () => (el + (t0 ? performance.now() - t0 : 0)) / 1000;
const clock = () => { const d = Math.floor(secs() * 10); return Math.floor(d / 600) + ':' + String(Math.floor(d / 10) % 60).padStart(2, '0') + ',' + d % 10; };
const stop = () => { if (t0) { el += performance.now() - t0; t0 = 0; } clearInterval(tick); };
const clear = () => { stop(); el = 0; draft = {}; note = ''; };
const opt = (a, v) => a.map(x => { const [k, l] = Array.isArray(x) ? x : [x, x || 'Non précisé']; return `<option value="${esc(k)}" ${k === v ? 'selected' : ''}>${esc(l)}</option>`; }).join('');

// ---- chargement ----
const loadTests = async () => { tests = (await db.list('tests')).sort((a, b) => a.rank - b.rank); if (!tests.some(t => t.id === cur)) cur = tests[0]?.id || ''; };
const loadPerson = async c => { const p = await db.get('profiles/' + c); if (!p || !p.active) return null; p.code = c; p.res = await db.list(`profiles/${c}/results`); return p; };
async function loadMe(c) { me = await loadPerson(c); [stats, ref] = me ? await Promise.all([db.get('stats/' + me.pub).catch(() => null), db.get('refs/base').catch(() => null)]) : [null, null]; if (me && !me.sex) itab = 'profil'; }
async function loadTeam(k) { team = await db.get('teamAccess/' + k); mates = team ? (await Promise.all(team.members.map(c => loadPerson(c).catch(() => null)))).filter(Boolean).sort((a, b) => a.num - b.num) : []; }
async function loadProf() {
  const [g, tm, pr, rs, ar] = await Promise.all([db.list('groups'), db.list('teams'), db.list('profiles'), db.all('results'), db.list('archives')]);
  P.archives = ar;
  P.groups = g.sort((a, b) => a.at - b.at); P.teams = tm;
  const all = pr.map(p => ({ ...p, code: p.id, res: rs.filter(r => r.path.split('/')[1] === p.id) })).sort((a, b) => a.num - b.num);
  P.people = all.filter(p => p.active); P.old = all.filter(p => !p.active);   // anciens titulaires d'un numéro : restent dans la base anonyme
  if (!P.groups.some(x => x.id === P.gid)) P.gid = P.groups[0]?.id || '';
  await publish(); await publishRef();
}
const inGroup = () => P.people.filter(p => p.group === P.gid);
const values = (people, id) => people.filter(p => p.consent).map(p => last(p, id)).filter(r => r?.ok).map(r => r.v);
// Publie les valeurs du groupe, triées et sans code, pour les comparaisons de l'appli Individuel
async function publish() {
  for (const g of P.groups) {
    const v = {}, ppl = P.people.filter(p => p.group === g.id);
    for (const t of tests) { const a = values(ppl, t.id).sort((x, y) => x - y); if (a.length >= MIN_STATS) v[t.id] = a; }
    const sig = JSON.stringify([v, g.name]); if (g.sig !== sig) { g.sig = sig; await db.set('stats/' + g.pub, { v, name: g.name }); }
  }
}
// Base anonyme : résultats importés et résultats des participants ayant donné leur accord, sous la forme { t: test, s: sexe, a: âge, v: valeur }
const baseRows = () => [...P.archives.flatMap(a => a.rows.map(x => { const [t, s, g, v] = x.split('|'); return { t, s, a: g, v: +v }; })),
  ...[...P.people, ...P.old].filter(p => p.consent).flatMap(p => tests.map(t => last(p, t.id)).filter(r => r?.ok).map(r => ({ t: r.test, s: p.sex, a: p.age, v: r.v })))];
const quant = (a, p) => { const i = (a.length - 1) * p, j = Math.floor(i); return +(a[j] + (a[Math.min(j + 1, a.length - 1)] - a[j]) * (i - j)).toFixed(2); };
// Repères publiés pour les bilans : des centiles par test et par sexe, jamais de valeurs individuelles
async function publishRef() {
  if (!P.archives.length) return;
  const rows = baseRows(), t = {};
  for (const x of tests) for (const s of ['F', 'H']) { const a = rows.filter(r => r.t === x.id && r.s === s).map(r => r.v).sort((p, q) => p - q); if (a.length >= MIN_REF) (t[x.id] ??= {})[s] = { n: a.length, q: Array.from({ length: 19 }, (_, i) => quant(a, (i + 1) / 20)) }; }
  await db.set('refs/base', { label: 'Base anonyme', t });
}
const syncTeam = t => db.set('teamAccess/' + t.key, { name: t.name, members: t.members });
const addResult = async (p, t, v, ok, by, tries) => { const d = { test: t.id, v, ok, at: Date.now(), by, ...(tries ? { tries } : {}) }, id = `${t.id}-${d.at}`; await db.set(`profiles/${p.code}/results/${id}`, d); p.res.push({ ...d, id }); };
const delResult = async (p, r) => { await db.del(`profiles/${p.code}/results/${r.id}`); p.res = p.res.filter(x => x !== r); };

// ---- QR codes ----
const embedded = self !== top;
const base = () => (ls.get('cp-url') || (embedded || location.protocol === 'file:' ? '' : location.href.split(/[?#]/)[0])).replace(/[^/]*$/, '');
const link = (kind, c) => base() ? `${base()}${kind === 'team' ? 'team.html#t=' : 'individuel.html#c='}${c}` : '';
const svg = txt => { const q = qrcode(0, 'M'); q.addData(txt); q.make(); return q.createSvgTag(5, 8); };
const card = (title, sub, kind, c, screen) => { const l = link(kind, c); return `<div class="qr"><b>${esc(title)}</b><br>${esc(sub)}${l ? svg(l) : '<p>Le QR code apparaîtra quand l\'adresse de l\'appli sera renseignée dans Paramètres.</p>'}${screen ? `<code>Code : ${esc(c)}</code>` : 'Scannez pour ouvrir votre appli'}</div>`; };

// ---- blocs communs ----
const rich = x => esc(x).split('\n').reduce((o, l) => { if (/^\s*[•-] /.test(l)) (Array.isArray(o.at(-1)) ? o.at(-1) : (o.push([]), o.at(-1))).push(l.replace(/^\s*[•-] /, '')); else if (l.trim()) o.push(l); return o; }, []).map(x => Array.isArray(x) ? `<ul>${x.map(l => `<li>${l}</li>`).join('')}</ul>` : `<p>${x}</p>`).join('');
const proto = t => PF.some(([k]) => t[k]) ? `${t.but ? `<p class="but">${esc(t.but)}</p>` : ''}<dl>${PF.filter(([k]) => t[k] && k !== 'but' && k !== 'src').sort((a, b) => (b[0] === 'cons') - (a[0] === 'cons')).map(([k, l]) => `<dt>${l}</dt><dd>${rich(t[k])}</dd>`).join('')}</dl>${(t.imgs || []).length ? `<div class="figs">${t.imgs.filter(({ u }) => /^fiches\/[\w-]+\.png$/.test(u)).map(({ u, a }) => `<figure><img src="${u}" alt="${esc(a)}" loading="lazy"><figcaption>${esc(a)}</figcaption></figure>`).join('')}</div>` : ''}`
  : `<div class="slot"><b>Fiche à compléter</b><br>Les consignes de ce test s'afficheront ici avant chaque passage.</div>`;
const LIMIT = 60;                                  // flamant : une minute d'équilibre cumulée
const chrono = (t, use) => t.mode !== 'loss' && t.u !== 's' ? '' : `<div class="clock"><span class="big" id="clk">${clock()}</span><button class="p" data-a="go" ${t.mode === 'loss' && el >= LIMIT * 1000 ? 'disabled' : ''}>${t0 ? 'Arrêter' : el ? 'Reprendre' : 'Démarrer'}</button><button data-a="zero">Remettre à zéro</button>${use && t.u === 's' ? '<button data-a="use">Reporter le temps</button>' : ''}</div>
${t.mode === 'loss' ? `<div class="clock"><span class="big" id="loss">${draft.loss || 0} <small>perte${draft.loss > 1 ? 's' : ''}</small></span><button class="p" data-a="loss" ${t0 ? '' : 'disabled'}>Perte d'équilibre</button><button data-a="unloss" ${draft.loss ? '' : 'disabled'}>Retirer une perte</button></div>` : ''}`;
const HANDS = ['Main dominante 1', 'Main non dominante 1', 'Main dominante 2', 'Main non dominante 2'];
const labels = t => t.mode === 'hands' ? HANDS : t.mode === 'loss' ? ['Pertes en 1 minute'] : t.tr === 1 ? ['Résultat'] : Array.from({ length: t.tr }, (_, i) => 'Essai ' + (i + 1));
// Essais d'un résultat, à remettre dans leurs cases
const spread = (t, r) => (r.tries || (t.mode === 'hands' ? [] : [r.v])).map(x => x == null || x === '' ? '' : String(x).replace('.', ','));
// Résultat retenu à partir des essais saisis
function compute(t, raw) {
  const v = raw.map(x => (x ?? '').trim() ? num(x) : undefined), f = v.filter(x => x !== undefined);
  if (!f.length) return { empty: true, err: 'Entrez au moins un essai, en chiffres.' };
  if (f.includes(null)) return { err: 'Entrez les essais en chiffres.' };
  if ((t.id === 'nav' || t.mode === 'loss') && f.some(x => x < 0 || !Number.isInteger(x))) return { err: 'Entrez un nombre entier.' };
  if (t.mode === 'hands') { const d = [v[0], v[2]].filter(x => x !== undefined), n = [v[1], v[3]].filter(x => x !== undefined); if (!d.length || !n.length) return { err: 'Il faut au moins un essai de chaque main.' }; return { v: +((Math.max(...d) + Math.max(...n)) / 2).toFixed(2), tries: v.map(x => x ?? null) }; }
  return { v: t.low ? Math.min(...f) : Math.max(...f), tries: v.map(x => x ?? null) };
}
const msg = () => `<p class="msg" role="status">${esc(note)}</p>`;
function strip(t, vs, m) {                         // m : undefined = vue Prof, null = pas de résultat
  const mine = m !== undefined, all = m ? [...vs, m.v] : vs, u = esc(t.u);
  const prev = m && me.res.filter(r => r.test === t.id && r.at < m.at).sort((a, b) => b.at - a.at)[0];
  const info = !mine ? `${vs.length} résultat${vs.length > 1 ? 's' : ''} retenu${vs.length > 1 ? 's' : ''}` : !m ? 'Test à passer' : (m.ok ? 'Protocole respecté' : '<span class="off">Hors protocole</span>') + (prev ? `<br>Précédent : ${fmt(prev.v, t)} ${u}` : '');
  if (!all.length) return `<div class="strip"><div><b>${esc(t.n)}</b><small>${info}</small></div><small>Pas encore de comparaison</small><div class="big">–</div></div>`;
  const a = Math.min(...all), b = Math.max(...all), x = v => { const p = b === a ? 50 : (v - a) / (b - a) * 100; return t.low ? 100 - p : p; };
  const s = [...vs].sort((p, q) => p - q), md = s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : null, L = t.low ? [b, a] : [a, b];
  return `<div class="strip"><div><b>${esc(t.n)}</b><small>${info}</small></div>
  <div><div class="ln">${vs.map(v => `<i style="left:${x(v)}%"></i>`).join('')}${m ? `<i class="me" style="left:${x(m.v)}%"></i>` : ''}</div><div class="ends"><span>${fmt(L[0], t)} ${u}</span><span>${fmt(L[1], t)} ${u}</span></div></div>
  <div class="big">${mine ? (m ? fmt(m.v, t) + ' ' + u : '–') : md === null ? '–' : fmt(md, t) + ' ' + u + '<small style="font:14px Barlow">médiane</small>'}</div></div>`;
}

// Position dans la base, pour le même sexe : bande = moitié centrale, trait = médiane
function band(t, m) {
  const d = ref?.t?.[t.id]?.[me.sex], u = esc(t.u), who = me.sex === 'F' ? 'femmes' : 'hommes';
  if (!d) return strip(t, [], m).replace('Pas encore de comparaison', 'Pas encore de repères pour ce test');
  const lo = d.q[0], hi = d.q[18], x = v => { const p = Math.max(0, Math.min(100, hi === lo ? 50 : (v - lo) / (hi - lo) * 100)); return t.low ? 100 - p : p; };
  const a = x(d.q[4]), b = x(d.q[14]), beat = m && d.q.filter(q => t.low ? q > m.v : q < m.v).length * 5, L = t.low ? [hi, lo] : [lo, hi];
  const info = !m ? 'Test à passer' : !m.ok ? '<span class="off">Hors protocole</span>' : beat ? `Mieux qu'environ ${beat} % des ${who}` : `Parmi les 5 % de ${who} les plus en difficulté`;
  const l = m?.ok && !t.dom && level(t, me.sex, m.v), niv = l && l[0] === l[1] ? `<br>Niveau ${l[0]} sur 5` : '';   // test hors bilan : niveau dès que ses seuils sont saisis
  return `<div class="strip"><div><b>${esc(t.n)}</b><small>${info}${niv}</small></div>
  <div><div class="ln"><u style="left:${Math.min(a, b)}%;width:${Math.abs(b - a)}%"></u><s style="left:${x(d.q[9])}%"></s>${m ? `<i class="me" style="left:${x(m.v)}%"></i>` : ''}</div><div class="ends"><span>${fmt(L[0], t)} ${u}</span><span>médiane ${fmt(d.q[9], t)} · ${d.n} résultats</span><span>${fmt(L[1], t)} ${u}</span></div></div>
  <div class="big">${m ? fmt(m.v, t) + ' ' + u : '–'}</div></div>`;
}

// ---- bilan individuel (modèle UFR STAPS Reims) ----
// Niveau de 1 à 5 : [plus bas possible, plus haut possible]. Les deux diffèrent quand le seuil exact n'est pas encore renseigné.
function level(t, sex, v) {
  const L = t.lv?.[sex]; if (!L) return null; v = Math.round(v * 100) / 100;
  const up = (a, b) => t.low ? a <= b : a >= b; let min = 1, max = 5;
  L.forEach((h, i) => {
    const yes = h.s != null ? up(v, h.s) : h.hi != null && up(v, h.hi), no = h.s != null ? !yes : !yes && h.lo != null && up(h.lo, v);
    if (yes) min = Math.max(min, i + 2); if (no) max = Math.min(max, i + 1);
  });
  return [min, Math.max(min, max)];
}
// Profil, règle du fichier Recherche L3 : au moins 3 niveaux 4 ou 5, sinon au moins 3 niveaux 1 ou 2, sinon intermédiaire.
const PROFILS = ['Majorité de 1 et de 2', 'Majorité de 3 et de 4', 'Majorité de 4 et de 5'];
const profil = L => L.filter(x => x > 3).length >= 3 ? 2 : L.filter(x => x < 3).length >= 3 ? 0 : 1;
function sheet(p, group) {
  const C = DOMS.map(d => { const t = tests.find(x => x.dom === d), m = t && last(p, t.id); return { d, t, m, l: m && m.ok && p.sex ? level(t, p.sex, m.v) : null }; });
  const all = C.every(c => c.l), lo = all && profil(C.map(c => c.l[0])), pr = all && lo === profil(C.map(c => c.l[1])) ? lo : -1;
  const pt = (i, k) => { const a = Math.PI / 3 * i - Math.PI / 2; return [(200 + Math.cos(a) * k * 27).toFixed(1), (172 + Math.sin(a) * k * 27).toFixed(1)]; };
  const ring = k => DOMS.map((_, i) => pt(i, k).join()).join(' '), on = C.map((c, i) => c.l && pt(i, c.l[0])), lab = [[200, 24, 'middle'], [326, 98, 'start'], [326, 256, 'start'], [200, 330, 'middle'], [74, 256, 'end'], [74, 98, 'end']];
  const txt = l => l[0] === l[1] ? l[0] : l[1] - l[0] === 1 ? `${l[0]} ou ${l[1]}` : `${l[0]} à ${l[1]}`;
  const why = !p.sex ? 'Précisez le sexe pour obtenir les niveaux.' : C.some(c => c.m && !c.m.ok) ? 'Un résultat hors protocole ne reçoit pas de niveau.' : C.some(c => !c.m) ? 'Le profil de forme apparaît quand les six tests sont passés.' : C.some(c => c.l && c.l[0] !== c.l[1]) ? 'Entre deux niveaux possibles, le radar retient le plus bas en attendant le seuil exact.' : '';
  return `<article class="bil"><div class="bt"><img src="icons/actif.png" alt="Actif" width="215" height="105"><h2>Mon Bilan<br><span>Condition Physique</span></h2></div>
<table class="id"><tr><th>Nom Prénom</th><td><span class="hand"></span><small>Participant n° ${esc(p.num)}</small></td></tr><tr><th>Groupe</th><td>${esc(group)}</td></tr></table>
<div class="scroll"><table class="bg"><thead><tr><td></td>${C.map(c => `<th>${c.d}</th>`).join('')}</tr></thead><tbody><tr><td></td>${C.map(c => `<td>${esc(c.t ? c.t.short || c.t.n : '–')}</td>`).join('')}</tr>
<tr><th>Résultats aux tests</th>${C.map(c => `<td>${c.m ? `<b>${fmt(c.m.v, c.t)}</b> ${esc(unit(c.t, c.m.v))}${c.m.ok ? '' : '<br><span class="off">Hors protocole</span>'}` : '–'}</td>`).join('')}</tr>
<tr><th>Niveaux (1 à 5)</th>${C.map(c => `<td class="nv">${c.l ? txt(c.l) : '–'}</td>`).join('')}</tr></tbody></table></div>
<svg class="rad" viewBox="0 0 400 345" role="img" aria-label="Radar des niveaux : ${C.map(c => `${c.d} ${c.l ? txt(c.l) : 'sans niveau'}`).join(', ')}">
${[1, 2, 3, 4, 5].map(k => `<polygon points="${ring(k)}" class="g${k}"/>`).join('')}${DOMS.map((_, i) => `<line x1="200" y1="172" x2="${pt(i, 5)[0]}" y2="${pt(i, 5)[1]}"/>`).join('')}
${on.filter(Boolean).length > 2 ? `<polygon class="me" points="${on.filter(Boolean).map(q => q.join()).join(' ')}"/>` : ''}${on.map((q, i) => q ? `<circle cx="${q[0]}" cy="${q[1]}" r="5" class="${C[i].l[0] === C[i].l[1] ? '' : 'mb'}"/>` : '').join('')}
${[0, 1, 2, 3, 4, 5].map(k => `<text class="k" x="194" y="${176 - k * 27}" text-anchor="end">${k}</text>`).join('')}${DOMS.map((d, i) => `<text x="${lab[i][0]}" y="${lab[i][1]}" text-anchor="${lab[i][2]}">${d}</text>`).join('')}</svg>
<div class="pf"><h3>Profil de Forme</h3><table><tr>${PROFILS.map((x, i) => `<td class="${i === pr ? 'on' : ''}">${x}</td>`).join('')}</tr><tr>${PROFILS.map((_, i) => `<td class="${i === pr ? 'on' : ''}">${i === pr ? '✓' : ''}</td>`).join('')}</tr></table></div>
${why ? `<p class="why">${why}</p>` : ''}<p class="ft">UFR STAPS Reims</p></article>`;
}

// ---- écrans ----
const gate = (what, id) => `<section class="gate"><h2>Ouvrir ${what}</h2><p>Scannez le QR code remis par votre enseignant avec l'appareil photo, ou saisissez le code inscrit dessous.</p><label>Code<input id="gate" autocomplete="off" autocapitalize="off" spellcheck="false"></label><button class="p" data-a="open" data-v="${id}">Ouvrir</button>${msg()}</section>`;
// Les quatre rubriques de l'appli Individuel
const IV = {
  profil() {
    return `<section class="narrow"><h2>Mon profil</h2><p>Vous êtes le participant n° ${esc(me.num)}${stats?.name ? `, ${esc(stats.name)}` : ''}. Aucun nom n'est demandé ni enregistré.</p>
<div class="f" style="margin-top:18px"><label>Tranche d'âge<select id="me-age" data-m="age">${opt(AGES, me.age)}</select></label><label>Sexe (pour le barème)<select id="me-sex" data-m="sex">${opt(['', 'F', 'H'], me.sex)}</select></label></div>
${me.sex ? '' : '<p>Sans le sexe, le bilan ne peut pas donner vos niveaux.</p>'}
<label class="c"><input type="checkbox" id="me-consent" data-m="consent" ${me.consent ? 'checked' : ''}><span>J'accepte que mes résultats servent, sans mon numéro ni mon code, aux comparaisons du groupe et à la base anonyme.</span></label>${msg()}
<div class="row" style="margin-top:14px"><button class="p" data-a="itab" data-v="tests">Passer mes tests</button></div></section>${install()}`;
  },
  tests() {
    const t = test(cur), done = tests.filter(x => last(me, x.id)).length, r = last(me, t.id);
    return `<section><h2>Mes tests</h2><p>${done} test${done > 1 ? 's' : ''} sur ${tests.length} passé${done > 1 ? 's' : ''}.</p>
<div class="cols"><div class="list">${tests.map(x => { const l = last(me, x.id); return `<button data-a="cur" data-v="${esc(x.id)}" aria-pressed="${x === t}"><span>${esc(x.n)}</span><small>${l ? fmt(l.v, x) + ' ' + esc(unit(x, l.v)) : 'à passer'}</small></button>`; }).join('')}</div>
<div class="pan" id="fiche"><h3>${esc(t.n)}</h3>${proto(t)}${chrono(t, true)}
<div class="f">${labels(t).map((l, i) => `<label>${l}${t.mode === 'loss' ? '' : ` (${esc(t.u)})`}<input id="try-${i}" data-try="${i}" autocomplete="off" value="${esc(draft[i] ?? '')}"></label>`).join('')}</div>
<label class="c"><input type="checkbox" id="resp" ${draft.ok ? 'checked' : ''}><span>Le protocole a été respecté. Sinon, le résultat est gardé mais exclu des comparaisons et de la base.</span></label>
<div class="row"><button class="p" data-a="save">Enregistrer le résultat</button>${r ? '<button data-a="undo">Effacer mon dernier résultat</button>' : ''}</div>${msg()}</div></div></section>`;
  },
  resultats() {
    const N = Object.fromEntries(tests.map(t => [t.id, t])), H = me.res.filter(r => N[r.test]).sort((a, b) => b.at - a.at);
    return `<section><h2>Mes résultats</h2><div class="row" style="margin:12px 0"><button data-a="cmp" data-v="base" aria-pressed="${cmp === 'base'}" class="${cmp === 'base' ? 'p' : ''}">Base STAPS, même sexe</button><button data-a="cmp" data-v="groupe" aria-pressed="${cmp !== 'base'}" class="${cmp !== 'base' ? 'p' : ''}">Mon groupe</button></div>
${cmp === 'base' && !me.sex ? '<p>Précisez votre sexe dans Profil pour vous situer dans la base. En attendant, voici la comparaison avec votre groupe.</p>' : ''}
${cmp === 'base' && me.sex ? `<p>Votre dernier résultat est le grand point. La bande couvre la moitié centrale de la base (${esc(ref?.label || 'vide')}), le trait marque la médiane. Le meilleur est toujours à droite.</p>${tests.map(x => band(x, last(me, x.id) || null)).join('')}` : `<p>Votre dernier résultat, en grand point, parmi ceux du groupe. Le meilleur est toujours à droite.</p>${tests.map(x => strip(x, stats?.v?.[x.id] || [], last(me, x.id) || null)).join('')}`}</section>
<section class="narrow"><h2>Historique</h2>${H.length ? `<table><thead><tr><th>Date</th><th>Test</th><th>Résultat</th></tr></thead><tbody>${H.map(r => `<tr><td>${new Date(r.at).toLocaleDateString('fr-FR')}</td><td>${esc(N[r.test].n)}</td><td><b>${fmt(r.v, N[r.test])}</b> ${esc(unit(N[r.test], r.v))}${r.ok ? '' : '<br><span class="off">Hors protocole</span>'}</td></tr>`).join('')}</tbody></table>` : '<p>Aucun résultat pour le moment.</p>'}</section>`;
  },
  bilan() {
    return `<section>${sheet(me, stats?.name || '')}${embedded ? '' : '<div class="row" style="margin-top:14px;justify-content:center"><button class="p" data-a="pbil">Imprimer ou enregistrer en PDF</button></div>'}</section>`;
  }
};
// Rubriques de l'appli Prof : dans l'en-tête de prof.html, dans la page pour la démonstration
const ptabs = () => [['resultats', 'Résultats'], ['membres', 'Membres'], ['teams', 'Teams'], ['tests', 'Tests'], ['base', 'Base anonyme'], ['reglages', 'Paramètres']].map(([k, l]) => `<button data-a="tab" data-v="${k}" aria-pressed="${P.tab === k}">${l}</button>`).join('');
const V = {
  individuel() {
    if (!me) return gate('mon espace', 'c');
    return `<nav class="sub four" aria-label="Rubriques">${[['profil', 'Profil'], ['tests', 'Tests'], ['resultats', 'Résultats'], ['bilan', 'Bilan']].map(([k, l]) => `<button data-a="itab" data-v="${k}" aria-pressed="${itab === k}">${l}</button>`).join('')}</nav>${tests.length || itab === 'profil' ? IV[itab]() : '<section><p>Votre enseignant n\'a pas encore préparé les tests.</p></section>'}`;
  },
  team() {
    if (!team) return gate("l'espace Team", 't');
    const t = test(cur);
    return `<section><h2>${esc(team.name)}</h2><p>Choisissez l'atelier, puis entrez le résultat de chaque participant. Tout s'enregistre au fur et à mesure.</p>
<div class="row" style="margin:16px 0">${tests.map(x => `<button data-a="cur" data-v="${esc(x.id)}" class="${x === t ? 'p' : ''}" aria-pressed="${x === t}">${esc(x.n)}</button>`).join('')}</div>
<div class="cols"><div class="pan"><h3>${esc(t.n)}</h3>${proto(t)}${chrono(t)}${t.mode === 'loss' ? `<div class="bar"><label>Participant<select id="who" data-d="who">${opt([['', 'Choisir'], ...mates.map(p => [String(p.num), 'N° ' + p.num])], String(draft.who ?? ''))}</select></label><button class="p" data-a="tloss">Enregistrer pour ce participant</button></div>` : ''}</div>
<div><div class="scroll"><table class="tries"><thead><tr><th>N°</th>${labels(t).map(l => `<th>${l}</th>`).join('')}<th>Retenu (${esc(t.u)})</th><th>Protocole respecté</th></tr></thead><tbody>${mates.map((p, i) => { const r = recent(p, t.id), o = last(p, t.id), a = draft['r' + p.code] || (r ? spread(t, r) : []); return `<tr><td><b>${esc(p.num)}</b></td>${labels(t).map((l, j) => `<td><input id="p-${i}-${j}" data-p="${i}" aria-label="${l}, n° ${esc(p.num)}" autocomplete="off" value="${esc(a[j] ?? '')}"></td>`).join('')}<td>${o ? `<b>${fmt(o.v, t)}</b>${r ? '' : `<br><small>le ${new Date(o.at).toLocaleDateString('fr-FR')}</small>`}` : '–'}</td><td><input type="checkbox" id="k-${i}" data-k="${i}" aria-label="Protocole respecté, n° ${esc(p.num)}" ${r?.ok ? 'checked' : ''} ${r ? '' : 'disabled'}></td></tr>`; }).join('')}</tbody></table></div>${msg()}</div></div></section>
<section><h2>Avancement de la Team</h2>${matrix(mates)}</section>${install()}`;
  },
  prof() {
    if (!db.teacher) return `<section class="gate"><h2>Connexion enseignant</h2><label>Adresse e-mail<input id="mail" type="email" autocomplete="username"></label><label>Mot de passe<input id="pw" type="password" autocomplete="current-password"></label><button class="p" data-a="login">Se connecter</button>${msg()}${db.uid ? `<p>Compte connecté mais pas encore déclaré enseignant. Dans Firestore, créez la collection « teachers » avec un document nommé <b>${esc(db.uid)}</b>.</p>` : ''}</section>`;
    return `${$('#pnav') ? '' : `<nav class="sub" aria-label="Rubriques">${ptabs()}</nav>`}
${['resultats', 'membres', 'teams'].includes(P.tab) ? `<div class="bar"><label>Groupe<select id="gid">${opt(P.groups.map(g => [g.id, g.name]), P.gid)}</select></label><button data-a="refresh">Actualiser</button></div>` : ''}${PV[P.tab]()}`;
  }
};
const matrix = people => `<div class="scroll"><table class="mx"><thead><tr><th>N°</th>${tests.map(x => `<th>${esc(x.n)}</th>`).join('')}</tr></thead><tbody>${people.map(p => `<tr><td><b>${esc(p.num)}</b></td>${tests.map(x => { const r = last(p, x.id); return `<td>${r ? (r.ok ? 'Fait' : '<span class="off">Hors protocole</span>') : '–'}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
const sure = (k, l, ask) => `<button class="x" data-a="${k[0]}" data-v="${esc(k[1])}">${draft.sure === k.join() ? ask : l}</button>`;
// Aide pour établir un barème : résultats collectés et valeurs qui les partagent en cinq parts égales
const collected = t => { const rows = baseRows().filter(r => r.t === t.id); return `<ul>${['F', 'H'].map(s => { const a = rows.filter(r => r.s === s).map(r => r.v).sort((p, q) => p - q), n = a.length;
  return `<li><b>${s === 'F' ? 'Femmes' : 'Hommes'}</b> : ${n} résultat${n > 1 ? 's' : ''} collecté${n > 1 ? 's' : ''}${n < MIN_REF ? `, repères affichés à partir de ${MIN_REF}` : `. Cinq parts égales : ${[.2, .4, .6, .8].map(k => fmt(quant(a, t.low ? 1 - k : k), t)).join(' ; ')} ${esc(t.u)}`}</li>`; }).join('')}</ul>`; };
const PV = {
  resultats() {
    const g = inGroup(), all = g.flatMap(p => tests.map(t => last(p, t.id)).filter(Boolean)), tot = g.length * tests.length;
    return `<section><h2>Résultats du groupe</h2><div class="kp"><div><div class="big">${g.length}</div>participants</div><div><div class="big">${tot ? Math.round(all.length / tot * 100) : 0} %</div>des tests passés</div><div><div class="big">${all.filter(r => !r.ok).length}</div>hors protocole</div></div>
<p>Chaque point est un participant ayant donné son accord. Les résultats hors protocole sont exclus.</p>${tests.map(t => strip(t, values(g, t.id))).join('')}</section><section><h2>Avancement</h2>${matrix(g)}</section>${msg()}`;
  },
  membres() {
    const bp = P.qr?.kind === 'bil' && P.people.find(p => p.code === P.qr.id);
    const g = inGroup(), q = P.qr?.kind === 'ind' && P.people.find(p => p.code === P.qr.id);
    return `<section><h2>Membres et QR codes</h2><p>Chaque participant reçoit un numéro et un QR code secret. Renouveler le QR attribue le numéro à une nouvelle personne : l'ancien code cesse de fonctionner, et ses résultats restent dans la base anonyme si l'accord était donné.</p>${msg()}
${bp ? `${sheet(bp, gname())}<p><button data-a="noqr">Fermer le bilan</button></p>` : ''}${q ? `<div class="ways">${card(gname(), 'Participant n° ' + q.num, 'ind', q.code, 1)}<div>${APP === 'demo' ? `<p>Dans cette démonstration, ouvrez directement son espace :</p><button class="p" data-a="as" data-v="${esc(q.code)}">Ouvrir l'appli de ce participant</button>` : `<p>À scanner avec l'appareil photo du téléphone. Ce code donne accès aux résultats : il doit rester personnel.</p>`}<p><button data-a="noqr">Fermer</button></p></div></div>` : ''}
<table><thead><tr><th>N°</th><th>Tests</th><th>Accord</th><th>Accès</th></tr></thead><tbody>${g.map(p => `<tr><td><b>${esc(p.num)}</b></td><td>${tests.filter(t => last(p, t.id)).length} / ${tests.length}</td><td>${p.consent ? 'Oui' : 'Non'}</td><td><div class="row"><button data-a="bil" data-v="${esc(p.code)}">Bilan</button><button data-a="qr" data-v="${esc(p.code)}">QR</button>${sure(['renew', p.code], 'Nouveau QR', 'Confirmer')}${sure(['rm', p.code], 'Supprimer', 'Tout effacer ?')}</div></td></tr>`).join('')}</tbody></table>
<div class="bar" style="margin-top:20px"><label>Nombre à ajouter<input id="n-add" inputmode="numeric" value="${esc(draft.n ?? '1')}" data-d="n"></label><button class="p" data-a="add" ${P.gid ? '' : 'disabled'}>Ajouter des participants</button>${embedded ? '' : '<button data-a="print">Imprimer les fiches QR</button><button data-a="pbils">Imprimer les bilans</button>'}</div>
<div class="bar"><label>Nouveau groupe<input id="n-group" data-d="g" value="${esc(draft.g ?? '')}"></label><button data-a="newgroup">Créer le groupe</button></div></section>`;
  },
  teams() {
    const L = P.teams.filter(t => t.group === P.gid), g = inGroup(), q = P.qr?.kind === 'team' && L.find(t => t.id === P.qr.id);
    return `<section><h2>Teams</h2><p>Le QR d'une Team s'ouvre sur la tablette de l'équipe et permet de saisir les résultats de tous ses membres.</p>${msg()}
${q ? `<div class="ways">${card(q.name, gname(), 'team', q.key, 1)}<div>${APP === 'demo' ? `<p>Dans cette démonstration, ouvrez directement son espace :</p><button class="p" data-a="asteam" data-v="${esc(q.key)}">Ouvrir l'appli de cette Team</button>` : '<p>Gardez ce QR pour la tablette de la Team.</p>'}<p><button data-a="noqr">Fermer</button></p></div></div>` : ''}
${L.map(t => `<div class="pan" style="margin-bottom:14px"><h3>${esc(t.name)}</h3><div class="chk">${g.map(p => `<label><input type="checkbox" id="tm-${esc(t.id)}-${esc(p.num)}" data-team="${esc(t.id)}" data-code="${esc(p.code)}" ${t.members.includes(p.code) ? 'checked' : ''}>n° ${esc(p.num)}</label>`).join('')}</div><div class="row"><button data-a="tqr" data-v="${esc(t.id)}">QR de la Team</button>${sure(['trenew', t.id], 'Nouveau QR', 'Confirmer')}${sure(['trm', t.id], 'Supprimer', 'Confirmer la suppression')}</div></div>`).join('') || '<p>Aucune Team dans ce groupe.</p>'}
<div class="bar" style="margin-top:20px"><label>Nouvelle Team<input id="n-team" data-d="t" value="${esc(draft.t ?? '')}"></label><button class="p" data-a="newteam" ${P.gid ? '' : 'disabled'}>Créer la Team</button></div></section>`;
  },
  tests() {
    const t = test(P.ed || cur); if (!t) return `<section><h2>Catalogue des tests</h2><p>La base est vide.</p><button class="p" data-a="init">Créer les huit tests de départ</button>${msg()}</section>`;
    return `<section><h2>Catalogue des tests</h2><p>Modifiez une fiche ici : elle s'affiche ensuite dans les applis Individuel et Team. Une ligne qui commence par « • » devient un point de liste.</p>
<div class="cols"><div><div class="list">${tests.map(x => { return `<button data-a="ed" data-v="${esc(x.id)}" aria-pressed="${x === t}"><span>${esc(x.n)}</span><small>${x.cons ? 'fiche prête' : 'à compléter'}</small></button>`; }).join('')}</div><p><button data-a="newtest">Ajouter un test</button></p>${msg()}</div>
<div class="pan"><div class="f"><label>Nom du test<input id="t-n" data-t="n" value="${esc(t.n)}"></label><label>Unité<input id="t-u" data-t="u" value="${esc(t.u)}"></label><label>Nombre d'essais<select id="t-tr" data-t="tr">${opt(['1', '2', '3', ...(t.tr > 3 ? [String(t.tr)] : [])], String(t.tr))}</select></label><label>Meilleur résultat<select id="t-low" data-t="low">${opt([['', 'Le plus élevé'], ['1', 'Le plus bas']], t.low ? '1' : '')}</select></label><label>Place dans le bilan<select id="t-dom" data-t="dom">${opt([['', 'Hors bilan'], ...DOMS.map(d => [d, d])], t.dom || '')}</select></label></div>
<h3 style="margin-top:18px">Seuils des niveaux</h3><p>${t.low ? 'Temps ou score maximal' : 'Valeur minimale'} pour atteindre chaque niveau. ${window.CP_LEVELS?.[t.id] ? 'Barème repris de votre fichier Recherche L3, modifiable ici.' : 'Ce test n\'a pas de barème de départ : saisissez vos seuils quand vous aurez collecté assez de résultats.'}</p>${window.CP_LEVELS?.[t.id] ? '' : collected(t)}${['F', 'H'].map(x => `<div class="f lv"><b>${x === 'F' ? 'Femmes' : 'Hommes'}</b>${[0, 1, 2, 3].map(i => { const h = t.lv?.[x]?.[i] || {}, z = v => fmt(v, t); return `<label>Niveau ${i + 2}<input id="lv-${x}${i}" data-lv="${x}${i}" autocomplete="off" value="${h.s != null ? esc(String(h.s).replace('.', ',')) : ''}" placeholder="${h.lo != null && h.hi != null ? `${z(h.lo)} à ${z(h.hi)}` : h.hi != null ? `${t.low ? '≥' : '≤'} ${z(h.hi)}` : h.lo != null ? `${t.low ? '<' : '>'} ${z(h.lo)}` : 'à saisir'}"></label>`; }).join('')}</div>`).join('')}
${PF.map(([k, l]) => `<label style="display:block;margin-top:12px;font-weight:500">${l}<textarea id="t-${k}" data-t="${k}">${esc(t[k])}</textarea></label>`).join('')}<div class="row" style="margin-top:14px">${sure(['rmtest', t.id], 'Retirer ce test', 'Confirmer le retrait')}</div></div></div></section>`;
  },
  base() {
    return `<section><h2>Base anonyme</h2><p>Tous les groupes réunis. Seuls les résultats conformes des participants ayant donné leur accord sont exportés, sans nom, numéro ni code, et dans un ordre mélangé.</p>
<h3 style="margin-top:20px">Résultats importés</h3>${P.archives.map(a => `<div class="row" style="margin:10px 0"><span><b>${esc(a.name)}</b>, ${a.rows.length} résultats</span>${sure(['rmarch', a.id], 'Retirer', 'Confirmer le retrait')}</div>`).join('') || '<p>Aucun fichier importé.</p>'}
<label style="display:block;max-width:460px;margin:12px 0 24px">Importer un fichier CSV anonyme<input type="file" id="csvfile" accept=".csv,text/csv"></label><h3 style="margin-bottom:10px">Export</h3>
<textarea id="csv" readonly aria-label="Export CSV">${esc(csv())}</textarea><div class="row" style="margin-top:12px"><button class="p" data-a="copy">Copier l'export</button></div>${msg()}</section>`;
  },
  reglages() {
    return `<section><h2>Paramètres</h2><p>${db.demo ? 'Mode démonstration : les données sont fictives et restent dans ce navigateur.' : 'Connecté à la base commune.'}</p>
<label>Adresse de l'appli, utilisée pour les QR codes<input id="url" value="${esc(ls.get('cp-url'))}" placeholder="https://votre-compte.github.io/condition-physique/"></label><div class="row" style="margin-top:12px"><button class="p" data-a="url">Enregistrer l'adresse</button>${db.demo ? sure(['reset', '1'], 'Revenir aux données de départ', 'Confirmer : tout effacer') : '<button data-a="logout">Se déconnecter</button>'}</div>${msg()}</section>${install()}`;
  }
};
const gname = () => P.groups.find(g => g.id === P.gid)?.name || '';
const shuffle = L => { for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
const HEAD = 'age;sexe;test;valeur;unite';
const csv = () => {
  const q = s => { s = String(s); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }, N = Object.fromEntries(tests.map(t => [t.id, t]));
  return [HEAD, ...shuffle(baseRows().filter(r => N[r.t]).map(r => [r.a || 'non précisé', r.s || 'non précisé', N[r.t].n, String(r.v).replace('.', ','), N[r.t].u].map(q).join(';')))].join('\n');
};
// Import au même format que l'export. Un fichier qui contient d'autres colonnes (nom, code…) est refusé.
async function importCsv(file) {
  const L = (await file.text()).replace(/^\uFEFF/, '').split(/\r?\n/).filter(l => l.trim()), cell = l => (l.match(/("([^"]|"")*"|[^;]*)(;|$)/g) || []).map(c => c.replace(/;$/, '').replace(/^"|"$/g, '').replace(/""/g, '"').trim());
  if ((L[0] || '').trim() !== HEAD) { note = `Fichier refusé : la première ligne doit être « ${HEAD} », sans autre colonne.`; return; }
  const rows = [], unknown = new Set(); let bad = 0;
  for (const l of L.slice(1)) { const [a, s, n, v, u] = cell(l), t = tests.find(x => x.n === n && x.u === (u === 'essais' ? 'pertes' : u)), k = num(v ?? ''); if (!t) unknown.add(`${n} (${u})`); else if (k === null) bad++; else rows.push([t.id, ['F', 'H'].includes(s) ? s : '', AGES.includes(a) ? a : '', k].join('|')); }
  if (!rows.length) { note = 'Aucun résultat reconnu dans ce fichier.'; return; }
  const sig = [...rows].sort().join(); if (P.archives.some(a => [...a.rows].sort().join() === sig)) { note = 'Ce fichier est déjà dans la base.'; return; }
  const d = { name: file.name.replace(/\.csv$/i, '').slice(0, 60), at: Date.now(), rows: shuffle(rows) }, id = code22();
  await db.set('archives/' + id, d); P.archives.push({ ...d, id }); await publishRef();
  note = `${rows.length} résultats importés.` + (bad ? ` ${bad} ligne(s) illisible(s).` : '') + (unknown.size ? ` Tests inconnus, ignorés : ${[...unknown].slice(0, 5).join(', ')}.` : '');
}

// ---- installation (Dock, écran d'accueil) ----
let prompt0 = null;
const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const safari = /Safari/.test(navigator.userAgent) && !/Chrom|CriOS|Edg|FxiOS/.test(navigator.userAgent), ios = /iPhone|iPad/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
const install = () => installed || APP === 'demo' ? '' : `<section><h2>Installer l'appli</h2>${prompt0 ? "<button class=\"p\" data-a=\"install\">Installer sur cet appareil</button>" : ios ? "<p>Dans Safari : Partager, puis Sur l'écran d'accueil.</p>" : safari ? '<p>Dans Safari : Fichier, puis Ajouter au Dock.</p>' : '<p>Dans Chrome ou Edge : icône Installer de la barre d\'adresse, puis gardez l\'appli dans le Dock.</p>'}</section>`;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt0 = e; if (db) draw(); });

// ---- actions ----
const paper = (c, html) => { const e = $('.sheet'); e.className = 'sheet ' + c; e.innerHTML = html; const im = [...e.querySelectorAll('img')]; Promise.all(im.map(x => x.decode().catch(() => 0))).then(() => window.print()); };
const field = id => ($(id)?.value || '').trim();
const confirmed = (k, v) => { if (draft.sure === k + ',' + v) { delete draft.sure; return true; } draft.sure = k + ',' + v; return false; };
const newPerson = async n => { const c = code22(), g = P.groups.find(x => x.id === P.gid), d = { num: n, group: P.gid, pub: g.pub, age: AGES[1], sex: '', consent: false, active: true }; await db.set('profiles/' + c, d); P.people.push({ ...d, code: c, res: [] }); return c; };
const wipe = async p => { for (const r of [...p.res]) await delResult(p, r); await db.del('profiles/' + p.code); P.people = P.people.filter(x => x !== p); };
const swapTeams = async (a, b) => { for (const t of P.teams.filter(t => t.members.includes(a))) { t.members = b ? t.members.map(c => c === a ? b : c) : t.members.filter(c => c !== a); await db.patch('teams/' + t.id, { members: t.members }); await syncTeam(t); } };
const go = (kind, c) => kind === 'c' ? loadMe(c) : loadTeam(c);
const A = {
  cur(v) { clear(); cur = v; if (innerWidth <= 760) setTimeout(() => $('#fiche')?.scrollIntoView({ block: 'start' })); },   // sur téléphone, la fiche est sous la liste
  itab(v) { note = ''; itab = v; scrollTo(0, 0); }, cmp(v) { cmp = v; }, tab(v) { clear(); P.tab = v; P.qr = null; }, ed(v) { note = ''; P.ed = v; }, noqr() { P.qr = null; },
  go() {
    note = ''; if (t0) { stop(); return; } t0 = performance.now(); const loss = test(cur).mode === 'loss';
    tick = setInterval(() => { if (loss && secs() >= LIMIT) { stop(); el = LIMIT * 1000; draft[0] = String(draft.loss || 0); note = 'Une minute écoulée : le test est terminé.'; draw(); return; } const c = $('#clk'); if (c) c.textContent = clock(); }, 100);
  },
  zero() { stop(); el = 0; if (draft.loss != null) { delete draft.loss; delete draft[0]; } },
  loss() { stop(); draft.loss = (draft.loss || 0) + 1; note = 'Chrono arrêté. Reprenez une fois la position « flamant » retrouvée.'; },
  unloss() { draft.loss = Math.max(0, (draft.loss || 0) - 1); if (el >= LIMIT * 1000) draft[0] = String(draft.loss); },
  async tloss() { const p = mates.find(m => String(m.num) === String(draft.who)), t = test(cur); if (!p) { note = 'Choisissez le participant.'; return; } if (el < LIMIT * 1000) { note = "La minute n'est pas terminée."; return; } const r = recent(p, t.id), n = draft.loss || 0; await addResult(p, t, n, r ? r.ok : true, 'team', [n]); if (r) await delResult(p, r); clear(); note = `N° ${p.num} : ${n} perte${n > 1 ? 's' : ''} d'équilibre, enregistré.`; },
  use() { stop(); const t = test(cur); let i = 0; while (i < labels(t).length - 1 && draft[i]) i++; draft[i] = secs().toFixed(t.dec).replace('.', ','); },
  async save() {
    const t = test(cur), c = compute(t, labels(t).map((_, i) => draft[i]));
    if (c.err) { note = c.err; return; }
    await addResult(me, t, c.v, !!draft.ok, 'individuel', c.tries); clear(); note = `Résultat enregistré : ${fmt(c.v, t)} ${unit(t, c.v)}.` + (t.mode === 'hands' ? ' Moyenne du meilleur essai de chaque main.' : t.tr > 1 ? ' Le meilleur essai est retenu.' : '');
  },
  async undo() { await delResult(me, last(me, cur)); note = 'Dernier résultat effacé.'; },
  async open(k) {
    const c = field('#gate').replace(/^.*[#?&][ct]=/, ''); if (!/^[A-Za-z0-9]{8,40}$/.test(c)) { note = 'Ce code est incomplet.'; return; }
    await go(k, c); if (k === 'c' ? me : team) { note = ''; keep(k, c); } else note = 'Code inconnu ou renouvelé.';
  },
  async login() { note = 'Connexion…'; say(note); try { note = await db.login(field('#mail'), $('#pw').value) ? '' : 'Compte sans droit enseignant.'; } catch (e) { note = /auth\//.test(e.code) ? 'Adresse ou mot de passe incorrect, ou pas de réseau.' : errTxt(e); } if (db.teacher) await loadProf(); },
  async logout() { await db.logout(); P.people = []; P.old = []; },
  async refresh() { await loadTests(); await loadProf(); note = 'Données à jour.'; },
  async newgroup() { const n = field('#n-group').slice(0, 40); if (!n) { note = 'Donnez un nom au groupe.'; return; } const id = code22(), g = { name: n, pub: code22(), at: Date.now() }; await db.set('groups/' + id, g); P.groups.push({ ...g, id }); P.gid = id; ls.set('cp-group', id); draft = {}; note = `Groupe « ${n} » créé.`; },
  async add() { const n = num(field('#n-add')); if (!Number.isInteger(n) || n < 1 || n > 60) { note = 'Entrez un nombre entre 1 et 60.'; return; } let k = Math.max(0, ...inGroup().map(p => p.num)); for (let i = 0; i < n; i++) await newPerson(++k); note = `${n} participant${n > 1 ? 's' : ''} ajouté${n > 1 ? 's' : ''}.`; },
  qr(v) { note = ''; P.qr = { kind: 'ind', id: v }; scrollTo(0, 0); }, tqr(v) { note = ''; P.qr = { kind: 'team', id: v }; scrollTo(0, 0); },
  async renew(v) { if (!confirmed('renew', v)) return; const p = P.people.find(x => x.code === v); await db.patch('profiles/' + v, { active: false }); P.people = P.people.filter(x => x !== p); P.old.push(p); const c = await newPerson(p.num); P.people.sort((a, b) => a.num - b.num); await swapTeams(v, c); P.qr = { kind: 'ind', id: c }; note = `Nouveau QR pour le n° ${p.num}.`; },
  async rm(v) { if (!confirmed('rm', v)) return; const p = P.people.find(x => x.code === v); await swapTeams(v); await wipe(p); await publish(); P.qr = null; note = `Participant n° ${p.num} et ses résultats supprimés.`; },
  async newteam() { const n = field('#n-team').slice(0, 30); if (!n) { note = 'Donnez un nom à la Team.'; return; } const t = { name: n, group: P.gid, members: [], key: code22() }, id = code22(); await db.set('teams/' + id, t); await syncTeam(t); P.teams.push({ ...t, id }); draft = {}; note = `Team « ${n} » créée. Cochez ses membres.`; },
  async trenew(v) { if (!confirmed('trenew', v)) return; const t = P.teams.find(x => x.id === v), old = t.key; t.key = code22(); await syncTeam(t); await db.patch('teams/' + v, { key: t.key }); await db.del('teamAccess/' + old); P.qr = { kind: 'team', id: v }; note = "Nouveau QR créé. L'ancien ne fonctionne plus."; },
  async trm(v) { if (!confirmed('trm', v)) return; const t = P.teams.find(x => x.id === v); await db.del('teamAccess/' + t.key); await db.del('teams/' + v); P.teams = P.teams.filter(x => x !== t); note = 'Team supprimée. Les résultats sont conservés.'; },
  async init() { for (const [id, t] of Object.entries(TESTS)) await db.set('tests/' + id, t); await loadTests(); },
  async newtest() { const id = code22(), t = T('Nouveau test', 's', 0, false, 1, Math.max(0, ...tests.map(x => x.rank)) + 1); await db.set('tests/' + id, t); tests.push({ ...t, id }); P.ed = id; },
  async rmtest(v) { if (!confirmed('rmtest', v)) return; await db.del('tests/' + v); tests = tests.filter(t => t.id !== v); P.ed = ''; cur = tests[0]?.id || ''; note = 'Test retiré du catalogue. Les résultats déjà saisis ne sont pas effacés.'; },
  async rmarch(v) { if (!confirmed('rmarch', v)) return; await db.del('archives/' + v); P.archives = P.archives.filter(a => a.id !== v); if (P.archives.length) await publishRef(); else if (db.demo && window.CP_REF) await db.set('refs/base', window.CP_REF); else await db.del('refs/base'); note = 'Fichier retiré de la base.'; },
  copy() { const c = $('#csv'); navigator.clipboard?.writeText(c.value).then(() => say('Export copié.'), () => { c.select(); say('Copie refusée : le texte est sélectionné, copiez-le au clavier.'); }); return true; },
  url() { const u = field('#url'); if (u && !/^https:\/\/\S+$/.test(u)) { note = "L'adresse doit commencer par https://"; return; } ls.set('cp-url', u && !/\/([^/]*\.html)?$/.test(u.replace(/^https:\/\/[^/]+$/, '$&/')) ? u + '/' : u.replace(/^https:\/\/[^/]+$/, '$&/')); note = 'Adresse enregistrée.'; },
  bil(v) { note = ''; P.qr = { kind: 'bil', id: v }; scrollTo(0, 0); },
  pbil() { paper('bils', sheet(me, stats?.name || '')); return true; }, pbils() { paper('bils', inGroup().filter(p => p.res.length).map(p => sheet(p, gname())).join('')); return true; },
  print() { if (!base()) { note = "Renseignez d'abord l'adresse de l'appli dans Paramètres."; return; } paper('', inGroup().map(p => card(gname(), 'Participant n° ' + p.num, 'ind', p.code)).join('')); return true; },
  async reset(v) { if (!confirmed('reset', v)) return; db.reset(); clear(); await loadTests(); await loadProf(); note = 'Données de départ rétablies.'; },
  async as(c) { await loadMe(c); location.hash = 'individuel'; return true; }, async asteam(k) { await loadTeam(k); location.hash = 'team'; return true; },
  async install() { prompt0.prompt(); await prompt0.userChoice; prompt0 = null; }
};
const run = async f => { if (busy) return; busy = true; try { if (await f() !== true) draw(); } catch (e) { note = errTxt(e); draw(); } finally { busy = false; } };
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; if (draft.sure && !b.classList.contains('x')) delete draft.sure; run(() => A[b.dataset.a](b.dataset.v)); });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.closest('.gate')) $('.gate button').click(); });
document.addEventListener('input', e => { const x = e.target, d = x.dataset; if (d.try) draft[d.try] = x.value; else if (x.id === 'resp') draft.ok = x.checked; else if (d.d) draft[d.d] = x.value; });
document.addEventListener('change', e => {
  const x = e.target, d = x.dataset, later = f => setTimeout(() => run(f));
  if (d.m) later(async () => { me[d.m] = x.type === 'checkbox' ? x.checked : x.value; await db.patch('profiles/' + me.code, { [d.m]: me[d.m] }); });
  else if (d.lv) { const t = test(P.ed || cur), v = num(x.value), S = d.lv[0], i = +d.lv[1]; if (x.value.trim() && v === null) { say('Entrez un nombre.'); return; }
    const L = JSON.parse(JSON.stringify(t.lv || {})); L[S] ??= [{}, {}, {}, {}]; if (v === null) delete L[S][i].s; else L[S][i].s = v;
    const e = L[S].map(h => h.s).filter(h => h != null); if (e.some((h, k) => k && (t.low ? h >= e[k - 1] : h <= e[k - 1]))) { say(`Seuil non enregistré : les seuils doivent ${t.low ? 'diminuer' : 'augmenter'} du niveau 2 au niveau 5.`); return; }
    t.lv = L; db.patch('tests/' + t.id, { lv: L }); say('Seuil enregistré.'); }
  else if (d.t === 'dom') later(async () => { const t = test(P.ed || cur), o = tests.find(y => y !== t && x.value && y.dom === x.value); if (o) { o.dom = ''; await db.patch('tests/' + o.id, { dom: '' }); note = `« ${o.n} » ne figure plus dans le bilan.`; } t.dom = x.value; await db.patch('tests/' + t.id, { dom: t.dom }); });
  else if (d.t) { const t = test(P.ed || cur); t[d.t] = d.t === 'tr' ? +x.value : d.t === 'low' ? !!x.value : x.value.slice(0, 5000); db.patch('tests/' + t.id, { [d.t]: t[d.t] }); say('Enregistré.'); }
  else if (x.id === 'csvfile') { if (x.files[0]) later(() => importCsv(x.files[0])); }
  else if (x.id === 'gid') later(() => { P.gid = x.value; P.qr = null; ls.set('cp-group', P.gid); });
  else if (d.team) later(async () => { const t = P.teams.find(y => y.id === d.team); t.members = x.checked ? [...t.members, d.code] : t.members.filter(c => c !== d.code); await db.patch('teams/' + t.id, { members: t.members }); await syncTeam(t); });
  else if (d.p) { const p = mates[d.p], t = test(cur), raw = labels(t).map((_, j) => $(`#p-${d.p}-${j}`).value); later(async () => {
    const r = recent(p, t.id), c = compute(t, raw), key = 'r' + p.code; delete draft[key];
    if (c.empty) { if (r) await delResult(p, r); note = `N° ${p.num} : résultat effacé.`; }
    else if (c.err) { draft[key] = raw; note = `N° ${p.num} : ${c.err[0].toLowerCase()}${c.err.slice(1)}`; }
    else { await addResult(p, t, c.v, r ? r.ok : true, 'team', c.tries); if (r) await delResult(p, r); note = `N° ${p.num} : ${fmt(c.v, t)} ${unit(t, c.v)}, enregistré.`; } }); }
  else if (d.k) later(async () => { const p = mates[d.k], t = test(cur), r = last(p, t.id); await addResult(p, t, r.v, x.checked, 'team', r.tries); await delResult(p, r); });
});

const view = () => APP !== 'demo' ? APP : ['individuel', 'team', 'prof'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'individuel';
function draw() {
  const f = document.activeElement?.id; $('#app').innerHTML = V[view()](); if ($('#pnav')) $('#pnav').innerHTML = db.teacher ? ptabs() : '';
  document.querySelectorAll('header nav a').forEach(a => a.hash.slice(1) === view() ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (f) document.getElementById(f)?.focus({ preventScroll: true });
}
const K = { c: 'cp-code', t: 'cp-team' };
// Le code reste dans l'adresse : sur Safari, l'appli ajoutée au Dock ou à l'écran d'accueil rouvre cette adresse.
function keep(k, c) { ls.set(K[k], c); history.replaceState(null, '', `#${k}=${c}`); }
async function openFromLink() {
  const k = APP === 'team' ? 't' : 'c', c = (location.hash.match(/^#[ct]=([A-Za-z0-9]{8,40})$/) || [])[1] || ls.get(K[k]) || (db.demo ? (k === 't' ? DEMO.team : DEMO.me) : '');
  if (!c || (!db.demo && c.startsWith('Demo'))) return;   // code gardé d'une démonstration ouverte ici auparavant
  await go(k, c); if (k === 'c' ? me : team) keep(k, c); else note = 'Ce QR code ne fonctionne plus. Demandez-en un nouveau.';
}
addEventListener('hashchange', () => run(async () => { clear(); if (APP === 'demo') await demoLoad(); else if (APP !== 'prof') await openFromLink(); }));
async function demoLoad() { if (view() === 'prof') await loadProf(); else { if (me) await loadMe(me.code); if (!me) await loadMe(DEMO.me); if (team) mates = (await Promise.all(team.members.map(loadPerson))).filter(Boolean); else await loadTeam(DEMO.team); } }
async function start(saved) {
  try {
    const cfg = APP === 'demo' ? null : window.CP_CONFIG?.FIREBASE;
    db = cfg ? await CPStore.cloud(cfg, e => { say(errTxt(e)); }) : CPStore.local(seed, upgrade);
    $('#demo').hidden = !db.demo;
    await loadTests();
    if (APP === 'demo') { await loadProf(); await demoLoad(); }
    else if (APP === 'prof') { if (db.demo || await db.check()) await loadProf(); }
    else await openFromLink();
  } catch (e) { note = errTxt(e); if (!db) { $('#app').textContent = note; return; } }
  if (saved?.draft) { draft = saved.draft; cur = saved.cur || cur; P.tab = saved.tab || P.tab; itab = saved.itab || itab; }
  draw();
}
if (APP !== 'demo') {
  if (safari && APP !== 'prof') document.querySelector('link[rel=manifest]')?.remove();
  if ('serviceWorker' in navigator && /^https:|^http:\/\/(localhost|127)/.test(location.href)) navigator.serviceWorker.register('sw.js', { scope: location.pathname }).catch(e => console.warn('Mode hors ligne indisponible', e));
}
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ draft, cur, tab: P.tab, itab }));
hot?.ready ? hot.ready(start) : start(hot?.data);
})();
