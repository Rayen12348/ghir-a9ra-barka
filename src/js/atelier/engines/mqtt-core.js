// A small MQTT broker: topics, jokers, retain, QoS, ACL. Shared by the IoT exercises, programs and laboratory.
export function validTopic(t) {
  if (!t) return 'Un topic ne peut pas être vide.';
  if (/[+#]/.test(t)) return 'Les jokers + et # servent à s’abonner, jamais à publier.';
  return null;
}
export function validFilter(f) {
  if (!f) return 'Un abonnement ne peut pas être vide.';
  const L = f.split('/');
  for (let i = 0; i < L.length; i += 1) {
    if (L[i].includes('#') && (L[i] !== '#' || i !== L.length - 1)) return L[i] !== '#' ? '# doit occuper un niveau entier.' : '# se place toujours à la fin.';
    if (L[i].includes('+') && L[i] !== '+') return '+ doit occuper un niveau entier.';
  }
  return null;
}
export function matches(filter, topic) {
  const F = filter.split('/'); const T = topic.split('/');
  if (topic[0] === '$' && filter[0] !== '$') return false;
  for (let i = 0; i < F.length; i += 1) {
    if (F[i] === '#') return T.length >= i;
    if (i >= T.length || (F[i] !== '+' && F[i] !== T[i])) return false;
  }
  return F.length === T.length;
}
// The Mosquitto file: "user X", then "topic [read|write|readwrite] filter"
export function readAcl(src) {
  const rules = []; const errors = []; let user = null;
  src.split('\n').forEach((l, i) => {
    const t = l.replace(/#(?![/\s]*$).*$/, (m, o) => (/(^|\s)$/.test(l.slice(0, o)) ? '' : m)).trim();
    if (!t || t.startsWith('#')) return;
    const w = t.split(/\s+/);
    if (w[0] === 'user') { user = w.slice(1).join(' '); if (!user) errors.push({ line: i + 1, text: 'Il manque le nom de l’utilisateur.' }); return; }
    if (w[0] !== 'topic') { errors.push({ line: i + 1, text: `« ${w[0]} » n’est pas connu : une ligne commence par user ou topic.` }); return; }
    const has = ['read', 'write', 'readwrite', 'deny'].includes(w[1]);
    const filter = has ? w[2] : w[1];
    if (!has && w.length > 2) { errors.push({ line: i + 1, text: `« ${w[1]} » n’est pas un droit : read, write ou readwrite.` }); return; }
    const e = validFilter(filter);
    if (e) errors.push({ line: i + 1, text: e }); else rules.push({ user, right: has ? w[1] : 'readwrite', filter, line: i + 1 });
  });
  return { rules, errors };
}
export const allowed = (rules, user, action, topic) => {
  const R = rules.filter((r) => (r.user === user || r.user === null) && matches(r.filter, topic));
  return !R.some((r) => r.right === 'deny') && R.some((r) => r.right === 'readwrite' || r.right === action);
};

export function broker({ acl = null, now = null } = {}) {
  const clients = new Map(); const kept = new Map(); const log = []; let packets = 0;
  const say = (x) => { if (now) x.at = now(); log.push(x); return x; };
  const send = (c, m, retained = false) => {
    const S = c.subs.filter((s) => matches(s.filter, m.topic));
    if (!S.length) return;
    const qos = Math.min(m.qos, Math.max(...S.map((s) => s.qos)));
    packets += [1, 2, 4][qos];
    const x = { ...m, sent: m.qos, qos, retained };
    if (!c.on) { if (qos > 0 && c.persistent) c.queue.push(x); else say({ t: 'lost', to: c.id, topic: m.topic }); return; }
    c.inbox.push(x); say({ t: 'deliver', to: c.id, topic: m.topic, payload: m.payload, qos, retained }); c.message?.(x);
  };
  return {
    clients, kept, log, get packets() { return packets; }, set acl(v) { acl = v; }, get acl() { return acl; },
    connect(id, o = {}) { const c = clients.get(id) || { id, subs: [], inbox: [], queue: [], persistent: !!o.persistent }; Object.assign(c, { on: true, message: o.message ?? c.message }); clients.set(id, c); say({ t: 'connect', from: id }); const q = c.queue; c.queue = []; q.forEach((m) => { c.inbox.push(m); say({ t: 'deliver', to: id, topic: m.topic, payload: m.payload, qos: m.qos }); c.message?.(m); }); return c; },
    disconnect(id) { const c = clients.get(id); if (c) c.on = false; say({ t: 'disconnect', from: id }); },
    subscribe(id, filter, qos = 0) {
      const e = validFilter(filter); if (e) return { error: e };
      const c = clients.get(id); if (!c?.on) return { error: 'Client non connecté.' };
      if (acl && !acl.some((r) => (r.user === id || r.user === null) && r.right !== 'write')) { say({ t: 'refused', from: id, topic: filter }); return { error: 'Refusé par l’ACL.' }; }
      c.subs = c.subs.filter((s) => s.filter !== filter); c.subs.push({ filter, qos }); say({ t: 'subscribe', from: id, topic: filter, qos });
      for (const [topic, m] of kept) if (matches(filter, topic) && (!acl || allowed(acl, id, 'read', topic))) { const all = c.subs; c.subs = [{ filter, qos }]; send(c, { ...m, topic }, true); c.subs = all; }
      return { ok: true };
    },
    unsubscribe(id, filter) { const c = clients.get(id); if (c) c.subs = c.subs.filter((s) => s.filter !== filter); say({ t: 'unsubscribe', from: id, topic: filter }); },
    publish(id, topic, payload, { qos = 0, retain = false } = {}) {
      const e = validTopic(topic); if (e) return { error: e };
      if (acl && !allowed(acl, id, 'write', topic)) { say({ t: 'refused', from: id, topic }); return { error: 'Refusé par l’ACL.' }; }
      packets += [1, 2, 4][qos];
      say({ t: 'publish', from: id, topic, payload, qos, retain });
      const m = { topic, payload, qos, retain, from: id };
      if (retain) { if (payload === '') kept.delete(topic); else kept.set(topic, m); }
      for (const c of clients.values()) if (!acl || allowed(acl, c.id, 'read', topic)) send(c, m);
      return { ok: true };
    },
  };
}
