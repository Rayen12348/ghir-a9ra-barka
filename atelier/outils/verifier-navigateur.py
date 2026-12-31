#!/usr/bin/env python3
# Checks the exercises that need a real browser (React Native): python3 atelier/outils/verifier-navigateur.py <slug> <engine> [id…]
# The solution must pass, the broken or incomplete program must fail, and every accepted blank must really be accepted.
# The dev server has to be running. Several pages share the exercises, so it stays short.
import sys, asyncio, json, os
from playwright.async_api import async_playwright
slug, moteur, *ids = sys.argv[1:]
BASE = os.environ.get('BASE', 'http://localhost:5173/')
PAGES = int(os.environ.get('PAGES', '5'))
JS = '''async ([slug, moteur, ids]) => {
  const M = await (await fetch(`data/atelier/${slug}.json`)).json();
  const E = await import(`/js/atelier/engines/${moteur}.js`);
  const run = E.verifierRn;
  const out = [];
  const text = (r) => [r.titre, String(r.message || '').replace(/<[^>]+>/g, ''), ...(r.tests || []).filter((t) => !t.ok).map((t) => `${t.n} : ${t.d}`)].filter(Boolean).join(' | ').slice(0, 420);
  for (const id of ids) {
    const x = M.code.find((y) => y.id === id); const t0 = performance.now();
    const files = (k) => Object.fromEntries(x.fichiers.map((f) => [f.nom, f.donne ? f.sol : k(f)]));
    const sol = files((f) => f.sol);
    try {
      const ok = await run(x, sol);
      if (!ok.ok) out.push(`${id} : la solution échoue. ${text(ok)}`);
      if (ok.warn?.length) out.push(`(${id} : ${ok.warn.join(' ')})`);
      const st = await run(x, files((f) => (x.bug ? f.base : f.completer)));
      if (st.ok && x.fichiers.some((f) => !f.donne && (x.bug ? f.base : f.completer).trim() !== f.sol.trim())) out.push(`${id} : ${x.bug ? 'le programme cassé' : 'le programme à compléter'} passe déjà`);
      if (x.bug) out.push(`(${id}, cassé : ${text(st)})`);
      if (!x.bug) for (const f of x.fichiers.filter((y) => y.trous)) for (const [i, t] of f.trous.trous.entries()) for (const alt of t.slice(1)) {
        const src = f.trous.texte.replace(/\\uE000(\\d+)\\uE001/g, (_, j) => (+j === i ? alt : f.trous.trous[j][0]));
        const r = await run(x, { ...sol, [f.nom]: src });
        if (!r.ok) out.push(`${id} : la réponse « ${alt} » est refusée. ${text(r)}`);
      }
    } catch (e) { out.push(`${id} : ${e.stack}`); }
    out.push(`  ${id} ${Math.round(performance.now() - t0)} ms`);
  }
  E.default.fermer?.();
  return out;
}'''
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/chromium')
        async def page():
            pg = await b.new_page()
            await pg.route('**/*', lambda r: r.abort() if 'workers.dev' in r.request.url or 'youtube' in r.request.url else r.continue_())
            await pg.goto(BASE); await pg.wait_for_selector('#view > *'); return pg
        first = await page()
        L = ids or await first.evaluate("async ([s,m]) => (await (await fetch(`data/atelier/${s}.json`)).json()).code.filter((x) => x.moteur === m).map((x) => x.id)", [slug, moteur])
        n = min(PAGES, len(L)); P = [first] + list(await asyncio.gather(*[page() for _ in range(n - 1)]))
        R = await asyncio.gather(*[pg.evaluate(JS, [slug, moteur, L[i::n]]) for i, pg in enumerate(P)])
        A = [x for r in R for x in r]
        print('\n'.join(x for x in A if not x.startswith('  ')))
        bad = [x for x in A if not x.startswith((' ', '('))]
        print(f"{'✗' if bad else '✓'} {slug} : {len(L)} exercices, {len(bad)} problème(s). Les plus longs :", ', '.join(sorted((x.strip() for x in A if x.startswith('  ')), key=lambda t: -int(t.split()[-2]))[:4]))
        await b.close()
asyncio.run(main())
