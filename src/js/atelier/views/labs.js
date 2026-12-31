// The laboratories: something to handle, specific to each matière.
import { h, record, loadKatex } from '../core.js';

const LABS = {
  'big-data/mongo': () => import('../labs/mongo.js'),
  'big-data/mapreduce': () => import('../labs/mapreduce.js'),
  'big-data/hdfs': () => import('../labs/hdfs.js'),
  'machine-learning/knn': () => import('../labs/ml-knn.js'),
  'machine-learning/svm': () => import('../labs/ml-svm.js'),
  'machine-learning/arbre': () => import('../labs/ml-tree.js'),
  'machine-learning/image': () => import('../labs/ml-image.js'),
  'machine-learning/mesures': () => import('../labs/ml-scores.js'),
  'analyse-de-donnees-avec-r/stat': () => import('../labs/ad-stat.js'),
  'analyse-de-donnees-avec-r/nuage': () => import('../labs/ad-cloud.js'),
  'analyse-de-donnees-avec-r/acp': () => import('../labs/ad-pca.js'),
  'securite-informatique/classiques': () => import('../labs/sec-classic.js'),
  'securite-informatique/modes': () => import('../labs/sec-modes.js'),
  'securite-informatique/aes': () => import('../labs/sec-aes.js'),
  'securite-informatique/rsa': () => import('../labs/sec-rsa.js'),
  'iot/mqtt': () => import('../labs/iot-mqtt.js'),
  'iot/capteur': () => import('../labs/iot-sensor.js'),
  'iot/reseaux': () => import('../labs/iot-networks.js'),
  'soa-et-services-web/xml': () => import('../labs/soa-xml.js'),
  'soa-et-services-web/spring': () => import('../labs/soa-spring.js'),
  'soa-et-services-web/jpa': () => import('../labs/soa-jpa.js'),
  'virtualisation-et-cloud/migration': () => import('../labs/cloud-migration.js'),
  'virtualisation-et-cloud/consolidation': () => import('../labs/cloud-placement.js'),
  'virtualisation-et-cloud/services': () => import('../labs/cloud-models.js'),
  'developpement-mobile/atelier-rn': () => import('../labs/mobile-app.js'),
  'developpement-mobile/flexbox': () => import('../labs/mobile-flex.js'),
  'entreprenariat/bmc': () => import('../labs/ent-bmc.js'),
  'entreprenariat/cas': () => import('../labs/ent-cases.js'),
  'environnement-professionnel/relecture': () => import('../labs/pro-review.js'),
  'environnement-professionnel/entretien': () => import('../labs/pro-interview.js'),
  'applications-reparties/java': () => import('../labs/dar-lab.js'),
};
const key = (m, id) => `${m.id}/${id}`;
export function labList(m) {
  return {
    title: 'Laboratoire',
    el: h('div.at-page', h('header.at-title', h('h1', 'Laboratoire'), h('p', 'Pas de note ici : manipule, casse, recommence. Chaque laboratoire propose quelques défis pour vérifier que tu as compris.')),
      h('ul.at-lines.labs', m.labos.map((l) => { const d = record(m.id).labos[l.id]?.defis; return h('li', h('div', h('a.t', { href: `#/atelier/${m.id}/labo/${l.id}` }, l.nom), h('p.at-soft', l.desc)), d ? h('span.at-state.ok', `${Object.keys(d).length} défi(s) réussi(s)`) : h('span.at-state', 'ouvrir')); }))),
  };
}
export async function lab(m, id) {
  const l = m.labos.find((x) => x.id === id);
  if (!l || !LABS[key(m, id)]) return { el: h('div.at-page', h('h1', 'Ce laboratoire n’existe pas')) };
  const [mod] = await Promise.all([LABS[key(m, id)](), loadKatex()]);
  const tabs = m.labos.length > 1 ? h('div.at-seg.at-labs', { role: 'group', 'aria-label': 'Laboratoires' }, m.labos.map((x) => h('a', { href: `#/atelier/${m.id}/labo/${x.id}`, 'aria-current': x.id === id ? 'page' : null }, x.nom))) : null;
  const out = await mod.default({ m, lab: l, tabs });
  return { title: l.nom, ...out };
}
