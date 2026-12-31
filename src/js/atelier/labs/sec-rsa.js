// RSA with small numbers: make the keys, encrypt, sign, then put a pirate in the middle.
import { page, panel, two, button, choice, tick, challenges, table, h, fill, inline } from './kit.js';
import { gcd, inverse, pow, prime, digest } from './sec-core.js';

const PR = Array.from({ length: 60 }, (_, i) => i + 3).filter(prime);
const Md = (t) => h('p', { html: inline(t) });
export default async ({ m, lab, tabs }) => {
  let p = 17; let q = 11; let e = 7; let M = 88;
  const zone = h('div');
  const defis = challenges(m, lab, [
    { id: 'examen', t: 'Retrouve la clé de l’examen : p = 17, q = 11, e = 7. Que vaut **d** ?', ok: (z) => z.typed === 23 && z.n === 187 && z.e === 7 },
    { id: 'signe', t: 'Signe un document, puis change **une lettre** : la vérification échoue.', ok: (z) => z.forged },
    { id: 'mitm', t: 'Le pirate lit le message d’Alice **sans que personne ne le voie**.', ok: (z) => z.read && !z.alarm },
    { id: 'cert', t: 'Avec un certificat **vérifié**, Alice découvre le pirate.', ok: (z) => z.alarm },
    { id: 'inutile', t: 'Un certificat existe, mais Alice **ne le vérifie pas** : le pirate lit encore.', ok: (z) => z.read && z.cert && !z.checked },
  ]);
  const sel = (label, list, value, change) => h('label', { style: { display: 'inline-flex', gap: '8px', alignItems: 'center' } }, label, h('select', { onchange: (x) => change(+x.target.value) }, list.map((v) => h('option', { value: v, selected: v === value }, v))));
  const steps = (a, x, n) => { const L = []; let b = a % n; for (let k = 1; k <= x; k *= 2) { L.push([k, b]); b = (b * b) % n; } return table(['Exposant', ...L.map((v) => (x & v[0] ? `**${v[0]}**` : String(v[0])))], [[`${a} puissance… mod ${n}`, ...L.map((v) => (x & v[0] ? `**${v[1]}**` : String(v[1])))]]); };
  function keys() {
    const n = p * q; const f = (p - 1) * (q - 1); const good = Array.from({ length: Math.min(60, f - 3) }, (_, i) => i + 2).filter((v) => gcd(v, f) === 1);
    if (!good.includes(e)) e = good[0];
    M = Math.min(M, n - 1);
    const d = inverse(e, f); const out = h('div'); const enc = h('div');
    const mult = Array.from({ length: 12 }, (_, k) => (k + 1) * f + 1);
    const di = h('input', { type: 'text', inputmode: 'numeric', 'aria-label': 'd', style: { width: '90px' } });
    const show = () => fill(out, Md(`$${e} \\times ${d} = ${e * d} = ${(e * d - 1) / f} \\times ${f} + 1$. Clé publique **{${e}, ${n}}**, clé privée **{${d}, ${n}}**.`), d === e ? h('p.at-note', 'Ici d = e : la clé privée est la clé publique. Choisis un autre e.') : null, box);
    const mi = h('input', { type: 'text', inputmode: 'numeric', value: M, 'aria-label': 'M', style: { width: '90px' }, oninput: () => { const v = Math.round(+mi.value); if (v > 0 && v < n) { M = v; code(); } else fill(enc, h('p.at-note', `Il faut 0 < M < n, donc M entre 1 et ${n - 1}.`)); } });
    const code = () => { const C = pow(M, e, n); fill(enc, Md(`Chiffrer : $C = ${M}^{${e}} \\bmod ${n} = ${C}$`), steps(M, e, n), Md(`Déchiffrer : $M = ${C}^{${d}} \\bmod ${n} = ${pow(C, d, n)}$`), steps(C, d, n), h('p.at-soft', 'En gras, les puissances qu’on multiplie : celles dont la somme fait l’exposant.'), C === M ? h('p.at-note', 'Le chiffré est égal au message : cela arrive pour quelques valeurs, avec de si petits nombres.') : null); };
    const box = h('div', h('h3', 'Chiffrer un nombre'), h('label.at-row', { style: { marginTop: 0 } }, 'M =', mi), enc);
    code();
    fill(zone, panel('Fabriquer les clés', h('div.at-toolbar', sel('p', PR, p, (v) => { if (v !== q) p = v; keys(); }), sel('q', PR, q, (v) => { if (v !== p) q = v; keys(); }), sel('e', good, e, (v) => { e = v; keys(); })), Md(`$n = ${p} \\times ${q} = ${n}$ et $\\varphi(n) = ${p - 1} \\times ${q - 1} = ${f}$`), h('p.at-soft', `Les e proposés sont ceux dont le pgcd avec ${f} vaut 1.`), Md(`Cherche **d** : $${e} \\times d = 1 + k \\times ${f}$. Les nombres à essayer : ${mult.slice(0, 7).join(', ')}…`),
      h('form', { onsubmit: (x) => { x.preventDefault(); const v = +di.value; if (v === d) { show(); defis.check({ typed: v, n, e }); } else fill(out, h('p.at-note', `${e} × ${v || '?'} = ${e * v || '?'}, et le reste de la division par ${f} vaut ${(e * v) % f || 0}, pas 1.`)); } }, h('div.at-row', 'd =', di, h('button.at-btn.small.pri', { type: 'submit' }, 'Vérifier'), button('Voir d', () => { di.value = d; show(); }))), out));
  }
  const ID = { alice: { p: 23, q: 31, e: 7 }, bob: { p: 17, q: 41, e: 3 }, pirate: { p: 19, q: 37, e: 5 }, ca: { p: 29, q: 43, e: 5 } };
  for (const k of Object.values(ID)) { k.n = k.p * k.q; k.d = inverse(k.e, (k.p - 1) * (k.q - 1)); }
  function sign() {
    const A = ID.alice; let sent = 'Je dois 100 dinars à Bob.'; let got = sent; const out = h('div');
    const S = () => pow(digest(sent, A.n), A.d, A.n);
    const a = h('textarea.at-write', { rows: 2, 'aria-label': 'Document d’Alice', oninput: () => { sent = a.value; got = sent; b.value = got; draw(); } }); a.value = sent;
    const b = h('textarea.at-write', { rows: 2, 'aria-label': 'Document reçu par Bob', oninput: () => { got = b.value; draw(); } }); b.value = got;
    const one = h('div'); const draw = () => { const hs = digest(sent, A.n); const s = S(); const hr = digest(got, A.n); const o = pow(s, A.e, A.n); fill(one, Md(`Haché : **h(M) = ${hs}**. Signature : $S = ${hs}^{${A.d}} \\bmod ${A.n} = ${s}$, avec **sa clé privée**.`)); fill(out, Md(`1. Haché du document reçu : **${hr}**.`), Md(`2. Signature ouverte avec la clé **publique** d’Alice : $${s}^{${A.e}} \\bmod ${A.n} = ${o}$.`), h('div.at-win' + (hr === o ? '' : '.ko'), h('strong', hr === o ? 'Égaux : le document est intact et il vient d’Alice.' : 'Différents : le document a été modifié.'), hr === o && got !== sent ? ' Collision ! Avec un haché aussi petit, deux textes peuvent tomber sur le même nombre. SHA-256 rend cela impossible en pratique.' : '')); defis.check({ forged: got !== sent && hr !== o }); };
    draw();
    fill(zone, panel('Alice signe', a, one), panel('Bob vérifie ce qu’il a reçu', h('p.at-soft', 'Joue l’intrus : change une lettre dans le document, sans toucher à la signature.'), b, out), h('p.at-soft', 'Le haché est un petit jouet, pour que les nombres restent lisibles. Clé d’Alice : {7, 713}.'));
  }
  function pirate() {
    let mitm = false; let cert = false; let check = false; let msg = 42; const out = h('div');
    const { bob: B, pirate: X, ca: A } = ID;
    const draw = () => {
      const name = 'Bob'; const L = []; const say = (who, t, bad) => L.push(h('li', { style: { borderLeft: `3px solid ${bad ? 'var(--red)' : who === 'Alice' ? 'var(--blue)' : who === 'Bob' ? 'var(--green)' : 'var(--yellow)'}`, padding: '7px 14px', margin: '8px 0', background: 'var(--fill)', borderRadius: '0 10px 10px 0' } }, h('b', `${who} : `), h('span', { html: inline(t) })));
      const real = digest(`${name}|${B.e}|${B.n}`, A.n); const sigCA = pow(real, A.d, A.n);
      say('Bob', `envoie sa clé publique {${B.e}, ${B.n}}${cert ? `, dans un **certificat** signé par le CA : signature ${sigCA}` : ''}.`);
      const K = mitm ? X : B;
      if (mitm) say('Pirate', `intercepte, garde la clé de Bob, et envoie à Alice **sa** clé {${X.e}, ${X.n}}${cert ? ', en laissant le nom « Bob » et la signature du CA' : ''}.`, true);
      let alarm = false;
      if (cert && check) { const seen = digest(`${name}|${K.e}|${K.n}`, A.n); const open = pow(sigCA, A.e, A.n); alarm = seen !== open; say('Alice', `vérifie : haché du certificat reçu **${seen}**, signature ouverte avec la clé publique du CA : $${sigCA}^{${A.e}} \\bmod ${A.n} = ${open}$. ${alarm ? '**Différents : elle arrête tout.**' : '**Égaux : cette clé est bien à Bob.**'}`, alarm); } else if (cert) say('Alice', 'reçoit un certificat, et ne le vérifie pas.');
      let read = false;
      if (!alarm) {
        const C = pow(msg, K.e, K.n);
        say('Alice', `chiffre ${msg} avec la clé qu’elle croit être celle de Bob : $${msg}^{${K.e}} \\bmod ${K.n} = ${C}$.`);
        if (mitm) { read = true; const o = pow(C, X.d, X.n); const C2 = pow(o, B.e, B.n); say('Pirate', `déchiffre avec sa clé privée : $${C}^{${X.d}} \\bmod ${X.n} = ${o}$. **Il a lu le message.** Puis il rechiffre pour Bob : $${o}^{${B.e}} \\bmod ${B.n} = ${C2}$.`, true); say('Bob', `déchiffre et lit ${pow(C2, B.d, B.n)}. Tout lui semble normal.`); } else say('Bob', `déchiffre avec sa clé privée : $${C}^{${B.d}} \\bmod ${B.n} = ${pow(C, B.d, B.n)}$.`);
      }
      fill(out, h('ol', { style: { listStyle: 'none', padding: 0 } }, L), h('div.at-win' + (read || alarm ? '.ko' : ''), h('strong', alarm ? 'Le pirate est découvert avant le moindre message.' : read ? 'Le pirate a tout lu, et personne ne l’a vu.' : 'Le message est arrivé, sans intrus.'), alarm ? ' Il ne peut pas fabriquer la signature du CA : il lui faudrait la clé privée du CA.' : read && !cert ? ' Alice n’avait aucun moyen de savoir à qui était la clé.' : ''));
      defis.check({ read, alarm, cert, checked: check });
    };
    const c1 = tick('Un pirate est au milieu', mitm, (v) => { mitm = v; draw(); }); const c2 = tick('Bob a un certificat', cert, (v) => { cert = v; draw(); }); const c3 = tick('Alice vérifie le certificat', check, (v) => { check = v; draw(); });
    draw();
    fill(zone, panel('Alice veut écrire à Bob', c1.el, c2.el, c3.el, out));
  }
  const what = choice([['cles', 'Clés et chiffrement'], ['signature', 'Signature'], ['pirate', 'Le pirate au milieu']], 'cles', (k) => ({ cles: keys, signature: sign, pirate })[k]());
  keys();
  return { el: page({ lab, tabs }, what.el, two(zone, defis.el)) };
};
