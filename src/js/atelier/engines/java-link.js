// The Java server of ~/Projects/dar_atelier, reached through the local dev server. Never on the published site.
const LOCAL = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
let last = { t: 0, on: false };
export async function javaOn() {
  if (!LOCAL) return false;
  if (Date.now() - last.t < 8000) return last.on;
  const on = await fetch('/__java/icone.svg', { headers: { 'x-dar': '1' }, cache: 'no-store', signal: AbortSignal.timeout(1500) }).then((r) => r.ok && /svg/.test(r.headers.get('content-type') || ''), () => false);
  last = { t: Date.now(), on };
  return on;
}
export const javaKnown = () => last.on;
const call = (path, body, signal) => fetch(`/__java${path}`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-dar': '1' }, body: JSON.stringify(body), signal });
export async function javaPost(path, body) {
  const r = await call(path, body);
  if (!r.ok) throw new Error('Le serveur Java n’a pas répondu.');
  return r.json();
}
// One JSON object per line; resolves with the last one ("bilan").
export function javaStream(path, body, on = () => {}) {
  const stop = new AbortController();
  const done = (async () => {
    const r = await call(path, body, stop.signal);
    if (!r.ok || !r.body) throw new Error('Le serveur Java n’a pas répondu.');
    const reader = r.body.pipeThrough(new TextDecoderStream()).getReader();
    let rest = '';
    let end = null;
    for (;;) {
      const { value, done: over } = await reader.read();
      if (over) break;
      const L = (rest + value).split('\n');
      rest = L.pop();
      for (const l of L) if (l.trim()) { const o = JSON.parse(l); if (o.e === 'bilan') end = o; if (o.e === 'panne') throw new Error(o.message); on(o); }
    }
    return end;
  })();
  return { done, stop: () => stop.abort() };
}
