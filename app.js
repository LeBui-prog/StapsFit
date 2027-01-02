(() => {
const APP = document.body.dataset.app;             // individuel | team | prof | demo (les trois réunies)
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const PF = [['but', 'Objectif'], ['roles', 'Rôles'], ['mat', 'Matériel'], ['place', 'Mise en place'], ['cons', 'Consignes'], ['stop', 'Règles de validation'], ['rem', 'Remarque'], ['src', 'Source']];
const MASQ = ['mat', 'place', 'src'];   // rubriques gardées dans la base, plus affichées
const AGES = ['Moins de 18 ans', '18-29 ans', '30-39 ans', '40-49 ans', '50-59 ans', '60 ans et plus'];
const MIN_REF = 10;                                // pas de repères par sexe sous ce nombre de résultats
const MIN_STATS = 5;                               // pas de comparaison de groupe sous ce nombre de résultats
const code22 = () => { const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'; let o = ''; while (o.length < 22) for (const x of crypto.getRandomValues(new Uint8Array(32))) if (x < 228 && o.length < 22) o += abc[x % 57]; return o; };
const ls = { get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }, set(k, v) { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) {} } };
const T = (n, u, dec, low, tr, rank) => ({ n, u, dec, low, tr, rank, mat: '', place: '', cons: '', stop: '', src: '' });
const TESTS = {
  nav: T('Test navette', 'paliers', 0, false, 1, 1), saut: T('Saut en longueur', 'cm', 0, false, 2, 2), grip: T('Handgrip', 'kg', 1, false, 2, 3),
  smbt: T('Lancer de médecine-ball assis (SMBT)', 'm', 1, false, 2, 4), v30: T('Sprint 30 mètres', 's', 2, true, 2, 5), terrain: T('Sprint 3/4 de terrain', 's', 2, true, 2, 6),
  sit: T('Sit and reach', 'cm', 1, false, 2, 7), fla: T('Équilibre flamant sur poutre', 'pertes', 0, true, 1, 8), ass: T('Assis-debout', 'levers', 0, false, 1, 9), tm6: T('Marche de 6 minutes', 'm', 0, false, 1, 10), v50: T('Sprint 50 mètres', 's', 2, true, 1, 11), eq1: T('Équilibre sur une jambe', 's', 0, false, 2, 12), flx: T('Flexion du tronc debout', 'sur 5', 0, false, 1, 13), gra: T('Handgrip assis', 'kg', 1, false, 4, 14)
};
// Les six qualités du bilan individuel, dans l'ordre du modèle, et le test qui les mesure
const DOMS = ['Endurance', 'Force Inf', 'Force Sup', 'Vitesse', 'Souplesse', 'Équilibre'];
for (const id of ['ass', 'tm6']) TESTS[id].lv = window.CP_LEVELS?.[id] || null;
for (const [id, dom, short] of [['nav', 0, 'Navette'], ['saut', 1, 'Saut'], ['grip', 2, 'Handgrip'], ['v30', 3, 'Sprint 30'], ['sit', 4, 'Sit and reach'], ['fla', 5, 'Flamant']]) Object.assign(TESTS[id], { dom: DOMS[dom], short, lv: window.CP_LEVELS?.[id] || null });
for (const [id, f] of Object.entries(window.CP_FICHES || {})) Object.assign(TESTS[id], { src: 'Fiche de poste, UFR STAPS Reims' }, f);
// Trois records fictifs à vérifier par l'enseignant : or, argent, bronze
const AVOIR = ['7/results/saut-1', '2/results/nav-1', '5/results/grip-1'].map(x => 'profiles/DemoParticipant' + x);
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
    Object.keys(TESTS).filter(t => !['v50', 'eq1', 'flx', 'gra'].includes(t)).forEach((t, j) => { if (i ? i > 5 && j > 4 : !(t in mine)) return;
      const v = i ? t === 'tm6' ? 480 + (k * 37) % 190 : t === 'ass' ? 18 + (k * 5) % 14 : +R[t][i % 2 ? 'F' : 'H'].q[(k * (j + 2)) % 19].toFixed(TESTS[t].dec) : mine[t], at = Date.now() - 36e5;
      m[`profiles/${c}/results/${t}-1`] = { test: t, v, ok: !(i === 2 && j === 1), at, by: 'team', ...(AVOIR.includes(`profiles/${c}/results/${t}-1`) ? {} : { val: 1 }) }; });
  });
  m['teams/a'] = { name: 'Team A', group: 'g1', members: codes.slice(0, 4), key: DEMO.team };
  m['teamAccess/' + DEMO.team] = { name: 'Team A', members: codes.slice(0, 4) };
  seedNoms(m);
  return m;
}

// Année universitaire : elle commence en août
const annee = at => { const d = new Date(at); return d.getFullYear() - (d.getMonth() < 7 ? 1 : 0); };

// Noms fictifs et second groupe, pour l'onglet Records
function seedNoms(m) {
  const an = annee(Date.now()), R = window.CP_REF.t, A = ['Hugo Lambert', 'Inès Moreau', 'Karim Benali', '', 'Lucas Petit', 'Chloé Garnier', 'Théo Marchand', 'Sarah Nguyen'], B = ['Nathan Roussel', 'Manon Leroy', 'Yanis Haddad', 'Jade Colin', 'Maxime Faure', 'Léa Fontaine', '', 'Emma Barbier'];
  A.forEach((n, i) => { const c = 'DemoParticipant' + (i + 1), p = m['profiles/' + c]; if (!p) return; p.ident = `G1${i % 2 ? 'F' : 'G'}${an}E${(i >> 1) + 1}`; if (n) m['names/' + c] = { prenom: n.split(' ')[0], nom: n.split(' ')[1], aff: i !== 4 }; });
  if (m['groups/g1']) m['groups/g1'].an = an;
  m['groups/g2'] = { name: 'Groupe 2', pub: 'demoStats2', at: 2, an: an - 1 };
  B.forEach((n, i) => {
    const c = 'DemoAncien' + (i + 1), s = i % 2 ? 'F' : 'H'; m['profiles/' + c] = { num: i + 1, group: 'g2', pub: 'demoStats2', age: AGES[1], sex: s, consent: true, active: true, ident: `G2${s === 'F' ? 'F' : 'G'}${an - 1}E${(i >> 1) + 1}` }; if (n) m['names/' + c] = { prenom: n.split(' ')[0], nom: n.split(' ')[1], aff: i !== 3 };
    Object.keys(TESTS).filter(t => !['v50', 'eq1', 'flx', 'gra'].includes(t)).forEach((t, j) => { m[`profiles/${c}/results/${t}-1`] = { test: t, v: t === 'tm6' ? 470 + (i * 41) % 190 : t === 'ass' ? 17 + (i * 5) % 14 : +R[t][s].q[(i * 5 + j * 7 + 3) % 19].toFixed(TESTS[t].dec), ok: true, at: Date.UTC(an - 1, 9, 14 + i, 9), by: 'team', val: 1 }; });
  });
}

// Démonstration déjà ouverte avec une version précédente : ajoute les fiches sans toucher aux textes saisis
function upgrade(m) {
  const ve = JSON.stringify(window.CP_EVAL_DEMO || 0); if (m['meta/eval']?.n !== ve) { seedEval(m); m['meta/eval'] = { n: ve }; }
  const n = m['meta/v']?.n || 0; if (n === 8) return;
  // Barème exact : remplace les seuils déduits, garde ceux saisis à la main
  for (const [id, lv] of Object.entries(window.CP_LEVELS || {})) { const t = m['tests/' + id]; if (t) t.lv = Object.fromEntries(['F', 'H'].map(s => [s, lv[s].map((h, i) => { const o = t.lv?.[s]?.[i]; return o?.s != null && !['nav', 'fla'].includes(id) ? { s: o.s } : h; })])); }
  if (n < 4) for (const [id, f] of Object.entries(TESTS)) { const t = m['tests/' + id]; if (!t) continue; for (const k of ['u', 'tr', 'mode']) if (f[k] != null) t[k] = f[k]; for (const [k] of PF) if (!t[k] && f[k]) t[k] = f[k]; }
  if (n && n < 6) seedNoms(m);
  if (n) for (const [k, d] of Object.entries(m)) if (k.includes('/results/')) { if (AVOIR.slice(n === 7 ? 1 : 0).includes(k)) delete d.val; else if (n < 7) d.val ??= 1; }   // les autres sont déjà vérifiés
  m['meta/v'] = { n: 8 };
}

let db, note = '', draft = {}, el = 0, t0 = 0, tick = 0, busy = false;
let tests = [], cur = '', me = null, stats = null, team = null, mates = [], itab = 'tests', ttab = 'team', tstats = null, rf = { t: '', y: '', g: '', s: '' };
let P = { tab: 'tests', gid: ls.get('cp-group'), groups: [], teams: [], people: [], old: [], archives: [], ed: '', qr: null };
const say = m => { note = m; const e = $('.msg'); if (e) e.textContent = m; };
// Séance terminée : stats/{pub}.lock = heure du verrouillage posée par l'enseignant (0 ou absent = saisie ouverte). Les règles Firestore l'appliquent aussi.
const FERME = 'Séance terminée : les résultats ne sont plus modifiables.';
const verrou = () => view() === 'team' ? !!tstats?.lock : view() === 'individuel' && !!stats?.lock;
const errTxt = e => e === FERME || (/permission/i.test(e?.code || e?.message) && verrou()) ? FERME : /permission/i.test(e?.code || e?.message) ? 'Accès refusé : le QR a peut-être été renouvelé.' : /unavailable|offline/i.test(e?.code || e?.message) ? 'Pas de réseau : réessayez une fois connecté.' : 'Erreur : ' + (e?.code || e?.message || e);
const test = id => tests.find(t => t.id === id) || tests[0];
const fmt = (v, t) => v.toLocaleString('fr-FR', { minimumFractionDigits: t.dec, maximumFractionDigits: Math.max(t.dec, 2) });
const unit = (t, v) => Math.abs(v) < 2 ? t.u.replace(/^(palier|perte)s$/, '$1') : t.u;
const num = s => { const x = String(s).trim().replace(',', '.').replace('−', '-'); return x === '' || !isFinite(x) ? null : +x; };
const last = (p, id) => p.res.filter(r => r.test === id).sort((a, b) => b.at - a.at)[0];
const recent = (p, id) => { const r = last(p, id); return r && Date.now() - r.at < 432e5 ? r : null; };   // passage en cours (moins de 12 h)
const secs = () => (el + (t0 ? performance.now() - t0 : 0)) / 1000;
const clock = () => { const d = Math.floor(secs() * 10); return Math.floor(d / 600) + ':' + String(Math.floor(d / 10) % 60).padStart(2, '0') + ',' + d % 10; };
const stop = () => { if (t0) { el += performance.now() - t0; t0 = 0; } clearInterval(tick); };
const clear = () => { aide = false; stop(); el = 0; draft = {}; note = ''; };
const opt = (a, v) => a.map(x => { const [k, l] = Array.isArray(x) ? x : [x, x || 'Non précisé']; return `<option value="${esc(k)}" ${k === v ? 'selected' : ''}>${esc(l)}</option>`; }).join('');

// ---- chargement ----
// Ordre des tests : d'abord ceux qui ont un barème (population générale), puis leur rang
const sansBar = t => +!Object.values(t.lv || {}).some(L => L.some(h => h.s != null));
// Tests de chaque batterie ; STAPS Fit : tous les tests sauf ceux de ONA, propres à une autre batterie. Un test peut être dans plusieurs batteries, avec une grille par batterie.
const LOTS = { onaps: ['ass', 'tm6'], ado: ['nav', 'saut', 'grip', 'sit'], s6: ['nav', 'saut', 'v30'], s2: ['nav', 'saut', 'v50'], cnosf: ['eq1', 'flx', 'gra', 'ass', 'tm6'] };
// Assis-debout et marche : Une seule grille, quelle que soit la population choisie.
const ONA = ['ass', 'tm6', 'v50', 'eq1', 'flx', 'gra'], ona = t => ONA.includes(t.id), popDe = t => ona(t) ? 'lv' : pop;
const utiles = vu => tests.filter(t => !ona(t) || vu(t));   // Décomptes : un test ONAPS ne compte que s'il a été passé
const parBat = f => [[tests.filter(t => !ona(t)), ''], ...['onaps', 's2', 'cnosf'].map(k => [tests.filter(t => ona(t) && LOTS[k].includes(t.id) && !(k === 'cnosf' && LOTS.onaps.includes(t.id))), BATS[k]])].filter(x => x[0].length).map(([L, n]) => f(L, n)).join('');
const loadTests = async () => { tests = (await db.list('tests')).sort((a, b) => ona(a) - ona(b) || sansBar(a) - sansBar(b) || a.rank - b.rank); for (const t of tests) { t.lvs ??= window.CP_LEVELS_STAPS?.[t.id]; if (t.id === 'sit' && t.lv?.H?.[2]?.s === 9.2) t.lv.H[2].s = 9.8; if (t.id === 'terrain' && !net(t.cons)) { t.cons = TESTS.terrain.cons; t.src ||= TESTS.terrain.src; } if (t.id === 'smbt' && !net(t.place)) t.place = TESTS[t.id].place; for (const k of ['cons', 'stop', 'place']) if (t.id === 'nav' && t[k] === window.CP_ANCIEN?.[k]) t[k] = TESTS.nav[k]; } if (!tests.some(t => t.id === cur)) cur = tests[0]?.id || ''; };
const loadPerson = async c => { const p = await db.get('profiles/' + c); if (!p || !p.active) return null; p.code = c; [p.res, p.id, p.ev] = await Promise.all([db.list(`profiles/${c}/results`), db.get('names/' + c).catch(() => null), db.list(`profiles/${c}/eval`).then(L => Object.fromEntries(L.map(x => [x.id, x]))).catch(() => ({}))]); return p; };
async function loadMe(c) { me = await loadPerson(c); stats = me ? await db.get('stats/' + me.pub).catch(() => null) : null; if (me && !me.sex) itab = 'profil'; suivreSeance('individuel', me?.pub); }
async function loadTeam(k) { team = await db.get('teamAccess/' + k); if (team) team.key = k; mates = team ? (await Promise.all(team.members.map(c => loadPerson(c).catch(() => null)))).filter(Boolean).sort((a, b) => a.num - b.num) : []; tstats = mates[0] ? await db.get('stats/' + mates[0].pub).catch(() => null) : null; suivreSeance('team', mates[0]?.pub); suivreAcces(k); }
// L'enseignant ferme ou rouvre la saisie : l'appli déjà ouverte suit aussitôt. Une course en cours est gardée et reprend si la saisie est rouverte dans l'heure.
const seances = {};
function suivreSeance(k, pub) {
  seances[k]?.(); seances[k] = pub && db.watchDoc('stats/' + pub, x => {
    const o = k === 'team' ? tstats : stats, change = !!o?.lock !== !!x.lock, chq = evSig(o) !== evSig(x); if (k === 'team') tstats = x; else stats = x;
    if (chq && view() === k) { if (qz && (qz.corr ? !x.ev?.[qz.id] : x.ev?.[qz.id]?.s !== 1)) { note = qz.corr ? 'Cette évaluation a été effacée.' : `L'évaluation est fermée.`; qz = null; } if (!change && !run && !ess) draw(); }
    if (!change || view() !== k) return;
    if (x.lock) { ess = null; lire = null; alerte = null; fi = false; manual = false; clear(); awake(false); } else { note = 'La saisie est rouverte.'; if (run && !(run.t0 && Date.now() - run.t0 < 36e5)) run = null; }
    draw();
  });
}
async function loadProf() {
  const [g, tm, pr, rs, ar, nm, sc, av, qu] = await Promise.all([db.list('groups'), db.list('teams'), db.list('profiles'), db.all('results'), db.list('archives'), db.list('names').catch(() => []), db.list('stats'), db.all('eval').catch(() => []), db.list('quiz').catch(() => [])]), copies = {}, noms = Object.fromEntries(nm.map(x => [x.id, x]));
  P.archives = ar;
  P.groups = g.sort((a, b) => a.at - b.at); P.teams = tm;
  for (const x of P.groups) { const s = sc.find(y => y.id === x.pub); x.lock = s?.lock || 0; x.ev = s?.ev || {}; x.evq = s?.evq || {}; }
  P.quiz = qu.sort((a, b) => a.n.localeCompare(b.n, 'fr')); for (const x of av) (copies[x.path.split('/')[1]] ??= {})[x.id] = x;
  const all = pr.map(p => ({ ...p, code: p.id, id: noms[p.id] || null, ev: copies[p.id] || {}, res: rs.filter(r => r.path.split('/')[1] === p.id) })).sort((a, b) => a.num - b.num);
  P.people = all.filter(p => p.active); P.old = all.filter(p => !p.active);   // anciens titulaires d'un numéro : restent dans la base anonyme
  if (!P.groups.some(x => x.id === P.gid)) P.gid = P.groups[0]?.id || '';
  for (const p of P.people) if (!p.ident) await donneCode(p);
  await publish(); await publishRef(); suivre(); await loadCons(); await publieCons();
}
// Onglet Résultats : une année, tous ses groupes ou un seul (P.rg), un genre. Par défaut, la dernière année qui a des résultats
const annees = () => { const y = [2024, 2025, 2026, annee(Date.now()), ...P.groups.map(anGr)], a = Math.min(...y); return Array.from({ length: Math.max(...y) - a + 1 }, (_, i) => a + i); };
const choix = () => {
  const y = P.an || Math.max(...P.groups.filter(g => P.people.some(p => p.group === g.id && p.res.length)).map(anGr), 0) || 2025, L = P.groups.filter(g => anGr(g) === y), g = L.find(x => x.id === P.rg) || (L.length === 1 ? L[0] : null), G = g ? [g] : L;   // g vide : toute la promotion
  return { y, L, g, G, ppl: P.people.filter(p => G.some(x => x.id === p.group) && (!P.sx || p.sex === P.sx)) };
};
const inGroup = () => P.people.filter(p => p.group === P.gid);
const values = (people, id) => people.filter(p => p.consent).map(p => last(p, id)).filter(r => r?.ok).map(r => r.v);
const retenus = (people, id) => people.filter(p => p.consent).flatMap(p => { const r = last(p, id); return r?.ok ? [{ v: r.v, s: p.sex }] : []; });   // avec le genre, pour le niveau
// Publie les valeurs du groupe, triées et sans code, pour les comparaisons de l'appli Individuel
async function publish() {
  const rec = recTop(recRows(false)), att = attente().filter(x => x.p.consent || x.p.id?.aff).map(x => ({ t: x.t.id, s: x.s, v: x.v, k: x.k, at: x.at }));   // att : valeurs en cours de vérification
  for (const g of P.groups) {
    const v = {}, ppl = P.people.filter(p => p.group === g.id);
    for (const t of tests) { const a = values(ppl, t.id).sort((x, y) => x - y); if (a.length >= MIN_STATS) v[t.id] = a; }
    const sig = JSON.stringify([v, g.name, rec, att]); if (g.sig !== sig) { g.sig = sig; await db.pose('stats/' + g.pub, { v, name: g.name, rec, att, at: Date.now() }); }
  }
}
// ---- identité, à part des résultats ----
// names/CODE = { prenom, nom, aff } : écrit par l'enseignant ; « aff », l'accord d'affichage, n'est modifié que par le participant.
const nomDe = p => [p.id?.prenom, p.id?.nom].filter(Boolean).join(' ');
// Pendant les tests : le nom, ou le numéro si l'enseignant ne l'a pas saisi
const nomOuNum = p => nomDe(p) || `N° ${p.num}`;
async function idEcrit(p, d) { if (p.id) { await db.patch('names/' + p.code, d); Object.assign(p.id, d); } else { await db.set('names/' + p.code, d); p.id = { ...d }; } }
const anGr = g => g.an || annee(g.at);
// Numéro du groupe : celui écrit dans son nom, sinon son rang
const numGr = g => (g.name.match(/(?:groupe|gr|g)\s*(\d{1,2})(?!\d)/i) || g.name.match(/(?:^|\D)(\d{1,2})$/) || [0, P.groups.indexOf(g) + 1])[1];
// Code lisible, comme G2F2025E1 : groupe, F ou G, année, étudiant. Jamais attribué deux fois. Il identifie, il ne donne accès à rien.
async function donneCode(p) {
  const g = P.groups.find(x => x.id === p.group); if (!g || !p.sex) return;
  const pre = `G${numGr(g)}${p.sex === 'F' ? 'F' : 'G'}${anGr(g)}E`; if (p.ident?.startsWith(pre)) return;
  const n = Math.max(0, g.der?.[pre] || 0, ...[...P.people, ...P.old].filter(x => x.ident?.startsWith(pre)).map(x => +x.ident.slice(pre.length))) + 1;
  g.der = { ...g.der, [pre]: n }; p.ident = pre + n; await db.patch('groups/' + g.id, { der: g.der }); await db.patch('profiles/' + p.code, { ident: p.ident });
}

// ---- groupes importés avec leurs résultats (Membres) ----
// Leurs résultats (r.imp) peuvent déjà figurer dans un fichier anonyme importé. sansDouble retire de ces fichiers autant de lignes identiques
// (test, genre, valeur) que la liste L en compte : chaque performance n'apparaît qu'une fois, et elle revient si le groupe est retiré.
const cleArch = (t, s, v) => [t, s, +v].join('|');
const importes = f => [...P.people, ...P.old].filter(f).flatMap(p => p.res.filter(r => r.imp).map(r => cleArch(r.test, p.sex, r.v)));
function sansDouble(L) {
  const n = {}; for (const k of L) n[k] = (n[k] || 0) + 1;
  return P.archives.map(a => ({ ...a, rows: a.rows.filter(x => { const [t, s, , v] = x.split('|'), k = cleArch(t, s, v); return !(n[k] && n[k]--); }) }));
}

// ---- records ----
// Une ligne par participant, test et année. Pour les applis Individuel et Team : le nom si le participant l'a accepté, sinon « Anonyme »
// s'il a accepté le partage de ses résultats ; les autres ne sont pas publiés. L'enseignant voit le numéro.
function recRows(prof) {
  const out = [], wait = new Set(attente().map(x => x.r)); let k = 0;
  for (const p of [...P.people, ...P.old]) {
    const g = P.groups.find(x => x.id === p.group); k++; const nom = (prof || p.id?.aff) && nomDe(p); if (!p.sex || !(prof || nom || p.consent)) continue;
    const top = {};
    for (const r of p.res) { const t = tests.find(x => x.id === r.test), y = g ? anGr(g) : annee(r.at), i = r.test + y; if (t && r.ok && (prof || !wait.has(r)) && (!top[i] || mieux(t, r.v, top[i].v))) top[i] = { t: r.test, s: p.sex, g: g?.name || 'Ancien groupe', y: String(y), v: r.v, at: r.at, n: nom || (prof ? p.ident || `N° ${p.num}` : 'Anonyme'), k, ...(wait.has(r) ? { w: 1 } : {}) }; }
    out.push(...Object.values(top));
  }
  for (const a of sansDouble(importes(p => prof || p.consent || (p.id?.aff && nomDe(p))))) for (const x of a.rows) { const [t, s, , v] = x.split('|'); k++; if (s) out.push({ t, s, g: 'Base importée', y: (a.name.match(/20\d\d/) || [String(new Date(a.at).getFullYear())])[0], v: +v, at: 0, n: 'Anonyme', k }); }
  return out;
}
const recTri = (t, a) => a.sort((x, y) => x.v === y.v ? x.at - y.at : mieux(t, x.v, y.v) ? -1 : 1);
// Les trois meilleurs de chaque case (test, genre, groupe, année) suffisent pour tous les filtres
function recTop(rows) {
  const c = {}; for (const r of rows) (c[[r.t, r.s, r.g, r.y]] ??= []).push(r);
  return Object.keys(c).sort().flatMap(i => recTri(test(c[i][0].t), c[i]).slice(0, 3));
}
const medal = n => `<svg class="md m${n}" viewBox="0 0 32 40" role="img" aria-label="${['Or', 'Argent', 'Bronze'][n - 1]}"><path d="M7 0h7l4 13h-7zM25 0h-7l-4 13h7z"/><circle cx="16" cy="25" r="14"/><circle class="in2" cx="16" cy="25" r="10.5"/><text x="16" y="30" text-anchor="middle">${n}</text></svg>`;
function podium(rows, t, s) {
  const vus = new Set(), a = recTri(t, rows.filter(r => r.t === t.id && r.s === s && (!rf.y || r.y === rf.y) && (!rf.g || r.g === rf.g))).filter(r => !vus.has(r.k) && vus.add(r.k)).slice(0, 3);
  return `<div><h4>${s === 'F' ? 'Femmes' : 'Hommes'}</h4>${a.length ? `<ol class="pod">${a.map(r => { const n = a.findIndex(x => x.v === r.v) + 1; return `<li>${medal(n)}<div><b>${esc(r.n)}</b><small>${esc(r.g)}, ${esc(r.y)}${r.w ? '<br><em>En attente</em>' : ''}</small></div><strong>${esc(mes(r.v, t))}</strong></li>`; }).join('')}</ol>` : '<p class="vide">Pas encore de record.</p>'}</div>`;
}
function recView(rows, at) {
  const u = k => [...new Set((rows || []).map(r => r[k]))].sort(), S = rf.s ? [rf.s] : ['F', 'H'];
  if (rf.y && !u('y').includes(rf.y)) rf.y = ''; if (rf.g && !u('g').includes(rf.g)) rf.g = ''; if (rf.t && !tests.some(t => t.id === rf.t)) rf.t = '';
  return `<section><h2>Records</h2><div class="rf">${[['t', 'Test', [['', 'Tous'], ...tests.map(t => [t.id, NAMES[t.id] || t.n])]], ['y', 'Année', [['', 'Toutes'], ...u('y').reverse()]], ['g', 'Groupe', [['', 'Tous'], ...u('g')]], ['s', 'Genre', [['', 'Tous'], ['F', 'Femmes'], ['H', 'Hommes']]]].map(([k, l, o]) => `<label>${l}<select id="rf-${k}" data-rf="${k}">${opt(o, rf[k])}</select></label>`).join('')}</div>${msg()}
${rows?.length ? `<div class="recs ${rf.t ? 'un' : ''}">${tests.filter(t => !rf.t || t.id === rf.t).map(t => `<article><h3 class="rt">${pic(t)}<span>${esc(t.n)}</span></h3><div class="${S.length > 1 ? 'fh' : ''}">${S.map(s => podium(rows, t, s)).join('')}</div></article>`).join('')}</div>${at ? `<p class="demo">Classement mis à jour le ${new Date(at).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}, à l'ouverture de l'appli Prof.</p>` : ''}` : "<p>Les records s'afficheront ici après les premiers tests.</p>"}</section>`;
}
// ---- alertes « Record battu » ----
const MEDS = ["d'or", "d'argent", 'de bronze'];
// Podium d'une liste de résultats : le meilleur de chaque personne (k), trois au plus
const trois = (t, L) => { const vus = new Set(); return recTri(t, [...L]).filter(x => !vus.has(x.k) && vus.add(x.k)).slice(0, 3); };
// Médaille prise par la valeur v à un podium : n = 1 or, 2 argent, 3 bronze ; null si elle ne bat personne
function prise(t, v, L) {
  const p = trois(t, L); if (!p.length || !mieux(t, v, p.at(-1).v)) return null;
  const n = p.filter(x => mieux(t, x.v, v)).length + 1; return { n, old: p[n - 1], egal: p[n - 1].v === v };
}
const titre = x => `Record ${MEDS[x.n - 1]} ${x.egal ? 'égalé' : 'battu'}`;
let alerte = null;   // { p, t, id, v, n, old, egal } : record à confirmer par l'utilisateur
const confirmes = new Set(), cleRec = (p, t, v) => [p.code, t.id, v].join();
function guette(p, t, r, o) {   // après chaque enregistrement ; o = le résultat que celui-ci remplace
  if (confirmes.has(cleRec(p, t, r.v)) || (o?.ok && o.v === r.v) || !r.ok || !p.sex || view() === 'prof') return;
  const S = view() === 'team' ? tstats : stats, bon = x => x.test === t.id && x.ok && x !== r && x !== o;
  // Podium publié par l'appli Prof, avec les valeurs en cours de vérification, puis les résultats de cet appareil qui n'y sont pas encore
  let L = [...(S?.rec || []), ...(S?.att || []).map(x => ({ ...x, w: 1 }))].filter(x => x.t === t.id && x.s === p.sex); if (!L.length) return;
  if (o) L = L.filter(x => !(x.at === o.at && x.v === o.v));
  if (p.res.some(x => bon(x) && !mieux(t, r.v, x.v))) return;   // pas mieux que son propre résultat
  for (const x of view() === 'team' ? mates : [me]) if (x.sex === p.sex) { const R = x.res.filter(bon), k = L.find(y => R.some(z => z.at === y.at && z.v === y.v))?.k ?? x.code; L.push(...R.map(z => ({ v: z.v, at: z.at, k }))); }
  const m = prise(t, r.v, L); if (m) { alerte = { ...m, p, t, id: r.id, v: r.v }; navigator.vibrate?.([120, 80, 120, 80, 240]); }
}
const alerteView = () => { const { p, t, v, n, old, egal } = alerte; return `<div class="veil"></div><div class="aide alr" role="alertdialog" aria-labelledby="alt">${medal(n)}<h2 id="alt">${titre(alerte)} !</h2>
<p class="big">${esc(mes(v, t))}</p><p>${view() === 'team' ? `${esc(nomOuNum(p))}, ` : ''}${esc(t.n)}, ${p.sex === 'F' ? 'femmes' : 'hommes'}${egal ? '' : `<br>Ancien record ${MEDS[n - 1]} : ${esc(mes(old.v, t))}${old.w ? ' (en attente de validation)' : ''}`}</p>
<p><b>Le protocole a-t-il été respecté ?</b><br>Votre enseignant sera prévenu et validera ce record.</p>${t.cons ? `<details><summary>Revoir les consignes</summary>${rich(t.cons)}</details>` : ''}
<button class="p go" data-a="alok">Oui, protocole respecté</button><button data-a="alko">Non, ${ess && !['equi'].includes(MES[ess.id].vue) ? 'compter cet essai comme nul' : 'classer hors protocole'}</button></div>`; };
// Prof : résultats du podium actuel qui y ont pris la place d'un autre et que l'enseignant n'a pas encore validés (val). Compléter un podium vide n'est pas battre un record.
function attente() {
  const out = [], arch = sansDouble(importes(() => true)), gens = [...P.people, ...P.old].map((p, i) => ({ p, k: i + 1 }));
  for (const t of tests) for (const s of ['F', 'H']) {
    const L = [...arch.flatMap((a, i) => a.rows.map(x => x.split('|')).filter(x => x[0] === t.id && x[1] === s).map((x, j) => ({ v: +x[3], at: 0, fix: 1, k: `a${i}-${j}` }))),
      ...gens.filter(({ p }) => p.sex === s).flatMap(({ p, k }) => p.res.filter(r => r.test === t.id && r.ok).map(r => ({ v: r.v, at: r.at, fix: r.val, k, p, r })))].sort((a, b) => a.at - b.at);
    const top = trois(t, L), der = top.at(-1);
    for (const x of L) {
      if (x.fix || mieux(t, der.v, x.v) || L.some(y => y.k === x.k && (mieux(t, y.v, x.v) || (y.v === x.v && y.at < x.at)))) continue;
      const avant = L.slice(0, L.indexOf(x)), m = prise(t, x.v, avant); if (!m) continue;
      const n = top.filter(y => mieux(t, y.v, x.v)).length + 1, old = trois(t, avant)[n - 1] || m.old; out.push({ ...x, t, s, n, old, egal: old.v === x.v });
    }
  }
  return out.sort((a, b) => b.at - a.at);
}
const cle = x => `${x.p.code}/${x.r.id}`, qui = p => nomDe(p) || p.ident || `N° ${p.num}`;
// Arrivée des résultats en direct tant que l'appli Prof est ouverte
let suivi = null;
function suivre() {
  P.vus = new Set(attente().map(cle)); if (suivi) return;
  suivi = db.watch('results', rs => {
    const par = {}; for (const r of rs) (par[r.path.split('/')[1]] ??= []).push(r); for (const p of [...P.people, ...P.old]) p.res = par[p.code] || [];
    const L = attente(), neuf = L.filter(x => !P.vus.has(cle(x))); P.vus = new Set(L.map(cle)); if (view() !== 'prof') return;
    if (neuf.length) { P.tard = false; publish().catch(e => say(errTxt(e))); if (!sonOn()) sonne(); }   // pas de bip par-dessus la bande-son
    if (P.tab === 'records' && !son && !draft.sure) draw(); else profAlerte();
  }, () => { suivi = null; });
  // Copies de l'évaluation : même principe. La page n'est pas redessinée pendant une confirmation, une modification ou la lecture d'une copie ; le tableau suit au geste suivant.
  db.watch('eval', L => {
    const par = {}; for (const x of L) (par[x.path.split('/')[1]] ??= {})[x.id] = x; const S = () => P.people.map(p => Object.keys(p.ev)).join(), a = S(); for (const p of P.people) p.ev = par[p.code] || {}; P.evko = 0;
    if (a !== S() && view() === 'prof' && P.tab === 'resultats' && P.rv === 'q' && !P.cop && !draft.sure && !busy && !son && document.activeElement?.tagName !== 'SELECT') draw();
  }, () => { P.evko = 1; if (view() === 'prof' && P.tab === 'resultats' && P.rv === 'q') draw(); });
}
function profAlerte() {   // bandeau hors de la page, pour ne pas interrompre une saisie ; il attend la fin de la bande-son
  let e = $('#al'); if (!e) { e = document.createElement('div'); e.id = 'al'; e.setAttribute('role', 'status'); document.body.append(e); }
  const L = view() === 'prof' && db?.teacher ? attente() : [], x = L[0]; if ($('#pnav')) $('#pnav').innerHTML = db?.teacher ? ptabs() : '';
  e.hidden = !L.length || P.tard || P.tab === 'records' || !!son; document.body.classList.toggle('al', !e.hidden); if (e.hidden) { e.innerHTML = ''; return; }
  e.innerHTML = `${medal(x.n)}<div><b>${L.length > 1 ? `${L.length} records en attente de validation` : `${titre(x)}, à valider`}</b><br>${esc(qui(x.p))} : ${esc(mes(x.v, x.t))}, ${esc(x.t.n)}</div><button class="p" data-a="tab" data-v="records">Voir la liste</button><button data-a="tard">Plus tard</button>`;
}
function attenteView() {
  const L = attente(); if (!L.length && !P.refus) return '<section class="av"><h2>En attente de validation</h2><p>Aucun record en attente.</p></section>';
  return `<section class="av"><h2>En attente de validation${L.length ? ` (${L.length})` : ''}</h2>${L.length ? "<p>Validez-les quand vous voulez : la liste est conservée. D'ici là, ces records n'apparaissent pas dans les applis utilisateur et Team.</p>" : ''}${P.refus ? `<p class="row"><span>Record de ${esc(qui(P.refus.p))} refusé : résultat classé hors protocole.</span><button data-a="arev">Annuler ce refus</button></p>` : ''}
${L.map(x => `<article>${medal(x.n)}<div><b>${esc(qui(x.p))}</b><small>${esc([nomDe(x.p) && x.p.ident, P.groups.find(g => g.id === x.p.group)?.name, x.r.imp ? `importé, ${x.r.an}` : new Date(x.at).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }), x.r.imp ? '' : x.r.by === 'team' ? 'saisi en Team' : 'saisi en solo'].filter(Boolean).join(', '))}</small></div><div><b>${esc(x.t.n)}, ${x.s === 'F' ? 'femmes' : 'hommes'}</b><small>${titre(x)}${x.egal ? '' : `, ancien : ${esc(mes(x.old.v, x.t))}`}</small></div><strong>${esc(mes(x.v, x.t))}</strong><div class="row ac"><button class="p" data-a="aval" data-v="${esc(cle(x))}">Valider</button><button data-a="aref" data-v="${esc(cle(x))}">Refuser</button></div></article>`).join('')}</section>`;
}
// Base anonyme : résultats importés et résultats des participants ayant donné leur accord, sous la forme { t: test, s: sexe, a: âge, v: valeur }
const baseRows = () => [...sansDouble(importes(p => p.consent)).flatMap(a => a.rows.map(x => { const [t, s, g, v] = x.split('|'); return { t, s, a: g, v: +v }; })),
  ...[...P.people, ...P.old].filter(p => p.consent).flatMap(p => tests.map(t => last(p, t.id)).filter(r => r?.ok).map(r => ({ t: r.test, s: p.sex, a: p.age, v: r.v })))];
const quant = (a, p) => { const i = (a.length - 1) * p, j = Math.floor(i); return +(a[j] + (a[Math.min(j + 1, a.length - 1)] - a[j]) * (i - j)).toFixed(2); };
// Repères publiés pour les bilans : des centiles par test et par sexe, jamais de valeurs individuelles
async function publishRef() {
  if (!P.archives.length) return;
  const rows = baseRows(), t = {};
  for (const x of tests) for (const s of ['F', 'H']) { const a = rows.filter(r => r.t === x.id && r.s === s).map(r => r.v).sort((p, q) => p - q); if (a.length >= MIN_REF) (t[x.id] ??= {})[s] = { n: a.length, q: Array.from({ length: 19 }, (_, i) => quant(a, (i + 1) / 20)) }; }
  await db.set('refs/base', { label: 'Base anonyme', t });
}
const syncTeam = t => db.set('teamAccess/' + t.key, { name: t.name, members: t.members, ...(t.cons ? { e: t.id, cons: t.cons, ouv: !!P.te?.[t.id] } : {}), ...(t.raz ? { raz: t.raz, vers: P.cons?.id || '' } : {}) });
const addResult = async (p, t, v, ok, by, tries, o, muet) => { if (verrou()) throw FERME; const d = { test: t.id, v, ok, at: Date.now(), by, ...(tries ? { tries } : {}) }, id = `${t.id}-${d.at}`; await db.set(`profiles/${p.code}/results/${id}`, d); const r = { ...d, id }; p.res.push(r); if (!muet) guette(p, t, r, o); };
const delResult = async (p, r) => { if (verrou()) throw FERME; await db.del(`profiles/${p.code}/results/${r.id}`); p.res = p.res.filter(x => x !== r); };

// ---- QR codes ----
const embedded = self !== top;
const base = () => (ls.get('cp-url') || (embedded || location.protocol === 'file:' ? '' : location.href.split(/[?#]/)[0])).replace(/[^/]*$/, '');
const link = (kind, c) => base() ? `${base()}${{ team: 'team.html#t=', vierge: 'team.html#e=' }[kind] || 'individuel.html#c='}${c}` : '';
const svg = txt => { const q = qrcode(0, 'M'); q.addData(txt); q.make(); return q.createSvgTag(5, 8); };
const card = (title, sub, kind, c, screen) => { const l = link(kind, c); return `<div class="qr"><b>${esc(title)}</b><br>${esc(sub)}${l ? svg(l) : '<p>Le QR code apparaîtra quand l\'adresse de l\'appli sera renseignée dans Paramètres.</p>'}${screen ? `<code>Code : ${esc(c)}</code>` : 'Scannez pour ouvrir votre appli'}</div>`; };

// PDF des QR codes d'un groupe, écrit sans bibliothèque : A4, trois colonnes, douze fiches par page. kind : 'ind' ou 'team' ; L = [{ titre, sous, code }]
const CP1252 = { '€': 128, '‚': 130, '„': 132, '…': 133, 'Š': 138, 'Œ': 140, 'Ž': 142, '‘': 145, '’': 146, '“': 147, '”': 148, '•': 149, '–': 150, '—': 151, 'š': 154, 'œ': 156, 'ž': 158, 'Ÿ': 159 };
const latin = s => [...String(s)].map(c => c.charCodeAt(0) < 256 ? c : CP1252[c] ? String.fromCharCode(CP1252[c]) : [...c.normalize('NFD')].filter(x => x.charCodeAt(0) < 256).join('') || '?').join('');
function pdfQR(entete, kind, L) {
  const ctx = document.createElement('canvas').getContext('2d'), n2 = x => +x.toFixed(2), W = 595.28, H = 841.89, M = 34, G = 12, HAUT = 62, w = (W - 2 * M - 2 * G) / 3, h = (H - HAUT - M - 3 * G) / 4;
  // Texte centré en x, réduit s'il dépasse la largeur max
  const txt = (t, x, y, size, gras, max) => { ctx.font = `${gras ? 'bold ' : ''}100px Helvetica, Arial, sans-serif`; const l = ctx.measureText(t).width / 100, z = max ? Math.min(size, max / l) : size; return `BT /F${gras ? 2 : 1} ${n2(z)} Tf ${n2(max ? x - l * z / 2 : x)} ${n2(y)} Td (${latin(t).replace(/[\\()]/g, '\\$&')}) Tj ET\n`; };
  const pages = []; for (let i = 0; i < L.length; i += 12) pages.push(L.slice(i, i + 12));
  const flux = pages.map((pg, k) => txt(entete, M, H - 42, 14, true) + txt(`Page ${k + 1} sur ${pages.length}`, W - M - 60, H - 42, 10) + pg.map((f, i) => {
    const x = M + (i % 3) * (w + G), y = H - HAUT - Math.floor(i / 3) * (h + G) - h, c = x + w / 2, cote = 100, q = qrcode(0, 'M'); q.addData(link(kind, f.code)); q.make();
    const N = q.getModuleCount(), m = cote / N, x0 = c - cote / 2, y0 = y + 36 + cote; let r = '';
    for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) if (q.isDark(a, b)) { let e = b; while (e + 1 < N && q.isDark(a, e + 1)) e++; r += `${n2(x0 + b * m)} ${n2(y0 - (a + 1) * m)} ${n2((e - b + 1) * m)} ${n2(m + .05)} re\n`; b = e; }
    return `0.7 G 0.6 w ${n2(x)} ${n2(y)} ${n2(w)} ${n2(h)} re S 0 g\n${r}f\n` + txt(f.titre, c, y + h - 17, 12, true, w - 14) + (f.sous ? txt(f.sous, c, y + h - 30, 9, false, w - 14) : '') + txt(kind === 'team' ? 'Scannez avec la tablette de la Team' : 'Scannez pour ouvrir votre appli', c, y + 20, 8.5, false, w - 14) + txt('Code : ' + f.code, c, y + 8, 7.5, false, w - 14);
  }).join(''));
  const obj = ['<< /Type /Catalog /Pages 2 0 R >>', `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${5 + 2 * i} 0 R`).join(' ')}] >>`, ...['Helvetica', 'Helvetica-Bold'].map(f => `<< /Type /Font /Subtype /Type1 /BaseFont /${f} /Encoding /WinAnsiEncoding >>`)];
  flux.forEach((f, i) => obj.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${6 + 2 * i} 0 R >>`, `<< /Length ${f.length} >>\nstream\n${f}\nendstream`));
  let d = '%PDF-1.4\n'; const pos = obj.map((o, i) => { const p = d.length; d += `${i + 1} 0 obj\n${o}\nendobj\n`; return p; }), x = d.length;
  d += `xref\n0 ${obj.length + 1}\n0000000000 65535 f \n${pos.map(p => String(p).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${obj.length + 1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`;
  return new Blob([Uint8Array.from(d, c => c.charCodeAt(0))], { type: 'application/pdf' });
}

// ---- blocs communs ----
const rich = x => esc(x).split('\n').reduce((o, l) => { if (/^\s*[•-] /.test(l)) (Array.isArray(o.at(-1)) ? o.at(-1) : (o.push([]), o.at(-1))).push(l.replace(/^\s*[•-] /, '')); else if (l.trim()) o.push(l); return o; }, []).map(x => Array.isArray(x) ? `<ul>${x.map(l => `<li>${l}</li>`).join('')}</ul>` : `<p>${x}</p>`).join('');
// Schémas retirés à la demande de l'enseignant, encore cités par les tests déjà créés dans la base
const LIMIT = 60;                                  // flamant : une minute d'équilibre cumulée
const chrono = (t, use) => t.mode !== 'loss' && t.u !== 's' ? '' : `<div class="clock"><span class="big" id="clk">${clock()}</span><button class="p" data-a="go" ${t.mode === 'loss' && el >= LIMIT * 1000 ? 'disabled' : ''}>${t0 ? 'Arrêter' : el ? 'Reprendre' : 'Démarrer'}</button><button data-a="zero">Remettre à zéro</button>${use && t.u === 's' ? '<button data-a="use">Reporter le temps</button>' : ''}</div>
${t.mode === 'loss' ? `<div class="clock"><span class="big" id="loss">${draft.loss || 0} <small>perte${draft.loss > 1 ? 's' : ''}</small></span><button class="p" data-a="loss" ${t0 ? '' : 'disabled'}>Perte d'équilibre</button><button data-a="unloss" ${draft.loss ? '' : 'disabled'}>Retirer une perte</button></div>` : ''}`;
const HANDS = ['Main dominante 1', 'Main non dominante 1', 'Main dominante 2', 'Main non dominante 2'];
const labels = t => t.mode === 'hands' ? HANDS : t.mode === 'loss' ? ['Pertes en 1 minute'] : t.tr === 1 ? ['Résultat'] : Array.from({ length: t.tr }, (_, i) => 'Essai ' + (i + 1));
// Essais d'un résultat, à remettre dans leurs cases
const spread = (t, r) => (r.tries || (t.mode === 'hands' ? [] : [r.v])).map(x => x == null || x === '' || x === 'N' ? '' : String(x).replace('.', ','));
// Résultat retenu à partir des essais saisis
function compute(t, raw) {
  const v = raw.map(x => (x ?? '').trim() ? num(x) : undefined), f = v.filter(x => x !== undefined);
  if (!f.length) return { empty: true, err: 'Entrez au moins un essai, en chiffres.' };
  if (f.includes(null)) return { err: 'Entrez les essais en chiffres.' };
  if ((t.id === 'nav' || ['ass', 'tm6', 'eq1', 'flx'].includes(t.id) || t.mode === 'loss') && f.some(x => x < 0 || !Number.isInteger(x))) return { err: 'Entrez un nombre entier.' };
  if (t.id === 'flx' && f.some(x => x < 1 || x > 5)) return { err: 'Entrez un nombre de 1 à 5.' };
  if (t.id === 'eq1' && f.some(x => x > 60)) return { err: 'Le test dure 60 secondes au maximum.' };
  if (t.mode === 'hands') { const d = [v[0], v[2]].filter(x => x !== undefined), n = [v[1], v[3]].filter(x => x !== undefined); if (!d.length || !n.length) return { err: 'Il faut au moins un essai de chaque main.' }; return { v: +((Math.max(...d) + Math.max(...n)) / 2).toFixed(2), tries: v.map(x => x ?? null) }; }
  return { v: t.low ? Math.min(...f) : Math.max(...f), tries: v.map(x => x ?? null) };
}
// ---- navette en direct ----
// Calé sur la bande-son de l'équipe (mesurée bip par bip) : 8 km/h au départ, + 0,5 km/h à chaque minute exacte, un bip tous les 20 m.
// Première minute = départ (0), puis palier 1 à 8,5 km/h comme sur la fiche de poste, jusqu'au palier 20 à 18 km/h.
// Un palier est compté quand le trajet en cours au moment de l'annonce est terminé.
const PAL = [7, 7, 8, 8, 8, 9, 9, 9, 10, 11, 11, 11, 12, 12, 12, 13, 13, 14, 14, 15, 14], TRAJET = 20;
let run = null, runTick = 0, aide = false, manual = false, fi = false;   // run : { who, t0, end, n, log, pal, ok }
const runner = () => APP === 'team' || (APP === 'demo' && view() === 'team') ? mates.find(p => p.code === run.who) : me;
const runMs = () => run.t0 ? (run.end || Date.now()) - run.t0 : 0;
const mmss = ms => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const dist = m => m.toLocaleString('fr-FR') + ' m';
// n trajets parcourus : paliers terminés, trajets faits et à faire dans le palier en cours
const palier = n => { let p = 0; while (p < PAL.length && n >= PAL[p]) n -= PAL[p++]; return { p, k: p < PAL.length ? n : 0, of: PAL[Math.min(p, PAL.length - 1)] }; };
const vit = p => (8 + Math.min(p, PAL.length - 1) / 2).toLocaleString('fr-FR');
const faits = n => Math.max(0, palier(n).p - 1);             // paliers validés, le départ ne compte pas
const runN = () => run.log.length - (deuxRetards() ? 1 : 0);   // log : 1 = à l'heure, 0 = en retard. Un trajet en retard compte, sauf le second de suite, qui arrête le test
// Un retard ne tient que jusqu'au trajet validé suivant ; deux retards de suite terminent le test
const enRetard = () => run.log.at(-1) === 0, deuxRetards = () => enRetard() && run.log.at(-2) === 0;
const live = r => r?.tries?.length === 4 && r.test === 'nav';
const record = p => p.res.filter(r => live(r) && r.ok).sort((a, b) => b.tries[1] - a.tries[1])[0];
const keepRun = () => ls.set('cp-run', run ? JSON.stringify(run) : '');   // une page rechargée par erreur ne perd pas le test
function runClock() { clearInterval(runTick); if (run?.t0 && !run.end) runTick = setInterval(() => { const e = $('#rt'); if (e) e.textContent = mmss(runMs()); }, 250); }
let lock = null; const awake = on => { if (on) navigator.wakeLock?.request('screen').then(l => { lock = l; }, () => {}); else { lock?.release?.().catch(() => {}); lock = null; } };
document.addEventListener('visibilitychange', () => { if (!document.hidden && ((run?.t0 && !run.end) || (sonOn() && !son.pause && !son.fini))) awake(true); });
function liveView() {
  const t = test('nav'), p = runner(), n = runN(), g = palier(n), m = n * TRAJET, rec = record(p), L = enRetard();
  const top = `<div class="lt">${pic(test('nav'))}<b>${esc(nomOuNum(p))}<small>${esc(court(test('nav')))}</small></b><button class="i" data-a="aide" aria-label="Consignes">i</button><button data-a="rquit" class="x">${draft.sure === 'rquit,1' ? 'Abandonner ce passage ?' : 'Quitter'}</button></div>`;
  if (run.end) return `<div class="live fin">${top}<h2>Test terminé</h2>${note ? `<p class="rec">${esc(note)}</p>` : ''}<div class="pv"><button data-a="radj" data-v="-1" aria-label="Un palier de moins">−</button><div><div class="big">${run.pal}</div>${run.pal > 1 ? 'paliers validés' : 'palier validé'}</div><button data-a="radj" data-v="1" aria-label="Un palier de plus">+</button></div>
<div class="duo"><div><div class="big">${dist(m)}</div>parcourus</div><div><div class="big">${mmss(runMs())}</div>de course</div></div>${rec ? `<p class="rec">${m > rec.tries[1] ? `Record personnel battu de ${dist(m - rec.tries[1])} !` : `Record personnel : ${dist(rec.tries[1])}`}</p>` : ''}
<label class="c"><input type="checkbox" id="rok" ${run.ok ? 'checked' : ''}><span>Protocole respecté</span></label><button class="p go" data-a="rsave">Enregistrer</button><button data-a="rback">${deuxRetards() ? 'Erreur de saisie : reprendre le test' : 'Reprendre le test'}</button></div>`;
  return `<div class="live">${top}<div class="ph"><div><small>Palier</small><div class="big">${Math.min(g.p, PAL.length - 1)}</div></div><div><small>Vitesse</small><div class="big">${vit(g.p)} <small>km/h</small></div></div></div>
<div class="jg" role="img" aria-label="Palier ${g.p} : ${g.k} trajets sur ${g.of}">${Array.from({ length: g.of }, (_, i) => `<i class="${i < g.k || g.p === PAL.length ? 'on' : ''}"></i>`).join('')}</div>
<div class="ps" aria-hidden="true">${PAL.map((_, i) => `<span class="${i < g.p ? 'on' : i === g.p ? 'now' : ''}">${i}</span>`).join('')}</div>
<div class="duo"><div><div class="big">${dist(m)}</div>distance</div><div><div class="big" id="rt">${mmss(runMs())}</div>temps</div></div>
<p class="rec" role="status">${L ? '<b class="off">1 retard : au prochain, le test est terminé.</b>' : note ? esc(note) : aff() === 'rien' ? '' : rec ? (m > rec.tries[1] ? 'Record personnel battu !' : `Record personnel à battre : ${dist(rec.tries[1])}, encore ${dist(rec.tries[1] - m)}`) : ''}</p>${affRec() ? `<p class="rec rg">${recTxt(p, t)}</p>` : ''}
${run.t0 ? `<button class="p go" data-a="rtr">Trajet validé<small>20 m</small></button><div class="q duo2"><button data-a="rlate" class="${L ? 'lt1' : ''}">${L ? '2e retard : fin du test' : 'Retard'}</button><button data-a="rundo" ${run.log.length ? '' : 'disabled'}>Annuler</button></div>${regles(t)}<button class="end" data-a="rend">Terminer le test</button>` : '<button class="p go" data-a="rstart">Démarrer<small>avec la bande-son</small></button>'}</div>`;
}
// ---- bande-son du test navette (appli Prof) : le MP3 de l'équipe, gardé sur l'appareil, ou des bips créés par l'appli ----
const BIPS = []; for (let n = 1, t = 0, v = 8, d = 0; v <= 18;) { const m = v / 3.6 * 60; if (n * TRAJET - d > m) { d += m; t += 60; v += .5; } else BIPS.push(t + (n++ * TRAJET - d) / (v / 3.6)); }
const MP3 = { size: 24041320, t0: 34.96, k: 1.00117 };   // premier bip à 34,96 s ; l'enregistrement avance 0,117 % moins vite que le protocole
let mp3 = null;                                           // le fichier choisi
const idb = f => new Promise((ok, ko) => { const q = indexedDB.open('cp-son', 1); q.onupgradeneeded = () => q.result.createObjectStore('f'); q.onerror = () => ko(q.error); q.onsuccess = () => { const x = f(q.result.transaction('f', 'readwrite').objectStore('f')); x.onsuccess = () => ok(x.result); x.onerror = () => ko(x.error); }; });
let son = null, sonTimer = 0;   // son : { ctx, t0 (bips de l'appli) ou au (MP3), i : prochain bip à programmer, n : bips passés, m : minutes annoncées, pause, fini }
const sonOn = () => !!(son?.ctx || son?.au), sonNow = () => son.au ? (son.au.currentTime - MP3.t0) / MP3.k : son.ctx ? son.ctx.currentTime - son.t0 : 0;
const voix = x => { try { const u = new SpeechSynthesisUtterance(x); u.lang = 'fr-FR'; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { /* pas de voix sur cet appareil : les bips suffisent */ } };
function bip(ctx, at, f = 880, d = .22) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'square'; o.frequency.value = f; o.connect(g); g.connect(ctx.destination);
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.5, at + .01); g.gain.setValueAtTime(.5, at + d - .02); g.gain.linearRampToValueAtTime(0, at + d); o.start(at); o.stop(at + d);
}
const newCtx = () => new (window.AudioContext || window.webkitAudioContext)();
function sonStop() { clearInterval(sonTimer); son?.ctx?.close(); if (son?.au) { son.au.pause(); URL.revokeObjectURL(son.au.src); } son = null; try { speechSynthesis.cancel(); } catch (e) { /* sans voix */ } awake(false); }
function sonLoop() {   // l'horloge audio fait foi : les bips sont programmés trois secondes à l'avance, l'affichage suit
  if (!sonOn() || son.fini) return;
  const { ctx } = son, now = sonNow();
  if (ctx) {
    for (; son.i < BIPS.length && BIPS[son.i] < now + 3; son.i++) bip(ctx, son.t0 + BIPS[son.i]);
    while (son.m < 20 && now >= (son.m + 1) * 60) if (++son.m > 1) voix(`Palier ${son.m - 1} terminé`);
  }
  while (son.n < BIPS.length && BIPS[son.n] <= now) son.n++;
  if (son.n === BIPS.length) { son.fini = true; clearInterval(sonTimer); awake(false); if (ctx) setTimeout(() => voix('Test terminé'), 800); draw(); return; }
  const e = $('#sg'); if (e) e.innerHTML = sonGauge();
}
function sonGauge() {
  const now = sonNow(), g = palier(son.n), p = Math.min(g.p, PAL.length - 1);
  return `<div class="ph"><div><small>Palier</small><div class="big">${p}</div></div><div><small>Vitesse</small><div class="big">${vit(p)} <small>km/h</small></div></div></div>
<div class="jg">${Array.from({ length: g.of }, (_, i) => `<i class="${i < g.k || son.fini ? 'on' : ''}"></i>`).join('')}</div><div class="ps" aria-hidden="true">${PAL.map((_, i) => `<span class="${i < g.p ? 'on' : i === g.p ? 'now' : ''}">${i}</span>`).join('')}</div>
<div class="duo"><div><div class="big">${dist(son.n * TRAJET)}</div>distance</div><div><div class="big">${now < 0 ? 'Départ dans ' + Math.ceil(-now) : mmss(now * 1000)}</div>${now < 0 ? 'secondes' : 'temps'}</div></div>`;
}
const sonView = () => `<div class="live"><div class="lt"><b>Bande-son</b><button data-a="squit" class="x">${draft.sure === 'squit,1' ? 'Arrêter la bande-son ?' : 'Quitter'}</button></div><div id="sg">${sonGauge()}</div>${son.fini ? '<p class="rec">Test terminé : 20 paliers.</p>' : sonOn() ? `<button class="p go" data-a="spause">${son.pause ? 'Reprendre' : 'Pause'}</button>` : `${mp3 ? '<button class="p go" data-a="smp3">Lancer ma bande-son<small>départ au premier bip, après 35 s</small></button>' : '<label class="btn p go" for="sonfile"><span>Choisir ma bande-son<small>le MP3 reste sur cet appareil</small></span></label><input type="file" id="sonfile" accept="audio/*,.mp3">'}<div class="q duo2"><button data-a="sgo">Bips de l'appli</button>${mp3 ? '<button data-a="sdel">Retirer mon MP3</button>' : '<button data-a="stry">Essayer ces bips</button>'}</div>${msg()}`}</div>`;
// ---- tests mesurés, essai par essai ----
// Un essai vaut sa mesure, 'N' s'il est nul, null s'il reste à faire. Chaque essai est enregistré dès sa validation.
const metre = x => x + ' m', kilo = x => x + ' kg', centi = x => String(x).replace('-', '−') + ' cm', seconde = x => virg(x) + ' s';
const MES = {   // min et max : échelle affichée ; bas et lim : mesures acceptées ; pas : boutons − et + ; rep : repères de l'échelle
  saut: { min: 0, max: 340, bas: 1, lim: 340, base: 200, pas: 1, rep: [100, 200, 300], ech: x => metre(x / 100), larg: 3.1, vue: 'arc', qui: 'Qui saute ?', ok: 'Valider le saut', nul: 'Saut nul', vide: 'Aucun saut valable' },
  grip: { min: 0, max: 80, bas: .1, lim: 100, base: 30, pas: .1, rep: [20, 40, 60], ech: kilo, larg: 3.7, vue: 'mains', qui: 'Qui serre ?', ok: "Valider l'essai", nul: 'Essai nul', vide: 'Résultat incomplet', noms: ['Dom. 1', 'Non dom. 1', 'Dom. 2', 'Non dom. 2'], tenir: ['Serrez !', 'Relâchez'] },
  smbt: { min: 0, max: 12, bas: .1, lim: 25, base: 6, pas: .1, rep: [2, 4, 6, 8, 10], ech: metre, larg: 3.7, vue: 'arc', qui: 'Qui lance ?', ok: 'Valider le lancer', nul: 'Lancer nul', vide: 'Aucun lancer valable', avant: "D'abord une tentative, pour placer le juge mesure." },
  v30: { min: 3.5, max: 6, bas: 2, lim: 30, base: 5, pas: .01, rep: [5.5, 5, 4.5, 4], ech: seconde, larg: 4, vue: 'course', fixe: true, chrono: true, dist: 30, qui: 'Qui court ?', ok: 'Valider le temps', nul: 'Course nulle', vide: 'Aucune course valable', avant: 'Démarrez au passage de la 1re porte, ou entrez le temps.' },
  v50: { min: 6, max: 14, bas: 4, lim: 60, base: 9, pas: .01, rep: [12, 10, 8], ech: seconde, larg: 4, vue: 'course', fixe: true, chrono: true, dist: 50, qui: 'Qui court ?', ok: 'Valider le temps', nul: 'Course nulle', vide: 'Aucune course valable', avant: 'Lancez le chrono, ou entrez le temps.' },
  terrain: { min: 3, max: 5, bas: 1, lim: 60, base: 4, pas: .01, rep: [4.5, 4, 3.5], ech: seconde, larg: 4, vue: 'course', fixe: true, chrono: true, qui: 'Qui court ?', ok: 'Valider le temps', nul: 'Course nulle', vide: 'Aucune course valable', avant: 'Lancez le chrono, ou entrez le temps.' },
  sit: { min: -30, max: 40, bas: -60, lim: 60, base: 0, pas: .5, rep: [-20, 0, 20], ech: centi, larg: 4.2, vue: 'boite', signe: true, qui: "Qui s'étire ?", ok: "Valider l'essai", nul: 'Essai nul', vide: 'Aucun essai valable', tenir: ['Tenez !', 'Relâchez'] },
  fla: { min: 0, max: 20, rep: [15, 10, 5], ech: String, vue: 'equi', fixe: true, qui: 'Qui passe ?', vide: '' },
  tm6: { min: 0, max: 900, rep: [200, 400, 600, 800], ech: metre, vue: 'marche', fixe: true, duree: 360, qui: 'Qui marche ?', vide: '' },
  eq1: { min: 0, max: 60, rep: [15, 30, 45, 60], ech: x => `${x} s`, vue: 'tient', fixe: true, duree: 60, libre: 1, qui: 'Qui passe ?', vide: 'Aucun essai' },   // libre : essais qui suffisent, le second est facultatif
  flx: { min: 0, max: 5, rep: [], ech: String, vue: 'repere', fixe: true, qui: 'Qui passe ?', vide: '' },
  gra: { min: 0, max: 80, bas: .5, lim: 100, base: 30, pas: .5, rep: [20, 40, 60], ech: kilo, larg: 3.7, vue: 'mains', qui: 'Qui serre ?', ok: "Valider l'essai", nul: 'Essai nul', vide: 'Résultat incomplet', noms: ['Dom. 1', 'Non dom. 1', 'Dom. 2', 'Non dom. 2'] },
  ass: { min: 0, max: 50, rep: [10, 20, 30, 40], ech: String, vue: 'leve', fixe: true, duree: 30, qui: 'Qui passe ?', vide: '' }
};
let ess = null;   // { id, who, t : essais, v : mesure en cours, rid : résultat déjà enregistré pour ce passage, t0 : chrono lancé, el et n : flamant }
let essTick = 0;
const jumper = () => APP === 'team' || (APP === 'demo' && view() === 'team') ? mates.find(p => p.code === ess.who) : me;
const nuls = () => { try { return JSON.parse(ls.get('cp-nuls') || '{}'); } catch (e) { return {}; } };   // passage sans résultat encore calculable
// Passage en cours ; une moyenne saisie sans le détail des mains n'en est pas un
const passage = (p, t) => { const r = recent(p, t.id); return r && (r.tries || t.mode !== 'hands') ? r : null; };
const essais = (p, t) => { const r = passage(p, t), n = nuls()[p.code + t.id], a = r ? r.tries || [r.v] : n && Date.now() - n.at < 432e5 ? n.t : []; return Array.from({ length: t.tr }, (_, i) => a[i] === 0 && MES[t.id].bas > 0 ? 'N' : a[i] ?? null); };
const mieux = (t, a, b) => t.low ? a < b : a > b;
const best = (t, a) => a.filter(x => typeof x === 'number').reduce((m, x) => m === null || mieux(t, x, m) ? x : m, null);
// Handgrip : essais pairs = main dominante, impairs = non dominante ; résultat = moyenne du meilleur essai de chaque main
const mains = (t, a) => [0, 1].map(h => best(t, a.filter((_, i) => i % 2 === h)));
const score = (t, a) => { if (t.mode !== 'hands') return best(t, a); const [d, n] = mains(t, a); return d !== null && n !== null ? +((d + n) / 2).toFixed(2) : null; };
const virg = x => String(x).replace('.', ',').replace('-', '−');
const mes = (x, t) => `${fmt(x, t).replace('-', '−')} ${unit(t, x)}`;
const essRec = (p, t) => best(t, p.res.filter(r => r.test === t.id && r.ok && r.id !== ess.rid).map(r => r.v));
// Affichage pendant les mesures, choisi dans Profil ou Team et gardé sur l'appareil : rien, seuils, records, tout
const AFFS = [['rien', 'Rien'], ['seuils', 'Seuils'], ['records', 'Records'], ['tout', 'Records et seuils']];
const aff = () => { const k = ls.get('cp-affiche'); return AFFS.some(x => x[0] === k) ? k : 'seuils'; };
const affRec = () => ['records', 'tout'].includes(aff());
const gens = p => p.sex === 'F' ? 'femmes' : 'hommes';
// Record général du test pour le genre du participant, sans nom ; null s'il n'est pas connu
const recGen = (p, t) => affRec() && p.sex ? best(t, ((view() === 'team' ? tstats : stats)?.rec || []).filter(x => x.t === t.id && x.s === p.sex).map(x => x.v)) : null;
const recTxt = (p, t) => { const g = recGen(p, t); return !affRec() || !p.sex ? '' : g === null ? `Pas encore de record ${gens(p)}.` : `Record ${gens(p)} : ${mes(g, t)}`; };
const affView = () => `<section class="narrow affs"><h2>Pendant les mesures</h2><p>Choisissez ce qui s'affiche quand vous passez un test.</p><div class="ag">${AFFS.map(([k, l]) => { const S = k === 'seuils' || k === 'tout', R = k === 'records' || k === 'tout'; return `<button data-a="affi" data-v="${k}" aria-pressed="${aff() === k}"><svg viewBox="0 0 100 34" aria-hidden="true">${(S ? [0, 40, 52, 62, 70, 100].slice(0, 5).map((x, i, A) => `<rect class="n${i + 1}" x="${x}" y="18" width="${(A[i + 1] ?? 100) - x}" height="12"/>`).join('') : '<rect class="n1" x="0" y="18" width="100" height="12"/>') + (R ? '<path class="r" d="M84 3v15"/>' : '')}</svg><span>${l}</span></button>`; }).join('')}</div><p class="ap">${{ rien: 'La jauge de saisie seule, sans niveaux, ni record, ni ma performance.', seuils: 'Les cinq niveaux du barème et ma performance.', records: 'Le record du test pour le genre du participant, sans nom, et ma performance.', tout: 'Les cinq niveaux, le record du test pour le genre du participant, sans nom, et ma performance.' }[aff()]}</p></section>`;
const seuils = (p, t) => { if (aff() === 'rien' || aff() === 'records') return null;  const a = (t[popDe(t)]?.[p.sex] || []).map(h => h.s); return a.length === 4 && a.every(x => x != null) ? a : null; };
const niveau = (t, s, v) => 1 + s.filter(x => v === x || mieux(t, v, x)).length;
const enCours = v => { const i = ess.t.indexOf(null); return ess.t.map((x, j) => j === i ? v : x); };
function essMsg() {
  if (aff() === 'rien') { const G = test(ess.id); return ess.t0 || MES[ess.id].chrono ? '' : G.mode === 'hands' ? gripMsg(G, null, null) : ess.v === null ? 'Glissez sur la jauge ou entrez la mesure.' : ''; }
  const p = jumper(), t = test(ess.id), C = MES[ess.id], v = ess.v, s = seuils(p, t), rec = essRec(p, t), top = best(t, [score(t, ess.t), rec]);
  if (t.mode === 'hands') return gripMsg(t, s, rec);
  if (ess.t0) return top === null ? '' : `Ma performance à battre : ${mes(top, t)}`;
  if (v === null) return C.avant && ess.t[0] === null ? C.avant : top !== null ? `Ma performance à battre : ${mes(top, t)}` : C.fixe ? '' : 'Touchez le dessin ou entrez la mesure.';
  const k = s && niveau(t, s, v), d = C.pas < .1 ? 100 : C.pas < 1 ? 10 : 1, reste = k && k < 5 ? Math.ceil(Math.abs(s[k - 1] - v) * d - 1e-6) / d : 0;
  return [top !== null && mieux(t, v, top) ? (rec !== null && mieux(t, v, rec) ? 'Record personnel battu !' : 'Meilleur essai !') : '', k ? `Niveau ${k}${reste ? `, encore ${virg(reste)} ${t.u} pour le niveau ${k + 1}.` : ' !'}` : '', C.dist ? `Moyenne : ${(C.dist / v * 3.6).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} km/h.` : ''].filter(Boolean).join(' ') || (top !== null ? `Ma performance à battre : ${mes(top, t)}` : '');
}
function gripMsg(t, s, rec) {   // appelé seulement si des repères sont affichés
  const i = ess.t.indexOf(null), a = enCours(ess.v), autre = mains(t, a)[1 - i % 2], m = score(t, a);
  if (ess.v === null) return `${i % 2 ? 'Main non dominante' : 'Main dominante'}, essai ${i < 2 ? 1 : 2} : entrez les kilos ou glissez sur la jauge.`;
  if (m === null) return `${mes(ess.v, t)} avec cette main. La moyenne viendra avec l'autre main.`;
  const k = s && niveau(t, s, m), but = k && k < 5 ? Math.ceil((2 * s[k - 1] - autre) * 10 - 1e-6) / 10 : 0;
  return `Moyenne ${mes(m, t)}${rec !== null && m > rec ? ', record personnel battu !' : '.'}${k ? ` Niveau ${k}${but ? `. Niveau ${k + 1} à ${mes(but, t)} avec cette main` : ' !'}` : ''}`;
}
const pos = a => { const { min, max } = MES[ess.id], x = (Math.min(max, Math.max(min, a)) - min) / (max - min) * 100; return +(test(ess.id).low ? 100 - x : x).toFixed(2); };   // à droite = meilleur
// Repères au-dessus de l'échelle : record général en haut, ma performance en dessous
function reperes(rec, gen, p) {
  const f = (v, txt, k, cote) => v === null ? '' : `<span class="fl ${k}" style="left:${pos(v)}%"><b style="transform:translateX(-${cote ? 100 : pos(v)}%)${cote ? ';padding-right:6px' : ''}">${txt}</b></span>`;
  return f(gen, `Record ${gens(p)}`, 'gr') + f(rec, 'Ma performance', '', gen !== null && pos(rec ?? 0) > 32);
}
// Échelle du barème, avec le repère de la mesure (ou de la moyenne)
function sol(v, seul) {   // seul : une seule main mesurée, repère provisoire
  const p = jumper(), t = test(ess.id), C = MES[ess.id], s = seuils(p, t), z = s ? [0, ...s.map(pos), 100] : [0, 100];
  return `<div class="sol">${z.slice(1).map((b, i) => `<i class="n${s ? i + 1 : 0}" style="left:${z[i]}%;right:${100 - b}%">${s && b - z[i] > 5 ? i + 1 : ''}</i>`).join('')}${v !== null ? `<u class="${seul ? 'pv1' : ''}" style="left:${pos(v)}%"></u>` : ''}</div><div class="reg" aria-hidden="true">${C.rep.map(m => `<span style="left:${pos(m)}%">${C.ech(m)}</span>`).join('')}</div>`;
}
function dessin(v) {
  const p = jumper(), t = test(ess.id), C = MES[ess.id], fin = !ess.t.includes(null), b = best(t, ess.t), rec = aff() === 'rien' ? null : essRec(p, t), gen = recGen(p, t), fl = reperes(rec, gen, p);
  if (aff() === 'rien' && C.fixe) return '';   // la jauge reste, sans repères, là où elle sert à saisir la mesure
  if (C.vue === 'mains') {
    const i = ess.t.indexOf(null), a = enCours(v);
    return `<div class="hd">${mains(t, a).map((x, h) => `<div class="${i >= 0 && i % 2 === h ? 'cur' : ''}"><span>${h ? 'Main non dominante' : 'Main dominante'}</span><b>${x !== null ? mes(x, t) : '–'}</b><p><i style="width:${x !== null ? pos(x) : 0}%"></i></p></div>`).join('')}</div>${affRec() ? `<div class="air mk">${fl}</div>` : ''}${sol(score(t, a) ?? best(t, mains(t, a)), score(t, a) === null)}`;
  }
  let haut = '';
  if (C.vue === 'arc') {
    const arc = (a, c) => typeof a === 'number' ? `<path class="${c}" d="M0 96 Q${pos(a) / 2} ${96 - Math.min(170, 60 + pos(a) * 1.3)} ${pos(a)} 96"/>` : '';
    haut = `<div class="air"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${ess.t.map(a => arc(a, a === b ? 'top' : 'old')).join('')}${arc(v, 'cur')}</svg>${fl}</div>`;
  } else if (C.vue === 'boite') {
    const x = v ?? (fin ? b : null), z = pos(0);
    haut = `<div class="air bo ${gen !== null ? 'r3' : ''}"><p style="left:${z}%"></p><span class="${rec > 0 ? 'av' : ''}" style="left:${z}%">Pieds</span>${x !== null ? `<i style="width:${pos(x)}%"></i>` : ''}${fl}</div>`;
  } else if (C.vue === 'course' && affRec() && !ess.t0) haut = `<div class="air mk">${fl}</div>`;
  else if (C.vue === 'course' && !fin) {
    const g = best(t, [b, rec]);
    haut = `<div class="lane ${gen !== null ? 'l2' : ''}"><span>Départ</span><span>Arrivée</span>${g !== null ? `<i id="gh" data-g="${g}" style="left:0"><small>Ma performance</small></i>` : ''}${gen !== null ? `<i class="gr" data-g="${gen}" style="left:0"><small>Record ${gens(p)}</small></i>` : ''}</div>`;
  }
  return haut + sol(v ?? (fin && C.vue !== 'arc' ? b : null));
}
const goBtn = () => { const C = MES[ess.id]; return ess.t0 ? '<button class="p go stop" data-a="echr">Arrêter</button>' : C.chrono && ess.v === null ? '<button class="p go" data-a="echr">Démarrer le chrono</button>' : `<button class="p go" id="eok" data-a="eok" ${ess.v === null ? 'disabled' : ''}>${C.ok}</button>`; };
function essShow(from) { if (from !== 'in') $('#ev').value = ess.v === null ? '' : virg(ess.v); $('#pi').innerHTML = dessin(ess.v); $('#em').textContent = essMsg(); $('#gb').innerHTML = goBtn(); $('#eun').disabled = ess.v === null && ess.t[0] === null; }
const essTop = () => `<div class="lt">${pic(test(ess.id))}<b>${esc(nomOuNum(jumper()))}<small>${esc(court(test(ess.id)))}</small></b><button class="i" data-a="aide" aria-label="Consignes">i</button><button data-a="equit" class="x">${draft.sure === 'equit,1' ? 'Abandonner ce passage ?' : 'Quitter'}</button></div>`;
function essView() {
  const t = test(ess.id), p = jumper(), C = MES[ess.id], i = ess.t.indexOf(null), b = score(t, ess.t), H = t.mode === 'hands', M2 = H ? mains(t, ess.t) : [b, b], s = seuils(p, t), rec = essRec(p, t), un = t.tr === 1;
  if (C.vue === 'equi' && i >= 0) return equiView(t, s);
  if (C.vue === 'leve' && i >= 0) return leveView(t, s);
  if (C.vue === 'marche' && i >= 0) return marcheView(t, s);
  if (C.vue === 'repere' && i >= 0) return repView(t, p);
  const fini = C.vue === 'tient' && b >= eqFin();   // 60 secondes atteintes : pas d'autre essai
  const top = essTop() + (un ? '' : `<div class="es">${ess.t.map((x, j) => `<div class="${j === i ? 'now' : ''} ${typeof x === 'number' && x === M2[j % 2] ? 'top' : ''}"><small>${C.noms?.[j] || `Essai ${j + 1}`}</small><b>${j === i ? '…' : x === null ? '–' : x === 'N' ? 'Nul' : virg(x)}</b></div>`).join('')}</div>`);
  if (C.vue === 'tient' && i >= 0 && !fini) return tientView(t, top, i, b);
  if (i < 0 || fini) return `<div class="live fin">${top}<div class="mr"><div class="big">${b !== null ? `${fmt(b, t).replace('-', '−')} <small>${esc(unit(t, b))}</small>` : C.vide}</div>${b !== null ? `<p>${H ? 'Moyenne des deux mains' : un ? 'Résultat' : 'Meilleur essai'}${s ? `, niveau ${niveau(t, s, b)} sur 5` : ''}</p>${C.vue === 'repere' ? `<p>${window.CP_CNOSF.flx[p.sex]?.[0][b - 1] || ''}</p>` : fini ? '<p>Durée maximale atteinte</p>' : ''}` : ''}${b !== null && rec !== null && aff() !== 'rien' ? `<p class="rec">${mieux(t, b, rec) ? `Record personnel battu de ${mes(Math.abs(+(b - rec).toFixed(2)), t)} !` : `Record personnel : ${mes(rec, t)}`}</p>` : ''}</div>${C.vue === 'tient' || C.vue === 'repere' ? '' : `<div id="pi" class="pi fixe">${dessin(null)}</div>`}
<button class="p go" data-a="equit">${view() === 'team' ? 'Participant suivant' : 'Terminer'}</button>${C.vue === 'marche' ? `<div class="q"><button data-a="eqfix" data-v="-1">− 1 m</button><button data-a="eqfix" data-v="1">+ 1 m</button><button data-a="eredo">Refaire</button></div>` : C.vue === 'leve' ? `<p class="rec">À la trentième seconde, plus d'un demi-lever compte pour un lever.</p><div class="q"><button data-a="eqfix" data-v="-1" ${b ? '' : 'disabled'}>− 1 lever</button><button data-a="eqfix" data-v="1">+ 1 lever</button><button data-a="eredo">Refaire</button></div>` : C.vue === 'equi' ? `<div class="q"><button data-a="eqfix" data-v="-1" ${b ? '' : 'disabled'}>− 1 perte</button><button data-a="eqfix" data-v="1">+ 1 perte</button><button data-a="eredo">Refaire</button></div>` : C.vue === 'repere' ? '<div class="q un"><button data-a="eredo">Choisir un autre repère</button></div>' : C.vue === 'tient' ? '<div class="q duo2"><button data-a="teff">Effacer le dernier essai</button><button data-a="eredo">Refaire le test</button></div>' : '<div class="q duo2"><button data-a="eundo">Corriger le dernier essai</button><button data-a="eredo">Refaire le test</button></div>'}${msg()}</div>`;
  const plus = `${C.tenir ? '<button data-a="etenir" id="srr">Chrono 3 s</button>' : ''}${C.signe ? '<button data-a="esign" aria-label="Changer le signe">+ / −</button>' : ''}`;
  return `<div class="live">${top}<div class="pv mv"><button data-a="eadj" data-v="-1" aria-label="Un peu moins">−</button><label><input id="ev" inputmode="decimal" autocomplete="off" aria-label="Mesure en ${esc(t.u)}" placeholder="–" style="width:${C.larg}ch" ${ess.t0 ? 'readonly' : ''} value="${ess.v !== null ? virg(ess.v) : ''}"><span>${esc(t.u)}</span></label><button data-a="eadj" data-v="1" aria-label="Un peu plus">+</button></div>
<div id="pi" class="pi ${C.fixe ? 'fixe' : ''}">${dessin(ess.v)}</div><p class="rec" id="em" role="status">${essMsg()}</p>${affRec() ? `<p class="rec rg">${recTxt(p, t)}</p>` : ''}
<div id="gb" class="gb">${goBtn()}</div>${regles(t)}<div class="q q${2 + !!C.tenir + !!C.signe}">${plus}<button data-a="enul">${C.nul}</button><button data-a="eundo" id="eun" ${i || ess.v !== null ? '' : 'disabled'}>Annuler</button></div>${msg()}</div>`;
}
// Flamant : une minute d'équilibre cumulée, le chrono s'arrête à chaque perte
const eqFin = () => MES[ess.id].duree || LIMIT, eqSecs = () => Math.min(eqFin(), (ess.el + (ess.t0 ? performance.now() - ess.t0 : 0)) / 1000);
const eqMsg = (t, s) => { if (!s) return ''; const k = niveau(t, s, ess.n), r = k > 1 ? s[k - 2] - ess.n : 0; return `Niveau ${k}${k > 1 ? (r ? `, encore ${r} perte${r > 1 ? 's' : ''} possible${r > 1 ? 's' : ''}` : ', plus aucune perte possible') : ''}`; };
function equiView(t, s) {
  const x = eqSecs(), go = ess.t0, deb = x || ess.n;
  return `<div class="live">${essTop()}<div class="duo eq"><div><div class="big" id="et">${Math.ceil(LIMIT - x)}</div>secondes à tenir</div><div><div class="big">${ess.n}</div>perte${ess.n > 1 ? 's' : ''} d'équilibre</div></div>
<div class="jt"><i id="ej" style="width:${x / LIMIT * 100}%"></i></div>${aff() === 'rien' ? '' : `<div id="pi" class="pi fixe">${affRec() ? `<div class="air mk">${reperes(essRec(jumper(), t), recGen(jumper(), t), jumper())}</div>` : ''}${sol(ess.n)}</div>`}<p class="rec" role="status">${eqMsg(t, s)}</p>${affRec() ? `<p class="rec rg">${recTxt(jumper(), t)}</p>` : ''}
${go ? '<button class="p go stop" data-a="eqperte">Perte d\'équilibre<small>le chrono s\'arrête</small></button>' : `<button class="p go" data-a="eqgo">${deb ? 'Reprendre' : 'Démarrer'}<small>${deb ? 'une fois la position retrouvée' : "quand l'assistant est lâché"}</small></button>`}${regles(t)}
<div class="q duo2"><button data-a="eqmoins" ${ess.n ? '' : 'disabled'}>Retirer une perte</button><button data-a="eredo" ${deb ? '' : 'disabled'}>Recommencer</button></div>${msg()}</div>`;
}
// Marche : 6 minutes, un appui par aller-retour complet (60 m), puis les derniers mètres
const eqTxt = x => { const r = Math.ceil(eqFin() - x); return eqFin() > 60 ? mmss(r * 1000) : r; };
const tmMin = x => { const m = Math.floor(x / 60); return x ? m ? `${m} minute${m > 1 ? 's' : ''} écoulée${m > 1 ? 's' : ''}, ${6 - m} restante${m < 5 ? 's' : ''}` : 'Première minute' : ''; };
function marcheView(t, s) {
  const x = eqSecs(), go = ess.t0, fin = x >= eqFin(), n = ess.n, e = ess.v || 0;
  if (fin) return `<div class="live">${essTop()}<h2>6 minutes : test terminé</h2><p class="but">Le participant reste sur place. Combien de mètres depuis son dernier passage au plot de départ ?</p>
<div class="pv"><button data-a="tmadj" data-v="-1" aria-label="Un mètre de moins">−</button><div><div class="big" id="tme">${e}</div>mètres en plus</div><button data-a="tmadj" data-v="1" aria-label="Un mètre de plus">+</button></div>
<label class="tmr"><input type="range" id="tmr" min="0" max="59" value="${e}" aria-label="Mètres depuis le plot de départ"><span><i>Départ</i><i>Plot à 30 m</i><i>Retour au départ</i></span></label>
<div class="duo"><div><div class="big">${n}</div>aller${n > 1 ? 's' : ''}-retour${n > 1 ? 's' : ''}</div><div><div class="big" id="tmt">${dist(n * 60 + e)}</div>distance totale</div></div><button class="p go" data-a="tmok">Valider la distance</button><div class="q duo2"><button data-a="leplus">+ 1 aller-retour oublié</button><button data-a="eqmoins" ${n ? '' : 'disabled'}>Retirer un aller-retour</button></div>${msg()}</div>`;
  return `<div class="live">${essTop()}<div class="duo eq"><div><div class="big" id="et">${eqTxt(x)}</div>temps restant</div><div><div class="big">${n}</div>aller${n > 1 ? 's' : ''}-retour${n > 1 ? 's' : ''}, ${dist(n * 60)}</div></div>
<div class="jt"><i id="ej" style="width:${x / eqFin() * 100}%"></i></div><p class="rec" id="tmm" role="status">${tmMin(x)}</p>${affRec() ? `<p class="rec rg">${recTxt(jumper(), t)}</p>` : ''}
${go ? '<button class="p go" data-a="leplus">Aller-retour terminé<small>au passage du plot de départ, 60 m</small></button>' : '<button class="p go" data-a="eqgo">Démarrer<small>au signal de départ</small></button>'}${regles(t)}
<div class="q duo2"><button data-a="eqmoins" ${n ? '' : 'disabled'}>Retirer un aller-retour</button><button data-a="eredo" ${go ? '' : 'disabled'}>Recommencer</button></div>${msg()}</div>`;
}
document.addEventListener('input', e => { if (e.target.id === 'tmr') { ess.v = +e.target.value; $('#tme').textContent = ess.v; $('#tmt').textContent = dist(ess.n * 60 + ess.v); } });
// Équilibre sur une jambe : un chrono qui monte jusqu'à 60 secondes, arrêté à la perte d'équilibre
function tientView(t, top, i, b) {
  const x = eqSecs(), go = ess.t0;
  return `<div class="live">${top}<div class="duo eq"><div><div class="big" id="et">${Math.floor(x)}</div>secondes, 60 au maximum</div>${b === null ? '' : `<div><div class="big">${b}</div>secondes, meilleur essai</div>`}</div>
<div class="jt"><i id="ej" style="width:${x / eqFin() * 100}%"></i></div>${affRec() ? `<p class="rec rg">${recTxt(jumper(), t)}</p>` : ''}
${go ? '<button class="p go stop" data-a="tstop">Arrêter<small>perte d\'équilibre, ou le pied quitte le genou</small></button>' : `<button class="p go" data-a="eqgo">Démarrer${i ? " l'essai 2" : ''}<small>dès que la position est correcte</small></button>`}${regles(t)}
<div class="q duo2">${go ? '<button data-a="tannul">Annuler cet essai</button>' : `<button data-a="teff" ${i ? '' : 'disabled'}>Effacer l'essai 1</button>`}<button data-a="equit" ${i && !go ? '' : 'disabled'}>Garder ${i ? `${b} s` : 'le résultat'}</button></div>${msg()}</div>`;
}
// Flexion du tronc : l'opérateur touche le point le plus bas atteint ; les repères du document diffèrent selon le sexe
const REPM = { H: [[58], [88], [110], [134], [134, 'poing']], F: [[88], [110], [134], [134, 'poing'], [134, 'paume']] };
const repView = (t, p) => `<div class="live">${essTop()}${REPM[p.sex] ? `<h2 class="fltt">Point le plus bas atteint, jambes tendues</h2><div class="flr">${window.CP_CNOSF.flx[p.sex][0].map((l, i) => `<button data-a="frep" data-v="${i + 1}">${window.CP_DESSINS.repere(REPM[p.sex][i][0], REPM[p.sex][i][1] || 'doigts')}<span>${i ? l : l + ', ou plus haut'}</span><b>${i + 1}</b></button>`).join('')}</div>${affRec() ? `<p class="rec rg">${recTxt(p, t)}</p>` : ''}${regles(t)}` : "<p class=\"but\">Les repères ne sont pas les mêmes pour les femmes et pour les hommes. Indiquez d'abord le genre du participant.</p>"}${msg()}</div>`;
// Assis-debout : 30 secondes d'affilée, un appui par lever correct
function leveView(t, s) {
  const x = eqSecs(), go = ess.t0, L = ess.n > 1 ? 'levers' : 'lever', k = s && niveau(t, s, ess.n);
  return `<div class="live">${essTop()}<div class="duo eq"><div><div class="big" id="et">${Math.ceil(eqFin() - x)}</div>secondes restantes</div><div><div class="big">${ess.n}</div>${L}</div></div>
<div class="jt"><i id="ej" style="width:${x / eqFin() * 100}%"></i></div>${s && aff() !== 'rien' || affRec() ? `<div id="pi" class="pi fixe">${affRec() ? `<div class="air mk">${reperes(essRec(jumper(), t), recGen(jumper(), t), jumper())}</div>` : ''}${sol(ess.n)}</div>` : ''}${k ? `<p class="rec" role="status">Niveau ${k}</p>` : ''}${affRec() ? `<p class="rec rg">${recTxt(jumper(), t)}</p>` : ''}
${go ? '<button class="p go" data-a="leplus">Lever correct<small>un appui à chaque lever</small></button>' : '<button class="p go" data-a="eqgo">Démarrer<small>au signal de départ</small></button>'}${regles(t)}
<div class="q duo2"><button data-a="eqmoins" ${ess.n ? '' : 'disabled'}>Retirer un lever</button><button data-a="eredo" ${go ? '' : 'disabled'}>Recommencer</button></div>${msg()}</div>`;
}
// Affichage des chronos (course et flamant)
function essChrono() {
  clearInterval(essTick); if (!ess?.t0) return;
  essTick = setInterval(() => {
    if (!ess?.t0) { clearInterval(essTick); return; }
    if (['equi', 'leve', 'marche', 'tient'].includes(MES[ess.id].vue)) {
      const x = eqSecs(), a = $('#et'), j = $('#ej'); if (a) a.textContent = MES[ess.id].vue === 'tient' ? Math.floor(x) : eqTxt(x); if ($('#tmm')) $('#tmm').textContent = tmMin(x); if (j) j.style.width = x / eqFin() * 100 + '%';
      if (x >= eqFin()) { clearInterval(essTick); ess.el = eqFin() * 1000; ess.t0 = 0; awake(false); sonne(); act(MES[ess.id].vue === 'marche' ? () => { ess.v = 0; } : MES[ess.id].vue === 'tient' ? async () => { ess.el = 0; await essPut(eqFin()); } : () => essPut(ess.n)); }
      return;
    }
    const x = (performance.now() - ess.t0) / 1000, e = $('#ev'); if (e) e.value = x.toFixed(1).replace('.', ','); document.querySelectorAll('.lane i').forEach(g => { g.style.left = Math.min(100, x / g.dataset.g * 100) + '%'; g.classList.toggle('deb', x / g.dataset.g < .5); });
  }, 50);
}
const sonne = () => { try { const c = newCtx(); bip(c, c.currentTime + .02, 1175, .5); setTimeout(() => c.close(), 1200); } catch (e) { /* sans son */ } navigator.vibrate?.([80, 60, 80]); };
// Trois secondes à tenir : un bip au départ, un compte à rebours, un bip aigu à la fin
let tenue = 0;
function essTenir() {
  clearInterval(tenue); let n = 3; const c = newCtx(), e = () => $('#srr'), [va, ok] = MES[ess.id].tenir; c.resume();
  bip(c, c.currentTime + .02); bip(c, c.currentTime + .02 + n, 1175, .5); navigator.vibrate?.(60); e().textContent = `${va} ${n}`; e().classList.add('on');
  tenue = setInterval(() => { n--; if (e() && n > 0) { e().textContent = `${va} ${n}`; e().classList.add('on'); return; } clearInterval(tenue); navigator.vibrate?.([80, 60, 80]); if (e()) { e().textContent = ok; setTimeout(() => { if (e()?.textContent === ok) { e().textContent = 'Chrono 3 s'; e().classList.remove('on'); } }, 1500); } setTimeout(() => c.close(), 900); }, 1000);
}
async function essSave(neuf) {   // remplace le résultat de ce passage par le meilleur essai du moment
  const t = test(ess.id), p = jumper(), b = score(t, ess.t), o = p.res.find(r => r.id === ess.rid), n = nuls(), k = p.code + t.id;
  if (b !== null) { await addResult(p, t, b, true, view() === 'team' ? 'team' : 'individuel', [...ess.t], o, !neuf); ess.rid = last(p, t.id).id; } else ess.rid = null;
  if (o) await delResult(p, o);
  if (b === null && ess.t.some(x => x !== null)) n[k] = { t: ess.t, at: Date.now() }; else delete n[k];
  ls.set('cp-nuls', Object.keys(n).length ? JSON.stringify(n) : '');
}
async function essSet(i, x, v) { const old = [...ess.t]; ess.t[i] = x; try { await essSave(typeof x === 'number'); ess.v = v; ess.t0 = 0; note = ''; } catch (e) { ess.t = old; throw e; } }
const essPut = async x => { await essSet(ess.t.indexOf(null), x, null); navigator.vibrate?.(25); };
document.addEventListener('pointerdown', e => { if (ess && e.target.closest('#pi:not(.fixe)')) { pisteX(e); $('#pi').setPointerCapture?.(e.pointerId); } });
document.addEventListener('pointermove', e => { if (ess && e.buttons && e.target.closest('#pi:not(.fixe)')) pisteX(e); });
function pisteX(e) { const b = $('#pi').getBoundingClientRect(), C = MES[ess.id], x = C.min + Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)) * (C.max - C.min); ess.v = +Math.max(C.bas, Math.round(x / C.pas) * C.pas).toFixed(2); essShow(); }
// Consignes en dessins si le texte est celui de la fiche d'origine, sinon le texte de l'enseignant
const net = x => (x || '').replace(/\s+/g, ' ').trim();
// Dessins : affichés si les mots des consignes sont ceux d'origine (puces, ponctuation, accents et « 1ère / 1re » ignorés), ou si le prof les a choisis (t.ill)
const mots = x => (x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/(\d)(?:ere|re)\b/g, '$1re').replace(/(\d)(?:eme|e)\b/g, '$1e').replace(/[^a-z0-9]+/g, ' ').trim();
const dOrig = t => !!mots(t.cons) && mots(t.cons) === mots(window.CP_FICHES?.[t.id]?.cons);
const illus = t => mots(t.cons) && (t.ill || dOrig(t)) ? window.CP_DESSINS?.[t.id] || '' : '';
// À l'écran, un des dessins est animé ; les fiches et l'impression gardent les dessins fixes
const anime = t => illus(t) && (window.CP_ANIMS?.ecran[t.id] || illus(t));
const help = t => `<div class="veil" data-a="aide"></div><div class="aide" role="dialog" aria-label="Consignes"><button data-a="aide">Fermer</button><h2>${esc(t.n)}</h2>${t.but ? `<p class="but">${esc(t.but)}</p>` : ''}${pageRoles(t) && seule(t) || anime(t) || rich(t.cons || "Les consignes de ce test restent à écrire dans l'appli Prof, onglet Tests.")}</div>`;
// Consignes rappelées avant le premier essai de chaque participant ; les règles de validation sont sous le bouton de validation
// Consignes avant le test. Individuel : à chaque passage. Team : une seule fois, à l'ouverture de l'atelier, avant la liste des participants.
let lire = null;   // { a : action à lancer ensuite } ou { eq : 1 } dans Team
const aLire = (a, v) => { const t = a === 'rgo' ? test('nav') : test(cur); if (!t.cons || lire?.lu || view() === 'team') return false; lire = { a, v }; aide = false; scrollTo(0, 0); return true; };
// Animation seule avant le test (Team : page « Démarrer » ; individuelle : fiche du test) ; dessins fixes sur la page suivante
const seule = t => illus(t) && window.CP_ANIMS?.carte(t.id) || '';
// Page suivante : animation des rôles (elle ne dépend pas des consignes, donc aussi avec le texte du prof) ; le « i » y ouvre l'animation des consignes
const avecAnim = (t, b) => `<div class="tua">${b}${window.CP_ANIMS?.infos[t.id + '-mouv'] ? window.CP_ANIMS.carte(t.id + '-mouv') : ''}</div>`;
const roles = t => window.CP_ANIMS?.infos[t.id + '-vue'] ? window.CP_ANIMS.carte(t.id + '-vue') : '';
const figes = t => roles(t) ? `<div class="lire ill figes" role="group" aria-label="Rôles">${roles(t)}</div>` : '';
const pageRoles = t => !run && !ess && (lire || view() === 'team') && roles(t);
const lireView = () => { const t = lire.a === 'rgo' ? test('nav') : test(cur), eq = lire.eq; return `<div class="live lire${illus(t) ? ' ill' : ''}"><div class="lt"><b>${esc(eq ? team.name : nomOuNum(me))}</b>${!eq && roles(t) && seule(t) ? '<button class="i" data-a="aide" aria-label="Consignes">i</button>' : ''}<button data-a="lnon" class="x">Quitter</button></div><h2 class="tp">${pic(t)}<span>${esc(t.n)}</span></h2>${eq && t.but ? `<p class="but obj">${esc(t.but)}</p>` : ''}${eq && seule(t) || (!eq && roles(t) && seule(t) ? roles(t) : (illus(t) || `<h3>Consignes</h3>${rich(t.cons)}`) + (eq ? '' : roles(t)))}<div class="bas"><button class="p go" data-a="loui">${eq ? 'Démarrer' : roles(t) && seule(t) ? 'Passer au test' : "J'ai lu les consignes<small>passer au test</small>"}</button></div></div>`; };
const ATT = '<svg class="att" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2 22 20.6H2z" fill="#f5a300" stroke="#f5a300" stroke-width="2.4" stroke-linejoin="round"/><path d="M12 9.4v5.2" fill="none" stroke="#151515" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="18" r="1.45" fill="#151515"/></svg>';
const regles = t => t.stop ? `<div class="regl"><b>${ATT}Règles de validation</b>${rich(t.stop)}</div>` : '';
const head = (t, sansI, sansBut) => `<div class="ht"><h3>${esc(t.n)}</h3>${sansI ? '' : '<button class="i" data-a="aide" aria-label="Consignes">i</button>'}</div>${t.but && !sansBut ? `<p class="but obj">${esc(t.but)}</p>` : ''}`;
const tete = (t, plus = '', sansI, sansBut) => `<div class="fh1">${pic(t)}<div>${head(t, sansI, sansBut)}${plus}</div></div>`;
const NAMES = { nav: 'Navette', saut: 'Saut', grip: 'Handgrip', smbt: 'Médecine-ball', v30: '30 mètres', v50: '50 mètres', eq1: 'Équilibre', flx: 'Flexion tronc', gra: 'Handgrip assis', terrain: '3/4 de terrain', sit: 'Souplesse', fla: 'Flamant', ass: 'Assis-debout', tm6: 'Marche 6 min' };
// Pictogrammes des tests ; un test ajouté par l'enseignant reçoit le dernier
const PICS = {nav:'<path d="M6 8v32M42 8v32M12 18h23l-6-6M36 31H13l6 6"/>',
saut:'<path d="M4 40h40M8 34C14 8 32 8 38 32M38 32l-7-4M38 32l3-8"/><path d="M8 40v-6"/>',
grip:'<circle cx="24" cy="10" r="6"/><path d="M18.4 12.2L15.6 20M29.6 12.2L32.4 20"/><rect x="9" y="20" width="7.5" height="23" rx="3.75" transform="rotate(16 15.6 20)"/><rect x="31.5" y="20" width="7.5" height="23" rx="3.75" transform="rotate(-16 32.4 20)"/>',
v30:'<circle cx="28" cy="27" r="14"/><path d="M28 27l5-6M28 13V7M23 7h10M4 20h7M2 28h8M4 36h7"/>',
sit:'<circle cx="17" cy="12" r="4.5"/><path d="M8 38c0-10 3-17 9-19l14 9M8 38h30M38 38V22"/>',
fla:'<circle cx="24" cy="8" r="4.5"/><path d="M24 13v14M24 27v13M24 27l9 5-6 6M13 20l11-2 11 2M10 42h28"/>',
smbt:'<circle cx="35" cy="12" r="7"/><path d="M29 9c4 2 8 2 12 0M6 6v36M12 40h26M12 40V26l12-6M12 26"/><circle cx="13" cy="19" r="4"/>',
tm6:'<circle cx="17" cy="8" r="4.5"/><path d="M17 13l-1 13 8 6 1 10M16 26l-3 8-7 7M17 16l8 7M16.500 16l-8 7"/><circle cx="37" cy="15" r="8"/><path d="M37 10.500V15l3.500 2"/>',
ass:'<path d="M7 13v29M7 31h16v11"/><circle cx="18" cy="8.5" r="4.5"/><path d="M17 13v11h13v17h5"/><path d="M41 27V8M35.500 13.500L41 8l5.500 5.500"/>',
terrain:'<g transform="translate(0 1.5)"><path d="M23 33H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2H43a2 2 0 0 1 2 2V25.5M23 4V33M3 14a4.5 4.5 0 0 1 0 9M45 14a4.5 4.5 0 0 0 0 9"/><circle cx="23" cy="18.5" r="4.2"/><circle cx="34.5" cy="33" r="8"/><path d="M34.5 25V21M32 21h5M34.5 33l3-3.5"/><path d="M34.5 8.4h.01M34.5 12.4h.01M34.5 16.4h.01"/></g>',
autre:'<circle cx="24" cy="24" r="17"/><path d="M16 24l6 7 11-14"/>'};
PICS.v50 = PICS.v30;
PICS.eq1 = '<circle cx="24" cy="8" r="4.5"/><path d="M24 13v14M24 27v16h5M24 27l9 4-9 4M24 17l-6 10M24 17l6 9"/>';
PICS.gra = '<circle cx="19" cy="8" r="4.5"/><path d="M18 14v15h13v13M18 17v7h12M9 14v28M9 32h15v10"/><path d="M30 20v8M30 24h9"/>';
PICS.flx = '<circle cx="13" cy="27" r="4.5"/><path d="M32 43V21c0-6-9-7-14 1M32 43h-6M21 19l-3 20"/>';
const pic = t => `<svg class="pic" viewBox="0 0 48 48" aria-hidden="true">${PICS[t.id] || PICS.autre}</svg>`, COCHE = '<svg class="co" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8.5l3.5 4 7.5-9"/></svg>';
const BATS = { staps: 'STAPS Fit', onaps: 'ONAPS adulte', ado: 'ONAPS adolescents', s6: 'Aptitudes physiques 6ème', s2: 'Aptitudes physiques 2nde', cnosf: 'CNOSF adultes' };
let bat = '';
const lot = () => bat === 'cnosf' ? LOTS.cnosf.map(k => tests.find(x => x.id === k)).filter(Boolean) : tests.filter(x => !bat || (LOTS[bat] ? LOTS[bat].includes(x.id) : !ona(x))), batChoix = () => `<div class="sg2 bat" role="group" aria-label="Batterie de tests">${[['', 'Tous les tests'], ...Object.entries(BATS)].map(([k, l]) => `<button data-a="bat" data-v="${k}" aria-pressed="${bat === k}">${l}</button>`).join('')}</div>`;
const manque = () => ONA.filter(k => (!bat || LOTS[bat]?.includes(k)) && !tests.some(t => t.id === k)), ajoutOna = () => manque().length ? `<p class="ona"><button class="p" data-a="addona">Ajouter ${manque().map(k => ({ ass: "l'assis-debout", tm6: 'la marche de 6 minutes', v50: 'le sprint 50 mètres', eq1: "l'équilibre sur une jambe", flx: 'la flexion du tronc', gra: 'le handgrip assis' })[k]).join(', ').replace(/, ([^,]*)$/, ' et $1')}</button></p>` : '';
const court = t => t.id === 'sit' ? t.n : NAMES[t.id] || t.n;
// Où en est un participant pour un test, sans jamais donner le résultat
const etat = (p, t) => { const r = MES[t.id] && passage(p, t), n = MES[t.id] && (!r || r.tries) ? essais(p, t).filter(x => x !== null).length : 0; return n && n < (MES[t.id].libre || t.tr) ? 'cours' : last(p, t.id) ? 'fait' : 'afaire'; };
const ETATS = { fait: COCHE + ' Fait', cours: 'En cours', afaire: 'À faire' };
const tuile = (t, e, bas) => `<button class="tu ${e}" data-a="cur" data-v="${esc(t.id)}">${pic(t)}<b>${esc(court(t))}</b>${bas}</button>`;
const msg = () => `<p class="msg" role="status">${esc(note)}</p>`;
// Résultats d'un groupe ou d'une promotion pour un test (appli Prof). R : [{ v, s }], valeur et genre.
// Mêmes tranches dans les deux formes : un point par participant quand ils sont peu nombreux, des colonnes avec leur effectif sinon.
const PAS = [1, 2, 5].flatMap(k => [.01, .1, 1, 10, 100].map(d => k * d)).sort((a, b) => a - b);
const NIV = [1, 2, 3, 4, 5];
function tranches(t, R) {
  const V = R.map(r => r.v).sort((a, b) => a - b), a = V[0], b = V[V.length - 1], n = V.length, ent = V.every(Number.isInteger) && b - a <= 24;
  const nb = p => Math.floor(b / p + 1e-9) - Math.floor(a / p + 1e-9) + 1, pas = PAS.find(p => (!ent || p >= 1) && nb(p) <= 12) || PAS[PAS.length - 1], lo = Math.floor(a / pas + 1e-9), N = nb(pas);
  const C = Array.from({ length: N }, () => []); for (const r of R) C[Math.floor(r.v / pas + 1e-9) - lo].push({ ...r, l: r.s && aSeuils(t, popDe(t)) ? level(t, r.s, r.v, popDe(t))?.[0] || 0 : 0 });
  const md = (V[(n - 1) >> 1] + V[n >> 1]) / 2, x = (md / pas - lo + (ent ? .5 / pas : 0)) / N;
  return { C, N, lo, pas, ent, md, x: 100 * (t.low ? 1 - x : x) };
}
function strip(t, R, pts) {
  const u = esc(t.u), n = R.length, h = `<div class="rn">${pic(t)}<div><b>${esc(t.n)}</b><small>${n} résultat${n > 1 ? 's' : ''}</small></div></div>`;
  if (!n) return `<div class="strip">${h}<small>Pas encore de résultat</small><div class="big">–</div></div>`;
  const T = tranches(t, R), max = Math.max(...T.C.map(c => c.length)), d = T.pas < .1 ? 2 : T.pas < 1 ? 1 : 0, f = v => (Math.round(v * 100) / 100).toLocaleString('fr-FR', { minimumFractionDigits: d }).replace('-', '\u2212');
  const nom = i => { const v = (T.lo + i) * T.pas; return T.ent ? T.pas === 1 ? f(v) : `${f(v)}-${f(v + T.pas - 1)}` : `${f(v)} à ${f(v + T.pas)}`; };
  const col = T.C.map((c, i) => { const g = NIV.concat(0).map(l => [l, c.filter(r => r.l === l).length]).filter(x => x[1]), dit = `${nom(i)} ${u} : ${c.length} participant${c.length > 1 ? 's' : ''}${g.some(x => x[0]) ? ` (${g.map(([l, k]) => `${k} au niveau ${l}`).join(', ')})` : ''}`;
    return `<div class="hc" ${c.length ? `title="${dit}"` : ''}>${c.length ? pts ? g.map(([l, k]) => `<i class="v${l}"></i>`.repeat(k)).join('') : `${g.map(([l, k]) => `<i class="v${l}" style="height:${k / max * 84}px"></i>`).join('')}<b>${c.length}</b>` : ''}</div>`; });
  const lab = T.ent ? T.C.map((c, i) => `<span>${nom(i)}</span>`) : Array.from({ length: T.N + 1 }, (_, i) => `<span>${f((T.lo + i) * T.pas)}</span>`), ord = a => (t.low ? [...a].reverse() : a).join('');
  const eff = NIV.map(l => [l, T.C.flat().filter(r => r.l === l).length]), bar = aSeuils(t, popDe(t));
  return `<div class="strip">${h}
  <div><div class="hg ${pts ? 'pts' : ''}" role="img" aria-label="${esc(t.n)}, répartition : ${T.C.map((c, i) => `${nom(i)} ${u}, ${c.length}`).filter((x, i) => T.C[i].length).join(' ; ')}">${ord(col)}<u style="left:${T.x}%"></u></div><div class="hl ${T.ent ? '' : 'bd'} ${T.N > 8 ? 'ser' : ''}">${ord(lab)}</div>
  <p class="nv">${bar ? eff.map(([l, k]) => `<span class="${k ? '' : 'z'}"><i class="v${l}"></i>Niv. ${l} : <b>${k}</b></span>`).join('') : ona(t) ? 'Pas de niveaux pour ce test.' : `Pas de barème ${pop === 'lv' ? 'de population générale' : 'de population STAPS'} pour ce test.`}</p></div>
  <div class="big">${fmt(T.md, t)} ${u}<small>médiane</small></div></div>`;
}

// ---- bilan individuel (modèle UFR STAPS Reims) ----
// Niveau de 1 à 5 : [plus bas possible, plus haut possible]. Les deux diffèrent quand le seuil exact n'est pas encore renseigné.
function level(t, sex, v, k = 'lv') {
  const L = t[k]?.[sex]; if (!L) return null; v = Math.round(v * 100) / 100;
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
// Source des seuils. Navette, saut, handgrip : Ortega, doi 10.1136/bjsports-2022-106176, 18 ans, centiles 20, 40, 60, 80 (navette arrondie au palier). Souplesse : Tomkinson, 17 ans, moins 15 cm.
// Sprint 30 m et flamant : sources retrouvées par correspondance des valeurs (Davis p. 125, tableau 4.6 ; Tomkinson, doi 10.1136/bjsports-2017-098253, tableau 1, 17 ans)
const ORTEGA = "Ortega et al. (2023), FitBack, reprise par l'ONAPS", TOMK = 'Tomkinson et al. (2018), Eurofit';
const SRC = "Grille d'interprétation des résultats", SRC_STAPS = `${SRC} Staps de Reims`, SRC_GEN = { nav: ORTEGA, saut: ORTEGA, grip: ORTEGA, sit: `${TOMK}, reprise par l'ONAPS`, v30: 'Davis et al. (2000)', fla: TOMK };
const srcGen = t => SRC_GEN[t.id] ? `${SRC} ${SRC_GEN[t.id]}` : SRC;
// Population à laquelle le bilan compare la personne : à chacune son barème (lvs : STAPS, établi sur la base ; lv : population générale, fichier Recherche L3)
const POPS = [['lvs', 'Population STAPS'], ['lv', 'Population générale']]; let pop = ls.get('cp-pop') === 'lv' ? 'lv' : 'lvs';
const popChoix = () => `<div class="pop" role="group" aria-label="Population de comparaison">${POPS.map(([k, l]) => `<button data-a="pop" data-v="${k}" aria-pressed="${pop === k}">${l}</button>`).join('')}</div>`;
function sheet(p, group) {
  const C = DOMS.map(d => { const t = tests.find(x => x.dom === d), m = t && last(p, t.id); return { d, t, m, l: m && m.ok && p.sex ? level(t, p.sex, m.v, popDe(t)) : null }; });
  const all = C.every(c => c.l), lo = all && profil(C.map(c => c.l[0])), pr = all && lo === profil(C.map(c => c.l[1])) ? lo : -1;
  const pt = (i, k) => { const a = Math.PI / 3 * i - Math.PI / 2; return [(200 + Math.cos(a) * k * 27).toFixed(1), (172 + Math.sin(a) * k * 27).toFixed(1)]; };
  const ring = k => DOMS.map((_, i) => pt(i, k).join()).join(' '), on = C.map((c, i) => c.l && pt(i, c.l[0])), lab = [[200, 24, 'middle'], [326, 98, 'start'], [326, 256, 'start'], [200, 330, 'middle'], [74, 256, 'end'], [74, 98, 'end']];
  const txt = l => l[0] === l[1] ? l[0] : l[1] - l[0] === 1 ? `${l[0]} ou ${l[1]}` : `${l[0]} à ${l[1]}`;
  const why = pop === 'lvs' && !C.some(c => c.t?.lvs) ? "Le barème de la population STAPS n'est pas encore renseigné : pas de niveau pour cette comparaison." : !p.sex ? 'Précisez le sexe pour obtenir les niveaux.' : C.some(c => c.m && !c.m.ok) ? 'Un résultat hors protocole ne reçoit pas de niveau.' : C.some(c => !c.m) ? 'Le profil de forme apparaît quand les six tests sont passés.' : C.some(c => c.l && c.l[0] !== c.l[1]) ? 'Entre deux niveaux possibles, le radar retient le plus bas en attendant le seuil exact.' : '';
  const nom = [p.id?.prenom, p.id?.nom].filter(Boolean).join(' '), code = p.ident || `Participant n° ${p.num}`;
  // Échelle de 1 à 5 : pleine jusqu'au niveau atteint, claire quand le seuil exact manque encore
  const ech = l => `<div class="nx" aria-hidden="true">${[1, 2, 3, 4, 5].map(k => `<i class="${l && k <= l[0] ? 'on' : l && k <= l[1] ? 'pe' : ''}"></i>`).join('')}</div>`;
  return `<article class="bil"><header class="bt"><svg viewBox="0 0 700 220" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><path d="M0 20H430A190 190 0 0 1 620 210V400M0 58H430A152 152 0 0 1 582 210V400M0 96H430A114 114 0 0 1 544 210V400M0 134H430A76 76 0 0 1 506 210V400M0 -18H430A228 228 0 0 1 658 210V400"/></svg>
<div>${popChoix()}<div class="bn"><p>Mon bilan, condition physique</p><h2>${esc(nom || code)}</h2><p>${esc([nom && code, group].filter(Boolean).join(', '))}</p></div></div></header>
<div class="bc"><div class="b2"><svg class="rad" viewBox="-14 0 428 345" role="img" aria-label="Radar des niveaux : ${C.map(c => `${c.d} ${c.l ? txt(c.l) : 'sans niveau'}`).join(', ')}">
${[5, 4, 3, 2, 1].map(k => `<polygon points="${ring(k)}" class="g${k}"/>`).join('')}${DOMS.map((_, i) => `<line x1="200" y1="172" x2="${pt(i, 5)[0]}" y2="${pt(i, 5)[1]}"/>`).join('')}
${on.filter(Boolean).length > 2 ? `<polygon class="me" points="${on.filter(Boolean).map(q => q.join()).join(' ')}"/>` : ''}${on.map((q, i) => q ? `<circle cx="${q[0]}" cy="${q[1]}" r="5.5" class="${C[i].l[0] === C[i].l[1] ? '' : 'mb'}"/>` : '').join('')}
${[1, 2, 3, 4, 5].map(k => `<text class="k" x="194" y="${176 - k * 27}" text-anchor="end">${k}</text>`).join('')}${DOMS.map((d, i) => `<text x="${lab[i][0]}" y="${lab[i][1]}" text-anchor="${lab[i][2]}">${d}</text>`).join('')}</svg>
<div class="pf"><h3>Profil de forme</h3><ul>${[2, 1, 0].map(i => `<li class="${i === pr ? 'on' : ''}">${PROFILS[i]}${i === pr ? '<span aria-label="votre profil">✓</span>' : ''}</li>`).join('')}</ul>${why ? `<p class="why">${why}</p>` : ''}</div></div>
<h3>Résultats et niveaux</h3><ul class="bg">${C.map(c => `<li><div><b>${c.d}</b><small>${esc(c.t ? c.t.short || c.t.n : '–')}</small></div><div class="bv">${c.m ? `<b>${fmt(c.m.v, c.t)}</b> ${esc(unit(c.t, c.m.v))}` : '–'}</div>${ech(c.l)}<div class="nv">${c.l ? `${txt(c.l)}<small> sur 5</small>` : `<small>${c.m ? (c.m.ok ? 'Sans niveau' : '<span class="off">Hors protocole</span>') : 'À passer'}</small>`}</div></li>`).join('')}</ul>
<p class="ft"><img src="icons/staps-fit-individuel-192.png" alt="STAPS Fit" width="192" height="192"></p></div></article>`;
}

const A_EVAL = {};
// ---- évaluation des connaissances ----
// Questionnaires complets, avec les bonnes réponses : quiz/{id}, réservés à l'enseignant, importés d'un fichier (jamais dans ce code, qui est public).
//   { n, t, qs: [{ id, q, c: [choix], ok: [numéros des bons choix, à partir de 0], x: explication }] }
//   Association : en plus, l: [{ n: libellé, i: test dont on montre l'icône }] ; ok donne alors le bon choix de chaque ligne, et la réponse aussi (-1 = ligne vide).
//   Une question ne rapporte ses points (p, 1 par défaut) que si tout est juste (toutes les lignes, pour une association) ; evN = lignes justes, pour le détail. La note est ramenée sur 20.
// À l'ouverture pour un groupe : questions recopiées sans réponse dans stats/{pub}.ev[id] = { s: 1, n, t, at, qs: [{ id, q, c, m }] } ; à la fermeture : s: 2, avec ok et x.
// Une copie par participant et par questionnaire, un seul envoi : profiles/{code}/eval/{id} = { r: { question: [choix] }, at, by }.
let qz = null;   // copie en cours : { id, who, i, r } ; id = questionnaire ; i = nombre de questions : relecture ; corr : correction affichée
const enTeam = () => view() === 'team', evStat = () => (enTeam() ? tstats : stats) || {}, evListe = o => Object.entries(o?.ev || {}).map(([id, z]) => ({ ...z, id })).sort((a, b) => a.n.localeCompare(b.n, 'fr')), evs = () => evListe(evStat()), evZ = id => evs().find(z => z.id === id);
const evSig = x => Object.entries(x?.ev || {}).map(([k, z]) => k + z.s + z.n).sort().join();
// Série : plusieurs questionnaires ouverts ensemble (champ v commun), un seul par participant. evq = { numéro du participant: questionnaire }, réparti à l'ouverture par l'appli Prof.
const evNm = n => n.replace(/, version \d+$/, ''), evSer = z => z.v || z.n, evSeries = Z => [...new Set(Z.map(evSer))];
// Celui d'un participant : sa copie d'abord, sinon celui qui lui est attribué ; inscrit après l'ouverture : selon son numéro
const evDe = (p, v, o = evStat()) => { const L = evListe(o).filter(z => evSer(z) === v), O = L.filter(z => z.s === 1); return L.find(z => p.ev?.[z.id]) || O.find(z => z.id === o.evq?.[p.num]) || O[(p.num - 1) % O.length]; };
const evReste = v => mates.some(p => { const z = evDe(p, v); return z && !p.ev[z.id]; });
const evIn = (i, x) => Number.isInteger(i) && i >= 0 && i < x.c.length;
const evRep = (d, x) => { const a = Array.isArray(d.r?.[x.id]) ? d.r[x.id] : []; return x.l ? x.l.map((_, k) => evIn(a[k], x) ? a[k] : -1) : a.filter(i => evIn(i, x)); };
const evMax = x => x.p || 1, evPts = (d, x) => evN(d, x) === (x.l ? x.l.length : 1) ? evMax(x) : 0;
const evN = (d, x) => { const a = evRep(d, x); return x.l ? a.filter((i, k) => i === x.ok[k]).length : +(a.length === x.ok.length && x.ok.every(i => a.includes(i))); };
const evBon = (d, z) => z.qs.reduce((n, x) => n + evPts(d, x), 0), evTot = z => z.qs.reduce((n, x) => n + evMax(x), 0);
const evNote = (d, z) => evBon(d, z) / evTot(z) * 20, un = n => n.toLocaleString('fr-FR', { maximumFractionDigits: 1 });
const evEtatQ = (r, x) => { const n = evRep({ r }, x).filter(i => i >= 0).length; return !n ? 0 : x.l && n < x.l.length ? 1 : 2; };   // 0 vide, 1 incomplète, 2 complète
// Ordre des questions et des réponses propre à chaque étudiant, calculé d'après son code : le même s'il recharge la page. La copie garde les numéros d'origine.
const evOrdre = (n, cle) => { let h = 2166136261; for (const c of cle) h = Math.imul(h ^ c.charCodeAt(0), 16777619); const o = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; const j = ((t ^ t >>> 14) >>> 0) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
const evQs = z => evOrdre(z.qs.length, qz.who + z.id).map(i => z.qs[i]), evIci = () => evQs(evZ(qz.id))[qz.i], evMel = (x, k) => evVF(x) ? [0, 1] : evOrdre(k ? x.l.length : x.c.length, qz.who + x.id + (k || ''));
const evCle = (c, id) => `cp-ev-${id}-${c}`, evGarde = () => ls.set(evCle(qz.who, qz.id), JSON.stringify({ i: qz.i, r: qz.r }));   // une page rechargée ne perd pas la copie
const evFaites = (r, z) => z.qs.filter(x => evEtatQ(r, x) === 2).length;
const evCarte = () => evSeries(evs()).map((v, _, S) => {
  const nom = n => !enTeam() && itab === 'resultats' && S.length > 1 ? n : evNm(n);
  const b = (h, p, bt) => `<section class="avc"><div><h2>${h}</h2><p>${p}</p></div>${bt}</section>`;
  if (enTeam()) { const o = evs().find(z => evSer(z) === v && z.s === 1), n = mates.filter(p => { const z = evDe(p, v); return z && p.ev[z.id]; }).length; return !o || !mates.length ? '' : !evReste(v) ? b(`${esc(nom(v))}\u00a0: terminé`, "Toute la Team a envoyé ses réponses. La correction sera dans l'appli individuelle de chacun.", '') : b(esc(nom(v)), `${esc(o.t)}. Chacun à son tour, ${n} sur ${mates.length} ${n > 1 ? 'ont' : 'a'} répondu.`, `<button class="p" data-a="eval" data-v="${esc(o.id)}">Ouvrir l'évaluation</button>`); }
  const z = evDe(me, v); if (!z || (itab === 'resultats' ? !me.ev[z.id] : itab !== 'tests' || me.ev[z.id])) return '';   // Tests : à faire ; Résultats : envoyée, puis notée
  const nq = `${z.qs.length} question${z.qs.length > 1 ? 's' : ''}`, N = esc(nom(z.n)), d = me.ev[z.id];
  if (z.s === 1) return d ? b(`${N}\u00a0: réponses envoyées`, "La correction et votre note s'afficheront ici quand votre enseignant fermera l'évaluation.", '') : b(N, `${esc(z.t)}, ${nq}. Un seul envoi.`, `<button class="p" data-a="eval" data-v="${esc(z.id)}">${ls.get(evCle(me.code, z.id)) ? "Reprendre l'évaluation" : "Commencer l'évaluation"}</button>`);
  return d ? b(`${N}\u00a0: ${un(evNote(d, z))} sur 20`, 'La correction est disponible.', `<button class="p" data-a="evcorr" data-v="${esc(z.id)}">Voir la correction</button>`) : '';
}).join('');
const evCorrA = (d, x, k) => { const a = evRep(d, x), n = evN(d, x); return `<article class="ec as"><p class="${n === x.l.length ? 'ju' : 'fx'}">${n} juste${n > 1 ? 's' : ''} sur ${x.l.length}</p><h3>${k + 1}. ${esc(x.q)}</h3><ul>${x.l.map((l, i) => { const j = a[i] === x.ok[i]; return `<li class="${j ? 'b' : 'm'}"><i aria-hidden="true">${j ? '✓' : '✕'}</i><span><b>${esc(l.n)}</b><br>${esc(x.c[x.ok[i]])}${j ? '' : `<small>${a[i] < 0 ? 'Sans réponse' : `${enProf() ? 'Réponse donnée' : 'Votre réponse'}\u00a0: ${esc(x.c[a[i]])}`}</small>`}</span></li>`; }).join('')}</ul>${x.x ? `<p class="xp">${esc(x.x)}</p>` : ''}</article>`; };
const evCorr = (d, z) => z.qs.map((x, k) => { if (x.l) return evCorrA(d, x, k); const a = evRep(d, x), j = evPts(d, x); return `<article class="ec"><p class="${j ? 'ju' : 'fx'}">${j ? 'Juste' : a.length ? 'Faux' : 'Sans réponse'}</p><h3>${k + 1}. ${esc(x.q)}</h3><ul>${x.c.map((c, i) => x.ok.includes(i) || a.includes(i) ? `<li class="${x.ok.includes(i) ? 'b' : 'm'}"><i aria-hidden="true">${x.ok.includes(i) ? '✓' : '✕'}</i><span>${esc(c)}<small>${x.ok.includes(i) ? 'Bonne réponse' : ''}${a.includes(i) ? `${x.ok.includes(i) ? ', ' : ''}${enProf() ? (x.ok.includes(i) ? 'choisie' : 'Réponse choisie') : (x.ok.includes(i) ? 'votre choix' : 'Votre choix')}` : ''}</small></span></li>` : '').join('')}</ul>${x.x ? `<p class="xp">${esc(x.x)}</p>` : ''}</article>`; }).join('');
// Relier : tests à gauche, capacités à droite, mêmes hauteurs de ligne dans chaque colonne, donc les traits se placent en pourcentage sans rien mesurer
const evY = (i, n) => (i + .5) / n * 100, evTrait = (a, b, c = '') => `<path class="${c}" d="M0 ${a}C45 ${a} 55 ${b} 100 ${b}"/>`;
const evLier = (x, rp) => { const nl = x.l.length, nc = x.c.length, t = qz.tl, c = qz.tc, G = evMel(x, 'l'), D = evMel(x);
  return `<p class="mu">Touchez un test puis sa capacité, ou tracez le trait. Une capacité peut servir plusieurs fois.</p><div class="lie ${t != null ? 'vise' : ''}"><div>${G.map(i => [x.l[i], i]).map(([l, i]) => `<button type="button" id="lg-${i}" data-a="evlg" data-v="${i}" class="${rp[i] >= 0 ? 'on' : ''}" aria-pressed="${t === i}" aria-label="${esc(l.n)}, ${rp[i] >= 0 ? 'relié à ' + esc(x.c[rp[i]]) : 'pas encore relié'}"><span>${l.i ? evPic(l.i) : ''}<b>${esc(l.n)}</b></span><i></i></button>`).join('')}</div><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${rp.map((k, i) => k < 0 ? '' : evTrait(evY(G.indexOf(i), nl), evY(D.indexOf(k), nc), `t${k} ${t === i ? 'vu' : ''}`)).join('')}<path id="fil" d=""/></svg><div>${D.map(k => [x.c[k], k]).map(([n, k]) => `<button type="button" id="ld-${k}" data-a="evld" data-v="${k}" class="t${k} ${rp.includes(k) ? 'on' : ''}" aria-pressed="${c === k}"><i></i><span><b>${esc(n)}</b></span></button>`).join('')}</div></div>`; };
// Icônes des tests absents de l'appli
const EVP = { souplesse: '<circle cx="13" cy="24" r="4"/><path d="M33 42V21c0-8-11-9-16-1M21 20l-3 17M26 42h13"/>', lever: '<path d="M10 8v34M10 26h16v16M37 40V10M30 17l7-7 7 7"/>', plaques: '<circle cx="12" cy="31" r="7"/><circle cx="36" cy="31" r="7"/><path d="M13 17c6-8 15-8 21 0M35 8v9h-9"/>', marche: '<circle cx="26" cy="8" r="4"/><path d="M25 15l-3 13 8 6 2 9M22 28l-4 8-7 6M24 18l-8 5-2 6M25 18l5 6 7 2"/>' };
const evPic = id => EVP[id] ? `<svg class="pic" viewBox="0 0 48 48" aria-hidden="true">${EVP[id]}</svg>` : pic({ id });
const evRelie = (i, k) => { const y = evIci(), a = evRep({ r: qz.r }, y); a[i] = a[i] === k ? -1 : k; qz.r[y.id] = a; qz.tl = qz.tc = null; evGarde(); };   // refaire le même trait l'efface
{ let fil = null;   // trait tracé au doigt ou à la souris
  const bout = e => e?.closest?.('.lie button');
  document.addEventListener('pointerdown', e => { const b = bout(e.target); fil = b && e.isPrimary ? { id: b.id, x: e.clientX, y: e.clientY } : null; if (b?.hasPointerCapture?.(e.pointerId)) b.releasePointerCapture(e.pointerId); });
  document.addEventListener('pointermove', e => { if (!fil || (!fil.ok && Math.hypot(e.clientX - fil.x, e.clientY - fil.y) < 12)) return; const b = document.getElementById(fil.id), s = document.querySelector('.lie>svg'); if (!b || !s) { fil = null; return; } fil.ok = 1; if (e.clientY > innerHeight - 50) scrollBy(0, 12); else if (e.clientY < 50) scrollBy(0, -12);
    const R = s.getBoundingClientRect(), B = b.getBoundingClientRect(), g = fil.id[1] === 'g', p = (x, y) => `${(x - R.left) / R.width * 100} ${(y - R.top) / R.height * 100}`; document.getElementById('fil').setAttribute('d', `M${g ? 0 : 100} ${(B.top + B.height / 2 - R.top) / R.height * 100}L${p(e.clientX, e.clientY)}`); });
  document.addEventListener('pointerup', e => { const f = fil; fil = null; if (!f?.ok) return; const b = bout(document.elementFromPoint(e.clientX, e.clientY)); if (b && b.id[1] !== f.id[1]) { const [i, k] = f.id[1] === 'g' ? [f.id, b.id] : [b.id, f.id], y = evIci(); if (evRep({ r: qz.r }, y)[+i.slice(3)] !== +k.slice(3)) evRelie(+i.slice(3), +k.slice(3)); } draw(); });
  document.addEventListener('pointercancel', () => { fil = null; document.getElementById('fil')?.setAttribute('d', ''); });
}
const enProf = () => view() === 'prof';
const evView = () => {
  const z = evZ(qz.id), haut = s => `<div class="lt"><b>${esc(evNm(enTeam() && !qz.who ? evSer(z) : z.n))}${s ? `<small>${esc(s)}</small>` : ''}</b><button data-a="evq" class="x">${qz.corr ? 'Fermer' : 'Quitter'}</button></div>`;
  if (qz.corr) return `<div class="live qz">${haut(nomOuNum(me))}<p class="nt"><b>${un(evNote(me.ev[z.id], z))}</b> sur 20</p>${evCorr(me.ev[z.id], z)}</div>`;
  if (!qz.who) return `<div class="live qz">${haut(team.name)}<p class="qui">Qui répond ?</p><div class="who">${mates.map(p => { const y = evDe(p, evSer(z)), f = !y || p.ev[y.id]; return `<button class="${f ? 'fait' : 'afaire'}" data-a="evqui" data-v="${esc(p.code)}" ${f ? 'disabled' : ''}><b>${esc(nomOuNum(p))}</b><small>${f ? COCHE + ' Envoyée' : esc(evNm(y.n))}</small></button>`; }).join('')}</div>${msg()}</div>`;
  const p = enTeam() ? mates.find(x => x.code === qz.who) : me, Q = evQs(z), n = Q.length, x = Q[qz.i];
  const jauge = `<div class="qj" aria-hidden="true">${Q.map((y, k) => `<i class="${evEtatQ(qz.r, y) === 2 ? 'on' : ''} ${k === qz.i ? 'ici' : ''}"></i>`).join('')}</div>`;
  if (!x) { const f = evFaites(qz.r, z); return `<div class="live qz">${haut(nomOuNum(p))}${jauge}<h2>${f === n ? 'Toutes les questions ont une réponse' : `${n - f} question${n - f > 1 ? 's' : ''} à compléter`}</h2><p>Touchez une question pour la relire. Après l'envoi, vos réponses ne peuvent plus être modifiées. Votre enseignant verra votre nom et votre note.</p><ol class="rl">${Q.map((y, k) => `<li><button data-a="evi" data-v="${k}"><b>${k + 1}</b><span>${esc(y.q)}<small class="${evEtatQ(qz.r, y) === 2 ? '' : 'off'}">${['Sans réponse', 'Incomplet', 'Répondu'][evEtatQ(qz.r, y)]}</small></span></button></li>`).join('')}</ol>${msg()}<button class="p go" data-a="evok" ${Q.some(y => evEtatQ(qz.r, y)) ? '' : 'disabled'}>${qz.sur ? "Confirmer l'envoi" : 'Envoyer mes réponses'}</button></div>`; }
  const rp = x.l && evRep({ r: qz.r }, x);
  return `<div class="live qz">${haut(nomOuNum(p))}${jauge}<p class="qn">Question ${qz.i + 1} sur ${n}</p><fieldset><legend>${esc(x.q)}</legend>${x.l ? '' : `<p class="mu">${x.u ? 'Choisissez la bonne réponse.' : 'Cochez toutes les bonnes réponses, et seulement celles-ci.'}</p>`}${x.l ? evLier(x, rp) : evMel(x).map(i => `<label class="rc"><input type="${x.u ? 'radio' : 'checkbox'}" id="ev-${i}" name="ev" data-ev="${i}" ${qz.r[x.id]?.includes(i) ? 'checked' : ''}><span>${x.ic?.[i] ? evPic(x.ic[i]) : ''}${esc(x.c[i])}</span></label>`).join('')}</fieldset><div class="q duo2"><button data-a="evi" data-v="${qz.i - 1}" ${qz.i ? '' : 'disabled'}>Précédente</button><button class="p" data-a="evi" data-v="${qz.i + 1}">${qz.i === n - 1 ? 'Relire et envoyer' : 'Suivante'}</button></div></div>`;
};
const evOuvre = (c, id) => { let o = null; try { o = JSON.parse(ls.get(evCle(c, id))); } catch (e) { /* pas de copie en cours */ } qz = { id, who: c, i: Math.min(o?.i || 0, evZ(id).qs.length), r: o?.r || {} }; };
const evPublic = ({ id, q, c, ic, l, p, u, ok, x }, corr) => ({ id, q, c, ...(u ? { u } : {}), ...(ic ? { ic } : {}), ...(l ? { l } : {}), ...(p ? { p } : {}), ...(corr ? { ok, x: x || '' } : {}) });   // ce que voient les étudiants
Object.assign(A_EVAL, {
  eval(v) { clear(); fi = false; if (enTeam()) qz = { id: v, who: '' }; else evOuvre(me.code, v); scrollTo(0, 0); },
  evqui(v) { const id = evDe(mates.find(p => p.code === v), evSer(evZ(qz.id))).id; clear(); evOuvre(v, id); scrollTo(0, 0); },
  evlg(v) { v = +v; if (qz.tc != null) evRelie(v, qz.tc); else qz.tl = qz.tl === v ? null : v; },
  evld(v) { v = +v; if (qz.tl != null) evRelie(qz.tl, v); else qz.tc = qz.tc === v ? null : v; },
  evi(v) { note = ''; qz.sur = 0; qz.tl = qz.tc = null; qz.i = +v; evGarde(); scrollTo(0, 0); },
  evq() { const liste = enTeam() && qz.who; clear(); qz = liste ? { id: qz.id, who: '' } : null; scrollTo(0, 0); },
  evcorr(v) { clear(); qz = { id: v, corr: 1 }; scrollTo(0, 0); },
  async evok() {
    const id = qz.id; if (evZ(id)?.s !== 1) { note = "L'évaluation est fermée."; return; }
    if (!qz.sur) { qz.sur = 1; note = "Vos réponses ne sont pas encore envoyées : touchez « Confirmer l'envoi »."; return; }
    const p = enTeam() ? mates.find(x => x.code === qz.who) : me, d = { r: qz.r, at: Date.now(), by: enTeam() ? 'team' : 'individuel' };
    
    // Envoi confirmé par le serveur avant d'effacer la copie gardée sur l'appareil
    try { await db.tx([[`profiles/${p.code}/eval/${id}`, d]]); } catch (e) { note = e.code === 'permission-denied' ? "Envoi refusé : l'évaluation est fermée, ou cette copie a déjà été envoyée. Prévenez votre enseignant." : "Envoi impossible pour le moment. Vos réponses sont gardées sur cet appareil : vérifiez le réseau, puis recommencez."; qz.sur = 0; return; }
    p.ev[id] = d; ls.set(evCle(p.code, id), ''); clear(); if (!enTeam()) itab = 'resultats'; note = `${nomOuNum(p)} : réponses envoyées.`; qz = enTeam() && evReste(evSer(evZ(id))) ? { id, who: '' } : null; scrollTo(0, 0);
  },
  // Ouvre ou ferme ensemble tous les questionnaires de la série
  async evouv(v) {
    const Z = evLot(), g = P.groups.find(x => x.id === v), ferme = Z.some(z => g.ev[z.id]?.s === 1), at = Date.now(), vide = Z.find(z => !z.qs.length); if (vide && !ferme) { note = `${vide.n} n'a aucune question : complétez-le ou retirez-le avant d'ouvrir.`; return; } const au = !ferme && P.quiz.find(z => evSer(z) !== evSer(Z[0]) && evFam(z) === evFam(Z[0]) && g.ev[z.id]?.s === 1); if (au) { note = `${evSer(au)} est encore ouverte à ${g.name} : fermez-la avant d'ouvrir ${evSer(Z[0])}.`; return; } if (P.qd) { note = "Une question est en cours de modification dans l'onglet Questionnaires : enregistrez-la ou annulez d'abord."; return; }
    const ev = { ...g.ev, ...Object.fromEntries(Z.map(z => [z.id, { s: ferme ? 2 : 1, n: z.n, t: z.t || '', ...(z.v ? { v: z.v } : {}), at, qs: z.qs.map(y => evPublic(y, ferme)) }])) }, evq = ferme ? g.evq : { ...g.evq, ...evRepart(g, Z.map(z => z.id)) };
    await db.pose('stats/' + g.pub, { ev, evq, name: g.name }); g.ev = ev; g.evq = evq; note = '';
  },
  evser(v) { P.es = v; P.ez = P.cop = ''; note = ''; },
  evz(v) { P.ez = v; P.cop = ''; note = ''; },
  rvue(v) { P.rv = v; P.cop = ''; note = ''; }, evcop(v) { P.cop = P.cop === v ? '' : v; },
  async evrep(v) { if (!confirmed('evrep', v)) return; const p = P.people.find(x => x.code === v); const id = evCopie(p).id; await db.del(`profiles/${v}/eval/${id}`); delete p.ev[id]; P.cop = ''; note = `${qui(p)} peut repasser l'évaluation si elle est ouverte.`; },
  evcsv() {
    const Z = evLot(), C = choix(), sur = s => { s = String(s ?? ''); if (/^[=+\-@]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
    const T = [...new Set(Z.flatMap(z => z.qs.map(x => x.q)))];   // une question commune à plusieurs questionnaires n'a qu'une colonne
    const L = evGens(C).map(p => { const z = evCopie(p), d = z && p.ev[z.id], g = C.G.find(g => g.id === p.group); return [g.name, evTeam(p), p.id?.nom || '', p.id?.prenom || '', p.ident || p.num, z?.n || evDe(p, evSer(Z[0]), g)?.n || '', z ? un(evNote(d, z)) : '', ...T.map(t => { const x = z?.qs.find(x => x.q === t); return x ? evPts(d, x) : ''; })]; });
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + [['Groupe', 'Team', 'Nom', 'Prénom', 'Code', 'Questionnaire', 'Note sur 20', ...T], ...L].map(l => l.map(sur).join(';')).join('\r\n')], { type: 'text/csv' }));
    a.download = `${evSer(Z[0])} ${C.g ? C.g.name + ' ' : ''}${C.y}.csv`.replace(/[\\/:*?"<>|]/g, '-'); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); note = 'Fichier créé. Il contient les noms : gardez-le pour vous.';
  }
});
const evGens = C => P.people.filter(p => C.G.some(g => g.id === p.group)).sort((a, b) => C.G.findIndex(g => g.id === a.group) - C.G.findIndex(g => g.id === b.group) || a.num - b.num);
// f : famille commune aux versions, rg : rang, gardés quand le nom change
const evFam = z => z.f || evNm(evSer(z)), evRg = z => z.rg || +(evSer(z).match(/, version (\d+)$/)?.[1] || 1);
const evDeb = S => { const rg = v => Math.max(...P.quiz.filter(z => evSer(z) === v).map(evRg)); return S.find(v => P.groups.some(g => P.quiz.some(z => evSer(z) === v && g.ev?.[z.id]?.s === 1))) || [...S].sort((a, b) => rg(b) - rg(a))[0]; };
const evLot = () => { const S = evSeries(P.quiz); if (S.length && !S.includes(P.es)) P.es = evDeb(S); const v = P.es; return P.quiz.filter(z => evSer(z) === v); };
const evCopie = p => evLot().find(z => p.ev[z.id]), evTeam = p => P.teams.find(t => t.members.includes(p.code))?.name || '';
const evPris = Z => Z.some(z => P.people.some(p => p.ev[z.id]) || P.groups.some(g => g.ev[z.id]?.s === 1));
// Dans chaque Team, le questionnaire le moins donné d'abord ; à égalité, le moins donné dans le groupe. Qui a déjà envoyé sa copie garde le sien.
const evRepart = (g, ids) => {
  const L = P.people.filter(p => p.group === g.id).sort((a, b) => a.num - b.num), M = {}, T = P.teams.filter(t => t.group === g.id).map(t => L.filter(p => t.members.includes(p.code))), nb = (l, i) => l.filter(p => M[p.num] === i).length;
  for (const p of L) { const i = ids.find(i => p.ev[i]); if (i) M[p.num] = i; }
  for (const l of [...T, L]) for (const p of l) if (!M[p.num]) M[p.num] = [...ids].sort((a, b) => (l === L ? 0 : nb(l, a) - nb(l, b)) || nb(L, a) - nb(L, b))[0];
  return M;
};
// Fichier préparé pour l'appli : un questionnaire, ou une liste ; un même id remplace le questionnaire, sauf s'il a déjà des copies
async function evImport(f) {
  let Z; try { Z = [JSON.parse(await f.text())].flat(); } catch (e) { Z = []; }
  const bon = z => z && /^[A-Za-z0-9]{1,20}$/.test(z.id) && z.n && Array.isArray(z.qs) && z.qs.length && z.qs.every(x => x.id && x.q && Array.isArray(x.c) && x.c.length > 1 && Array.isArray(x.ok) && x.ok.length && x.ok.every(i => x.c[i] !== undefined) && (!x.l || (x.l.length === x.ok.length && x.l.every(l => l.n))));
  if (!Z.length || !Z.every(bon)) { note = "Ce fichier n'est pas un questionnaire."; return; }
  const N = Z.map(z => z.n).join(' et '), s = Z.length > 1 ? 's' : '';
  if (evPris(Z)) { note = `${N} : déjà ouvert${s} ou avec des copies, donc pas remplacé${s}.`; return; }
  const D = Z.map(z => ({ n: String(z.n), t: String(z.t || ''), ...(z.v ? { v: String(z.v) } : {}), qs: z.qs }));
  try { await db.tx(Z.map((z, i) => ['quiz/' + z.id, D[i]])); } catch (e) { note = e.code === 'permission-denied' ? "Import refusé par la base : publiez d'abord les nouvelles règles Firebase." : 'Import impossible : vérifiez le réseau, puis recommencez.'; return; }
  P.quiz = [...P.quiz.filter(y => !Z.some(z => z.id === y.id)), ...Z.map((z, i) => ({ ...D[i], id: z.id }))].sort((a, b) => a.n.localeCompare(b.n, 'fr')); P.es = evSer(Z[0]); P.ez = ''; note = `${N} : importé${s}.`;
}
// Association : réussite moyenne, puis test par test avec l'erreur la plus fréquente
const evParLigne = (x, k, D) => { const n = D.length, A = D.map(d => evRep(d, x)), T = x.l.map((_, i) => A.filter(a => a[i] === x.ok[i]).length), J = D.filter(d => evPts(d, x)).length, pc = Math.round(J / n * 100);
  return `<details class="rq" open><summary><span class="t"><b>${k + 1}. ${esc(x.q)}</b></span><span class="bq" aria-hidden="true"><i style="width:${pc}%"></i></span><span class="big">${pc} %<small>${J} sur ${n}</small></span></summary><ul class="pl2">${x.l.map((l, i) => { const E = [...new Set(A.map(a => a[i]))].map(j => [j === x.ok[i] || j < 0 ? 0 : A.filter(a => a[i] === j).length, x.c[j]]).sort((a, b) => b[0] - a[0])[0]; return `<li><span><b>${esc(l.n)}</b><small>${esc(x.c[x.ok[i]])}</small></span><span class="bq" aria-hidden="true"><i style="width:${T[i] / n * 100}%"></i></span><span class="ps1"><b>${T[i]} sur ${n}</b>${E[0] > 1 ? `<small>Erreur fréquente\u00a0: ${esc(E[1])}</small>` : ''}</span></li>`; }).join('')}</ul></details>`; };
const evProf = C => {
  const Z = evLot();
  if (!Z.length) return `<section><h2>Évaluation</h2><p>Aucun questionnaire pour le moment.</p><p><button class="p" data-a="qvoir">Aller aux questionnaires</button></p>${msg()}</section>`;
  const v = evSer(Z[0]), S = evSeries(P.quiz), plus = Z.length > 1, G = evGens(C), R0 = G.filter(evCopie), N = R0.map(p => { const z = evCopie(p); return evNote(p.ev[z.id], z); }), n0 = R0.length, moy = a => un(a.reduce((x, y) => x + y, 0) / a.length);
  const inter = ligne2(S.length > 1 ? `<select id="rser" aria-label="Évaluation">${opt(S, v)}</select>` : `<h2>${esc(v)}</h2>`, "Activez pour ouvrir l'évaluation. La fermer affiche les notes aux étudiants.", C.G.map(g => { const e = Z.map(z => g.ev[z.id]?.s || 0), o = e.includes(1); return `<button class="sw" role="switch" aria-checked="${o}" data-a="evouv" data-v="${esc(g.id)}"><i aria-hidden="true"></i><span><b>${esc(g.name)}</b><small>${o ? 'Ouvert' : e.includes(2) ? 'Fermé, corrigé' : 'Pas ouvert'}</small></span></button>`; }).join(''), '<button data-a="qvoir">Questions</button>');
  const fin = '';
  if (!G.length) return inter + msg() + fin;
  const kp = `<section><h2>${C.g ? 'Notes du groupe' : `Notes de la promotion ${C.y}`}</h2><div class="kp kl"><div><div class="big">${n0} sur ${G.length}</div>copies reçues</div><div><div class="big">${n0 ? moy(N) : '–'}</div>moyenne sur 20</div>${plus && n0 ? Z.map(z => { const a = R0.filter(p => evCopie(p) === z).map(p => evNote(p.ev[z.id], z)); return `<div><div class="big">${a.length ? moy(a) : '–'}</div>moyenne, ${esc(evNm(z.n))}</div>`; }).join('') : ''}<div><div class="big">${n0 ? `${un(Math.min(...N))} à ${un(Math.max(...N))}` : '–'}</div>de la plus basse à la plus haute</div></div>`;
  const nc = 5 + (C.g ? 0 : 1) + (plus ? 1 : 0);
  const tab = `<div class="scroll"><table class="mx ev"><thead><tr>${C.g ? '' : '<th>Groupe</th>'}<th>Étudiant</th><th>Team</th>${plus ? '<th>Questionnaire</th>' : ''}<th>Note</th><th>Questions justes</th><th>Copie</th></tr></thead><tbody>${G.map(p => { const g = C.G.find(g => g.id === p.group), z = evCopie(p), d = z && p.ev[z.id], q = z || evDe(p, v, g); return `<tr>${C.g ? '' : `<td class="qui">${esc(g.name)}</td>`}<td class="qui"><b>${esc(nomOuNum(p))}</b></td><td>${esc(evTeam(p)) || '–'}</td>${plus ? `<td>${q ? esc(evNm(q.n)) : '–'}</td>` : ''}${d ? `<td><b>${un(evNote(d, z))}</b></td><td>${z.qs.filter(x => evPts(d, x)).length} sur ${z.qs.length}</td><td><button data-a="evcop" data-v="${esc(p.code)}" aria-expanded="${P.cop === p.code}">${P.cop === p.code ? 'Fermer' : 'Voir'}</button></td>` : '<td colspan="3" class="nr">Pas encore de copie</td>'}</tr>${d && P.cop === p.code ? `<tr class="cp"><td colspan="${nc}"><div class="ecs">${evCorr(d, z)}</div>${sure(['evrep', p.code], 'Effacer cette copie et faire repasser', 'Confirmer : effacer la copie')}</td></tr>` : ''}`; }).join('')}</tbody></table></div>${msg()}${embedded ? '' : '<p><button data-a="evcsv">Télécharger les notes (CSV)</button></p>'}</section>`;
  const z = Z.find(z => z.id === P.ez) || Z[0], R = G.filter(p => p.ev[z.id]), n = R.length, choixQ = plus ? `<div class="pop" role="group" aria-label="Questionnaire">${Z.map(y => `<button data-a="evz" data-v="${esc(y.id)}" aria-pressed="${y === z}">${esc(evNm(y.n))}</button>`).join('')}</div>` : '';
  const parQ = n0 ? `<section><h2>Réussite par question</h2>${choixQ}${!n ? '<p>Aucune copie pour ce questionnaire.</p>' : z.qs.map((x, k) => { if (x.l) return evParLigne(x, k, R.map(p => p.ev[z.id])); const j = R.filter(p => evPts(p.ev[z.id], x)).length, pc = Math.round(j / n * 100); return `<details class="rq"><summary><span class="t"><b>${k + 1}. ${esc(x.q)}</b></span><span class="bq" aria-hidden="true"><i style="width:${pc}%"></i></span><span class="big">${pc} %<small>${j} sur ${n}</small></span></summary><ul>${x.c.map((c, i) => { const y = R.filter(p => evRep(p.ev[z.id], x).includes(i)).length; return `<li class="${x.ok.includes(i) ? 'b' : ''}"><span>${esc(c)}${x.ok.includes(i) ? '<small>Bonne réponse</small>' : ''}</span><b>${y} choix</b></li>`; }).join('')}</ul></details>`; }).join('')}</section>` : '';
  return inter + (P.evko ? '<p class="msg off">Les copies ne peuvent pas être lues en ce moment. Vérifiez le réseau et que les dernières règles Firebase sont publiées, puis rechargez la page.</p>' : '') + kp + tab + parQ + fin;
};
// ---- onglet Questionnaires (Prof) : consulter, modifier, organiser ----
// Type d'une question : l (association), v (vrai ou faux), u (une seule bonne réponse), sinon plusieurs. Champ u: 1 pour u et v.
const QTY = { m: 'Plusieurs réponses', u: 'Une seule réponse', v: 'Vrai ou faux', l: 'Relier' }, evVF = x => !!x.u && x.c.join() === 'Vrai,Faux', evTy = x => x.l ? 'l' : evVF(x) ? 'v' : x.u ? 'u' : 'm';
const qId = () => 'q' + Array.from(crypto.getRandomValues(new Uint8Array(9)), b => (b % 36).toString(36)).join('');
const qZ = () => { const Z = evLot(); return Z.find(z => z.id === P.qn) || Z[0]; }, qX = () => { const z = qZ(); return z?.qs.find(x => x.id === P.qi) || z?.qs[0]; };
// Même question dans deux questionnaires (les identifiants diffèrent, le contenu est le même) : une seule modification pour les deux
const qSig = x => JSON.stringify([x.q, x.c, x.l || 0, x.ok, x.x || '', x.p || 1, x.u || 0]), qOu = x => Object.fromEntries(evLot().map(z => [z.id, z.qs.find(y => y === x) || z.qs.find(y => qSig(y) === qSig(x))]).filter(a => a[1]).map(([i, y]) => [i, y.id]));
// Ouverte à un groupe : lecture seule. Des copies reçues : textes et corrigé seulement, la structure des copies ne doit plus bouger.
const qOuv = () => P.groups.filter(g => evLot().some(z => g.ev[z.id]?.s === 1)), qCop = () => P.people.filter(p => evLot().some(z => p.ev[z.id])).length, qFige = () => qOuv().length ? 2 : qCop() ? 1 : 0;
const qIc = () => { const D = {}; for (const z of P.quiz) for (const x of z.qs) { x.ic?.forEach((i, k) => { if (i) D[x.c[k]] = i; }); x.l?.forEach(l => { if (l.i) D[l.n] = l.i; }); } return D; };
const qDraft = (x, src) => { const d = { src, dans: x ? Object.keys(src) : [qZ().id], q: x?.q || '', x: x?.x || '', p: x?.p || 1, ty: x ? evTy(x) : 'm', L: [], C: [], R: [] };
  if (x?.l) { d.C = x.c.map(t => ({ t })); d.R = x.l.map((l, i) => ({ t: l.n, i: l.i || '', k: x.ok[i] })); } else if (x) d.L = x.c.map((t, i) => ({ t, i: x.ic?.[i] || '', ok: x.ok.includes(i) })); else d.L = [{ t: '', ok: false }, { t: '', ok: false }, { t: '', ok: false }];
  return d; };
const qNet = d => { const { o, sig, ...r } = d; return JSON.stringify(r); }, qSale = () => P.qd && qNet(P.qd) !== P.qd.o, qLibre = () => { if (!qSale()) { P.qd = null; P.qret = 0; return true; } note = "Enregistrez ou annulez d'abord la modification en cours."; return false; };
const qOuvre = (x, src) => { P.qd = qDraft(x, src); P.qd.F = qFige(); P.qd.o = qNet(P.qd); note = ''; };
// Brouillon → question, ou message si elle est incomplète
function qFait(d) {
  const net = t => t.replace(/\s+/g, ' ').trim(), D = qIc(), b = { q: net(d.q), x: net(d.x), ...(+d.p > 1 ? { p: +d.p } : {}) };
  if (!b.q) return "Écrivez l'énoncé de la question.";
  if (!d.dans.length) return 'Choisissez au moins un questionnaire.';
  const double = L => new Set(L.map(t => t.toLowerCase())).size < L.length;
  if (d.ty === 'l') {
    const C = d.C.map(c => net(c.t)), R = d.R.map(r => ({ ...r, t: net(r.t) }));
    if (C.length < 2 || R.length < 2 || [...C, ...R.map(r => r.t)].some(t => !t)) return 'Il faut au moins deux éléments remplis dans chaque colonne.';
    if (double(C) || double(R.map(r => r.t))) return 'Deux éléments portent le même texte.';
    if (R.some(r => !(r.k >= 0))) return 'Indiquez la réponse attendue pour chaque élément.';
    return { ...b, c: C, l: R.map(r => { const i = r.i || D[r.t]; return { n: r.t, ...(i ? { i } : {}) }; }), ok: R.map(r => r.k) };
  }
  const L = d.L.map(r => ({ ...r, t: net(r.t) })), ok = L.flatMap((r, i) => r.ok ? [i] : []), ic = L.map(r => r.i || D[r.t] || '');
  if (L.length < 2 || L.some(r => !r.t)) return 'Il faut au moins deux réponses, toutes remplies.';
  if (double(L.map(r => r.t))) return 'Deux réponses portent le même texte.';
  if (!ok.length) return 'Cochez la bonne réponse.';
  if (d.ty !== 'm' && ok.length > 1) return 'Une seule bonne réponse est possible avec ce type.';
  return { ...b, c: L.map(r => r.t), ok, ...(ic.some(Boolean) ? { ic } : {}), ...(d.ty !== 'm' ? { u: 1 } : {}) };
}
// Copies et ouvertures relues avant toute modification : un étudiant a pu répondre, ou un autre appareil ouvrir l'évaluation, depuis le chargement
async function qRelit() {
  const [av, sc] = await Promise.all([db.all('eval'), db.list('stats')]).catch(() => []); if (!sc) return;
  const M = {}; for (const x of av) (M[x.path.split('/')[1]] ??= {})[x.id] = x; for (const p of P.people) p.ev = M[p.code] || {};
  for (const g of P.groups) { const s = sc.find(y => y.id === g.pub); g.ev = s?.ev || {}; g.evq = s?.evq || {}; }
}
// Modification ouverte depuis la vue d'ensemble : on y revient au même endroit
const qRetour = () => { const y = P.qret; P.qret = 0; if (y) { P.qn = P.qi = ''; setTimeout(() => scrollTo(0, y)); } };
const qDoc = ({ id, ...z }) => z;
async function qEcrit(Z, D = []) {   // Z : questionnaires changés ou nouveaux ; D : retirés. Tout ou rien.
  try { await db.tx([...Z.map(z => ['quiz/' + z.id, qDoc(z)]), ...D.map(z => ['quiz/' + z.id, null])]); } catch (e) { note = e.code === 'permission-denied' ? "Refusé par la base : publiez d'abord les nouvelles règles Firebase." : "Rien n'est enregistré : vérifiez le réseau, puis recommencez."; return false; }
  P.quiz = [...P.quiz.filter(y => ![...Z, ...D].some(z => z.id === y.id)), ...Z].sort((a, b) => a.n.localeCompare(b.n, 'fr')); return true;
}
Object.assign(A_EVAL, {
  qser(v) { if (!qLibre()) return; P.es = v; P.qn = P.qi = P.ez = P.cop = ''; note = ''; },
  qz(v) { if (!qLibre()) return; P.qn = P.qn === v && evLot().length === 2 ? '' : v; P.qi = ''; note = ''; },
  qi(v) { if (!qLibre()) return; if (!P.qn) P.qn = qZ().id; P.qi = v; note = ''; if (v && innerWidth < 900) scrollTo(0, 0); },
  async qmod(v) { if (v) { [P.qn, P.qi] = v.split(' '); P.qret = scrollY || 1; } const x = qX(); await qRelit(); if (qFige() < 2) { P.qi = x.id; qOuvre(x, qOu(x)); } },
  async qneuf(v) { await qRelit(); if (qFige() || !qLibre()) return; if (v) { P.qn = v === '*' ? evLot()[0].id : v; P.qret = scrollY || 1; } qOuvre(null, {}); if (v === '*') { P.qd.dans = evLot().map(z => z.id); P.qd.o = qNet(P.qd); } P.qi = '+'; },
  qann() { P.qd = null; if (P.qi === '+') P.qi = ''; note = ''; qRetour(); },
  qty(v) { const d = P.qd; if (d.ty === v) return; const a = d.ty;
    if (v === 'v') { d.av = d.L; d.L = ['Vrai', 'Faux'].map(t => ({ t, ok: false })); } else if (a === 'v') d.L = d.av || [{ t: '', ok: false }, { t: '', ok: false }];
    if (v === 'u') { let u = 0; for (const r of d.L) r.ok = r.ok && !u++; }
    if (v === 'l') { if (!d.C.length) d.C = [{ t: '' }, { t: '' }]; if (!d.R.length) d.R = [{ t: '', k: -1 }, { t: '', k: -1 }]; } else if (!d.L.length) d.L = [{ t: '', ok: false }, { t: '', ok: false }, { t: '', ok: false }];
    d.ty = v; note = ''; },
  qplus(v) { P.qd[v].push(v === 'R' ? { t: '', k: -1 } : { t: '', ok: false }); setTimeout(() => document.getElementById(`q${v}${P.qd[v].length - 1}`)?.focus()); },
  qmoins(v) { const d = P.qd, k = v[0], i = +v.slice(1); d[k].splice(i, 1); if (k === 'C') for (const r of d.R) r.k = r.k === i ? -1 : r.k > i ? r.k - 1 : r.k; },
  async qok() {
    const d = P.qd; await qRelit(); const F = qFige(); if (F > d.F) { note = F > 1 ? "L'évaluation vient d'être ouverte : elle ne peut plus être modifiée." : 'Des copies viennent d\'arriver : annulez, puis corrigez seulement les textes ou les bonnes réponses.'; return; }
    const y = qFait(d); if (typeof y === 'string') { note = y; return; }
    const Z = [];
    for (const z of evLot()) { const a = d.src[z.id], b = d.dans.includes(z.id), id = a || qId(); if (!a && !b) continue;
      const qs = a ? b ? z.qs.map(x => x.id === a ? { id, ...y, ...(x.m ? { m: x.m } : {}) } : x) : z.qs.filter(x => x.id !== a) : [...z.qs, { id, ...y }]; if (b && z.id === qZ().id) P.qi = id; Z.push({ ...z, qs }); }
    if (!await qEcrit(Z)) return;
    // Correction déjà visible par des étudiants : elle suit
    if (F) for (const g of P.groups) { const M = Z.filter(z => g.ev[z.id]?.s === 2); if (M.length) { g.ev = { ...g.ev, ...Object.fromEntries(M.map(z => [z.id, { ...g.ev[z.id], qs: z.qs.map(x => evPublic(x, true)) }])) }; await db.pose('stats/' + g.pub, { ev: g.ev, name: g.name }); } }
    P.qd = null; if (!qX() || !qZ().qs.some(x => x.id === P.qi)) P.qi = ''; note = F ? 'Question enregistrée, notes et corrections mises à jour.' : 'Question enregistrée.'; qRetour();
  },
  async qmv(v) { await qRelit(); const z = qZ(), x = qX(); if (qFige() > 1 || !x) return; const i = z.qs.indexOf(x), j = i + +v; if (j < 0 || j >= z.qs.length) return; await qPlace(i, j); P.qi = x.id; },
  async qaj() { await qRelit(); if (qFige() || !qLibre()) return; const Z = evLot(), v = Z.length ? evSer(Z[0]) : 'Évaluation'; let k = Z.length + 1; while (Z.some(z => z.n === `${v} ${k}`)) k++;
    const z = { id: qId(), n: `${v} ${k}`, t: Z[0]?.t || 'Évaluation', v, qs: [] }; if (await qEcrit([...Z.filter(y => !y.v).map(y => ({ ...y, v })), z])) { P.es = v; P.qn = z.id; P.qi = ''; note = `${z.n} : créé. Ajoutez ses questions.`; } },
  async qrz(v) { if (!confirmed('qrz', v)) return; await qRelit(); if (qFige()) return; const z = qZ(); if (await qEcrit([], [z])) { P.qn = P.qi = ''; P.qd = null; note = `${z.n} : retiré.`; } },
  // Après des copies : une nouvelle version, libre, sans toucher à l'ancienne
  async qdup() { if (!qLibre()) return; const Z = evLot(), nu = s => s.replace(/, version \d+$/, ''), v = evSer(Z[0]), S = evSeries(P.quiz); let k = 2; while (S.includes(`${nu(v)}, version ${k}`)) k++;
    const N = Z.map(z => ({ ...JSON.parse(JSON.stringify(z)), id: qId(), n: `${nu(z.n)}, version ${k}`, v: `${nu(v)}, version ${k}`, f: evFam(z), rg: Math.max(k, ...P.quiz.map(evRg).map(n => n + 1)) })); for (const z of N) for (const x of z.qs) x.id = qId();
    if (await qEcrit(N)) { P.es = N[0].v; P.qn = P.qi = P.ez = P.cop = ''; note = `${N[0].v} : créée. Vous pouvez tout y modifier.`; } },
  qouv() { P.tab = 'resultats'; P.rv = 'q'; note = ''; scrollTo(0, 0); }, async qvoir() { await qRelit(); P.tab = 'questionnaires'; note = ''; scrollTo(0, 0); }
});
async function qPlace(i, j) { await qRelit(); if (qFige() > 1) return; const z = qZ(), qs = [...z.qs]; qs.splice(j, 0, qs.splice(i, 1)[0]); if (await qEcrit([{ ...z, qs }])) note = ''; }
const qIco = { h: 'M5 7h10M5 11h10', s: 'M4 4l10 10M14 4L4 14', u: 'M9 15V4M4 9l5-5 5 5', d: 'M9 3v11M4 9l5 5 5-5' }, qI = k => `<svg viewBox="0 0 18 18" aria-hidden="true"><path d="${qIco[k]}"/></svg>`;
const qCorps = x => { const pi = id => id ? evPic(id) : '<i class="pv"></i>'; return `${x.l ? `<ul class="qas">${x.l.map((l, k) => `<li><span>${pi(l.i)}<b>${esc(l.n)}</b></span><i aria-hidden="true"></i><span>${esc(x.c[x.ok[k]])}</span></li>`).join('')}</ul>` : `<ul class="qrp">${x.c.map((c, k) => { const b = x.ok.includes(k); return `<li class="${b ? 'b' : ''}"><i aria-hidden="true">${b ? COCHE : ''}</i>${x.ic?.[k] ? evPic(x.ic[k]) : ''}<span>${esc(c)}</span>${b ? '<small>Bonne réponse</small>' : ''}</li>`; }).join('')}</ul>`}
  ${x.x ? `<p class="qx"><b>Explication donnée avec la correction</b>${esc(x.x)}</p>` : ''}`; };
const qLire = (x, F) => {
  const S = qOu(x), N = evLot().filter(z => S[z.id]), T = evLot(), z = qZ(), i = z.qs.indexOf(x);
  return `<div class="qh"><span class="qt">${QTY[evTy(x)]}</span><span>${evMax(x)} point${evMax(x) > 1 ? 's' : ''}</span>${T.length > 1 ? `<span>${N.length === T.length ? (T.length === 2 ? 'Dans les deux questionnaires' : 'Dans tous les questionnaires') : N.map(qNom).join(', ')}</span>` : ''}</div><h3>${esc(x.q)}</h3>
  ${qCorps(x)}
  ${F > 1 ? '' : `<div class="row qb"><button class="p" data-a="qmod">${F ? 'Corriger' : 'Modifier'}</button><button data-a="qmv" data-v="-1" ${i ? '' : 'disabled'}>${qI('u')}Monter</button><button data-a="qmv" data-v="1" ${i < z.qs.length - 1 ? '' : 'disabled'}>${qI('d')}Descendre</button>${qSup(x, F)}</div>${qPq(x, F)}`}${F > 1 ? `<div class="row qb">${qSup(x, F)}</div>${qPq(x, F)}` : ''}<div class="row">${msg()}${qDefait()}</div>`;
};
// Vue d'ensemble (aucun filtre) : les questions communes une seule fois, puis celles propres à chaque questionnaire, face à face
const qEns = () => evLot().length === 2 && !P.qn && !P.qd;
// Mots utiles d'une question, pour rapprocher celles qui traitent du même sujet
const qMots = t => new Set((t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-z0-9]{4,}/g) || []).filter(m => !/^(quel|quelle|quels|quelles|sont|dans|pour|avec|dune|plus|leur|leurs|tous|faut|elle|cette|physique|condition|participants?)$/.test(m)).map(m => m.slice(0, 7)));
const qProche = (a, b) => { const j = (x, y) => { let n = 0; for (const m of x) if (y.has(m)) n++; return n / (x.size + y.size - n || 1); }, c = x => qMots([...x.c, ...(x.l || []).map(l => l.n)].join(' ')); return 2 * j(qMots(a.q), qMots(b.q)) + j(c(a), c(b)) + (evTy(a) === evTy(b) ? .01 : 0); };
function qRange() {
  const [A, B] = evLot(), com = [], pa = new Set(), pb = new Set(), R = [];
  for (const x of A.qs) { const y = B.qs.find(y => !pb.has(y) && qSig(y) === qSig(x)); if (y) { com.push(x); pa.add(x); pb.add(y); } }
  let a = A.qs.filter(x => !pa.has(x)), b = B.qs.filter(x => !pb.has(x));
  const lie = (x, y) => { R.push([x, y]); a = a.filter(z => z !== x); b = b.filter(z => z !== y); };
  for (const x of [...a]) { const y = x.m && x.m !== '-' && b.find(y => y.m === x.m); if (y) lie(x, y); }   // m : rapprochement choisi par l'enseignant ; « - » : aucun
  const L = a.filter(x => x.m !== '-').flatMap(x => b.filter(y => y.m !== '-').map(y => [qProche(x, y), x, y])).filter(l => l[0] > .12).sort((x, y) => y[0] - x[0]);
  for (const [, x, y] of L) if (a.includes(x) && b.includes(y)) lie(x, y);
  return { A, B, com, R: [...R.sort((x, y) => A.qs.indexOf(x[0]) - A.qs.indexOf(y[0])), ...a.map(x => [x, null]), ...b.map(y => [null, y])] };
}
const qNum = z => { const n = evNm(z.n), v = evNm(evSer(z)); return esc(n.startsWith(v + ' ') ? n.slice(v.length + 1) : n); }, qNom = z => evNm(z.n).startsWith(evNm(evSer(z)) + ' ') ? 'Questionnaire ' + qNum(z) : esc(evNm(z.n));
const qVueEns = F => {
  const { A, B, com, R } = qRange(), O = P.qo || {}, tout = [...com, ...R.map(r => r[0] || r[1])].every(x => O[x.id]);
  const cell = (x, z, ouv, duo) => !x ? '<div class="qc vide"><p>Pas de question en face</p></div>' : `<div class="qc ${P.qnv === x.id ? 'neuf' : ''}"><div class="qcl"><button class="qct" data-a="qpl" data-v="${esc(ouv.id)}" aria-expanded="${!!O[ouv.id]}"><span class="qno">${z ? qNum(z) : '1 et 2'}</span><span><b>${esc(x.q)}</b><small>${QTY[evTy(x)]}, ${evMax(x)} point${evMax(x) > 1 ? 's' : ''}</small></span></button>${F ? '' : `<i class="qpo" data-po="${esc(x.id)}" data-de="${z ? z === A ? 'a' : 'b' : 'c'}" title="Glisser pour changer de questionnaire" aria-hidden="true">${qI('h')}</i>`}</div>${O[ouv.id] ? `<div class="qcd">${qCorps(x)}<div class="row">${F > 1 ? '' : `<button data-a="qmod" data-v="${esc((z || A).id)} ${esc(x.id)}">${F ? 'Corriger' : 'Modifier'}</button>`}${qSup(x, F)}${duo ? duo : ''}</div>${qPq(x, F)}</div>` : ''}</div>`;
  const face = (x, y) => `<label class="qf2">En face<select data-qface="${esc(x.id)}" aria-label="Question en face">${opt([['-', 'Aucune question'], ...B.qs.filter(q => R.some(r => r[1] === q)).map(q => [q.id, q.q])], y?.id || '-')}</select></label>`;
  const aj = (v, l) => F ? '' : `<button data-a="qneuf" data-v="${esc(v)}">${l}</button>`;
  return `<div class="qens">${F ? '' : `<p class="qaid">${qI('h')}<span>Faites glisser une question par cette poignée pour la déplacer ou la supprimer, ou touchez-la pour la lire et la modifier.</span></p>`}<div class="qcz" data-zo="c"><div class="qh2"><h3>Questions communes <small>${com.length}</small></h3><button data-a="qpl" data-v="*">${tout ? 'Masquer les réponses' : 'Afficher toutes les réponses'}</button></div>
  ${com.length ? `<div class="qcom">${com.map(x => cell(x, null, x)).join('')}</div>` : '<p>Aucune question commune.</p>'}</div>${aj('*', 'Ajouter une question commune')}
  <div class="qh2"><h3>Questions spécifiques</h3></div><div class="qspe"><div class="qcv g" data-zo="a"></div><div class="qcv d" data-zo="b"></div><div class="qduo tete">${[A, B].map((z, i) => `<h4><span class="qno">${qNum(z)}</span>Questionnaire ${qNum(z)}<small>${R.filter(r => r[i]).length} spécifiques</small></h4>`).join('')}</div>
  ${R.map(([x, y]) => `<div class="qduo">${cell(x, A, x || y, x && face(x, y))}${cell(y, B, x || y)}</div>`).join('')}
  </div><div class="qduo">${[A, B].map(z => `<div>${aj(z.id, `Ajouter au questionnaire ${qNum(z)}`)}</div>`).join('')}</div><div class="qav">${msg()}${qDefait()}<button class="qfe" data-a="qferme" aria-label="Fermer le message">${qI('s')}</button></div></div>`;
};
Object.assign(A_EVAL, {
  qpl(v) { const O = P.qo ||= {}; note = ''; if (v !== '*') { O[v] = !O[v]; return; } const { com, R } = qRange(), I = [...com, ...R.map(r => r[0] || r[1])].map(x => x.id), t = I.every(i => O[i]); P.qo = t ? {} : Object.fromEntries(I.map(i => [i, 1])); },
  async qface(a, b) {   // rapprochement choisi : même repère m sur les deux questions, retiré de leurs anciennes voisines
    await qRelit(); const { A, B, R } = qRange(), x = A.qs.find(q => q.id === a), y = B.qs.find(q => q.id === b), m = y ? qId() : '-', anc = R.find(r => r[0] === x)?.[1], K = new Map([[x, m]]); if (y) K.set(y, m); else if (anc) K.set(anc, '-');
    const pose = z => ({ ...z, qs: z.qs.map(q => K.has(q) ? { ...q, m: K.get(q) } : q) }); if (await qEcrit([pose(A), pose(B)])) note = ''; if (y) P.qo = { ...P.qo, [x.id]: 1 };
  }
});
document.addEventListener('change', e => { const a = e.target.dataset?.qface, b = e.target.value; if (a) setTimeout(() => act(() => A_EVAL.qface(a, b))); });
// Changer une question de questionnaire : c (les deux), a (le premier), b (le second). Annulable tant que rien d'autre n'a changé.
const qZo = k => k === 'c' ? 'les questions communes' : `le questionnaire ${qNum(evLot()[k === 'a' ? 0 : 1])}`, qEtat = () => JSON.stringify(evLot());
const qAnn = () => P.qan && note === P.qan.t && qEtat() === P.qan.ap;
// vers : c, a, b, ou x (supprimée partout où elle figure)
async function qDepl(id, vers) {
  await qRelit(); P.qd = null; if (qFige()) { P.qpq = id; note = ''; return; }
  const Z0 = evLot(), x = Z0.flatMap(z => z.qs).find(q => q.id === id); if (!x) return;
  const S = qOu(x), { m, ...net } = x, garde = k => vers === 'c' || vers === 'ab'[k];
  const Z = Z0.map((z, k) => { const a = S[z.id]; return { ...z, qs: !garde(k) ? z.qs.filter(q => q.id !== a) : a ? z.qs.map(q => q.id === a ? { ...net, id: a } : q) : [...z.qs, { ...net, id: qId() }] }; });
  const v = Z.findIndex((z, k) => !z.qs.length && Z0[k].qs.length); if (v >= 0) { note = `C'est la dernière question du questionnaire ${qNum(Z0[v])} : ajoutez-en une autre avant de la ${vers === 'x' ? 'supprimer' : 'déplacer'}.`; return; }
  if (!await qEcrit(Z)) return;
  if (vers === 'x') note = Z0.length < 2 ? 'Question supprimée.' : Object.keys(S).length > 1 ? 'Question supprimée des deux questionnaires.' : `Question supprimée du questionnaire ${qNum(Z0.find(z => S[z.id]))}.`;
  else { const n = Z[vers === 'b' ? 1 : 0].qs.find(q => qSig(q) === qSig(x)).id; if (P.qo?.[id]) P.qo = { ...P.qo, [n]: 1 }; P.qnv = n; setTimeout(() => { P.qnv = ''; }); note = `Question déplacée dans ${qZo(vers)}.`; }
  P.qan = { t: note, av: Z0, ap: qEtat() };
}
let qMt = 0; const qMin = () => { clearTimeout(qMt); const n = note; if (n) qMt = setTimeout(() => { const L = document.querySelectorAll('.qav .msg,.qd .msg'); if (note !== n || !L.length) return; note = ''; L.forEach(e => { e.textContent = ''; }); document.querySelector('[data-a=qdefait]')?.remove(); }, n.length > 70 ? 15000 : 8000); };   // sans redessiner la page : une question peut être en train d'être déplacée
const qDefait = () => { qMin(); return qDefB(); }, qDefB = () => qAnn() ? '<button data-a="qdefait">Annuler</button>' : '';
// Bouton « Supprimer la question » : confirmation ; s'il est bloqué, la raison et la marche à suivre s'affichent au même endroit
const qSup = (x, F) => F ? `<button class="x" data-a="qpq" data-v="${esc(x.id)}" aria-expanded="${P.qpq === x.id}">Supprimer la question</button>` : sure(['qdel', x.id], 'Supprimer la question', Object.keys(qOu(x)).length > 1 ? 'Confirmer : supprimer des deux questionnaires' : 'Confirmer la suppression');
const qPq = (x, F) => { if (!F || P.qpq !== x.id) return ''; const L = P.people.filter(p => evLot().some(z => p.ev[z.id])), n = L.length;
  return `<div class="qpq" role="status">${F > 1 ? `<p><b>Suppression impossible pour le moment.</b> L'évaluation est ouverte à ${esc(qOuv().map(g => g.name).join(', '))}. Fermez-la d'abord dans Résultats.</p><button data-a="qouv">Aller à l'ouverture</button>`
    : `<p><b>Suppression impossible dans cette version.</b> ${n > 1 ? `${n} copies sont déjà reçues` : 'Une copie est déjà reçue'} (${esc(L.slice(0, 3).map(nomOuNum).join(', '))}${n > 3 ? '…' : ''}), et ${n > 1 ? 'leurs notes dépendent' : 'sa note dépend'} de cette question. Créez une nouvelle version pour y supprimer la question. Si c'était un essai, effacez plutôt ${n > 1 ? 'les copies' : 'la copie'} dans Résultats.</p><div class="row"><button data-a="qdup">Créer une nouvelle version</button><button data-a="qouv">Voir ${n > 1 ? 'les copies' : 'la copie'}</button></div>`}</div>`; };
Object.assign(A_EVAL, {
  qferme() { note = ''; }, qpq(v) { note = ''; P.qpq = P.qpq === v ? '' : v; },
  async qdel(v) { if (!confirmed('qdel', v)) return; const r = P.qret; await qDepl(v, 'x'); if (P.qpq === v || !qAnn()) return; if (r) qRetour(); else P.qi = ''; },
  qdans(v) { P.qd.dans = evLot().map(z => z.id).filter(i => v === '*' || i === v); note = ''; },
  async qdefait() { const a = P.qan; if (!a || !qAnn()) return; await qRelit(); if (qFige()) { note = "L'évaluation vient d'être ouverte, ou des copies viennent d'arriver : ce changement ne peut plus être annulé."; return; } if (await qEcrit(a.av)) { P.qan = null; note = ''; } }
});
{ // Glisser par la poignée, à la souris ou au doigt : vers une zone de la page, ou vers les trois cases du bas de l'écran
  let g = null;
  const zone = () => { for (const e of document.querySelectorAll(g.y >= g.d.getBoundingClientRect().top ? '.qdock [data-zo]' : '.qens [data-zo]')) { const r = e.getBoundingClientRect(); if (r.width && g.x >= r.left && g.x <= r.right && g.y >= r.top && g.y <= r.bottom) return e.dataset.zo; } return ''; };
  const suit = () => { const k = zone(), h = g.d.getBoundingClientRect().top, bas = g.y >= h, w = g.f.offsetWidth; g.f.style.transform = bas ? `translate(${Math.max(8, Math.min(innerWidth - w - 8, g.x - w / 2))}px,${h - g.f.offsetHeight - 10}px)` : `translate(${g.x - g.dx}px,${g.y - g.dy}px)`; if (k === g.k) return; g.k = k; document.querySelectorAll('[data-zo]').forEach(e => e.classList.toggle('vise', e.dataset.zo === k && k !== g.de)); };
  const roule = () => { if (!g) return; const h = g.d.getBoundingClientRect().top, v = g.y < 150 ? g.y - 150 : g.y < h && g.y > h - 70 ? g.y - h + 70 : 0; if (!v) g.t = 0; else if (!g.t) g.t = performance.now(); else if (performance.now() - g.t > 250) { scrollBy(0, v / 6); suit(); } g.r = requestAnimationFrame(roule); };
  const lache = ok => { if (!g) return; const { id, de, k, f, d, c, r } = g; g = null; cancelAnimationFrame(r); f.remove(); d.remove(); c.classList.remove('part'); document.body.classList.remove('glisse'); if (ok && k && k !== de) act(() => qDepl(id, k)); };
  document.addEventListener('pointerdown', e => {
    const h = e.target.closest?.('.qpo'); if (!h || g || busy || e.button) return; e.preventDefault(); const c = h.closest('.qc'), b = c.getBoundingClientRect(), de = h.dataset.de, f = document.createElement('div'), d = document.createElement('div'), w = Math.min(b.width, 460);
    f.className = 'qfant'; f.style.width = w + 'px'; f.innerHTML = c.querySelector('.qct').innerHTML; d.className = 'qdock'; d.innerHTML = ['c', 'a', 'b', 'x'].map(k => `<div data-zo="${k}" class="${k === de ? 'ici' : ''}"><b>${k === 'x' ? 'Supprimer' : k === 'c' ? 'Commune' : 'Questionnaire ' + qNum(evLot()[k === 'a' ? 0 : 1])}</b><small>${k === de ? 'Sa place actuelle' : k === 'x' ? 'Retirer la question' : k === 'c' ? 'Dans les deux' : 'Seulement dans celui-ci'}</small></div>`).join('');
    document.body.append(d, f); document.body.classList.add('glisse'); c.classList.add('part'); g = { id: h.dataset.po, p: e.pointerId, de, k: '', f, d, c, x: e.clientX, y: e.clientY, dx: w - (b.right - e.clientX), dy: e.clientY - b.top }; suit(); g.r = requestAnimationFrame(roule);
  });
  document.addEventListener('pointermove', e => { if (g && e.pointerId === g.p) { g.x = e.clientX; g.y = e.clientY; suit(); } });
  document.addEventListener('pointerup', e => { if (g && e.pointerId === g.p) lache(1); }); document.addEventListener('pointercancel', () => lache(0)); document.addEventListener('keydown', e => { if (e.key === 'Escape') lache(0); });
}
const qForm = F => {
  const d = P.qd, T = evLot(), qx0 = P.qi !== '+' && T.flatMap(z => z.qs).find(x => Object.values(d.src).includes(x.id)), fx = F ? 'disabled' : '', ta = (id, k, t, l) => `<textarea rows="1" id="${id}" data-qe="${k}" aria-label="${l}" placeholder="${l}">${esc(t)}</textarea>`, sup = (k, i, n, min) => F || n <= min ? '' : `<button class="ic" data-a="qmoins" data-v="${k}${i}" aria-label="Retirer">${qI('s')}</button>`;
  const ch = `<fieldset><legend>${d.ty === 'm' ? 'Réponses : cochez toutes les bonnes' : 'Réponses : choisissez la bonne'}</legend>${d.L.map((r, i) => `<div class="ql1 ${r.ok ? 'b' : ''}"><input type="${d.ty === 'm' ? 'checkbox' : 'radio'}" name="qok" id="qo${i}" data-qe="o${i}" aria-label="Bonne réponse" ${r.ok ? 'checked' : ''}>${d.ty === 'v' ? `<b>${r.t}</b>` : ta('qL' + i, 'L' + i, r.t, `Réponse ${i + 1}`) + sup('L', i, d.L.length, 2)}</div>`).join('')}${d.ty === 'v' || F ? '' : '<button data-a="qplus" data-v="L">Ajouter une réponse</button>'}</fieldset>`;
  const re = `<div class="qre"><fieldset><legend>À droite : les choix</legend>${d.C.map((r, i) => `<div class="ql1">${ta('qC' + i, 'C' + i, r.t, `Choix ${i + 1}`)}${sup('C', i, d.C.length, 2)}</div>`).join('')}${F ? '' : '<button data-a="qplus" data-v="C">Ajouter un choix</button>'}</fieldset><fieldset><legend>À gauche : les éléments à relier, et leur bonne réponse</legend>${d.R.map((r, i) => `<div class="ql1">${ta('qR' + i, 'R' + i, r.t, `Élément ${i + 1}`)}<select id="qk${i}" data-qe="k${i}" aria-label="Bonne réponse">${opt([['-1', 'Bonne réponse…'], ...d.C.map((c, k) => [String(k), c.t || `Choix ${k + 1}`])], String(r.k))}</select>${sup('R', i, d.R.length, 2)}</div>`).join('')}${F ? '' : '<button data-a="qplus" data-v="R">Ajouter un élément</button>'}</fieldset></div>`;
  return `<h3>${P.qi === '+' ? 'Nouvelle question' : F ? 'Corriger la question' : 'Modifier la question'}</h3><div class="pop qty" role="group" aria-label="Type de question">${Object.entries(QTY).map(([k, l]) => `<button data-a="qty" data-v="${k}" aria-pressed="${d.ty === k}" ${fx}>${l}</button>`).join('')}</div>
  <label class="qf">Énoncé${ta('qq', 'q', d.q, 'Énoncé de la question')}</label>${d.ty === 'l' ? re : ch}<label class="qf">Explication donnée avec la correction (facultatif)${ta('qx', 'x', d.x, 'Explication')}</label>
  <div class="qbas">${T.length === 2 ? `<fieldset class="qou"><legend>Cette question est</legend><div class="pop" role="group" aria-label="Place de la question">${[['*', 'Commune aux deux'], ...T.map(z => [z.id, qNom(z)])].map(([k, l]) => `<button data-a="qdans" data-v="${esc(k)}" aria-pressed="${k === '*' ? d.dans.length === 2 : d.dans.length === 1 && d.dans[0] === k}" ${fx}>${l}</button>`).join('')}${qx0 ? qSup(qx0, F) : ''}</div></fieldset>` : T.length > 2 ? `<fieldset><legend>Figure dans</legend>${T.map(z => `<label class="c"><input type="checkbox" id="qd-${esc(z.id)}" data-qe="d${esc(z.id)}" ${d.dans.includes(z.id) ? 'checked' : ''} ${fx}>${esc(z.n)}</label>`).join('')}</fieldset>` : ''}<label>Points<select id="qp" data-qe="p">${opt([1, 2, 3, 4, 5].map(n => [String(n), String(n)]), String(d.p))}</select></label>${T.length !== 2 && qx0 ? qSup(qx0, F) : ''}</div>${qx0 ? qPq(qx0, F) : ''}
  ${msg()}<div class="row qb"><button class="p" data-a="qok">Enregistrer</button><button data-a="qann">Annuler</button></div>`;
};
// Une version = les questionnaires donnés ensemble. La renommer change son nom partout ; l'effacer efface aussi ses copies, après avertissement.
const qVers = F => {
  const o = P.qvr, Z = evLot(), v = evSer(Z[0]); if (!o || o.v !== v) return '';
  if (o.k === 'n') return `<div class="qvr"><label>Nouveau nom<input id="qnom" data-qnom="1" maxlength="60" autocomplete="off" value="${esc(o.n)}"></label><p class="msg" role="status">${esc(o.e || '')}</p><div class="row"><button class="p" data-a="qnok">Enregistrer</button><button data-a="qvx">Annuler</button></div></div>`;
  if (F > 1) return `<div class="qvr x"><p><b>Cette version ne peut pas être effacée pour le moment.</b> L'évaluation est ouverte à ${esc(qOuv().map(g => g.name).join(', '))}. Fermez-la d'abord dans Résultats.</p><div class="row"><button data-a="qouv">Aller à l'ouverture</button><button data-a="qvx">Annuler</button></div></div>`;
  const s = o.c.length > 1 ? 's' : '', q = Z.length > 1 ? `Ses ${Z.length} questionnaires et leurs questions seront effacés` : 'Son questionnaire et ses questions seront effacés';
  return `<div class="qvr x" role="alertdialog" aria-label="Effacer la version"><p><b>Effacer « ${esc(v)} » ?</b> ${q}, sans retour possible.${evSeries(P.quiz).length < 2 ? " <b>C'est votre seule version :</b> il ne restera aucune question." : ''}</p>
  ${o.c.length ? `<p><b>${o.c.length} copie${s} déjà reçue${s} ${s ? 'seront effacées' : 'sera effacée'} aussi, avec ${s ? 'leurs notes' : 'sa note'}</b>${qNoms(o.c)}.${s ? " Pour garder les notes, téléchargez-les d'abord dans Résultats." : ''}</p>` : '<p>Aucune copie reçue.</p>'}${o.e ? `<p class="msg" role="status">${esc(o.e)}</p>` : ''}
  <div class="row"><button class="sup" data-a="qvdel">Effacer définitivement</button><button data-a="qvx">Annuler</button></div></div>`;
};
const qNoms = C => { const L = C.map(c => P.people.find(p => p.code === c.split('/')[1])).filter(Boolean).map(nomOuNum); return L.length ? ` (${esc(L.slice(0, 3).join(', '))}${C.length > 3 ? '…' : ''})` : ''; };
const qCops = async Z => (await db.all('eval')).filter(x => Z.some(z => z.id === x.id)).map(x => x.path).sort();
const qNomDe = (z, V, i, Z) => { if (Z.length < 2) return V; const a = evNm(z.n), b = evNm(evSer(z)) + ' ', k = V.match(/, version \d+$/)?.[0] || ''; return `${evNm(V)} ${a.startsWith(b) ? a.slice(b.length) : i + 1}${k}`; };
Object.assign(A_EVAL, {
  qvn() { if (!qLibre()) return; const v = evSer(evLot()[0]); note = ''; P.qvr = { k: 'n', v, n: v }; setTimeout(() => { const e = document.getElementById('qnom'); e?.focus(); e?.select(); }); },
  async qvs() { if (!qLibre()) return; note = ''; const Z = evLot(); await qRelit(); P.qvr = { k: 'x', v: evSer(Z[0]), c: await qCops(Z) }; },
  qvx() { P.qvr = null; note = ''; },
  async qnok() {
    const o = P.qvr, Z = evLot(), v = evSer(Z[0]), V = o.n.replace(/\s+/g, ' ').trim(); o.e = '';
    if (!V) { o.e = 'Écrivez un nom.'; return; } if (V === v) { P.qvr = null; return; }
    if (evSeries(P.quiz).some(s => s !== v && s.toLowerCase() === V.toLowerCase())) { o.e = 'Une autre version porte déjà ce nom.'; return; }
    await qRelit();
    const N = Z.map((z, i) => ({ ...z, n: qNomDe(z, V, i, Z), ...(z.v || Z.length > 1 ? { v: V } : {}), f: evFam(z), rg: evRg(z) }));
    if (!await qEcrit(N)) { o.e = note; note = ''; return; }
    for (const g of P.groups) if (N.some(z => g.ev[z.id])) { g.ev = { ...g.ev, ...Object.fromEntries(N.filter(z => g.ev[z.id]).map(z => [z.id, { ...g.ev[z.id], n: z.n, ...(z.v ? { v: z.v } : {}) }])) }; await db.pose('stats/' + g.pub, { ev: g.ev, name: g.name }); }
    P.es = V; P.qvr = null; note = `Nom enregistré : ${V}.`;
  },
  async qvdel() {
    const o = P.qvr, Z = evLot(), v = evSer(Z[0]), I = Z.map(z => z.id); await qRelit(); const C = await qCops(Z); if (qFige() > 1) return;
    if (C.length > o.c.length) { P.qvr = { ...o, c: C, e: "Des copies viennent d'arriver : relisez avant de confirmer." }; return; }
    // Copies et questionnaires ensemble : tout ou rien (par paquets au-delà de 400, les questionnaires en dernier)
    try { const ops = [...C, ...I.map(i => 'quiz/' + i)].map(p => [p, null]); while (ops.length) await db.tx(ops.splice(0, 400)); } catch (e) { P.qvr = { ...o, c: C, e: "L'effacement n'a pas pu être terminé : vérifiez le réseau, puis recommencez." }; return; }
    for (const g of P.groups) { if (I.some(i => g.ev[i])) { g.ev = { ...g.ev }; for (const i of I) delete g.ev[i]; g.evq = Object.fromEntries(Object.entries(g.evq).filter(([, i]) => !I.includes(i))); await db.pose('stats/' + g.pub, { ev: g.ev, evq: g.evq, name: g.name }); } }
    for (const p of P.people) for (const i of I) delete p.ev[i];
    P.quiz = P.quiz.filter(z => !I.includes(z.id)); P.es = P.qn = P.qi = P.ez = P.cop = P.qpq = ''; P.qo = {}; P.qan = P.qvr = null; note = `« ${v} » est effacée${C.length ? `, avec ${C.length > 1 ? `ses ${C.length} copies` : 'sa copie'}` : ''}.`; scrollTo(0, 0);
  }
});
document.addEventListener('input', e => { if (e.target.dataset?.qnom && P.qvr) P.qvr.n = e.target.value; });
document.addEventListener('keydown', e => { if (e.target.dataset?.qnom && e.key === 'Enter') { e.preventDefault(); act(A_EVAL.qnok); } });
const qVue = () => {
  const Z = evLot(), S = evSeries(P.quiz), imp = `<label class="imq">Importer un fichier de questionnaires<input type="file" id="evfile" accept=".json,application/json"></label>`;
  if (!Z.length) return `<section><h2>Questionnaires</h2><p>Aucun questionnaire pour le moment. Créez le premier, ou importez un fichier.</p><p><button class="p" data-a="qaj">Créer un questionnaire</button></p>${imp}${msg()}</section>`;
  const v = evSer(Z[0]), z = qZ(), F = qFige(), x = P.qi === '+' ? null : qX(), G = qOuv(), n = qCop();
  const info = F > 1 ? `<div class="qv"><p><b>Ouverte à ${esc(G.map(g => g.name).join(', '))} : consultation seulement.</b> Les étudiants sont en train de répondre. Fermez l'évaluation pour corriger une question.</p><button data-a="qouv">Aller à l'ouverture</button></div>`
    : F ? `<div class="qv"><p><b>${n} copie${n > 1 ? 's' : ''} déjà reçue${n > 1 ? 's' : ''}.</b> Vous pouvez corriger un texte, une bonne réponse ou les points : les notes sont recalculées. Pour changer le reste, créez une nouvelle version : les copies reçues gardent la leur.</p><button data-a="qdup">Créer une nouvelle version</button></div>` : '';
  return `<div class="qtop"><div><h2>${esc(v)}</h2><p>${Z.length > 1 ? `${Z.length} questionnaires, répartis entre les membres de chaque Team.` : 'Un seul questionnaire, le même pour tous.'}</p></div><div class="row"><button data-a="qvn">Renommer</button><button class="x" data-a="qvs">${S.length > 1 ? 'Effacer cette version' : 'Effacer'}</button>${F > 1 ? '' : `<button data-a="qouv">Ouvrir à un groupe</button>`}</div></div>
  ${S.length > 1 ? `<div class="pop" role="group" aria-label="Évaluation">${S.map(y => `<button data-a="qser" data-v="${esc(y)}" aria-pressed="${y === v}">${esc(y)}</button>`).join('')}</div>` : ''}${qVers(F) || info}
  ${qEns() ? '' : `<div class="qed ${P.qi ? 'sel' : ''}"><div class="qg">`}<div class="pop qfil" role="group" aria-label="Questionnaire">${Z.length === 2 ? `<button data-a="qz" data-v="" aria-pressed="${qEns()}">Les deux</button>` : ''}${Z.map(y => `<button data-a="qz" data-v="${esc(y.id)}" aria-pressed="${!qEns() && y === z}">${Z.length > 1 ? qNom(y) : esc(evNm(y.n))}<small>${y.qs.length}</small></button>`).join('')}${F || Z.length > 1 ? '' : '<button class="plus" data-a="qaj" aria-label="Ajouter un questionnaire" title="Ajouter un questionnaire">+</button>'}</div>
  ${qEns() ? qVueEns(F) : `<ol class="qli">${z.qs.map((y, k) => `<li data-k="${k}"><button data-a="qi" data-v="${esc(y.id)}" aria-pressed="${y === x}"><b>${k + 1}</b><span>${esc(y.q)}<small>${QTY[evTy(y)]}${Z.length > 1 && Object.keys(qOu(y)).length > 1 ? `<em>Commune</em>` : ''}</small></span></button>${F > 1 || z.qs.length < 2 ? '' : `<i class="qp" title="Glisser pour changer l'ordre" aria-hidden="true">${qI('h')}</i>`}</li>`).join('')}</ol>
  ${F ? '' : `<button class="qaj" data-a="qneuf">Ajouter une question</button>`}<p class="mu2">Cet ordre sert à la correction et aux résultats. Pendant l'évaluation, il est mélangé pour chaque étudiant.</p>
  ${F ? '' : `<p>${sure(['qrz', z.id], `Retirer ${esc(z.n)}`, 'Confirmer le retrait')}</p>`}</div>
  <div class="qd"><button class="ret" data-a="${P.qd ? 'qann' : 'qi'}" data-v="">‹ Toutes les questions</button>${P.qd ? qForm(F) : x ? qLire(x, F) : `<p>Ce questionnaire n'a pas encore de question.</p>${msg()}`}</div></div>`}`;
};
const qHaut = e => { e.style.height = 'auto'; e.style.height = e.scrollHeight + 2 + 'px'; }, qHauts = () => { document.querySelectorAll('.qd textarea').forEach(qHaut); const q = document.querySelector('.qd'); if (q) q.style.top = Math.min(110, innerHeight - q.offsetHeight - 16) + 'px'; };   // panneau plus haut que l'écran : il défile jusqu'en bas
addEventListener('resize', qHauts);
document.addEventListener('input', e => { const k = e.target.dataset?.qe, d = P.qd, v = e.target.value; if (!k || !d) return; const i = +k.slice(1);
  if (e.target.tagName === 'TEXTAREA') { qHaut(e.target); if (k === 'q' || k === 'x') d[k] = v; else { d[k[0]][i].t = v; if (k[0] === 'C') document.querySelectorAll(`.qre option[value="${i}"]`).forEach(o => { o.textContent = v || `Choix ${i + 1}`; }); } }
  else if (k === 'p') d.p = +v; else if (k[0] === 'k') d.R[i].k = +v; else if (k[0] === 'd') d.dans = e.target.checked ? [...d.dans, k.slice(1)] : d.dans.filter(y => y !== k.slice(1));
  else if (k[0] === 'o') { d.L.forEach((r, j) => { r.ok = j === i ? e.target.checked : d.ty === 'm' && r.ok; }); document.querySelectorAll('.ql1').forEach((l, j) => l.classList.toggle('b', !!d.L[j]?.ok)); } });
{ // Glisser une question par sa poignée
  let g = null; const LI = () => [...document.querySelectorAll('.qli li')];
  document.addEventListener('pointerdown', e => { const h = e.target.closest?.('.qp'); if (!h) return; e.preventDefault(); if (!qLibre()) { act(() => {}); return; } const li = h.parentNode; g = { li, i: +li.dataset.k, j: +li.dataset.k, y: e.clientY }; li.classList.add('tire'); });
  document.addEventListener('pointermove', e => { if (!g) return; g.li.style.transform = `translateY(${e.clientY - g.y}px)`; const L = LI().filter(l => l !== g.li); g.j = L.filter(l => { const r = l.getBoundingClientRect(); return r.top + r.height / 2 < e.clientY; }).length; L.forEach((l, k) => { l.classList.toggle('ici', k === g.j); l.classList.toggle('fin', g.j === L.length && k === L.length - 1); }); });
  const lache = ok => { if (!g) return; const { i, j } = g; g = null; act(async () => { if (ok && i !== j) { const id = qZ().qs[i].id; await qPlace(i, j); if (P.qi) P.qi = id; } }); };
  document.addEventListener('pointerup', () => lache(1)); document.addEventListener('pointercancel', () => lache(0));
}
// Copies fictives, seulement dans la page d'essai (CP_EVAL_DEMO absent de l'appli) ; les deux premiers participants n'ont pas encore répondu au premier questionnaire
function seedEval(m) {
  const Z = window.CP_EVAL_DEMO || [], ouv = (z, s) => ({ s, n: z.n, t: z.t, v: z.v, at: 1, qs: z.qs.map(y => evPublic(y, s === 2)) }); if (!Z.length) return;
  for (const k of Object.keys(m)) if (k.includes('/eval/')) delete m[k];   // essai précédent
  for (const { id, ...z } of Z) m['quiz/' + id] = z;
  ['DemoParticipant', 'DemoAncien'].forEach((b, g) => Z.forEach((z, w) => { for (let i = g ? 1 : 3; i <= 8; i++) if (m['profiles/' + b + i] && (i - 1) % Z.length === w) m[`profiles/${b}${i}/eval/${z.id}`] = { r: Object.fromEntries(z.qs.map((x, k) => [x.id, x.l ? x.ok.map((o, j) => (i * 5 + j * 3 + g) % 7 < 5 || o > 3 && i % 2 ? o : o === 2 ? 3 : o === 3 ? 2 : (o + 1) % x.c.length) : (i * 7 + k * k * 3 + g + w * 2) % 10 < 6 + k % 3 ? x.ok : [x.c.map((_, y) => y).filter(y => !x.ok.includes(y))[(i + k) % (x.c.length - x.ok.length)]]])), at: Date.now(), by: i % 2 ? 'team' : 'individuel' }; }));
  const evq = Object.fromEntries(Array.from({ length: 20 }, (_, i) => [i + 1, Z[i % Z.length].id]));
  ['', '2'].forEach((g, k) => { m['stats/demoStats' + g] = { ...m['stats/demoStats' + g], evq, ev: Object.fromEntries(Z.map(z => [z.id, ouv(z, 1 + k)])) }; });
}

// ---- écrans ----
const gate = (what, id) => `<section class="gate"><h2>Ouvrir ${what}</h2><p>Scannez le QR code remis par votre enseignant avec l'appareil photo. Vous pouvez aussi saisir le code inscrit sous le QR.</p><label>Lien ou code<input id="gate" autocomplete="off" autocapitalize="off" spellcheck="false"></label><button class="p" data-a="open" data-v="${id}">Ouvrir</button>${msg()}</section>`;
const CADENAS = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/></svg>';
const bandeau = () => verrou() ? `<p class="ferme" role="status">${CADENAS}<span><b>Séance terminée, consultation uniquement.</b> Les résultats ne peuvent plus être modifiés.</span></p>` : '';
// Les quatre rubriques de l'appli Individuel
const IV = {
  records: () => recView(stats?.rec, stats?.at),
  profil() {
    return `<section class="narrow"><h2>Mon profil</h2><p>${nomDe(me) ? `<b>${esc(nomDe(me))}</b>, p` : 'P'}articipant n° ${esc(me.num)}${stats?.name ? `, ${esc(stats.name)}` : ''}${me.ident ? `, code <b>${esc(me.ident)}</b>` : ''}. </p>
<div class="f" style="margin-top:18px"><label>Tranche d'âge<select id="me-age" data-m="age" ${verrou() && me.sex ? 'disabled' : ''}>${opt(AGES, me.age)}</select></label><label>Sexe (pour le barème)<select id="me-sex" data-m="sex" ${verrou() && me.sex ? 'disabled' : ''}>${opt(['', 'F', 'H'], me.sex)}</select></label></div>
${me.sex ? '' : '<p>Sans le sexe, le bilan ne peut pas donner vos niveaux.</p>'}
<label class="c"><input type="checkbox" id="me-consent" data-m="consent" ${me.consent ? 'checked' : ''}><span>J'accepte que mes résultats servent, sans mon numéro ni mon code, aux comparaisons du groupe et à la base anonyme.</span></label>${msg()}
<label class="c"><input type="checkbox" id="me-aff" data-aff="1" ${me.id?.aff ? 'checked' : ''}><span>J'accepte que mon prénom et mon nom soient affichés dans les records, visibles par tous les groupes. Sinon, mes records restent anonymes.</span></label>
<div class="row" style="margin-top:14px">${verrou() ? '<button class="p" data-a="itab" data-v="resultats">Voir mes résultats</button>' : '<button class="p" data-a="itab" data-v="tests">Passer mes tests</button>'}</div></section>${verrou() ? '' : affView()}${install()}`;
  },
  // Tuiles, sans résultat ; un appui ouvre la fiche du test
  tests() {
    const t = test(cur), E = Object.fromEntries(tests.map(x => [x.id, etat(me, x)])), r = last(me, t.id), e = E[t.id];
    const go = (a, l) => `<button class="p go" data-a="${a}">${l}</button>`, bas = autre => `<div class="row" style="margin-top:12px">${autre}<button data-a="man">Saisir à la main</button>${r ? '<button data-a="undo">Effacer mon dernier résultat</button>' : ''}</div>${msg()}`;
    const plein = MES[t.id] && t.id !== 'nav' && essais(me, t).every(x => x !== null);
    return `<section><h2>Mes tests</h2>${fi || !note ? '' : msg()}${parBat((L, b) => { const n = L.filter(x => E[x.id] === 'fait').length; return `${b ? `<h3 class="batt">${b}</h3>` : ''}<p>${n} test${n > 1 ? 's' : ''} sur ${L.length} fait${n > 1 ? 's' : ''}</p><div class="tus">${L.map(x => tuile(x, E[x.id], `<small>${ETATS[E[x.id]]}</small>`)).join('')}</div>`; })}
${fi ? `<div class="veil" data-a="fermer"></div><div class="fiche" role="dialog" aria-modal="true" aria-label="${esc(t.n)}">${tete(t, `<small class="${e}">${ETATS[e]}</small>`)}${verrou() ? (r ? `<div class="mr"><div class="big">${fmt(r.v, t).replace('-', '−')} <small>${esc(unit(t, r.v))}</small></div><p>${r.ok ? 'Résultat enregistré' : '<span class="off">Hors protocole</span>'}</p></div>` : '<p>Pas de résultat pour ce test.</p>') : (manual ? '' : seule(t)) + (t.id === 'nav' && !manual ? go('rgo', r ? 'Repasser le test' : 'Commencer le test') + bas('') : MES[t.id] && !manual ? (e === 'cours' ? go('ego', 'Continuer le test') : go('erep', e === 'fait' ? 'Repasser le test' : 'Commencer le test')) + bas(plein ? '<button data-a="ego">Corriger mes essais</button>' : '') : `${chrono(t, true)}
<div class="f">${labels(t).map((l, i) => `<label>${l}${t.mode === 'loss' ? '' : ` (${esc(t.u)})`}<input id="try-${i}" data-try="${i}" autocomplete="off" value="${esc(draft[i] ?? '')}"></label>`).join('')}</div>
<label class="c"><input type="checkbox" id="resp" ${draft.ok ? 'checked' : ''}><span>Protocole respecté</span></label>
<div class="row"><button class="p" data-a="save">Enregistrer le résultat</button>${r ? '<button data-a="undo">Effacer mon dernier résultat</button>' : ''}</div>${msg()}${regles(t)}`)}<button class="fe" data-a="fermer">Fermer</button></div>` : ''}</section>`;
  },
  // Récapitulatif des performances, sans interprétation : celle-ci est dans le bilan
  resultats() {
    const jour = r => r.imp ? String(r.an) : new Date(r.at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }), U = utiles(t => last(me, t.id)), n = U.filter(t => last(me, t.id)).length;
    const val = (r, t) => `<b>${fmt(r.v, t)}</b> ${esc(unit(t, r.v))}`;
    const ess = (r, t) => {
      if (live(r)) return `<p class="pe1">${dist(r.tries[1])} parcourus en ${mmss(r.tries[2] * 1000)}</p>`;
      const T = r.tries || []; if (T.filter(x => x !== null && x !== '').length < 2) return '';
      const L = t.mode === 'hands' ? ['Dom. 1', 'Non dom. 1', 'Dom. 2', 'Non dom. 2'] : labels(t), f = i => T.map((x, k) => [x, k]).filter(([x, k]) => typeof x === 'number' && (t.mode !== 'hands' || k % 2 === i)).sort((a, b) => t.low ? a[0] - b[0] : b[0] - a[0])[0]?.[1], best = t.mode === 'hands' ? [f(0), f(1)] : [f()];
      return `<ul class="tr">${T.map((x, k) => x === null || x === '' ? '' : `<li class="${best.includes(k) ? 'on' : ''}"><small>${L[k]}</small>${x === 'N' ? 'Nul' : fmt(x, t)}</li>`).join('')}</ul>${t.mode === 'hands' ? '<p class="pe1">Résultat : moyenne du meilleur essai de chaque main</p>' : ''}`;
    };
    return `<section class="narrow"><h2>Mes résultats</h2><p>${n} test${n > 1 ? 's' : ''} sur ${U.length} passé${n > 1 ? 's' : ''}.</p><ul class="rs">${U.map(t => { const H = me.res.filter(r => r.test === t.id).sort((a, b) => b.at - a.at), r = H[0];
      return `<li class="${r ? '' : 'vide'}"><div class="rh">${pic(t)}<div><h3>${esc(t.n)}</h3><small>${r ? jour(r) : 'À passer'}</small></div>${r ? `<div class="rv">${val(r, t)}</div>` : ''}</div>${r ? `${r.ok ? '' : '<p class="off">Hors protocole</p>'}${ess(r, t)}` : ''}${H.length > 1 ? `<details><summary>${H.length - 1} passage${H.length > 2 ? 's' : ''} précédent${H.length > 2 ? 's' : ''}</summary>${H.slice(1).map(h => `<p><span>${jour(h)}${h.ok ? '' : ', hors protocole'}</span><span>${val(h, t)}</span></p>`).join('')}</details>` : ''}</li>`; }).join('')}</ul></section>`;
  },
  bilan() {
    return `<section>${sheet(me, stats?.name || '')}${embedded ? '' : '<div class="row" style="margin-top:14px;justify-content:center"><button class="p" data-a="pbil">Imprimer ou enregistrer en PDF</button></div>'}</section>`;
  }
};
// Rubriques de l'appli Prof : dans l'en-tête de prof.html, dans la page pour la démonstration
const ICO = {
  questionnaires: '<path d="M5 3h14v18H5zM8 8.5l1.3 1.3L11.5 7M14 8.5h2.5M8 15l1.3 1.3 2.2-2.8M14 15h2.5"/>',
  records: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5H4v2a3 3 0 0 0 3 3M17 5h3v2a3 3 0 0 1-3 3M12 14v4M8 21h8M9 18h6"/>',
  resultats: '<path d="M4 20V11M10 20V4M16 20v-6M21 20H3"/>',
  membres: '<path d="M4 4h5v5H4zM15 4h5v5h-5zM4 15h5v5H4zM15 15h2v2M20 14v3M15 20h2M20 20v0"/>',
  teams: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.8a3.5 3.5 0 0 1 0 6.4M18.5 14.5A6.5 6.5 0 0 1 21.5 20"/>',
  tests: '<circle cx="12" cy="14" r="7.5"/><path d="M12 14V10M9.5 2.5h5"/>',
  base: '<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  reglages: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.7"/><circle cx="8" cy="17" r="2.7"/>'
};
const ptabs = () => [['tests', 'Tests'], ['resultats', 'Résultats'], ['questionnaires', 'Questionnaires'], ['records', 'Records'], ['membres', 'Membres'], ['teams', 'Teams'], ['base', 'Base de données'], ['reglages', 'Paramètres']].map(([k, l]) => `<button data-a="tab" data-v="${k}" aria-pressed="${P.tab === k}" title="${l}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg><span>${l}</span>${k === 'records' && db.teacher && attente().length ? `<i class="nb" aria-label="${attente().length} à valider">${attente().length}</i>` : ''}</button>`).join('');
const V = {
  individuel() {
    if (!me) return gate('mon espace', 'c');
    return `${bandeau()}<nav class="sub four n5" aria-label="Rubriques">${[['profil', 'Profil'], ['tests', 'Tests'], ['resultats', 'Résultats'], ['bilan', 'Bilan'], ['records', 'Records']].map(([k, l]) => `<button data-a="itab" data-v="${k}" aria-pressed="${itab === k}">${l}</button>`).join('')}</nav>${evCarte()}${tests.length || itab === 'profil' ? IV[itab]() : '<section><p>Votre enseignant n\'a pas encore préparé les tests.</p></section>'}`;
  },
  team() {
    if (!team) return vi ? viView() : gate("l'espace Team", 't');
    const t = test(cur);
    const nv = `${bandeau()}<nav class="sub four nt" aria-label="Rubriques">${[['team', 'Team'], ['ateliers', 'Ateliers'], ['records', 'Records']].map(([k, l]) => `<button data-a="ttab" data-v="${k}" aria-pressed="${ttab === k}">${l}</button>`).join('')}</nav>`;
    if (ttab === 'records') return nv + recView(tstats?.rec, tstats?.at);
    // Seuls les participants inscrits avec leur nom ; sans nom, ils restent dans les ateliers sous leur numéro
    const ins = mates.filter(nomDe);
    if (ttab === 'team') return `${nv}${evCarte()}<section class="narrow"><h2>${esc(team.name)}</h2>${team.cons ? `<p class="tcad${team.ouv ? ' ouv' : ''}">${team.ouv ? CADOUV + 'Votre enseignant modifie la Team' : CADENAS + 'Team constituée'}</p>` : ''}<p class="tinf">${tstats?.name ? `<b>${esc(tstats.name)}</b>, ` : ''}${ins.length ? `${ins.length} participant${ins.length > 1 ? 's' : ''}` : "les noms des participants ne sont pas encore saisis"}</p>
${ins.length ? `<table class="tme"><thead><tr><th>Nom</th><th>Prénom</th><th>Genre</th></tr></thead><tbody>${ins.map(p => `<tr><td><b>${esc(p.id.nom || '–')}</b></td><td>${esc(p.id.prenom || '–')}</td><td>${p.sex === 'F' ? 'Femme' : p.sex === 'H' ? 'Homme' : '–'}</td></tr>`).join('')}</tbody></table>` : ''}
<button class="p go" data-a="ttab" data-v="ateliers">Voir les ateliers</button></section>${verrou() ? '' : affView()}`;
    const nb = x => mates.filter(p => etat(p, x) === 'fait').length, ok = L => L.filter(x => mates.length && nb(x) === mates.length).length;
    if (!fi) return `${nv}${evCarte()}<section><h2>${esc(team.name)}</h2>${note ? msg() : ''}${parBat((L, b) => { const fini = ok(L); return `${b ? `<h3 class="batt">${b}</h3>` : ''}<p>${fini} atelier${fini > 1 ? 's' : ''} sur ${L.length} terminé${fini > 1 ? 's' : ''}</p><div class="tus av">${L.map(x => { const n = nb(x), tous = mates.length && n === mates.length, c = n || mates.some(p => etat(p, x) === 'cours'); return avecAnim(x, tuile(x, tous ? 'fait' : c ? 'cours' : 'afaire', `<span class="seg" aria-hidden="true">${mates.map((_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span><small>${tous ? COCHE + ' Tous passés' : n ? `${n} sur ${mates.length} passé${n > 1 ? 's' : ''}` : c ? 'En cours' : 'À passer'}</small>`)); }).join('')}</div>`; })}</section>
<section><h2>Avancement de la Team</h2>${matrix(mates, utiles(t => mates.some(p => last(p, t.id))))}</section>${install()}`;
    if (verrou()) return `${nv}<section class="narrow"><button class="ret" data-a="fermer">‹ Tous les ateliers</button>${tete(t)}<table class="tme"><thead><tr><th>Participant</th><th>Résultat</th></tr></thead><tbody>${mates.map(p => { const r = last(p, t.id); return `<tr><td><b>${esc(nomOuNum(p))}</b></td><td>${r ? `${esc(mes(r.v, t))}${r.ok ? '' : '<br><span class="off">Hors protocole</span>'}` : 'Pas de résultat'}</td></tr>`; }).join('')}</tbody></table></section>`;
    const qui = (p, a, plus = '') => { const e = etat(p, t); return `<button class="${e}" data-a="${a}" data-v="${esc(p.code)}"><b>${esc(nomOuNum(p))}</b><small>${e === 'afaire' ? 'À passer' : ETATS[e]}</small>${plus}</button>`; };
    return `${nv}<section><button class="ret" data-a="fermer">‹ Tous les ateliers</button>
${t.id === 'nav' && !manual ? `${tete(t, '', !t.cons, t.cons)}${figes(t)}<p class="qui">Qui court ?</p><div class="who">${mates.map(p => qui(p, 'rgo')).join('')}</div>${msg()}</section>` : MES[t.id] && !manual ? `${tete(t, '', !t.cons, t.cons)}${figes(t)}<p class="qui">${MES[t.id].qui}</p><div class="who">${mates.map(p => { const a = essais(p, t), n = a.filter(x => x !== null).length; return qui(p, 'ego', t.tr > 1 && n && n < t.tr ? `<span class="pts" role="img" aria-label="${n} essai${n > 1 ? 's' : ''} sur ${t.tr}">${a.map(x => `<i class="${x === null ? '' : x === 'N' ? 'nul' : 'on'}"></i>`).join('')}</span>` : ''); }).join('')}</div>${msg()}</section>` : `<div class="cols"><div class="pan">${tete(t)}${chrono(t)}${t.mode === 'loss' ? `<div class="bar"><label>Participant<select id="who" data-d="who">${opt([['', 'Choisir'], ...mates.map(p => [String(p.num), nomOuNum(p)])], String(draft.who ?? ''))}</select></label><button class="p" data-a="tloss">Enregistrer pour ce participant</button></div>` : ''}</div>
<div><div class="scroll"><table class="tries"><thead><tr><th>Participant</th>${labels(t).map(l => `<th>${l}</th>`).join('')}<th>Retenu (${esc(t.u)})</th><th>Protocole respecté</th></tr></thead><tbody>${mates.map((p, i) => { const r = recent(p, t.id), o = last(p, t.id), a = draft['r' + p.code] || (r ? spread(t, r) : []); return `<tr><td class="qui"><b>${esc(nomOuNum(p))}</b></td>${labels(t).map((l, j) => `<td><input id="p-${i}-${j}" data-p="${i}" aria-label="${l}, ${esc(nomOuNum(p))}" autocomplete="off" value="${esc(a[j] ?? '')}"></td>`).join('')}<td>${o ? `<b>${fmt(o.v, t)}</b>${r ? '' : `<br><small>le ${new Date(o.at).toLocaleDateString('fr-FR')}</small>`}` : '–'}</td><td><input type="checkbox" id="k-${i}" data-k="${i}" aria-label="Protocole respecté, ${esc(nomOuNum(p))}" ${r?.ok ? 'checked' : ''} ${r ? '' : 'disabled'}></td></tr>`; }).join('')}</tbody></table></div>${msg()}${regles(t)}</div></div></section>`}`;
  },
  prof() {
    if (!db.teacher) return `<section class="gate"><h2>Connexion enseignant</h2><label>Adresse e-mail<input id="mail" type="email" autocomplete="username"></label><label>Mot de passe<input id="pw" type="password" autocomplete="current-password"></label><button class="p" data-a="login">Se connecter</button>${msg()}${db.uid ? `<p>Compte connecté mais pas encore déclaré enseignant. Dans Firestore, créez la collection « teachers » avec un document nommé <b>${esc(db.uid)}</b>.</p>` : ''}</section>`;
    return `${$('#pnav') ? '' : `<nav class="sub" aria-label="Rubriques">${ptabs()}</nav>`}
${P.tab === 'teams' ? swLib() : ''}${P.tab === 'membres' || (P.tab === 'teams' && !P.cons?.open) ? `<div class="bar"><label>Groupe<select id="gid">${opt(P.groups.map(g => [g.id, g.name]), P.gid)}</select></label><button data-a="refresh">Actualiser</button>${embedded ? '' : P.tab === 'teams' ? `<button class="p" data-a="qrpdf" data-v="team" ${P.teams.some(t => t.group === P.gid) ? '' : 'disabled'}>PDF des QR codes des Teams</button>` : `<button class="p" data-a="qrpdf" data-v="ind" ${inGroup().length ? '' : 'disabled'}>PDF des QR codes du groupe</button>`}</div>` : ''}${PV[P.tab]()}`;
  }
};
// Toute la promotion : une ligne par groupe, participants ayant passé chaque test
const matrixG = (L, ppl, tests) => `<p>Participants ayant passé chaque test. Choisissez un groupe pour voir le détail.</p><div class="scroll"><table class="mx"><thead><tr><th>Groupe</th>${tests.map(x => `<th>${esc(x.n)}</th>`).join('')}</tr></thead><tbody>${L.map(g => { const a = ppl.filter(p => p.group === g.id); return `<tr><td style="white-space:nowrap"><b>${esc(g.name)}</b></td>${tests.map(x => `<td>${a.filter(p => last(p, x.id)).length} / ${a.length}</td>`).join('')}</tr>`; }).join('')}</tbody></table></div>`;
const matrix = (people, tests) => `<div class="scroll"><table class="mx"><thead><tr><th>Participant</th>${tests.map(x => `<th>${esc(x.n)}</th>`).join('')}</tr></thead><tbody>${people.map(p => `<tr><td class="qui"><b>${esc(nomOuNum(p))}</b></td>${tests.map(x => { const r = last(p, x.id); return `<td>${r ? (r.ok ? 'Fait' : '<span class="off">Hors protocole</span>') : '–'}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
const sure = (k, l, ask) => `<button class="x" data-a="${k[0]}" data-v="${esc(k[1])}">${draft.sure === k.join() ? ask : l}</button>`;
// Aide pour établir un barème : résultats collectés et valeurs qui les partagent en cinq parts égales
const collected = t => { const rows = baseRows().filter(r => r.t === t.id); return `<ul>${['F', 'H'].map(s => { const a = rows.filter(r => r.s === s).map(r => r.v).sort((p, q) => p - q), n = a.length;
  return `<li><b>${s === 'F' ? 'Femmes' : 'Hommes'}</b> : ${n} résultat${n > 1 ? 's' : ''} collecté${n > 1 ? 's' : ''}${n < MIN_REF ? `, repères affichés à partir de ${MIN_REF}` : `. Cinq parts égales : ${[.2, .4, .6, .8].map(k => fmt(quant(a, t.low ? 1 - k : k), t)).join(' ; ')} ${esc(t.u)}`}</li>`; }).join('')}</ul>`; };
const champ = (t, k, l, aide) => `<label class="ch"><b>${l}</b>${aide ? `<small>${aide}</small>` : ''}<textarea id="t-${k}" data-t="${k}">${esc(t[k])}</textarea></label>`;
const impView = () => {
  const I = P.imp, S = [...new Set(P.groups.map(g => g.imp).filter(Boolean))], pl = (n, m) => `${n} ${m}${n > 1 ? 's' : ''}`;
  return `<div class="pan" style="margin-top:24px"><h3>Importer des groupes avec leurs résultats</h3>${I ? `<p>${I.gr.map(g => `<b>${esc(g.name)}</b>, ${g.an} : ${pl(g.L.length, 'participant')}`).join('<br>')}</p><p>${pl(I.nr, 'résultat')}${I.doute ? `, dont ${I.doute} à vérifier` : ''}.</p><label class="c"><input type="checkbox" id="imp-ok"><span>J'ai l'accord de ces participants pour utiliser leurs résultats et afficher leur nom dans les records.</span></label><div class="row"><button class="p" data-a="imoui">Importer</button><button data-a="imnon">Annuler</button></div>`
    : `<p>Fichier CSV, une ligne par participant : annee, groupe, nom, prenom, genre, puis une colonne par test. Les résultats déjà présents dans la base anonyme ne sont pas comptés deux fois.</p><label>Choisir le fichier<input type="file" id="impfile" accept=".csv,text/csv"></label>`}
${S.map(v => { const G = P.groups.filter(g => g.imp === v), n = P.people.filter(p => G.some(g => g.id === p.group)).length; return `<div class="row" style="margin-top:14px"><span>${G.map(g => `<b>${esc(g.name)}</b> ${anGr(g)}`).join(', ')} : ${pl(n, 'participant')}</span>${sure(['rmimp', v], 'Retirer cet import', 'Confirmer : effacer ces participants et tous leurs résultats')}</div>`; }).join('')}</div>`;
};
// Fiche de test : affichée dans Prof > Tests et imprimée sur une page A4 pour l'atelier
const CAPS = { 'Force Inf': 'Force membres inférieurs', 'Force Sup': 'Force membres supérieurs' }, CAP0 = { tm6: 'Endurance', ass: 'Force membres inférieurs', smbt: 'Force membres supérieurs', terrain: 'Vitesse', v50: 'Vitesse', eq1: 'Équilibre', flx: 'Souplesse', gra: 'Force membres supérieurs' };
const capacite = t => t.cap ?? (t.dom ? CAPS[t.dom] || t.dom : CAP0[t.id] || '');
// Seule photo gardée (demande de l'enseignant) : le dynamomètre, en bas de la fiche du handgrip
const ficheVide = t => !['but', 'cons'].some(k => (t[k] || '').trim());
const cadre = (t, corps) => `<div class="fw"><article class="fa"><div class="fa-h"><svg viewBox="0 0 700 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 20H330A190 190 0 0 1 520 210V400M0 58H330A152 152 0 0 1 482 210V400M0 96H330A114 114 0 0 1 444 210V400M0 134H330A76 76 0 0 1 406 210V400M0 -18H330A228 228 0 0 1 558 210V400"/></svg><div class="fa-c">${esc(capacite(t))}</div><div class="fa-t"><h3>${esc(t.n)}</h3>${pic(t)}</div></div>
${corps}
<p class="fa-l"><img src="icons/staps-fit-prof-192.png" alt="STAPS Fit" width="192" height="192"></p></article></div>`;
// Code QR vers l'animation du test (geste.html, sans connexion), si les consignes sont celles des dessins
const GESTE = 'https://lebui-prog.github.io/StapsFit/geste.html#';
const qrGeste = (t, r = '') => { if (!r && !illus(t) || !window.CP_ANIMS?.infos[t.id + r]) return ''; const q = qrcode(0, 'M'); q.addData(GESTE + t.id + r); q.make(); return `<div class="fa-q" role="img" aria-label="Code QR : animation ${r ? 'avec les rôles' : 'du test'}">${q.createSvgTag({ cellSize: 4, margin: 0, scalable: true })}</div>`; };
// Sous le dessin des positions : animation avec la place et le rôle de chacun
const qrRoles = t => { const q = qrGeste(t, '-roles'); return q && `<div class="fa-qr">${q}</div>`; };
const ficheT = t => {
  const bloc = (k, l, c = '') => (t[k] || '').trim() ? `<section class="${c}"><h4>${l}</h4>${rich(t[k])}</section>` : '', d = illus(t), pos = window.CP_POSITIONS?.[t.id] || '', bas = PF.filter(([k]) => !['but', 'cons', 'stop', ...MASQ].includes(k)).map(([k, l]) => bloc(k, l) + (k === 'roles' && pos ? `<div class="ci pos">${pos}${qrRoles(t)}</div>` : '')).join('');
  return cadre(t, `<div class="fa-b">${qrGeste(t) ? `<div class="fa-oq${(t.but || '').trim() ? '' : ' seul'}">${qrGeste(t)}${bloc('but', 'Objectif', 'fa-o')}</div>` : bloc('but', 'Objectif', 'fa-o')}${d ? `<section class="fa-k i-${t.id}"><h4>Consignes</h4>${d}</section>` : bloc('cons', 'Consignes', 'fa-k')}${bloc('stop', ATT + 'Règles de validation', 'fa-r')}${bas ? `<div class="fa-p${pos ? ' ap' : ''}">${bas}</div>` : ''}${ficheVide(t) ? '<p>Fiche à compléter : touchez « Modifier ».</p>' : ''}</div>`);
};
// Fiche de présentation, plein écran : mouvement seul, consignes animées, rôles animés. La fiche à imprimer (ficheT) garde ses codes QR
const presCorps = t => {
  const b = (k, l, c) => (t[k] || '').trim() ? `<section class="${c}"><h3>${l}</h3>${rich(t[k]).replace(/ ([:;?!»])/g, '\u00a0$1')}</section>` : '', an = k => window.CP_ANIMS?.infos[k] ? window.CP_ANIMS.animation(k) : '', mv = an(t.id + '-mouv'), co = an(t.id), vu = an(t.id + '-vue'), txt = !co && (t.cons || '').trim() ? rich(t.cons) : '';
  return `<div class="pl-b${co || txt ? '' : ' un'}">${co || txt ? `<div class="pl-g">${mv || (t.but || '').trim() ? `<div class="pl-o">${b('but', 'Objectif', 'ob')}${mv ? `<div class="ci">${mv}</div>` : ''}</div>` : ''}<section class="pl-c"><h3>Consignes</h3>${co ? `<div class="ci">${window.CP_DESSINS.saut.match(/<svg width="0"[\s\S]*?<\/svg>/)[0]}${co}</div>` : ''}${txt}</section></div>` : ''}
<div class="pl-d">${co || txt ? '' : b('but', 'Objectif', 'ob')}${b('stop', ATT + 'Règles de validation', 'pl-r')}${vu || (t.roles || '').trim() ? `<div class="pl-q${vu && (t.roles || '').trim() ? '' : ' un'}">${b('roles', 'Rôles', 'pl-l').replace(/<li>([^<:]{1,40}?)(\s?):/g, '<li><b>$1</b>$2:')}${vu ? `<div class="ci">${vu}</div>` : ''}</div>` : ''}${b('rem', 'Remarque', 'rem')}</div></div>`;
};
const presHtml = (t, S) => `<div class="pl-h"><svg viewBox="0 0 700 220" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><path d="M0 20H330A190 190 0 0 1 520 210V400M0 58H330A152 152 0 0 1 482 210V400M0 96H330A114 114 0 0 1 444 210V400M0 134H330A76 76 0 0 1 406 210V400M0 -18H330A228 228 0 0 1 558 210V400"/></svg>${pic(t)}<h2 id="pl-n">${esc(t.n)}</h2><span>${esc(capacite(t))}</span><button data-a="presfin">Quitter</button></div>
${S ? ficheS(t, 'plein') : presCorps(t)}`;
// Taille du texte : la plus grande qui tient sur l'écran, sans défilement
const presTaille = e => { const b = e.querySelector('.pl-b'), min = b.querySelectorAll('.fs').length > (b.querySelector('.fado') ? 2 : 3) ? .9 : .5; if (matchMedia('(max-aspect-ratio:1/1)').matches) { e.style.removeProperty('--k'); return; } let k = 1.5; do e.style.setProperty('--k', k); while ((b.scrollHeight > b.clientHeight + 1) && (k = Math.round((k - .04) * 100) / 100) >= min); };   // toutes les grilles d'un test : on fait défiler plutôt que de trop réduire
// Fiche animée dans l'onglet Tests : même contenu, sans bandeau ; taille recalculée à chaque affichage
const neufAnim = t => { const L = window.CP_ANIMS?.lect; if (L && t) for (const k of ['', '-mouv', '-vue']) delete L[t.id + k]; };
const presIns = () => { document.documentElement.style.setProperty('--tete', `${$('header.top')?.offsetHeight || 0}px`); document.querySelectorAll('.pl.ins').forEach(presTaille); const b = $('.lt-t [aria-pressed=true]'), n = b?.parentNode; if (n && n.scrollWidth > n.clientWidth) n.scrollLeft = b.offsetLeft - n.offsetLeft - (n.clientWidth - b.offsetWidth) / 2; };
addEventListener('resize', presIns); document.fonts?.ready.then(presIns);
const presente = (t, S) => {
  neufAnim(t);
  const e = document.createElement('div'), avant = document.activeElement, reste = [...document.body.children]; e.className = 'pl'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true'); e.setAttribute('aria-labelledby', 'pl-n'); e.innerHTML = presHtml(t, S); document.body.append(e); document.documentElement.classList.add('plein');
  const inertes = reste.filter(x => !x.inert); inertes.forEach(x => { x.inert = true; });
  const taille = () => presTaille(e), ferme = () => { if (!e.isConnected) return; removeEventListener('resize', taille); document.removeEventListener('fullscreenchange', plein); e.remove(); inertes.forEach(x => { x.inert = false; }); document.documentElement.classList.remove('plein'); if (document.fullscreenElement) document.exitFullscreen().catch(() => 0); neufAnim(t); (avant?.isConnected ? avant : $('[data-a=pres]'))?.focus(); };
  let vu = false; const plein = () => { if (document.fullscreenElement) vu = true; else if (vu) ferme(); };
  addEventListener('resize', taille); document.addEventListener('fullscreenchange', plein); e.ferme = ferme; taille(); document.fonts?.ready.then(taille); e.querySelector('[data-a=presfin]').focus();
  document.documentElement.requestFullscreen?.().catch(() => 0);
};
// Fiche des seuils : même cadre que la fiche de test, un tableau et sa source par population
const AGE18 = '18 ans, centiles 20, 40, 60 et 80', REF_ORT = 'Ortega F. B. et al. (2023). European fitness landscape for children and adolescents. British Journal of Sports Medicine, 57(5), 299-310.', REF_TOM = 'Tomkinson G. R. et al. (2018). European normative values for physical fitness in children and adolescents aged 9-17 years. British Journal of Sports Medicine, 52(22), 1445-1456.';
const REFS = { nav: [`${AGE18}, arrondis au palier`, REF_ORT], saut: [AGE18, REF_ORT], grip: [AGE18, REF_ORT], sit: ['17 ans, centiles 20, 40, 60 et 80, moins 15 cm pour placer le zéro au niveau des pieds', REF_TOM], fla: ['17 ans, centiles 20, 40, 60 et 80', REF_TOM], v30: ['Cinq catégories de performance, âge non précisé', 'Davis B. et al. (2000). Physical Education and the Study of Sport. Londres\u00a0: Harcourt, p. 125, tableau 4.6.'] };
const aSeuils = (t, k) => ['F', 'H'].some(x => (t[k]?.[x] || []).some(h => h.s != null));
// La source n'est citée que si les seuils sont encore ceux du barème d'origine
const dOrigine = (t, k) => { const o = (k === 'lvs' ? window.CP_LEVELS_STAPS : window.CP_LEVELS)?.[t.id]; return !!o && ['F', 'H'].every(x => [0, 1, 2, 3].every(i => t[k]?.[x]?.[i]?.s === o[x][i].s)); };
// Grilles propres aux batteries ONAPS adolescents (par âge) et aux évaluations de 6ème et de 2nde (trois groupes)
const ADO_N = ['À améliorer, à risque pour la santé', 'À améliorer', 'À maintenir, à améliorer si possible', 'Bon niveau, à maintenir', 'Très bon niveau, à maintenir'];
const ONAPS23 = "ONAPS (2023). Fiches outils d'évaluation de la condition physique, enfants et adolescents.", EDU = (c, n) => `Ministère de l'Éducation nationale, DEPP (2026). Évaluation des aptitudes physiques des élèves de ${c}, descriptif détaillé. Éduscol, eduscol.education.gouv.fr/${n}.`;
const SAUT2 = "deux sauts valides, le meilleur est retenu ; un essai de plus si un saut n'est pas valide.", CHR = "sans signal de départ. Le chronomètre démarre quand le pied arrière quitte le sol et s'arrête quand les épaules franchissent la ligne d'arrivée ; temps à 0,1 s près.", NAV3 = "arrêt quand l'élève est à plus de 2 mètres du plot au bip, trois fois de suite ; résultat : dernier palier entendu.";
const PROTO = { ado: { nav: 'arrêt après deux passages de suite à plus de 2 mètres du plot au bip ; résultat : dernier palier entièrement complété.', grip: 'deux essais par main en alternant ; moyenne du meilleur essai de chaque main, sans encouragement.' }, s6: { nav: NAV3, saut: SAUT2, v30: CHR }, s2: { nav: NAV3, saut: SAUT2, v50: CHR } };
const proto = (t, k) => PROTO[k]?.[t.id] ? `<b>Protocole de cette batterie :</b> ${PROTO[k][t.id]}` : '';
const grilles = t => ['s6', 's2', 'cnosf', 'ado'].filter(k => (!bat || bat === k) && (k === 'ado' ? window.CP_ADO : k === 'cnosf' ? window.CP_CNOSF : window.CP_ECOLE?.[k])?.[t.id]);
// CNOSF : tranche d'âge affichée (P.cno, rang 0 à 4, ou 'tous'), la plus jeune par défaut
const CNO_N = ['', '', 'Valeur moyenne', '', ''], CNO_S = { eq1: 'HEPA', flx: 'HEPA', gra: 'HEPA', ass: 'FFEPMM Sport pour tous', tm6: "Enright et Sherrill (1998), étude menée chez des adultes de 40 à 80 ans : les valeurs avant 40 ans sont extrapolées" };
const CNO_R = { eq1: "Le document ne donne que deux indices avant 61 ans, et aucune valeur pour 35 à 59 secondes après 50 ans chez les hommes.", gra: "* Le document indique « ≤ 29 », ce qui recouvre les indices 2 et 3 : coquille probable, 24 est notre lecture." };
const REPC = t => t.id === 'ass' || t.id === 'tm6', cnoL = (t, L) => REPC(t) ? L.map((x, i) => i ? `≥ ${x}` : `< ${L[1]}`) : L;
const gCno = (t, plein) => {
  const g = window.CP_CNOSF[t.id], n = g.A.length, v = n === 1 ? 0 : P.cno === 'tous' ? 'tous' : +(P.cno || 0), S = [['F', 'Femmes'], ['H', 'Hommes']], tete = `<thead><tr><td></td>${CNO_N.map((l, i) => `<th scope="col" class="n${i + 1}"><b>${i + 1}</b>${l ? `<small>${l}</small>` : ''}</th>`).join('')}</tr></thead>`, lig = (l, L) => `<tr><th scope="row">${l}</th>${cnoL(t, L).map(x => `<td>${x}</td>`).join('')}</tr>`;
  const tab = v === 'tous' ? `<div class="ados">${S.map(([x, l]) => `<table class="fs fado"><caption>${l}</caption>${tete}<tbody>${g.A.map((a, i) => lig(a, g[x][i])).join('')}</tbody></table>`).join('')}</div>` : `<table class="fs f5${t.id === 'flx' ? ' ftx' : ''}">${tete}<tbody>${S.map(([x, l]) => lig(l, g[x][v])).join('')}</tbody></table>`;
  // Assis-debout et marche : une seule valeur par indice dans le document ; un niveau est atteint à partir de sa valeur (validé le 02/01/2027)
  const r = t.id === 'gra' && ![0, 'tous'].includes(v) ? '' : REPC(t) ? `Le document donne une seule valeur par indice : un niveau est atteint à partir de sa valeur.${v === 'tous' ? '' : ` Valeur du document pour l'indice 1 : ${g.F[v][0]} pour les femmes, ${g.H[v][0]} pour les hommes.`}${t.id === 'ass' && [2, 'tous'].includes(v) ? ' Hommes de 40 à 49 ans : 18,75 et 19 se suivent, le niveau 2 ne peut donc pas être obtenu avec un nombre entier de levers.' : ''}` : CNO_R[t.id] || '';
  return `<section class="fa-k"><div class="ag-h"><h4>${BATS.cnosf}<span class="ag-t">${n === 1 ? '' : `, ${v === 'tous' ? 'tous les âges' : g.A[v]}`}</span></h4>${n === 1 ? '<small>Même grille à tous les âges</small>' : `<label>Âge <select data-cno id="cno-${plein ? 'p' : 'e'}">${opt([...g.A.map((a, i) => [String(i), a]), ['tous', 'Tous les âges']], String(v))}</select></label>`}</div>${tab}<p class="so">${proto(t, 'cnosf') ? proto(t, 'cnosf') + '<br>' : ''}${r ? r + '<br>' : ''}<b>Source :</b> CNOSF, commission médicale (2012). Test d'évaluation de la condition physique pour les « Journées Sentez-vous Sport ». Valeurs : ${CNO_S[t.id]}.</p></section>`;
};
const gEcole = (t, k) => { if (k === 'cnosf') return ''; const g = window.CP_ECOLE[k][t.id]; return `<section class="fa-k"><h4>${BATS[k]}</h4><table class="fs f3"><thead><tr><td></td>${['À besoins', 'Fragile', 'Satisfaisant'].map((n, i) => `<th scope="col" class="n${2 * i + 1}">${n}</th>`).join('')}</tr></thead><tbody>${Object.entries(g).map(([x, L]) => `<tr><th scope="row">${{ F: 'Filles', H: 'Garçons' }[x] || 'Tous les élèves'}</th>${L.map(v => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table><p class="so">${proto(t, k) ? proto(t, k) + '<br>' : ''}<b>Source :</b> ${k === 's6' ? EDU('sixième', 5976) : EDU('seconde', 7070)}</p></section>`; };
// Âge affiché (P.ado) : '' le plus avancé du tableau, 'tous' le tableau entier, sinon l'âge choisi, ramené aux âges du test
const agesAdo = t => Object.keys(window.CP_ADO[t.id].F).map(Number), ageAdo = t => { const A = agesAdo(t); return P.ado === 'tous' ? 'tous' : P.ado ? Math.min(A[A.length - 1], Math.max(A[0], +P.ado)) : A[A.length - 1]; };
const gAdo = (t, plein) => {
  const g = window.CP_ADO[t.id], f = v => v.toLocaleString('fr-FR', { minimumFractionDigits: t.id === 'nav' ? 0 : 1 }).replace('-', '\u2212');
  // Navette : paliers du niveau, comme dans le tableau d'origine ; autres tests : valeur basse du niveau
  const cel = (L, i) => { if (i && L[i - 1] == null) return '–'; const b = L.slice(i).find(x => x != null); if (t.id !== 'nav') return i ? `≥ ${f(L[i - 1])}` : `< ${f(b)}`; if (!i) return b > 1 ? `≤ ${b - 1}` : '< 1'; const a = L[i - 1]; return b == null ? `≥ ${a}` : b - a === 1 ? a : `${a} ou ${b - 1}`; };
  const tab = (x, l) => `<table class="fs fado"><caption>${l}</caption><thead><tr><td></td>${ADO_N.map((n, i) => `<th scope="col" class="n${i + 1}">${i + 1}<small>${n}</small></th>`).join('')}</tr></thead><tbody>${Object.entries(g[x]).map(([a, L]) => `<tr><th scope="row">${a} ans</th>${[0, 1, 2, 3, 4].map(i => `<td>${cel(L, i)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const age = ageAdo(t), un = () => `<table class="fs f5"><thead><tr><td></td>${ADO_N.map((n, i) => `<th scope="col" class="n${i + 1}"><b>${i + 1}</b><small>${n}</small></th>`).join('')}</tr></thead><tbody>${[['F', 'Filles'], ['H', 'Garçons']].map(([x, l]) => { const L = g[x][age]; return `<tr><th scope="row">${l}</th>${[0, 1, 2, 3, 4].map(i => `<td>${t.id === 'nav' ? cel(L, i).toString().replace(/^≥ (.*)/, '$1<small> ou plus</small>').replace(/^≤ (.*)/, '$1<small> ou moins</small>').replace(/^< (.*)/, '<small>moins de </small>$1') : i ? `${f(L[i - 1])}<small> ou plus</small>` : `<small>moins de</small> ${f(L[0])}`}</td>`).join('')}</tr>`; }).join('')}</tbody></table>`;
  return `<section class="fa-k"><div class="ag-h"><h4>${BATS.ado}<span class="ag-t">, ${age === 'tous' ? 'tous les âges' : age + ' ans'}</span></h4><label>Âge <select data-ado id="ado-${plein ? 'p' : 'e'}">${opt([...agesAdo(t).reverse().map(a => [String(a), a + ' ans']), ['tous', 'Tous les âges']], String(age))}</select></label></div>${age === 'tous' ? `<div class="ados">${tab('F', 'Filles')}${tab('H', 'Garçons')}</div>` : un()}<p class="so">${proto(t, 'ado') ? proto(t, 'ado') + '<br>' : ''}<b>Source :</b> ${ONAPS23} ${t.id === 'sit' ? `Valeurs de Tomkinson et al. (2018), 9 à 17 ans, zéro au niveau des pieds.${['tous', 17].includes(age) ? ' Garçons de 17 ans, niveau 4 : 9,8 cm, le 9,2 du tableau ONAPS étant une coquille.' : ''}` : `Valeurs d'Ortega et al. (2023), FitBack, 6 à 18 ans${t.id === 'nav' ? ', arrondies au palier' : ''}.`}${age === 'tous' || age === (t.id === 'sit' ? 17 : 18) ? ` ${age === 'tous' ? `La ligne ${t.id === 'sit' ? 17 : 18} ans` : 'Cette grille'} est aussi la « Population générale » de STAPS Fit.` : ''}</p></section>`;
};
const ficheS = (t, lire) => {
  const val = (h, d) => h?.s == null ? '–' : h.s.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: 2 }).replace('-', '\u2212');
  const table = k => `<table class="fs"><thead><tr><td></td>${[1, 2, 3, 4, 5].map(n => `<th scope="col" class="n${n}"><small>Niveau</small> ${n}</th>`).join('')}</tr></thead><tbody>${[['F', 'Femmes'], ['H', 'Hommes']].map(([x, l]) => { const L = t[k]?.[x] || [], d = Math.max(t.dec, ...['F', 'H'].flatMap(y => (t[k]?.[y] || []).map(h => (String(h.s ?? '').split('.')[1] || '').length))); return `<tr><th scope="row">${l}</th><td><small>${t.low ? 'plus de' : 'moins de'}</small> ${val(L[0], d)}</td>${[0, 1, 2, 3].map(i => `<td>${val(L[i], d)}<small> ${t.low ? 'ou moins' : 'ou plus'}</small></td>`).join('')}</tr>`; }).join('')}</tbody></table>`;
  const n = window.CP_REF?.t?.[t.id], src = k => !dOrigine(t, k) ? "Seuils saisis par l'enseignant." : k === 'lvs' ? `${SRC_STAPS}. Barème provisoire\u00a0: résultats L3 STAPS 2025${n ? ` (${n.F.n} femmes, ${n.H.n} hommes)` : ''}, répartis en cinq parts à peu près égales.` : `${srcGen(t)}. ${REFS[t.id] ? `${REFS[t.id][0]}.<br><cite>${REFS[t.id][1]}</cite>` : ''}`;
  const G = grilles(t), pre = !bat && G.length ? 'STAPS Fit, p' : 'P', pops = ['v50', 'eq1', 'flx', 'gra'].includes(t.id) || ['ado', 's6', 's2', 'cnosf'].includes(bat) ? [] : ona(t) ? [['lv', bat ? 'Niveaux' : 'ONAPS adulte']] : [['lv', pre + 'opulation générale'], ['lvs', pre + 'opulation STAPS']];
  const intro = `<section class="fa-o"><h4>Seuils des niveaux</h4><p>Valeurs permettant de situer un niveau de performance${t.id === 'flx' ? '' : ', en '}${t.id === 'flx' ? '' : esc({ kg: 'kilogrammes', cm: 'centimètres', m: 'mètres', s: 'secondes', pertes: "pertes d'équilibre" }[t.u] || t.u)}.</p></section>
`, base = `${pops.map(([k, l]) => `<section class="fa-k"><h4>${l}</h4>${aSeuils(t, k) ? `${table(k)}<p class="so"><b>Source :</b> ${src(k)}</p>` : `<p class="so">Pas de barème ${k === 'lv' ? 'de population générale' : 'de population STAPS'} pour ce test.</p>`}</section>`).join('')}${G.filter(k => k !== 'ado').map(k => gEcole(t, k)).join('')}${G.includes('cnosf') ? gCno(t, lire === 'plein') : ''}`, ado = G.includes('ado') ? gAdo(t, lire === 'plein') : '', corps = intro + base + ado;
  // À l'écran : lecture, sans bandeau ni logo ; à l'impression : même cadre que la fiche de test
  return lire === 'plein' ? `<div class="pl-b splein">${corps}</div>` : lire ? `<div class="fa slec" role="region" aria-label="Seuils des niveaux : ${esc(t.n)}">${corps}</div>` : (base && ado && ageAdo(t) === 'tous' ? [intro + base, intro + ado] : [corps]).map(c => cadre(t, `<div class="fa-b fa-s">${c}</div>`)).join('');   // papier : le tableau par âge a sa propre page
};
// Avant l'impression : la plus grande taille de texte qui tient sur la page (hauteur = 1,41 fois la largeur, marges de l'imprimante comprises)
const ajuste = e => { e.classList.add('mes'); e.querySelectorAll('.fa').forEach(a => { const b = a.querySelector('.fa-b'), H = a.offsetWidth * 1.41; a.style.minHeight = '0'; let z = 1.3; do { b.style.zoom = z; } while (a.offsetHeight > H - 20 && (z = Math.round((z - .02) * 100) / 100) >= .5); a.style.minHeight = ''; }); e.classList.remove('mes'); };
// Un interrupteur par groupe affiché : il bascule tout le groupe d'un coup
const ligne2 = (t, p, sw, b = '') => `<section class="rb2"><div>${t}<p>${p}</p></div><div class="sws">${sw}</div>${b}</section>`;
const lockView = C => ligne2('<h2>Fin de séance</h2>', 'Activez pour passer le groupe en consultation uniquement.', C.G.map(g => `<button class="sw" role="switch" aria-checked="${!!g.lock}" data-a="lock" data-v="${esc(g.id)}"><i aria-hidden="true"></i><span><b>${esc(g.name)}</b><small>${g.lock ? 'Consultation' : 'Saisie ouverte'}</small></span></button>`).join(''));
const PV = {
  questionnaires: () => qVue(),
  records: () => attenteView() + recView(recTop(recRows(true))),
  resultats() {
    const C = choix(), g = C.ppl, bar = `<div class="rb1"><div class="sg2" role="group" aria-label="Résultats affichés">${[['', 'Tests'], ['q', 'Évaluation']].map(([k, l]) => `<button data-a="rvue" data-v="${k}" aria-pressed="${(P.rv || '') === k}">${l}</button>`).join('')}</div><nav class="sg2" aria-label="Année">${annees().map(y => `<button data-a="ran" data-v="${y}" aria-pressed="${y === C.y}">${y}</button>`).join('')}</nav><select id="rgr" aria-label="Groupe" ${C.L.length ? '' : 'disabled'}>${opt(C.L.length ? [...(C.L.length > 1 ? [['', 'Tous les groupes']] : []), ...C.L.map(x => [x.id, x.name])] : [['', 'Aucun groupe']], C.g?.id || '')}</select>${P.rv ? '' : `<select id="rsx" aria-label="Genre">${opt([['', 'Tous les genres'], ['F', 'Femmes'], ['H', 'Hommes']], P.sx || '')}</select>`}<button data-a="refresh">Actualiser</button></div>`;
    if (!C.L.length) return `${bar}<section><h2>Résultats</h2><p>Aucun groupe en ${C.y}. Créez-le ou importez-le dans Membres.</p>${msg()}</section>`;
    if (P.rv) return bar + evProf(C);
    const U = utiles(t => g.some(p => last(p, t.id))), all = g.flatMap(p => U.map(t => last(p, t.id)).filter(Boolean)), tot = g.length * U.length;
    return `${bar}${lockView(C)}<section><h2>${C.g ? 'Résultats du groupe' : `Résultats de la promotion ${C.y}`}</h2>${C.g ? '' : `<p>${esc(C.L.map(x => x.name).join(', '))}</p>`}<div class="kp"><div><div class="big">${g.length}</div>participants</div><div><div class="big">${tot ? Math.round(all.length / tot * 100) : 0} %</div>des tests passés</div><div><div class="big">${all.filter(r => !r.ok).length}</div>hors protocole</div></div>
${popChoix()}<p class="hx">Couleur : niveau de chaque participant, selon le barème de son genre. Triangle : médiane. À droite, les meilleurs résultats. Seuls comptent les participants ayant donné leur accord, sans les résultats hors protocole.${U.some(t => LOTS.onaps.includes(t.id)) ? ' Assis-debout et marche de 6 minutes : une seule grille, quelle que soit la population choisie.' : ''}</p>${U.map(t => strip(t, retenus(g, t.id), g.length <= 20)).join('')}</section><section><h2>Avancement</h2>${C.g ? matrix(g, U) : matrixG(C.L, g, U)}</section>${msg()}`;
  },
  membres() {
    const bp = P.qr?.kind === 'bil' && P.people.find(p => p.code === P.qr.id);
    const g = inGroup(), q = P.qr?.kind === 'ind' && P.people.find(p => p.code === P.qr.id);
    return `<section><h2>Membres et QR codes</h2><p>Le code se crée avec le QR, dès que le genre est connu. Les noms sont rangés à part et n'entrent jamais dans la base anonyme.</p>${msg()}
${bp ? `${sheet(bp, gname())}<p><button data-a="noqr">Fermer le bilan</button></p>` : ''}${q ? `<div class="ways">${card(nomDe(q) || q.ident || 'Participant n° ' + q.num, `${gname()}${nomDe(q) && q.ident ? ', ' + q.ident : ''}`, 'ind', q.code, 1)}<div>${APP === 'demo' ? `<p>Dans cette démonstration, ouvrez directement son espace :</p><button class="p" data-a="as" data-v="${esc(q.code)}">Ouvrir l'appli de ce participant</button>` : `<p>À scanner avec l'appareil photo du téléphone. Ce code donne accès aux résultats : il doit rester personnel.</p>`}<p><button data-a="noqr">Fermer</button></p></div></div>` : ''}
<div class="scroll"><table class="mb"><thead><tr><th>N°</th><th>Code</th><th>Nom</th><th>Prénom</th><th>Genre</th><th>Tests</th><th>Accord données</th><th>Nom affiché</th><th>Accès</th></tr></thead><tbody>${g.map(p => { const c = esc(p.code), ch = (k, l) => `<input id="mb-${k}-${c}" data-id="${k}" data-code="${c}" aria-label="${l}, n° ${esc(p.num)}" maxlength="40" autocomplete="off" value="${esc(p.id?.[k] || '')}">`; return `<tr><td>${esc(p.num)}</td><td><b>${esc(p.ident || '')}</b>${p.ident ? '' : '<small>Choisir le genre</small>'}</td><td>${ch('nom', 'Nom')}</td><td>${ch('prenom', 'Prénom')}</td><td><select id="mb-sex-${c}" data-id="sex" data-code="${c}" aria-label="Genre, n° ${esc(p.num)}">${opt([['', '–'], ['F', 'F'], ['H', 'G']], p.sex)}</select></td><td>${tests.filter(t => last(p, t.id)).length} / ${tests.length}</td><td>${p.consent ? 'Oui' : 'Non'}</td><td>${p.id?.aff ? 'Oui' : 'Non'}</td><td><div class="row"><button data-a="qr" data-v="${c}">QR</button><button data-a="bil" data-v="${c}">Bilan</button>${sure(['renew', p.code], 'Nouveau QR', 'Confirmer')}${sure(['rm', p.code], 'Supprimer', 'Tout effacer ?')}</div></td></tr>`; }).join('')}</tbody></table></div>
${P.gid ? `<div class="aj"><div class="pan"><h3>Ajouter un participant</h3><div class="f"><label>Nom<input id="aj-nom" data-d="an" maxlength="40" autocomplete="off" value="${esc(draft.an ?? '')}"></label><label>Prénom<input id="aj-pre" data-d="ap" maxlength="40" autocomplete="off" value="${esc(draft.ap ?? '')}"></label><label>Genre<select id="aj-sex" data-d="as">${opt([['', 'Choisir'], ['F', 'Fille'], ['H', 'Garçon']], draft.as || '')}</select></label></div><button class="p" data-a="add1">Ajouter et créer le QR</button></div>
<div class="pan"><h3>Ajouter une liste</h3><label>Collez trois colonnes depuis Numbers : nom, prénom, genre (F ou G)<textarea id="aj-l" data-d="al">${esc(draft.al ?? '')}</textarea></label><button data-a="addl">Ajouter la liste</button></div></div>` : ''}
<div class="row" style="margin:20px 0">${embedded ? '' : `<button data-a="pbils" ${g.length ? '' : 'disabled'}>Imprimer les bilans</button>`}</div>
<div class="bar"><label>Ajouter sans nom<input id="n-add" inputmode="numeric" value="${esc(draft.n ?? '1')}" data-d="n"></label><button data-a="add" ${P.gid ? '' : 'disabled'}>Ajouter</button></div>
<div class="bar"><label>Nouveau groupe<input id="n-group" data-d="g" placeholder="Groupe 1" value="${esc(draft.g ?? '')}"></label><label>Année<input id="n-an" data-d="ga" inputmode="numeric" maxlength="4" value="${esc(draft.ga ?? annee(Date.now()))}"></label><button data-a="newgroup">Créer le groupe</button></div>${impView()}</section>`;
  },
  teams() {
    if (P.cons?.open) return libView();
    const L = P.teams.filter(t => t.group === P.gid), g = inGroup(), nom = p => esc(nomDe(p) || p.ident || 'n° ' + p.num);
    // Team constituée : ses membres et son QR. Sans membre, ou après « Modifier » (P.te) : tout le groupe à cocher
    const carte = t => {
      const M = g.filter(p => t.members.includes(p.code)), ed = !M.length || P.te?.[t.id], n = `${M.length} participant${M.length > 1 ? 's' : ''}`;
      return ed ? `<div class="pan tmc"><h3>${esc(t.name)}</h3><p>Cochez les membres de la Team${M.length ? ` (${n})` : ''}.</p><div class="chk">${g.map(p => `<label><input type="checkbox" id="tm-${esc(t.id)}-${esc(p.num)}" data-team="${esc(t.id)}" data-code="${esc(p.code)}" ${t.members.includes(p.code) ? 'checked' : ''}>${nom(p)}</label>`).join('')}</div><div class="row"><button class="p" data-a="tfin" data-v="${esc(t.id)}" ${M.length ? '' : 'disabled'}>Valider la Team</button>${sure(['trenew', t.id], 'Nouveau QR', 'Confirmer')}${sure(['trm', t.id], 'Supprimer', 'Confirmer la suppression')}</div></div>`
        : `<div class="pan tmc ok"><div><h3>${esc(t.name)}</h3><p>${n}</p><ul>${M.map(p => `<li>${nom(p)}</li>`).join('')}</ul><div class="row"><button data-a="tmod" data-v="${esc(t.id)}" aria-label="Modifier ${esc(t.name)}">Modifier</button>${APP === 'demo' ? `<button class="p" data-a="asteam" data-v="${esc(t.key)}">Ouvrir l'appli de cette Team</button>` : ''}</div></div>${card(t.name, gname(), 'team', t.key, 1)}</div>`;
    };
    return `<section><h2>Teams</h2><p>Le QR d'une Team s'ouvre sur la tablette de l'équipe et permet de saisir les résultats de tous ses membres.</p>${msg()}
${L.map(carte).join('') || '<p>Aucune Team dans ce groupe.</p>'}
<div class="bar" style="margin-top:20px"><label>Nouvelle Team<input id="n-team" data-d="t" value="${esc(draft.t ?? '')}"></label><button class="p" data-a="newteam" ${P.gid ? '' : 'disabled'}>Créer la Team</button></div>${viergeView([P.gid])}</section>`;
  },
  tests() {
    const t = test(P.ed || cur); if (!t) return `<section><h2>Liste des tests</h2><p>La base est vide.</p><button class="p" data-a="init">Créer les tests de départ</button>${msg()}</section>`;
// P.vue : '' fiche interactive (par défaut), 's' seuils des niveaux ; P.pap : mode impression (fiche ou seuils tels qu'imprimés)
    const S = P.vue === 's', vide = ficheVide(t), fixe = S && (['ado', 's6', 's2', 'cnosf'].includes(bat) || ['v50', 'eq1', 'flx', 'gra'].includes(t.id)), rien = S ? !grilles(t).length && !aSeuils(t, 'lv') && !aSeuils(t, 'lvs') : vide, bt = (a, k, l, on) => `<button data-a="${a}" data-v="${k}" aria-pressed="${!!on}">${l}</button>`;
    if (fixe) P.edit = false;   // grilles officielles : pas de modification
    if (!lot().length || !lot().includes(t)) return `<section class="lte">${batChoix()}${ajoutOna()}<p>Aucun test dans cette batterie.</p>${msg()}</section>`;
    return `<section class="lte">${batChoix()}${bat === 'staps' ? '' : ajoutOna()}<nav class="lt-t" aria-label="Choix du test">${lot().map(x => `<button data-a="ed" data-v="${esc(x.id)}" aria-pressed="${x === t}" title="${esc(x.n)}">${pic(x)}<span>${esc(court(x))}</span>${x.cons ? '' : '<small>à compléter</small>'}</button>`).join('')}</nav>${!S && !P.edit && proto(t, bat) ? `<p class="prb">${proto(t, bat)}</p>` : ''}
<div class="cols"><div class="lt-m"><div role="group" aria-label="Contenu">${bt('fvue', '', 'Fiche du test', !S)}${bt('fvue', 's', 'Seuils des niveaux', S)}</div>
<div role="group" aria-label="Mode">${bt('fmode', '', 'Mode interactif', !P.edit && !P.pap)}${bt('fmode', 'p', 'Mode impression', !P.edit && P.pap)}</div>
<div role="group" aria-label="Actions du mode" class="am${t.id === 'nav' ? ' d' : ''}">${P.edit ? '' : P.pap ? embedded ? '' : `<button class="p ic" data-a="pfiche" ${rien ? 'disabled' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 8V3h10v5M7 17H3.5V8h17v9H17M7 13.5h10V21H7z"/></svg>Imprimer</button>` : `<button class="p" data-a="pres" ${rien ? 'disabled' : ''}>Plein écran</button>${t.id === 'nav' && !S ? '<button data-a="sopen">Bande-son</button>' : ''}`}</div>
<div role="group" aria-label="Gestion">${fixe ? '' : '<button data-a="edit" aria-pressed="' + !!P.edit + '">' + (P.edit ? S ? 'Revenir aux seuils' : 'Revenir à la fiche' : 'Modifier') + '</button>'}<button data-a="newtest">Ajouter un test</button></div>${msg()}</div>
<div class="${P.edit ? 'pan' : 'lt-f'}">${P.edit ? '' : S ? ficheS(t, !P.pap) : P.pap || vide ? ficheT(t) : `<div class="pl ins" role="region" aria-label="Mode interactif : ${esc(t.n)}">${presCorps(t)}</div>`}${P.edit && S ? `<h3>Seuils des niveaux : ${esc(t.n)}</h3><p>Chaque seuil s'enregistre quand vous quittez son champ.</p>${ona(t) ? '' : popChoix()}<p>Valeurs permettant de situer un niveau de performance : limite ${t.low ? 'haute' : 'basse'} de chaque niveau. ${popDe(t) === 'lvs' ? `${SRC_STAPS}. Seuils provisoires, calculés sur la base L3 2025.` : window.CP_LEVELS?.[t.id] ? `${srcGen(t)}. Seuils modifiables ici.` : 'Ce test n\'a pas de barème de départ : saisissez vos seuils quand vous aurez collecté assez de résultats.'}</p>${popDe(t) === 'lvs' ? collected(t) : ''}${['F', 'H'].map(x => `<div class="f lv"><b>${x === 'F' ? 'Femmes' : 'Hommes'}</b>${[0, 1, 2, 3].map(i => { const h = t[popDe(t)]?.[x]?.[i] || {}, z = v => fmt(v, t); return `<label>Niveau ${i + 2}<input id="lv-${x}${i}" data-lv="${x}${i}" autocomplete="off" value="${h.s != null ? esc(String(h.s).replace('.', ',')) : ''}" placeholder="${h.lo != null && h.hi != null ? `${z(h.lo)} à ${z(h.hi)}` : h.hi != null ? `${t.low ? '≥' : '≤'} ${z(h.hi)}` : h.lo != null ? `${t.low ? '<' : '>'} ${z(h.lo)}` : 'à saisir'}"></label>`; }).join('')}</div>`).join('')}` : ''}${P.edit && !P.vue ? `<p>Chaque texte s'enregistre quand vous quittez son champ. Une ligne qui commence par « • » devient un point de liste.</p><div class="f"><label>Nom du test<input id="t-n" data-t="n" value="${esc(t.n)}"></label><label>Unité<input id="t-u" data-t="u" value="${esc(t.u)}"></label><label>Nombre d'essais<select id="t-tr" data-t="tr">${opt(['1', '2', '3', ...(t.tr > 3 ? [String(t.tr)] : [])], String(t.tr))}</select></label><label>Meilleur résultat<select id="t-low" data-t="low">${opt([['', 'Le plus élevé'], ['1', 'Le plus bas']], t.low ? '1' : '')}</select></label><label>Capacité physique<input id="t-cap" data-t="cap" maxlength="60" value="${esc(capacite(t))}"></label><label>Place dans le bilan<select id="t-dom" data-t="dom">${opt([['', 'Hors bilan'], ...DOMS.map(d => [d, d])], t.dom || '')}</select></label></div>
<h3 style="margin-top:22px">Ce que voient les participants</h3>${champ(t, 'but', 'Objectif', 'Sous le nom du test, au moment de le choisir.')}${champ(t, 'cons', 'Consignes', "Après « Commencer le test », et derrière le bouton « i »." + (!window.CP_DESSINS?.[t.id] ? '' : illus(t) ? " Les dessins s'affichent à la place de ce texte." : net(t.cons) ? " Votre texte s'affiche à la place des dessins." : ''))}${window.CP_DESSINS?.[t.id] && net(t.cons) && !dOrig(t) ? `<p><button data-a="ill">${t.ill ? 'Afficher mon texte' : 'Afficher les dessins'}</button></p>` : ''}${champ(t, 'stop', 'Règles de validation', 'Sous le bouton de validation, pendant le test.')}
<h3 style="margin-top:22px">Reste de la fiche, visible seulement ici</h3>${PF.filter(([k]) => !['but', 'cons', 'stop', ...MASQ].includes(k)).map(([k, l]) => champ(t, k, l)).join('')}<div class="row" style="margin-top:14px">${sure(['rmtest', t.id], 'Retirer ce test', 'Confirmer le retrait')}</div>` : ''}</div></div></section>`;
  },
  base() {
    return `<section><h2>Base de données</h2><p>Tous les groupes réunis. Seuls les résultats conformes des participants ayant donné leur accord sont exportés, sans nom, numéro ni code, et dans un ordre mélangé.</p>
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
  if ((L[0] || '').trim() !== HEAD) { note = `Fichier refusé : la première ligne doit être « ${HEAD} », sans autre colonne.`; return; }
  const rows = [], unknown = new Set(); let bad = 0;
  for (const l of L.slice(1)) { const [a, s, n, v, u] = cell(l), t = tests.find(x => x.n === n && x.u === (u === 'essais' ? 'pertes' : u)), k = num(v ?? ''); if (!t) unknown.add(`${n} (${u})`); else if (k === null) bad++; else rows.push([t.id, ['F', 'H'].includes(s) ? s : '', AGES.includes(a) ? a : '', k].join('|')); }
  if (!rows.length) { note = 'Aucun résultat reconnu dans ce fichier.'; return; }
  const sig = [...rows].sort().join(); if (P.archives.some(a => [...a.rows].sort().join() === sig)) { note = 'Ce fichier est déjà dans la base.'; return; }
  const d = { name: file.name.replace(/\.csv$/i, '').slice(0, 60), at: Date.now(), rows: shuffle(rows) }, id = code22();
  await db.set('archives/' + id, d); P.archives.push({ ...d, id }); await publishRef();
  note = `${rows.length} résultats importés.` + (bad ? ` ${bad} ligne(s) illisible(s).` : '') + (unknown.size ? ` Tests inconnus, ignorés : ${[...unknown].slice(0, 5).join(', ')}.` : '');
}

// ---- Teams constituées par les étudiants ----
// constitution/{clé secrète du QR} = { open, an, groupes: [{ id, name, m: [{ r, n }] }] } : noms sans code secret, vidé quand l'enseignant referme.
//   equipes/{id} = { name, g, m, ouv } : les Teams déjà prises ; prises/{r} = { e, at } : un participant, une seule Team ;
//   codes/{r} = { code } : lisible seulement dans les dix minutes qui suivent la validation de sa Team.
const CADOUV = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V6.5a4 4 0 0 1 7.6-1.7"/></svg>';
const TMIN = 2, TMAX = 12, refDe = p => `${p.group}-${p.num}`, pl = (n, m) => `${n} ${m}${n > 1 ? 's' : ''}`;
// Prof
const orphelines = () => Object.values(P.eq || {}).filter(e => !P.teams.some(t => t.id === e.id));   // validées sur un iPad qui n'a pas pu terminer
const consDoc = () => ({ open: !!P.cons.open, an: P.cons.an, groupes: P.cons.open ? P.groups.filter(g => anGr(g) === P.cons.an).map(g => ({ id: g.id, name: g.name, m: P.people.filter(p => p.group === g.id).map(p => ({ r: refDe(p), n: nomOuNum(p) })) })) : [] });
const eqSig = e => JSON.stringify([e.name, e.g, [...e.m].sort(), !!e.ouv]);
// Après chaque action de l'enseignant : met à jour ce que voient les iPad, seulement si quelque chose a changé
async function publieCons() {
  if (!db.teacher || !P.cons) return; const c = 'constitution/' + P.cons.id, d = consDoc(), sig = JSON.stringify(d), par = Object.fromEntries(P.people.map(p => [p.code, p]));
  if (P.cons.sig !== sig) { await db.set(c, d); P.cons.sig = sig; }
  if (P.cons.open) {
    const ok = new Set(P.people.map(refDe)), ici = new Set(d.groupes.map(g => g.id));
    for (const p of P.people) if (ici.has(p.group) && P.codes[refDe(p)] !== p.code) { await db.set(`${c}/codes/${refDe(p)}`, { code: p.code }); P.codes[refDe(p)] = p.code; }
    for (const r of Object.keys(P.codes)) if (!ok.has(r)) { await db.del(`${c}/codes/${r}`); delete P.codes[r]; }
  }
  for (const t of P.teams) {
    const o = P.eq[t.id]; if (!o && !(P.cons.open && d.groupes.some(g => g.id === t.group))) continue;
    const e = { name: t.name, g: t.group, m: t.members.map(x => par[x]).filter(Boolean).map(refDe), ouv: !!P.te?.[t.id] }; if (o && eqSig(o) === eqSig(e)) continue;
    P.eq[t.id] = { ...e, id: t.id }; if (t.cons && !!o?.ouv !== e.ouv) await syncTeam(t);
    for (const r of o?.m || []) if (!e.m.includes(r) && !Object.values(P.eq).some(x => x.id !== t.id && x.m.includes(r))) await db.del(`${c}/prises/${r}`);
    for (const r of e.m) if (!o?.m.includes(r)) await db.set(`${c}/prises/${r}`, { e: t.id, at: new Date(0) });
    await db.set(`${c}/equipes/${t.id}`, e);
  }
}
async function oteEq(id) { const o = P.eq?.[id]; if (!o) return; delete P.eq[id]; for (const r of o.m) await db.del(`constitution/${P.cons.id}/prises/${r}`); await db.del(`constitution/${P.cons.id}/equipes/${id}`); }
async function oteTeam(t) { await db.del('teamAccess/' + t.key); await db.del('teams/' + t.id); await oteEq(t.id); P.teams = P.teams.filter(x => x.id !== t.id); }
let suiviEq = null;
async function loadCons() {
  P.cons = (await db.list('constitution').catch(() => []))[0] || null; P.eq = {}; P.codes = {}; suiviEq?.(); suiviEq = null; if (!P.cons) return;
  const c = 'constitution/' + P.cons.id, [e, k] = await Promise.all([db.list(c + '/equipes'), db.list(c + '/codes')]);
  P.eq = Object.fromEntries(e.map(x => [x.id, x])); P.codes = Object.fromEntries(k.map(x => [x.id, x.code])); suivreEq();
}
// Les Teams validées sur les iPad arrivent en direct
function suivreEq() {
  if (suiviEq || !P.cons) return;
  const vu = () => JSON.stringify([P.teams.map(t => [t.id, t.name, t.members]), Object.values(P.eq).map(eqSig)]), suite = f => { let n = null, h = 0; const pose = () => { if (busy) { h = setTimeout(pose, 60); return; } const a = vu(); f(n); if (a !== vu() && view() === 'prof' && P.tab === 'teams') draw(); }; return L => { n = L; clearTimeout(h); h = setTimeout(pose, 60); }; };
  const a = db.suivreCol('teams', suite(L => { P.teams = L; })), b = db.suivreCol(`constitution/${P.cons.id}/equipes`, suite(L => { P.eq = Object.fromEntries(L.map(x => [x.id, x])); })); suiviEq = () => { a(); b(); };
}
const swLib = () => `<button class="sw lib" role="switch" aria-checked="${!!P.cons?.open}" data-a="libre"><i aria-hidden="true"></i><span><b>Les étudiants constituent leurs Teams</b><small>${P.cons?.open ? "Activé : ils choisissent leur groupe et leurs membres dans l'appli Team" : 'Désactivé : vous constituez les Teams'}</small></span></button>`;
const libView = () => {
  const y = P.cons.an, G = P.groups.filter(g => anGr(g) === y), S = G.filter(g => !P.tg || g.id === P.tg), ids = S.map(g => g.id), L = P.teams.filter(t => ids.includes(t.group)), O = orphelines().filter(e => ids.includes(e.g)), pris = new Set([...P.teams.flatMap(t => t.members), ...O.flatMap(e => e.m)]), libre = p => !pris.has(p.code) && !pris.has(refDe(p));
  if (G.length === 1) P.gid = G[0].id;
  const ppl = P.people.filter(p => ids.includes(p.group)), seuls = ppl.filter(libre), nom = p => esc(nomDe(p) || p.ident || 'n° ' + p.num), gr = id => P.groups.find(g => g.id === id)?.name || '';
  const cad = (id, n, ouv) => `<button class="cad${ouv ? ' ouv' : ''}" data-a="${ouv ? 'tfin' : 'tmod'}" data-v="${esc(id)}" aria-label="${ouv ? 'Verrouiller' : 'Déverrouiller'} ${esc(n)}" title="${ouv ? 'Verrouiller' : 'Déverrouiller pour modifier'}">${ouv ? CADOUV : CADENAS}</button>`;
  const carte = t => {
    const M = P.people.filter(p => t.members.includes(p.code)), ouv = !!P.te?.[t.id] || !M.length, g = P.people.filter(p => p.group === t.group), D = g.filter(p => !M.includes(p) && L.some(x => x.members.includes(p.code))), coche = (p, d) => `<label><input type="checkbox" id="tm-${esc(t.id)}-${esc(p.num)}" data-team="${esc(t.id)}" data-code="${esc(p.code)}" ${M.includes(p) ? 'checked' : ''}><span>${nom(p)}${d ? `<small> ${esc(d)}</small>` : ''}</span></label>`, tt = `<div class="tlh"><div><h3>${esc(t.name)}</h3><p>${P.tg ? '' : esc(gr(t.group)) + '<br>'}${pl(M.length, 'participant')}<br>${t.cons ? 'Faite par les étudiants' : 'Faite par vous'}</p></div>${M.length ? cad(t.id, t.name, ouv) : ''}</div>`;
    return `<div class="pan tl${ouv ? ' ouv' : ''}">${tt}${ouv ? `<label class="tnom">Nom de la Team<input id="tn-${esc(t.id)}" data-tnom="${esc(t.id)}" maxlength="30" autocomplete="off" value="${esc(P.tn?.[t.id] ?? t.name)}"></label><p class="tla">Cochez pour ajouter, décochez pour retirer.</p><div class="chk">${g.filter(p => M.includes(p) || libre(p)).map(p => coche(p)).join('')}</div>${D.length ? `<p class="tla">Déplacer depuis une autre Team</p><div class="chk">${D.map(p => coche(p, L.find(x => x.members.includes(p.code)).name)).join('')}</div>` : ''}<div class="row">${M.length ? `<button class="p" data-a="tfin" data-v="${esc(t.id)}">Verrouiller la Team</button><button data-a="tqr" data-v="${esc(t.id)}">${P.qr?.id === t.id ? 'Masquer son QR' : 'Afficher son QR'}</button>` : ''}${sure(['trm', t.id], 'Supprimer', 'Confirmer la suppression')}</div>${P.qr?.kind === 'team' && P.qr.id === t.id ? card(t.name, gr(t.group), 'team', t.key, 1) : ''}` : `<ul>${M.map(p => `<li>${nom(p)}</li>`).join('')}</ul><div class="row"><button data-a="tmod" data-v="${esc(t.id)}" aria-label="Modifier ${esc(t.name)}">Modifier</button></div>`}</div>`;
  };
  return `<div class="bar"><label>Année<select id="tan">${opt(annees().map(a => [String(a), String(a)]), String(y))}</select></label><label>Groupe<select id="tgr">${opt([['', 'Tous les groupes'], ...G.map(g => [g.id, g.name])], P.tg || '')}</select></label><button data-a="refresh">Actualiser</button></div>${msg()}
<section class="lib2"><div><h2>Teams constituées (${L.length + O.length})</h2>${G.length ? `<p>${ppl.length - seuls.length} participant${ppl.length - seuls.length > 1 ? 's' : ''} sur ${ppl.length} dans une Team.</p>` : `<p>Aucun groupe en ${y}. Créez-le dans Membres.</p>`}
<div class="tls">${L.sort((a, b) => a.name.localeCompare(b.name, 'fr', { numeric: true })).map(carte).join('')}${O.map(e => `<div class="pan tl"><div class="tlh"><div><h3>${esc(e.name)}</h3><p>${P.tg ? '' : esc(gr(e.g)) + '<br>'}validation en cours sur l'iPad</p></div>${cad(e.id, e.name, false)}</div><ul>${P.people.filter(p => e.m.includes(refDe(p))).map(p => `<li>${nom(p)}</li>`).join('')}</ul></div>`).join('')}</div>
${seuls.length && seuls.length < ppl.length ? `<h3>Sans Team (${seuls.length})</h3><p class="seuls">${seuls.map(nom).join(', ')}</p>` : ''}
${G.length ? P.tg || G.length === 1 ? `<div class="bar tnew"><label>Nouvelle Team<input id="n-team" data-d="t" maxlength="30" value="${esc(draft.t ?? '')}"></label><button data-a="newteam">Créer la Team</button></div>` : '<p>Pour créer une Team vous-même, choisissez d\'abord un groupe.</p>' : ''}</div>
<div class="libq">${card('Appli Team vierge', 'À scanner avec chaque iPad', 'vierge', P.cons.id, 1)}${APP === 'demo' ? `<button class="p" data-a="asvierge">Ouvrir l'appli Team vierge</button>` : ''}${viergeView(ids)}</div></section>`;
};
async function renomme(id, v) {
  const t = P.teams.find(y => y.id === id), n = v.replace(/\s+/g, ' ').trim().slice(0, 30); if (!t || !n || n === t.name) { delete P.tn?.[id]; return true; }
  if (P.teams.some(y => y !== t && y.group === t.group && slug(y.name) === slug(n))) { say(`« ${n} » existe déjà dans ce groupe.`); return false; }
  delete P.tn?.[id]; t.name = n; await db.patch('teams/' + t.id, { name: n }); await syncTeam(t); return true;
}
const viergeView = ids => {   // dans Prof > Teams, pour les groupes affichés
  const n = P.teams.filter(t => t.members.length && ids.includes(t.group)).length + orphelines().filter(e => ids.includes(e.g)).length; if (!P.cons || !n) return '';
  return `<div class="pan vrg"><h3>iPad en mode vierge</h3><p>En fin de séance : les iPad ${n > 1 ? `des ${n} Teams affichées` : 'de la Team affichée'} reviennent au choix du groupe.</p><p>Les Teams faites par les étudiants sont dissoutes, les vôtres sont gardées. Tous les résultats sont conservés.</p>${sure(['vierge', ids.join('.')], 'Remettre les iPad en mode vierge', `Confirmer pour ${pl(n, 'Team')}`)}</div>`;
};
// Appli Team vierge
let vi = null, aVider = '', aRelire = false;   // aVider : clé du QR vierge à rouvrir
const viG = () => vi.d?.groupes?.find(g => g.id === vi.g), slug = n => simple(n).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const viNom = () => { if (vi.nom != null) return vi.nom; const L = vi.eq.filter(e => e.g === vi.g).flatMap(e => [slug(e.name), e.id.slice(vi.g.length + 1)]); for (let i = 0; i < 26; i++) { const n = 'Team ' + String.fromCharCode(65 + i); if (!L.includes(slug(n))) return n; } return ''; };
const viPris = () => Object.fromEntries(vi.eq.flatMap(e => e.m.map(r => [r, e.name])));
function suivreVi() {
  const v = vi, redraw = () => { if (vi === v && !team && view() === 'team' && !busy) draw(); }; let col = null;
  const ouvre = () => { if (v.d.open && !col) col = db.suivreCol(`constitution/${v.k}/equipes`, L => { v.eq = L; const p = viPris(), a = v.m.filter(r => p[r]); if (a.length && !busy) { v.m = v.m.filter(r => !p[r]); note = `${a.map(r => viG()?.m.find(x => x.r === r)?.n).join(', ')} : déjà dans une autre Team.`; } redraw(); }); else if (!v.d.open && col) { col(); col = null; v.eq = []; } };
  const doc = db.suivreDoc('constitution/' + v.k, x => { if (!x) return; v.d = x; if (v.g && !viG()) { v.g = ''; v.m = []; } ouvre(); redraw(); });
  ouvre(); seances.vi = () => { doc(); col?.(); };
}
async function loadVierge(k) {
  seances.vi?.(); seances.vi = null; seances.acces?.(); vi = null; const d = await db.get('constitution/' + k); if (!d) return;
  vi = { k, d, eq: d.open ? await db.list(`constitution/${k}/equipes`) : [], g: '', m: [], nom: null }; team = null; mates = []; tstats = null; ttab = 'team';
  if (APP === 'team') { ls.set('cp-vierge', k); ls.set('cp-team', ''); history.replaceState(null, '', '#e=' + k); }
  suivreVi(); let p = null; try { p = JSON.parse(ls.get('cp-pend') || 'null'); } catch (e) {}
  if (p?.k === k) try { await finitTeam(p); } catch (e) { if (!/unavailable/.test(e?.code)) { ls.set('cp-pend', ''); note = `La Team « ${p.name} » n'a pas pu être terminée. Demandez à votre enseignant de la déverrouiller.`; } else note = 'Pas de réseau : rouvrez la page une fois connecté.'; }
}
// La Team est réservée : lit les codes de ses membres, puis crée son accès
async function finitTeam(p) {
  const members = (await Promise.all(p.m.map(r => db.net(`constitution/${p.k}/codes/${r}`)))).map(x => x.code);
  await db.tx([['teams/' + p.e, { name: p.name, group: p.g, members, key: p.t, cons: p.k }, 1], ['teamAccess/' + p.t, { name: p.name, members, e: p.e, cons: p.k }, 1]]);
  ls.set('cp-pend', ''); await loadTeam(p.t); ttab = 'team'; if (APP === 'team') keep('t', p.t); note = '';
}
const viView = () => {
  const g = viG(), p = g ? viPris() : {}, E = g ? vi.eq.filter(e => e.g === g.id).sort((a, b) => a.name.localeCompare(b.name, 'fr', { numeric: true })) : [], n = vi.m.length;
  const nv = `<nav class="sub four nt" aria-label="Rubriques"><button aria-pressed="true">Team</button><button disabled>Ateliers</button><button disabled>Records</button></nav>`;
  if (!vi.d.open) return `${nv}<section class="narrow"><h2>iPad prêt</h2><p class="tinf">Votre enseignant n'a pas encore ouvert la constitution des Teams. Cette page s'ouvrira toute seule.</p>${msg()}</section>`;
  return `${nv}<section class="vi"><h2>Constituer votre Team</h2><label class="vg">Votre groupe<select id="vgr">${opt([['', 'Choisir un groupe'], ...vi.d.groupes.map(x => [x.id, x.name])], vi.g)}</select></label>${g ? '' : msg()}
${g ? `<p class="qui">Touchez les membres de votre Team</p><div class="vm">${g.m.map(x => p[x.r] ? `<button class="pris" disabled><b>${esc(x.n)}</b><small>${CADENAS}${esc(p[x.r])}</small></button>` : `<button data-a="vm" data-v="${esc(x.r)}" aria-pressed="${vi.m.includes(x.r)}"><b>${esc(x.n)}</b><small>${vi.m.includes(x.r) ? COCHE + ' Dans la Team' : 'Libre'}</small></button>`).join('')}</div>
<div class="vb"><label>Nom de la Team<input id="vnom" maxlength="30" autocomplete="off" value="${esc(viNom())}"></label><button class="p go" data-a="vok" ${n < TMIN ? 'disabled' : ''}>${n < TMIN ? `Choisissez au moins ${TMIN} membres` : `Valider la Team (${n} membres)`}</button></div>${msg()}
${E.length ? `<h3>Teams déjà constituées</h3><ul class="ve">${E.map(e => `<li>${e.ouv ? CADOUV : CADENAS}<span><b>${esc(e.name)}</b> ${e.m.map(r => esc(g.m.find(x => x.r === r)?.n || '')).filter(Boolean).join(', ')}</span></li>`).join('')}</ul>` : ''}` : ''}</section>`;
};
// L'enseignant a modifié la Team ou remis les iPad en mode vierge : appliqué dès que le test en cours est terminé
function suivreAcces(k) {
  seances.acces?.(); aVider = ''; aRelire = false; if (team) { seances.vi?.(); seances.vi = null; } seances.acces = team && db.suivreDoc('teamAccess/' + k, x => {
    if (team?.key !== k) return; const s = y => JSON.stringify([y.name, y.members, !!y.ouv]);
    if (!x) aVider = team.cons || ''; else { aVider = x.raz && x.raz !== team.raz ? x.vers : ''; aRelire = !aVider && s(x) !== s(team); if (aVider) ls.set('cp-raz', `${k}:${x.raz}`); } if (aVider || aRelire) applique();
  });
}
function applique() {
  if (!(aVider || aRelire) || view() !== 'team' || !team || (run && !verrou()) || ess) return; if (busy) { setTimeout(applique, 200); return; }
  act(async () => { const { key } = team, c = aVider; if (c) { aVider = ''; await vider(c); } else { aRelire = false; await loadTeam(key); } });
}
async function vider(c) { run = null; keepRun(); lire = null; alerte = null; manual = false; fi = false; clear(); awake(false); seances.team?.(); ls.set('cp-pend', ''); await loadVierge(c); }

// ---- installation (Dock, écran d'accueil) ----
let prompt0 = null;
const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const safari = /Safari/.test(navigator.userAgent) && !/Chrom|CriOS|Edg|FxiOS/.test(navigator.userAgent), ios = /iPhone|iPad/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
const monEspace = () => APP !== 'prof' && !!(APP === 'team' ? team : me);
const etapes = () => `<p>${ios ? 'Dans Safari, touchez Partager, puis « Sur l\'écran d\'accueil ».' : 'Dans Safari : Fichier, puis Ajouter au Dock.'}</p>`;
// Première ouverture depuis le QR code, sur Safari et iPhone
const accueil = () => (ios || safari) && !installed && monEspace() && !ls.get('cp-inst') && !run && !ess && !lire ? `<section class="inst"><h2>Gardez l'appli sur votre ${ios ? 'écran d\'accueil' : 'Dock'}</h2>${etapes()}<button data-a="vu">Masquer</button></section>` : '';
const install = () => installed || APP === 'demo' ? '' : `<section><h2>Installer l'appli</h2>${prompt0 ? "<button class=\"p\" data-a=\"install\">Installer sur cet appareil</button>" : ios || safari ? etapes() : '<p>Dans Chrome ou Edge : icône Installer de la barre d\'adresse, puis gardez l\'appli dans le Dock.</p>'}</section>`;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt0 = e; if (db) draw(); });

// ---- actions ----
const paper = (c, html, avant) => { const e = $('.sheet'); e.className = 'sheet ' + c; e.innerHTML = html; const im = [...e.querySelectorAll('img')]; Promise.all(im.map(x => x.decode().catch(() => 0))).then(() => { avant?.(e); window.print(); }); };
function step(k) { const a = faits(runN()); run.log.push(k); const b = faits(runN()); note = b > a ? `Palier ${b} validé !` : ''; navigator.vibrate?.(b > a ? [60, 60, 60] : 25); keepRun(); }
const field = id => ($(id)?.value || '').trim();
const confirmed = (k, v) => { if (draft.sure === k + ',' + v) { delete draft.sure; return true; } draft.sure = k + ',' + v; return false; };
const newPerson = async (n, id = {}) => { const c = code22(), g = P.groups.find(x => x.id === P.gid), d = { num: n, group: P.gid, pub: g.pub, age: AGES[1], sex: id.sex || '', consent: false, active: true }, p = { ...d, code: c, res: [], ev: {}, id: null }; await db.set('profiles/' + c, d); P.people.push(p); if (id.nom || id.prenom) await idEcrit(p, { nom: id.nom || '', prenom: id.prenom || '' }); await donneCode(p); return c; };
const suite = () => Math.max(0, ...inGroup().map(p => p.num)) + 1;
// Fichier CSV : une ligne par participant. Colonnes annee, groupe, nom, prenom, genre, puis une colonne par test ; « ? » après une valeur = à vérifier.
const cellules = (l, sep) => { const o = []; let c = '', q = false; for (let i = 0; i < l.length; i++) { const x = l[i]; if (q) { if (x !== '"') c += x; else if (l[i + 1] === '"') { c += x; i++; } else q = false; } else if (x === '"') q = true; else if (x === sep) { o.push(c); c = ''; } else c += x; } return [...o, c].map(x => x.replace(/\s+/g, ' ').trim()); };
const simple = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
async function lireGroupes(file) {
  P.imp = null; const L = (await file.text()).replace(/^\uFEFF/, '').split(/\r?\n/).filter(l => l.replace(/[;,\s]/g, '')), sep = ['\t', ';', ','].find(x => (L[0] || '').includes(x)) || ';';
  const H = cellules(L[0] || '', sep).map(simple), col = k => H.indexOf(k), ID = ['annee', 'groupe', 'nom', 'prenom', 'genre'], manque = ID.filter(k => col(k) < 0);
  if (manque.length) { note = `Fichier refusé : il manque la colonne ${manque.join(', ')}.`; return; }
  const T = H.map(h => ID.includes(h) ? null : tests.find(t => [t.n, NAMES[t.id] || t.n].some(n => simple(n) === h))), ko = H.filter((h, i) => h && !ID.includes(h) && !T[i]);
  if (ko.length) { note = `Fichier refusé : colonne inconnue « ${ko[0]} ». Les colonnes de résultats portent le nom des tests.`; return; }
  const gr = {}, G = { f: 'F', fille: 'F', femme: 'F', g: 'H', garcon: 'H', h: 'H', homme: 'H', m: 'H' }; let n = 0, nr = 0, doute = 0;
  for (const [i, l] of L.slice(1).entries()) {
    const c = cellules(l, sep), an = num(c[col('annee')] || ''), g = (c[col('groupe')] || '').slice(0, 40), sex = G[simple(c[col('genre')] || '')], nom = (c[col('nom')] || '').slice(0, 40), prenom = (c[col('prenom')] || '').slice(0, 40);
    if (!Number.isInteger(an) || an < 2000 || an > 2100 || !g || !sex || !(nom || prenom)) { note = `Ligne ${i + 2} à corriger : il faut l'année, le groupe, le nom et le genre (F ou G). Rien n'a été importé.`; return; }
    const res = []; for (const [j, t] of T.entries()) { const x = t && c[j]; if (!x) continue; const d = x.endsWith('?'), v = num(x.replace(/\s*\?$/, '')); if (v === null) { note = `Ligne ${i + 2} à corriger : « ${x.slice(0, 20)} » n'est pas un nombre (${t.n}). Rien n'a été importé.`; return; } res.push({ t: t.id, v, d }); nr++; if (d) doute++; }
    (gr[an + '|' + g] ??= { an, name: g, L: [] }).L.push({ nom, prenom, sex, res }); n++;
  }
  if (!n) { note = 'Aucun participant dans ce fichier.'; return; } if (n > 400) { note = 'Ce fichier dépasse 400 participants : coupez-le en deux.'; return; }
  const deja = Object.values(gr).find(g => P.groups.some(x => x.imp && simple(x.name) === simple(g.name) && anGr(x) === g.an)); if (deja) { note = `Le groupe « ${deja.name} » ${deja.an} a déjà été importé. Rien n'a été ajouté.`; return; }
  P.imp = { gr: Object.values(gr), n, nr, doute }; note = '';
}
async function importeGroupes() {
  const { gr, n, nr, doute } = P.imp, ok = !!$('#imp-ok')?.checked, imp = code22(); let k = 0;
  suivi?.(); suivi = null;   // pas de suivi en direct pendant l'écriture
  try {
    for (const { an, name, L } of gr) {
      const id = code22(), g = { name, pub: code22(), at: Date.now() + k, an, imp, der: {} }; P.groups.push({ ...g, id }); g.der = P.groups.at(-1).der;
      for (const [i, x] of L.entries()) {
        const pre = `G${numGr(P.groups.at(-1))}${x.sex === 'F' ? 'F' : 'G'}${an}E`, pris = [...P.people, ...P.old].map(p => p.ident); do g.der[pre] = (g.der[pre] || 0) + 1; while (pris.includes(pre + g.der[pre]));
        const c = code22(), d = { num: i + 1, group: id, pub: g.pub, age: AGES[1], sex: x.sex, consent: ok, active: true, ident: pre + g.der[pre] }, p = { ...d, code: c, res: [], id: { nom: x.nom, prenom: x.prenom, aff: ok } };
        await db.set('profiles/' + c, d); await db.set('names/' + c, { ...p.id }); p.ev = {}; P.people.push(p);
        // Date réelle inconnue : seule l'année est affichée. val = déjà vérifié ; sans val, le résultat passe par la liste d'attente des records.
        for (const r of x.res) { const at = Date.UTC(an, 8, 1) + ++k + (r.d ? 1e6 : 0), y = { test: r.t, v: r.v, ok: true, at, by: 'team', imp: 1, an, ...(r.d ? {} : { val: 1 }) }; await db.set(`profiles/${c}/results/${r.t}-${at}`, y); p.res.push({ ...y, id: `${r.t}-${at}` }); }
      }
      await db.set('groups/' + id, g);
    }
    P.gid = P.groups.at(-gr.length).id; ls.set('cp-group', P.gid); P.imp = null; await publish(); await publishRef(); await db.flush();
  } finally { suivre(); }
  note = `Import terminé : ${gr.length} groupe${gr.length > 1 ? 's' : ''}, ${n} participants, ${nr} résultats.${doute ? ` ${doute} à vérifier dans Records s'il bat un record.` : ''}`;
}
const wipe = async p => { for (const k of Object.keys(p.ev || {})) await db.del(`profiles/${p.code}/eval/${k}`); if (p.id) await db.del('names/' + p.code); for (const r of [...p.res]) await delResult(p, r); await db.del('profiles/' + p.code); P.people = P.people.filter(x => x !== p); };
const swapTeams = async (a, b) => { for (const t of P.teams.filter(t => t.members.includes(a))) { t.members = b ? t.members.map(c => c === a ? b : c) : t.members.filter(c => c !== a); await db.patch('teams/' + t.id, { members: t.members }); await syncTeam(t); } };
const go = (kind, c) => kind === 'c' ? loadMe(c) : loadTeam(c);
const A = {
  ...A_EVAL,
  lnon() { if (lire.eq) fi = false; lire = null; }, loui() { if (lire.eq) { lire = null; scrollTo(0, 0); return; } const { a, v } = lire; lire = { lu: true }; A[a](v); lire = null; },
  pop(v) { pop = v; ls.set('cp-pop', v); },
  alok() { confirmes.add(cleRec(alerte.p, alerte.t, alerte.v)); alerte = null; note = 'Record enregistré, à valider par votre enseignant.'; },
  async alko() {
    const { p, t, id } = alerte, r = p.res.find(x => x.id === id);
    if (ess && MES[ess.id].vue !== 'equi') { const i = ess.t.indexOf(null); await essSet((i < 0 ? ess.t.length : i) - 1, 'N', null); note = 'Essai compté comme nul.'; }
    else if (r) { await addResult(p, t, r.v, false, r.by, r.tries); if (ess) ess.rid = p.res.at(-1).id; await delResult(p, r); note = 'Résultat classé hors protocole.'; }
    alerte = null;
  },
  tard() { P.tard = true; },
  async aval(v) { const x = attente().find(y => cle(y) === v); if (!x) return; const d = Date.now(); await db.patch(`profiles/${v.replace('/', '/results/')}`, { val: d }); x.r.val = d; P.refus = null; await publish(); note = `Record de ${qui(x.p)} validé.`; },
  async aref(v) { const x = attente().find(y => cle(y) === v); if (!x) return; await db.patch(`profiles/${v.replace('/', '/results/')}`, { ok: false }); x.r.ok = false; P.refus = { p: x.p, v }; await publish(); await publishRef(); note = ''; },
  async arev() { const { p, v } = P.refus, r = p.res.find(y => y.id === v.split('/')[1]); P.refus = null; if (!r) return; await db.patch(`profiles/${v.replace('/', '/results/')}`, { ok: true }); r.ok = true; await publish(); await publishRef(); note = 'Refus annulé.'; },
  aide() { aide = !aide; }, man() { note = ''; manual = true; }, edit() { P.edit = !P.edit; }, async ill() { const t = test(P.ed || cur), v = !t.ill; await db.patch('tests/' + t.id, { ill: v }); t.ill = v; note = v ? 'Les dessins sont affichés. Votre texte est conservé.' : 'Votre texte est affiché à la place des dessins.'; },
  async sopen() { clear(); if (!mp3) mp3 = await idb(o => o.get('nav')).catch(() => null) || null; son = { n: 0, i: 0, m: 0 }; scrollTo(0, 0); },
  async smp3() { const au = new Audio(URL.createObjectURL(mp3)); try { await au.play(); } catch (e) { URL.revokeObjectURL(au.src); note = 'La lecture du MP3 a échoué sur cet appareil.'; return; } son = { au, n: 0, i: 0, m: 0 }; note = ''; awake(true); clearInterval(sonTimer); sonTimer = setInterval(sonLoop, 100); },
  async sdel() { mp3 = null; note = ''; await idb(o => o.delete('nav')).catch(() => {}); },
  stry() { const c = newCtx(); bip(c, c.currentTime + .1); bip(c, c.currentTime + .4, 1175, .4); setTimeout(() => c.close(), 2000); setTimeout(() => voix('Palier 1 terminé'), 900); },
  sgo() { const ctx = newCtx(), t0 = ctx.currentTime + 6; ctx.resume(); son = { ctx, t0, i: 0, n: 0, m: 0 }; note = ''; voix('Préparez-vous'); for (const k of [3, 2, 1]) bip(ctx, t0 - k, 660, .12); bip(ctx, t0, 1175, .6); awake(true); clearInterval(sonTimer); sonTimer = setInterval(sonLoop, 100); },
  async spause() { son.pause = !son.pause; if (son.au) await (son.pause ? son.au.pause() : son.au.play()); else await (son.pause ? son.ctx.suspend() : son.ctx.resume()); awake(!son.pause); },
  squit() { if (sonOn() && !son.fini && !confirmed('squit', '1')) return; sonStop(); clear(); },
  ego(v) { clear(); const p = v ? mates.find(x => x.code === v) : me, t = test(cur); if (essais(p, t).every(x => x === null) && aLire('ego', v)) return; ess = { id: t.id, who: p.code, t: essais(p, t), v: null, rid: passage(p, t)?.id || null, t0: 0, el: 0, n: 0 }; scrollTo(0, 0); },
  eadj(v) { if (ess.t0) return true; const C = MES[ess.id], t = test(ess.id), b = t.mode === 'hands' ? mains(t, ess.t)[ess.t.indexOf(null) % 2] : best(t, ess.t); ess.v = +Math.min(C.lim, Math.max(C.bas, ess.v === null ? b ?? C.base : ess.v + v * C.pas)).toFixed(2); essShow(); return true; },
  etenir() { essTenir(); return true; }, esign() { if (ess.v) { ess.v = -ess.v; essShow(); } return true; },
  echr() { if (ess.t0) { ess.v = +((performance.now() - ess.t0) / 1000).toFixed(2); ess.t0 = 0; awake(false); if (ess.v < MES[ess.id].bas) { ess.v = null; note = 'Temps trop court : relancez le chrono.'; } } else { ess.t0 = performance.now(); note = ''; awake(true); } navigator.vibrate?.(25); essChrono(); },
  async eok() { if (ess.v !== null) await essPut(ess.v); }, async enul() { await essPut('N'); awake(false); },
  async eundo() {   // d'abord la mesure en cours, puis l'essai précédent
    if (ess.t0 || ess.v !== null) { ess.t0 = 0; ess.v = null; awake(false); note = ''; return; }
    const i = ess.t.indexOf(null), j = (i < 0 ? ess.t.length : i) - 1; if (j >= 0) await essSet(j, null, typeof ess.t[j] === 'number' ? ess.t[j] : null);
  },
  erep(v) { clear(); if (aLire('erep', v)) return; const f = etat(me, test(cur)) === 'fait'; A.ego(v); if (f && ess) A.eredo(); },
  eredo() { ess = { ...ess, t: ess.t.map(() => null), v: null, rid: null, t0: 0, el: 0, n: 0 }; awake(false); }, equit() { if (ess.t.includes(null) && (ess.t0 || ess.el || ess.n) && !confirmed('equit', '1')) return; ess = null; awake(false); clear(); },
  eqgo() { ess.t0 = performance.now(); awake(true); essChrono(); },
  async tstop() { const x = Math.floor(eqSecs()); ess.t0 = 0; ess.el = 0; awake(false); if (x < 1) { note = 'Temps trop court : relancez le chrono.'; return; } await essPut(x); },
  tannul() { ess.t0 = 0; ess.el = 0; awake(false); },
  async teff() { const j = (ess.t.indexOf(null) + 1 || ess.t.length + 1) - 2; if (j >= 0) await essSet(j, null, null); },
  async frep(v) { await essPut(+v); },
  tmadj(v) { ess.v = Math.min(59, Math.max(0, (ess.v || 0) + +v)); },
  async tmok() { await essPut(ess.n * 60 + (ess.v || 0)); },
  leplus() { ess.n++; navigator.vibrate?.(25); },
  eqperte() { ess.el += performance.now() - ess.t0; ess.t0 = 0; ess.n++; navigator.vibrate?.(60); },
  eqmoins() { ess.n = Math.max(0, ess.n - 1); },
  async eqfix(v) { await essSet(0, Math.max(0, ess.t[0] + +v), null); },
  rgo(v) { clear(); if (aLire('rgo', v)) return; run = { who: v || me.code, t0: 0, end: 0, log: [], pal: 0, ok: true }; scrollTo(0, 0); },
  rstart() { run.t0 = Date.now(); awake(true); keepRun(); runClock(); },
  rtr() { step(1); }, rlate() { const fin = enRetard(); step(0); if (fin) { A.rend(); note = 'Deux retards de suite : le test est terminé.'; } }, rundo() { run.log.pop(); note = ''; keepRun(); },
  rend() { run.end = Date.now(); run.pal = faits(runN()); note = ''; awake(false); keepRun(); runClock(); },
  rback() { note = ''; if (deuxRetards()) run.log.pop(); else run.t0 += Date.now() - run.end; run.end = 0; awake(true); keepRun(); runClock(); },
  radj(v) { run.pal = Math.max(0, Math.min(PAL.length - 1, run.pal + +v)); keepRun(); },
  async rsave() { const p = runner(), t = test('nav'), m = runN() * TRAJET; await addResult(p, t, run.pal, run.ok, APP === 'team' || (APP === 'demo' && view() === 'team') ? 'team' : 'individuel', [run.pal, m, Math.round(runMs() / 1000), run.log.filter(x => !x).length]); note = `${nomOuNum(p)} : ${run.pal} ${unit(t, run.pal)}, ${dist(m)}, enregistré.`; run = null; keepRun(); },
  rquit() { if ((run.t0 || run.log.length) && !confirmed('rquit', '1')) return; awake(false); run = null; clear(); keepRun(); runClock(); },
  cur(v) { manual = false; clear(); cur = v; fi = true; if (view() === 'team') { lire = test(v).cons && !verrou() ? { eq: 1 } : null; scrollTo(0, 0); } }, fermer() { manual = false; clear(); fi = false; },
  affi(v) { ls.set('cp-affiche', v); },
  ttab(v) { clear(); fi = false; ttab = v; scrollTo(0, 0); },
  itab(v) { note = ''; fi = false; itab = v; scrollTo(0, 0); }, async tab(v) { clear(); if (v === 'questionnaires') await qRelit(); P.tab = v; P.pap = false; P.qr = null; P.te = {}; P.refus = null; }, ed(v) { note = ''; P.ed = v; neufAnim(test(v)); }, noqr() { P.qr = null; },
  go() {
    note = ''; if (t0) { stop(); return; } t0 = performance.now(); const loss = test(cur).mode === 'loss';
    tick = setInterval(() => { if (loss && secs() >= LIMIT) { stop(); el = LIMIT * 1000; draft[0] = String(draft.loss || 0); note = 'Une minute écoulée : le test est terminé.'; draw(); return; } const c = $('#clk'); if (c) c.textContent = clock(); }, 100);
  },
  zero() { stop(); el = 0; if (draft.loss != null) { delete draft.loss; delete draft[0]; } },
  loss() { stop(); draft.loss = (draft.loss || 0) + 1; note = 'Chrono arrêté. Reprenez une fois la position « flamant » retrouvée.'; },
  unloss() { draft.loss = Math.max(0, (draft.loss || 0) - 1); if (el >= LIMIT * 1000) draft[0] = String(draft.loss); },
  async tloss() { const p = mates.find(m => String(m.num) === String(draft.who)), t = test(cur); if (!p) { note = 'Choisissez le participant.'; return; } if (el < LIMIT * 1000) { note = "La minute n'est pas terminée."; return; } const r = recent(p, t.id), n = draft.loss || 0; await addResult(p, t, n, r ? r.ok : true, 'team', [n], r); if (r) await delResult(p, r); clear(); note = `${nomOuNum(p)} : ${n} perte${n > 1 ? 's' : ''} d'équilibre, enregistré.`; },
  use() { stop(); const t = test(cur); let i = 0; while (i < labels(t).length - 1 && draft[i]) i++; draft[i] = secs().toFixed(t.dec).replace('.', ','); },
  async save() {
    const t = test(cur), c = compute(t, labels(t).map((_, i) => draft[i]));
    if (c.err) { note = c.err; return; }
    await addResult(me, t, c.v, !!draft.ok, 'individuel', c.tries); clear(); note = `Résultat enregistré : ${fmt(c.v, t)} ${unit(t, c.v)}.` + (t.mode === 'hands' ? ' Moyenne du meilleur essai de chaque main.' : t.tr > 1 ? ' Le meilleur essai est retenu.' : '');
  },
  async undo() { await delResult(me, last(me, cur)); note = 'Dernier résultat effacé.'; },
  async open(k) {
    const c = field('#gate').replace(/^.*[#?&][cte]=/, ''); if (!/^[A-Za-z0-9]{8,40}$/.test(c)) { note = 'Ce code est incomplet.'; return; }
    await go(k, c); if (k === 't' && !team) { await loadVierge(c); if (vi) { note = ''; return; } }
    if (k === 'c' ? me : team) { note = ''; keep(k, c); } else note = 'Code inconnu ou renouvelé.';
  },
  async login() { note = 'Connexion…'; say(note); try { note = await db.login(field('#mail'), $('#pw').value) ? '' : 'Compte sans droit enseignant.'; } catch (e) { note = /auth\//.test(e.code) ? 'Adresse ou mot de passe incorrect, ou pas de réseau.' : errTxt(e); } if (db.teacher) await loadProf(); },
  async logout() { suivi?.(); suivi = null; await db.logout(); P.people = []; P.old = []; suiviEq?.(); suiviEq = null; P.cons = null; },
  ran(v) { P.an = +v; P.rg = ''; },
  async lock(v) { const g = P.groups.find(x => x.id === v), at = g.lock ? 0 : Date.now(); await db.pose('stats/' + g.pub, { lock: at, name: g.name }); g.lock = at; note = ''; },
  async refresh() { await loadTests(); await loadProf(); note = 'Données à jour.'; },
  async newgroup() { const n = field('#n-group').slice(0, 40); if (!n) { note = 'Donnez un nom au groupe.'; return; } const an = num(field('#n-an')); if (!Number.isInteger(an) || an < 2000 || an > 2100) { note = "Entrez l'année sur quatre chiffres."; return; } const id = code22(), g = { name: n, pub: code22(), at: Date.now(), an }; await db.set('groups/' + id, g); P.groups.push({ ...g, id }); P.gid = id; ls.set('cp-group', id); draft = {}; note = `Groupe « ${n} » créé.`; },
  async add1() {
    const nom = field('#aj-nom').trim(), prenom = field('#aj-pre').trim(), sex = $('#aj-sex').value; if (!sex) { note = 'Choisissez le genre : il entre dans le code.'; return; }
    const c = await newPerson(suite(), { nom, prenom, sex }), p = P.people.find(x => x.code === c); draft = {}; P.qr = { kind: 'ind', id: c }; note = `Ajout enregistré : ${[nomDe(p), p.ident].filter(Boolean).join(', ')}.`; scrollTo(0, 0);
  },
  async addl() {
    const L = $('#aj-l').value.split(/\r?\n/).map(l => l.split(/[\t;,]/).map(x => x.replace(/^"|"$/g, '').replace(/\s+/g, ' ').trim().slice(0, 40))).filter(l => l.some(Boolean)), G = { f: 'F', fille: 'F', femme: 'F', g: 'H', garçon: 'H', garcon: 'H', h: 'H', homme: 'H', m: 'H' };
    if (L.length && /^noms?$/i.test(L[0][0])) L.shift();
    if (!L.length) { note = 'Collez au moins une ligne.'; return; } if (L.length > 80) { note = 'Collez 80 lignes au plus à la fois.'; return; }
    const ko = L.findIndex(l => !l[0] || !G[(l[2] || '').toLowerCase()]); if (ko >= 0) { note = `Ligne ${ko + 1} à corriger : il faut nom, prénom et genre (F ou G). Rien n'a été ajouté.`; return; }
    let k = suite(); for (const [nom, prenom, s] of L) await newPerson(k++, { nom, prenom, sex: G[s.toLowerCase()] });
    draft = {}; note = `${L.length} participant${L.length > 1 ? 's ajoutés' : ' ajouté'}, codes et QR créés.`;
  },
  async add() { const n = num(field('#n-add')); if (!Number.isInteger(n) || n < 1 || n > 60) { note = 'Entrez un nombre entre 1 et 60.'; return; } let k = Math.max(0, ...inGroup().map(p => p.num)); for (let i = 0; i < n; i++) await newPerson(++k); note = `${n} participant${n > 1 ? 's' : ''} ajouté${n > 1 ? 's' : ''}.`; },
  qr(v) { note = ''; P.qr = { kind: 'ind', id: v }; scrollTo(0, 0); }, async tmod(v) {
    note = ''; P.te = { ...P.te, [v]: 1 }; const e = P.eq?.[v]; if (!e || P.teams.some(t => t.id === v)) return;   // Team restée « en cours » : reprise par l'enseignant
    const t = { name: e.name, group: e.g, members: P.people.filter(p => e.m.includes(refDe(p))).map(p => p.code), key: code22(), cons: P.cons.id }; await db.set('teams/' + v, t); P.teams.push({ ...t, id: v }); await syncTeam({ ...t, id: v });
  },
  tqr(v) { P.qr = P.qr?.id === v ? null : { kind: 'team', id: v }; },
  async libre() {
    const o = P.cons, open = !o?.open, G = P.groups.find(x => x.id === P.gid); note = ''; P.qr = null; P.te = {}; P.tg = '';
    P.cons = { ...o, id: o?.id || code22(), open, an: open && G ? anGr(G) : o?.an || annee(Date.now()) };
    try { await db.tx([['constitution/' + P.cons.id, consDoc()]]); } catch (e) { P.cons = o; if (/permission/i.test(e?.code)) { note = "Firebase a refusé : publiez d'abord les nouvelles règles."; return; } throw e; }
    P.cons.sig = JSON.stringify(consDoc()); suivreEq();
  },
  async vierge(v) {
    if (!confirmed('vierge', v)) return; const ids = v.split('.'), L = P.teams.filter(t => t.cons && ids.includes(t.group)), O = orphelines().filter(e => ids.includes(e.g));
    for (const t of L) await oteTeam(t); for (const e of O) await oteEq(e.id);
    for (const t of P.teams.filter(t => !t.cons && t.members.length && ids.includes(t.group))) { t.raz = Date.now(); await db.patch('teams/' + t.id, { raz: t.raz }); await syncTeam(t); }   // Team du prof : gardée, avec le même QR
    note = 'Les iPad sont en mode vierge. Un iPad éteint ou sans réseau le sera à sa prochaine connexion.';
  },
  async asvierge() { await loadVierge(P.cons.id); location.hash = 'team'; return true; },
  vm(v) { note = ''; if (vi.m.includes(v)) vi.m = vi.m.filter(r => r !== v); else if (vi.m.length >= TMAX) note = `Une Team compte ${TMAX} membres au plus.`; else vi.m.push(v); },
  async vok() {
    const name = field('#vnom').replace(/\s+/g, ' '), s = slug(name); note = ''; if (!s) { note = 'Donnez un nom à la Team.'; return; } if (vi.m.length < TMIN) return;
    const c = 'constitution/' + vi.k, p = { k: vi.k, e: `${vi.g}-${s}`, t: code22(), name, g: vi.g, m: [...vi.m] }; if (vi.eq.some(e => e.g === vi.g && (slug(e.name) === s || e.id === p.e))) { note = `« ${name} » existe déjà dans ce groupe : changez le nom.`; return; }
    say('Validation en cours…'); ls.set('cp-pend', JSON.stringify(p));
    try { await db.tx([[`${c}/equipes/${p.e}`, { name, g: p.g, m: p.m, ouv: false }, 1], ...p.m.map(r => [`${c}/prises/${r}`, { e: p.e, at: '$now' }, 1])]); }
    catch (e) {
      if (!/permission/i.test(e?.code)) { note = 'Pas de réseau : la Team n\'est pas validée. Réessayez une fois connecté.'; ls.set('cp-pend', ''); return; }
      ls.set('cp-pend', ''); vi.d = await db.net(c) || vi.d; if (!vi.d.open) { note = 'Votre enseignant a fermé la constitution des Teams.'; return; }
      vi.eq = await db.list(c + '/equipes'); const pr = viPris(), a = p.m.filter(r => pr[r]); vi.m = p.m.filter(r => !pr[r]);
      note = a.length ? `${a.map(r => viG()?.m.find(x => x.r === r)?.n).join(', ')} : déjà dans une autre Team.` : vi.eq.some(x => x.id === p.e) ? `« ${name} » vient d'être pris : changez le nom.` : 'La Team n\'a pas pu être validée. Réessayez.'; return;
    }
    try { await finitTeam(p); scrollTo(0, 0); } catch (e) { note = 'Connexion coupée pendant la validation. Rechargez cette page une fois le réseau revenu.'; }
  }, async tfin(v) { note = ''; const e = document.getElementById('tn-' + v); if (e && !await renomme(v, e.value)) { note = 'Ce nom existe déjà dans ce groupe.'; return; } delete P.te?.[v]; },
  async renew(v) {   // même personne, nouveau code secret : tout est recopié avant d'effacer l'ancien accès
    if (!confirmed('renew', v)) return; const p = P.people.find(x => x.code === v), c = code22(), { num: n, group, pub, age, sex, consent, ident } = p;
    const q = { num: n, group, pub, age, sex, consent, active: true, ...(ident ? { ident } : {}) }; await db.set('profiles/' + c, q);
    for (const { id, path, ...d } of p.res) await db.set(`profiles/${c}/results/${id}`, d);
    for (const [k, { id, path, ...d }] of Object.entries(p.ev || {})) await db.set(`profiles/${c}/eval/${k}`, d);
    const nom = p.id && { nom: p.id.nom || '', prenom: p.id.prenom || '', aff: !!p.id.aff }; if (nom) await db.set('names/' + c, nom);
    await swapTeams(v, c); P.people.push({ ...q, code: c, id: nom, ev: p.ev, res: p.res.map(({ path, ...r }) => r) }); await wipe(p); P.people.sort((x, y) => x.num - y.num);
    P.qr = { kind: 'ind', id: c }; note = `Nouveau QR pour ${nomDe({ id: nom }) || ident || 'le n° ' + n} : l'ancien ne fonctionne plus, les résultats sont conservés.`;
  },
  imnon() { P.imp = null; note = ''; }, async imoui() { say('Import en cours, gardez cette page ouverte…'); await new Promise(f => setTimeout(f, 50)); await importeGroupes(); },
  async rmimp(v) {   // retire tous les groupes d'un même import
    if (!confirmed('rmimp', v)) return; say('Retrait en cours, gardez cette page ouverte…'); suivi?.(); suivi = null; const G = P.groups.filter(g => g.imp === v), ids = G.map(g => g.id);
    try {
      for (const t of P.teams.filter(t => ids.includes(t.group))) { await oteTeam(t); }
      for (const p of [...P.people, ...P.old].filter(p => ids.includes(p.group))) await wipe(p); P.old = P.old.filter(p => !ids.includes(p.group));
      for (const g of G) { await db.del('stats/' + g.pub); await db.del('groups/' + g.id); } P.groups = P.groups.filter(g => g.imp !== v);
      P.gid = P.groups[0]?.id || ''; ls.set('cp-group', P.gid); P.qr = null; await publish(); await publishRef(); await db.flush();
    } finally { suivre(); }
    note = `${G.length} groupe${G.length > 1 ? 's' : ''} retiré${G.length > 1 ? 's' : ''}. La base anonyme n'a pas changé.`;
  },
  async rm(v) { if (!confirmed('rm', v)) return; const p = P.people.find(x => x.code === v); await swapTeams(v); await wipe(p); await publish(); P.qr = null; note = `Participant n° ${p.num} et ses résultats supprimés.`; },
  async newteam() { const n = field('#n-team').slice(0, 30); if (!n) { note = 'Donnez un nom à la Team.'; return; } const t = { name: n, group: P.gid, members: [], key: code22() }, id = code22(); await db.set('teams/' + id, t); await syncTeam(t); P.teams.push({ ...t, id }); P.te = { ...P.te, [id]: 1 }; draft = {}; note = `Team « ${n} » créée. Cochez ses membres, puis validez.`; },
  async trenew(v) { if (!confirmed('trenew', v)) return; const t = P.teams.find(x => x.id === v), old = t.key; t.key = code22(); await syncTeam(t); await db.patch('teams/' + v, { key: t.key }); await db.del('teamAccess/' + old); delete P.te?.[v]; note = "Nouveau QR créé. L'ancien ne fonctionne plus."; },
  async trm(v) { if (!confirmed('trm', v)) return; const t = P.teams.find(x => x.id === v); await oteTeam(t); note = 'Team supprimée. Les résultats sont conservés.'; },
  async init() { for (const [id, t] of Object.entries(TESTS)) await db.set('tests/' + id, t); await loadTests(); },
  async addona() { const L = manque(); for (const id of L) await db.set('tests/' + id, TESTS[id]); await loadTests(); bat ||= L.every(k => LOTS.onaps.includes(k)) ? 'onaps' : L.every(k => LOTS.s2.includes(k)) ? 's2' : ''; P.ed = L[0]; P.vue = ''; P.edit = false; note = 'Tests ajoutés.'; },
  bat(v) { bat = v; note = ''; if (lot().length && !lot().some(t => t.id === (P.ed || cur))) P.ed = lot()[0]?.id || ''; P.edit = false; },
  async newtest() { const id = code22(), t = T('Nouveau test', 's', 0, false, 1, Math.max(0, ...tests.map(x => x.rank)) + 1); await db.set('tests/' + id, t); tests.push({ ...t, id }); bat = ''; P.ed = id; P.vue = ''; P.pap = false; P.edit = true; },
  async rmtest(v) { if (!confirmed('rmtest', v)) return; await db.del('tests/' + v); tests = tests.filter(t => t.id !== v); P.ed = ''; cur = tests[0]?.id || ''; note = 'Test retiré du catalogue. Les résultats déjà saisis ne sont pas effacés.'; },
  async rmarch(v) { if (!confirmed('rmarch', v)) return; await db.del('archives/' + v); P.archives = P.archives.filter(a => a.id !== v); if (P.archives.length) await publishRef(); else if (db.demo && window.CP_REF) await db.set('refs/base', window.CP_REF); else await db.del('refs/base'); note = 'Fichier retiré de la base.'; },
  vu() { ls.set('cp-inst', '1'); },
  copy() { const c = $('#csv'); navigator.clipboard?.writeText(c.value).then(() => say('Export copié.'), () => { c.select(); say('Copie refusée : le texte est sélectionné, copiez-le au clavier.'); }); return true; },
  url() { const u = field('#url'); if (u && !/^https:\/\/\S+$/.test(u)) { note = "L'adresse doit commencer par https://"; return; } ls.set('cp-url', u && !/\/([^/]*\.html)?$/.test(u.replace(/^https:\/\/[^/]+$/, '$&/')) ? u + '/' : u.replace(/^https:\/\/[^/]+$/, '$&/')); note = 'Adresse enregistrée.'; },
  bil(v) { note = ''; P.qr = { kind: 'bil', id: v }; scrollTo(0, 0); },
  pres() { presente(test(P.ed || cur), P.vue === 's'); return true; }, presfin() { $('.pl[role=dialog]')?.ferme(); return true; },
  pfiche() { paper('fas', (P.vue === 's' ? ficheS : ficheT)(test(P.ed || cur)).replaceAll('id="fd"', 'id="fdp"').replaceAll('url(#fd)', 'url(#fdp)').replaceAll('id="fp"', 'id="fpp"').replaceAll('url(#fp)', 'url(#fpp)'), ajuste); return true; },
  fmode(v) { P.pap = v === 'p'; P.edit = false; neufAnim(test(P.ed || cur)); },
  fvue(v) { P.vue = v; P.edit = false; neufAnim(test(P.ed || cur)); },
  pbil() { paper('bils', sheet(me, stats?.name || '')); return true; }, pbils() { paper('bils', inGroup().filter(p => p.res.length).map(p => sheet(p, gname())).join('')); return true; },
  qrpdf(v) {
    if (!base()) { note = "Renseignez d'abord l'adresse de l'appli dans Paramètres."; return; }
    const g = P.groups.find(x => x.id === P.gid), t = `${g.name}, ${anGr(g)}`, tm = v === 'team', a = document.createElement('a'), L = tm ? P.teams.filter(x => x.group === P.gid).map(x => ({ titre: x.name, sous: `${t}, ${x.members.length} participant${x.members.length > 1 ? 's' : ''}`, code: x.key }))
      : inGroup().map(p => ({ titre: nomDe(p) || p.ident || 'Participant n° ' + p.num, sous: `${t}, ${p.ident && nomDe(p) ? p.ident : 'n° ' + p.num}`, code: p.code }));
    a.href = URL.createObjectURL(pdfQR(`STAPS Fit, QR codes${tm ? ' des Teams' : ''} : ${t}`, tm ? 'team' : 'ind', L));
    a.download = `QR codes ${tm ? 'Teams ' : ''}${g.name} ${anGr(g)}.pdf`.replace(/[\\/:*?"<>|]/g, '-'); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    note = `PDF créé : ${L.length} QR code${L.length > 1 ? 's' : ''}. ${tm ? "Chaque code permet de saisir les résultats d'une Team : gardez-le pour sa tablette." : "Chaque code ouvre l'espace d'un participant : remettez à chacun le sien seulement."}`;
  },
  async reset(v) { if (!confirmed('reset', v)) return; db.reset(); clear(); await loadTests(); await loadProf(); note = 'Données de départ rétablies.'; },
  async as(c) { await loadMe(c); location.hash = 'individuel'; return true; }, async asteam(k) { await loadTeam(k); location.hash = 'team'; return true; },
  async install() { prompt0.prompt(); await prompt0.userChoice; prompt0 = null; }
};
const act = async f => { if (busy) return; busy = true; try { const fini = await f() === true; if (db?.teacher && view() === 'prof') await publieCons(); if (!fini) draw(); } catch (e) { note = errTxt(e); draw(); } finally { busy = false; } };
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; if (draft.sure && !b.classList.contains('x')) delete draft.sure; act(() => A[b.dataset.a](b.dataset.v)); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('.pl[role=dialog]')) { $('.pl[role=dialog]').ferme(); return; } if (e.key === 'Escape' && $('.fiche') && !aide && !alerte) { act(() => A.fermer()); return; } if (e.key === 'Enter' && e.target.id === 'ev') { e.target.blur(); return; } if (e.key === 'Enter' && e.target.closest('.gate')) $('.gate button').click(); });
document.addEventListener('input', e => { const x = e.target, d = x.dataset; if (x.id === 'ev') { const v = num(x.value); ess.v = v !== null && v >= MES[ess.id].bas && v <= MES[ess.id].lim ? +v.toFixed(2) : null; essShow('in'); return; } if (d.try) draft[d.try] = x.value; else if (x.id === 'vnom') vi.nom = x.value; else if (d.tnom) P.tn = { ...P.tn, [d.tnom]: x.value }; else if (x.id === 'resp') draft.ok = x.checked; else if (x.id === 'rok') { run.ok = x.checked; keepRun(); } else if (d.d) draft[d.d] = x.value; });
document.addEventListener('change', e => {
  if (e.target.id === 'impfile') { const f = e.target.files[0]; if (f) act(() => lireGroupes(f)); return; }
  if (e.target.id === 'sonfile') { const f = e.target.files[0]; if (f) act(async () => { if (f.size !== MP3.size) { note = "Ce fichier n'est pas la bande-son sur laquelle la jauge est calée."; return; } mp3 = f; note = 'Bande-son prête.'; await idb(o => o.put(f, 'nav')).catch(() => { note = 'Bande-son prête pour cette fois : cet appareil ne peut pas la garder.'; }); }); return; }
  const x = e.target, d = x.dataset, later = f => setTimeout(() => act(f));
  if (d.ev) { const id = evIci().id; qz.r[id] = [...document.querySelectorAll('[data-ev]:checked')].map(y => +y.dataset.ev); evGarde(); document.querySelectorAll('.qj i')[qz.i].classList.toggle('on', !!qz.r[id].length); }
  else if (x.id === 'rser') later(() => A.evser(x.value));
  else if (x.id === 'evfile') { if (x.files[0]) later(() => evImport(x.files[0])); }
  else if (d.rf) later(() => { rf[d.rf] = x.value; });
  else if (d.aff) later(async () => { await idEcrit(me, { aff: x.checked }); note = 'Choix enregistré : il s\'appliquera à la prochaine mise à jour des records.'; });
  else if (d.id) later(async () => {   // Membres : prénom, nom, genre
    const p = P.people.find(y => y.code === d.code), v = x.value.replace(/\s+/g, ' ').trim().slice(0, 40); note = '';
    if (d.id === 'sex') { p.sex = v; await db.patch('profiles/' + p.code, { sex: v }); await donneCode(p); } else await idEcrit(p, { [d.id]: v });
    await publish(); });
  else if (d.m) later(async () => { me[d.m] = x.type === 'checkbox' ? x.checked : x.value; await db.patch('profiles/' + me.code, { [d.m]: me[d.m] }); });
  else if (d.lv) { const t = test(P.ed || cur), v = num(x.value), S = d.lv[0], i = +d.lv[1]; if (x.value.trim() && v === null) { say('Entrez un nombre.'); return; }
    const k0 = popDe(t), L = JSON.parse(JSON.stringify(t[k0] || {})); L[S] ??= [{}, {}, {}, {}]; if (v === null) delete L[S][i].s; else L[S][i].s = v;
    const e = L[S].map(h => h.s).filter(h => h != null); if (e.some((h, k) => k && (t.low ? h >= e[k - 1] : h <= e[k - 1]))) { say(`Seuil non enregistré : les seuils doivent ${t.low ? 'diminuer' : 'augmenter'} du niveau 2 au niveau 5.`); return; }
    t[k0] = L; db.patch('tests/' + t.id, { [k0]: L }); say('Seuil enregistré.'); }
  else if (d.t === 'dom') later(async () => { const t = test(P.ed || cur), o = tests.find(y => y !== t && x.value && y.dom === x.value); if (o) { o.dom = ''; await db.patch('tests/' + o.id, { dom: '' }); note = `« ${o.n} » ne figure plus dans le bilan.`; } t.dom = x.value; await db.patch('tests/' + t.id, { dom: t.dom }); });
  else if (d.t) { const t = test(P.ed || cur); t[d.t] = d.t === 'tr' ? +x.value : d.t === 'low' ? !!x.value : x.value.slice(0, 5000); db.patch('tests/' + t.id, { [d.t]: t[d.t] }); say('Enregistré.'); }
  else if (x.id === 'csvfile') { if (x.files[0]) later(() => importCsv(x.files[0])); }
  else if (x.dataset.ado != null || x.dataset.cno != null) { const K = x.dataset.cno != null ? 'cno' : 'ado'; P[K] = x.value; const d = $('.pl[role=dialog]'), b = d?.querySelector('.pl-b'); if (b) { b.outerHTML = ficheS(test(P.ed || cur), 'plein'); dispatchEvent(new Event('resize')); } later(() => {}); setTimeout(() => $(`#${K}-${d ? 'p' : 'e'}`)?.focus(), 60); }
  else if (x.id === 'rsx') later(() => { P.sx = x.value; });
  else if (x.id === 'rgr') later(() => { P.rg = x.value; if (P.rg) { P.gid = P.rg; P.qr = null; ls.set('cp-group', P.gid); } });
  else if (x.id === 'tan') later(() => { P.cons.an = +x.value; P.tg = ''; P.te = {}; P.qr = null; });
  else if (x.id === 'tgr') later(() => { P.tg = x.value; P.qr = null; if (P.tg) { P.gid = P.tg; ls.set('cp-group', P.gid); } });
  else if (x.id === 'vgr') later(() => { note = ''; vi.g = x.value; vi.m = []; vi.nom = null; });
  else if (x.id === 'gid') later(() => { P.gid = x.value; P.qr = null; ls.set('cp-group', P.gid); });
  else if (d.team) later(async () => { const t = P.teams.find(y => y.id === d.team); if (!t) return; if (x.checked && P.cons?.open) for (const o of P.teams.filter(y => y !== t && y.members.includes(d.code))) { o.members = o.members.filter(c => c !== d.code); await db.patch('teams/' + o.id, { members: o.members }); await syncTeam(o); note = `${nomOuNum(P.people.find(p => p.code === d.code))} passe de « ${o.name} » à « ${t.name} ».`; } else note = ''; P.te = { ...P.te, [t.id]: 1 }; t.members = x.checked ? [...t.members, d.code] : t.members.filter(c => c !== d.code); await db.patch('teams/' + t.id, { members: t.members }); await syncTeam(t); });
  else if (d.p) { const p = mates[d.p], t = test(cur), raw = labels(t).map((_, j) => $(`#p-${d.p}-${j}`).value); later(async () => {
    const r = recent(p, t.id), c = compute(t, raw), key = 'r' + p.code; delete draft[key];
    if (c.empty) { if (r) await delResult(p, r); note = `${nomOuNum(p)} : résultat effacé.`; }
    else if (c.err) { draft[key] = raw; note = `${nomOuNum(p)} : ${c.err[0].toLowerCase()}${c.err.slice(1)}`; }
    else { await addResult(p, t, c.v, r ? r.ok : true, 'team', c.tries, r); if (r) await delResult(p, r); note = `${nomOuNum(p)} : ${fmt(c.v, t)} ${unit(t, c.v)}, enregistré.`; } }); }
  else if (d.tnom) renomme(d.tnom, x.value).catch(e => say(errTxt(e)));
  else if (d.k) later(async () => { const p = mates[d.k], t = test(cur), r = last(p, t.id); await addResult(p, t, r.v, x.checked, 'team', r.tries, r); await delResult(p, r); });
});

const view = () => APP !== 'demo' ? APP : ['individuel', 'team', 'prof'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'individuel';
function draw() {
  if (verrou()) { ess = null; lire = null; alerte = null; }
  const ae = document.activeElement, f = ae?.id, car = /^(tn-|n-team$|vnom$)/.test(f) ? ae.selectionStart : null; if (run && (view() === 'prof' || !runner())) run = null;
  if (lire && (view() === 'prof' || (view() === 'team') !== !!lire.eq)) lire = null;
  if (son && view() !== 'prof') sonStop(); if (alerte && (view() === 'prof' || !(view() === 'team' ? mates : [me]).includes(alerte.p))) alerte = null;
  if (ess && (view() === 'prof' || !jumper())) ess = null;
  if (qz && (view() === 'prof' || (!evZ(qz.id) || qz.corr ? enTeam() || !me?.ev?.[qz.id] || evZ(qz.id)?.s !== 2 : qz.who ? !(enTeam() ? mates : [me]).some(p => p?.code === qz.who) : !enTeam()))) qz = null;
  if (view() === 'individuel' && ((run && !verrou()) || ess)) fi = false;   // au retour du test : les tuiles, avec le message
  document.body.classList.toggle('fige', fi && view() === 'individuel' && itab === 'tests'); document.body.classList.toggle('running', !!((run && !verrou()) || son || ess || lire || qz)); $('#app').innerHTML = (son ? sonView() : run && !verrou() ? liveView() : ess ? essView() : lire ? lireView() : qz ? evView() : accueil() + V[view()]()) + (aide && view() !== 'prof' ? help(run && !verrou() ? test('nav') : test(cur)) : '') + (alerte ? alerteView() : ''); presIns(); profAlerte(); qHauts();
  document.querySelectorAll('header nav a').forEach(a => a.hash.slice(1) === view() ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (f) { const e = document.getElementById(f); e?.focus({ preventScroll: true }); if (car != null) e?.setSelectionRange?.(car, car); }
  if (aVider || aRelire) setTimeout(applique);
}
const K = { c: 'cp-code', t: 'cp-team' };
// Le code reste dans l'adresse : sur Safari, l'appli ajoutée au Dock ou à l'écran d'accueil rouvre cette adresse.
function keep(k, c) { ls.set(K[k], c); if (k === 't' && team) ls.set('cp-raz', `${c}:${team.raz || 0}`); history.replaceState(null, '', k === 't' && team?.cons ? `#e=${team.cons}&t=${c}` : `#${k}=${c}`); }
async function openFromLink() {
  // iPad ouvert avec le QR vierge : reprend la Team constituée dessus tant que l'enseignant ne l'a pas libérée, sinon choix du groupe
  const e = APP === 'team' && (location.hash.match(/^#e=([A-Za-z0-9]{8,40})/) || [])[1];
  if (e) {
    for (const k of new Set([ls.get('cp-team'), (location.hash.match(/&t=([A-Za-z0-9]{8,40})$/) || [])[1]])) if (k) { await loadTeam(k); if (team?.cons === e) { keep('t', k); return; } team = null; mates = []; tstats = null; }
    await loadVierge(e); if (!vi) note = 'Ce QR code ne fonctionne plus. Demandez-en un nouveau.'; return;
  }
  const k = APP === 'team' ? 't' : 'c', c = (location.hash.match(/^#[ct]=([A-Za-z0-9]{8,40})$/) || [])[1] || ls.get(K[k]) || (db.demo ? (k === 't' ? DEMO.team : DEMO.me) : '');
  if (!c || (!db.demo && c.startsWith('Demo'))) return;   // code gardé d'une démonstration ouverte ici auparavant
  const [rk, rz] = ls.get('cp-raz').split(':'), garde = k === 't' && !ls.get(K.t) && installed;
  await go(k, c);
  // Team du prof remise en mode vierge : iPad éteint à ce moment-là, ou icône de l'écran d'accueil qui rouvre toujours la même Team
  if (k === 't' && team?.raz && team.vers && rk === c) {
    if (+rz !== team.raz) { const { raz, vers } = team; ls.set('cp-raz', `${c}:${raz}`); await vider(vers); if (vi) return; await go(k, c); }
    else if (garde && (await db.get('constitution/' + team.vers))?.open) { await vider(team.vers); return; }
  }
  if (k === 't' && !team && ls.get('cp-vierge')) { await loadVierge(ls.get('cp-vierge')); if (vi) return; }
  if (k === 'c' ? me : team) keep(k, c); else note = 'Ce QR code ne fonctionne plus. Demandez-en un nouveau.';
}
addEventListener('hashchange', () => act(async () => { clear(); fi = false; if (APP === 'demo') await demoLoad(); else if (APP !== 'prof') await openFromLink(); }));
async function demoLoad() { if (view() === 'prof') await loadProf(); else { if (me) await loadMe(me.code); if (!me) await loadMe(DEMO.me); if (vi && !team) await loadVierge(vi.k); else if (team) { const { key, cons, raz } = team; await loadTeam(key); if (!team) await (cons ? vider(cons) : loadTeam(DEMO.team)); else if (team.raz !== raz) await vider(team.vers); } else await loadTeam(DEMO.team); } }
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
  try { const k = JSON.parse(ls.get('cp-run') || 'null'); if (k?.t0 && Date.now() - k.t0 < 36e5) { run = k; if (view() === 'prof' || !runner()) run = null; else runClock(); } } catch (e) { run = null; }
  if (saved?.draft) { draft = saved.draft; cur = saved.cur || cur; P.tab = saved.tab || P.tab; itab = saved.itab || itab; }
  draw();
}
if (APP !== 'demo') {
  if ('serviceWorker' in navigator && /^https:|^http:\/\/(localhost|127)/.test(location.href)) navigator.serviceWorker.register('sw.js', { scope: location.pathname }).catch(e => console.warn('Mode hors ligne indisponible', e));
}
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ draft, cur, tab: P.tab, itab }));
hot?.ready ? hot.ready(start) : start(hot?.data);
})();
