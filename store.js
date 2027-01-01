// Accès aux données : une même interface pour la démonstration (navigateur) et la base commune (Firestore).
// Un document est désigné par son chemin, par exemple « profiles/CODE/results/ID ».
window.CPStore = (() => {
  const KEY = 'cp-staps-demo-3';
  function local(seed, upgrade) {
    let m = null;
    try { m = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (e) {} };
    if (!m) {
      m = seed();
      // Protocoles déjà rédigés dans la version précédente de la démonstration
      try { const o = JSON.parse(localStorage.getItem('cp-staps-demo-2')) || {}; for (const [a, b] of Object.entries({ end: 'nav', fmi: 'saut', equ: 'fla', sou: 'sit', vit: 'v30' })) for (const k of ['mat', 'place', 'cons', 'stop', 'src']) if (o['tests/' + a]?.[k]) m['tests/' + b][k] = o['tests/' + a][k]; } catch (e) {}
      save();
    }
    if (upgrade) { upgrade(m); save(); }
    addEventListener('storage', e => { if (e.key === KEY && e.newValue) m = JSON.parse(e.newValue); });
    const copy = x => JSON.parse(JSON.stringify(x));
    const pick = f => Object.entries(m).filter(([p]) => f(p.split('/'))).map(([p, d]) => ({ ...copy(d), id: p.split('/').pop(), path: p }));
    return {
      demo: true, teacher: true,
      async get(p) { return m[p] ? { ...copy(m[p]), id: p.split('/').pop() } : null; },
      async list(c) { const n = c.split('/').length + 1; return pick(s => s.length === n && s.slice(0, -1).join('/') === c); },
      async all(name) { return pick(s => s[s.length - 2] === name); },
      watch(name, f) { const h = e => { if (e.key === KEY && e.newValue) f(pick(s => s[s.length - 2] === name)); }; addEventListener('storage', h); return () => removeEventListener('storage', h); },
      async set(p, d) { m[p] = copy(d); save(); },
      async patch(p, d) { m[p] = { ...m[p], ...copy(d) }; save(); },
      async pose(p, d) { m[p] = { ...m[p], ...copy(d) }; save(); },
      watchDoc(p, f) { const h = e => { if (e.key === KEY && e.newValue && m[p]) f(copy(m[p])); }; addEventListener('storage', h); return () => removeEventListener('storage', h); },
      async del(p) { delete m[p]; save(); },
      async flush() {},
      // ops = [chemin, données ou null pour effacer, 1 si le document ne doit pas déjà exister] : tout passe, ou rien
      async tx(ops) { if (ops.some(([p, , neuf]) => neuf && m[p])) throw { code: 'permission-denied' }; for (const [p, d] of ops) if (d) m[p] = copy(d); else delete m[p]; save(); },
      async net(p) { return this.get(p); },
      suivreDoc(p, f) { const h = e => { if (e.key === KEY && e.newValue) f(m[p] ? copy(m[p]) : null); }; addEventListener('storage', h); return () => removeEventListener('storage', h); },
      suivreCol(c, f) { const n = c.split('/').length + 1, h = e => { if (e.key === KEY && e.newValue) f(pick(s => s.length === n && s.slice(0, -1).join('/') === c)); }; addEventListener('storage', h); return () => removeEventListener('storage', h); },
      reset() { m = seed(); if (upgrade) upgrade(m); save(); }
    };
  }
  async function cloud(cfg, onError) {
    firebase.initializeApp(cfg);
    const db = firebase.firestore();
    if (cfg.emulator) { db.useEmulator('127.0.0.1', cfg.emulator); if (firebase.auth) firebase.auth().useEmulator('http://127.0.0.1:9099'); }   // essais en local
    try { await db.enablePersistence({ synchronizeTabs: true }); } catch (e) { console.warn('Mode hors ligne indisponible', e); }
    const doc = d => ({ ...d.data(), id: d.id, path: d.ref.path });
    // Hors ligne, Firestore garde l'écriture et l'envoie au retour du réseau : on n'attend donc pas sa confirmation.
    const send = p => { p.catch(e => onError(e)); };
    const s = {
      demo: false, teacher: false,
      async get(p) { const d = await db.doc(p).get(); return d.exists ? doc(d) : null; },
      async list(c) { return (await db.collection(c).get()).docs.map(doc); },
      async all(name) { return (await db.collectionGroup(name).get()).docs.map(doc); },
      watch(name, f, ko) { return db.collectionGroup(name).onSnapshot(q => f(q.docs.map(doc)), e => { console.warn('Suivi en direct interrompu', e); ko(); }); },
      async set(p, d) { send(db.doc(p).set(d)); },
      async patch(p, d) { send(db.doc(p).update(d)); },
      // Remplace seulement les champs donnés ; crée le document s'il n'existe pas
      async pose(p, d) { send(db.doc(p).set(d, { mergeFields: Object.keys(d) })); },
      watchDoc(p, f) { return db.doc(p).onSnapshot(q => { if (q.exists) f(doc(q)); }, e => console.warn('Suivi de la séance interrompu', e)); },
      async del(p) { send(db.doc(p).delete()); },
      // Écritures groupées, avec le réseau seulement : tout passe, ou rien. « $now » = heure du serveur
      async tx(ops) {
        if (navigator.onLine === false) throw { code: 'unavailable' };
        const v = d => Object.fromEntries(Object.entries(d).map(([k, x]) => [k, x === '$now' ? firebase.firestore.FieldValue.serverTimestamp() : x]));
        await db.runTransaction(async t => { for (const [p, d] of ops) if (d) t.set(db.doc(p), v(d)); else t.delete(db.doc(p)); });
      },
      async net(p) { const d = await db.doc(p).get({ source: 'server' }); return d.exists ? doc(d) : null; },
      // null = effacé d'après le serveur ; une absence lue hors ligne est ignorée
      suivreDoc(p, f) { return db.doc(p).onSnapshot(q => { if (q.exists) f(doc(q)); else if (!q.metadata.fromCache) f(null); }, e => console.warn('Suivi interrompu', e)); },
      suivreCol(c, f) { return db.collection(c).onSnapshot(q => f(q.docs.map(doc)), e => console.warn('Suivi interrompu', e)); },
      // Attend l'envoi des écritures en attente, une minute au plus (hors ligne, elles partent au retour du réseau)
      async flush() { await Promise.race([db.waitForPendingWrites(), new Promise(f => setTimeout(f, 6e4))]); },
      async login(mail, pw) { await firebase.auth().signInWithEmailAndPassword(mail, pw); return s.check(); },
      async logout() { await firebase.auth().signOut(); s.teacher = false; },
      async check() {
        if (!firebase.auth) return false;
        const u = await new Promise(r => { const off = firebase.auth().onAuthStateChanged(x => { off(); r(x); }); });
        s.uid = u ? u.uid : '';
        s.teacher = !!u && !!(await s.get('teachers/' + u.uid).catch(() => null));
        return s.teacher;
      }
    };
    return s;
  }
  return { local, cloud };
})();
