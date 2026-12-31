// The course's virtual device, rebuilt step by step, then edge logic, access lists and IoT Core rules.
const P = (id, chap, s, titre, resume, enonce, src, tests, x = {}) => ({ id, chap, section: `${chap}-${s}`, titre, resume, enonce, moteur: 'iot', mode: 'python', lang: 'python', tests, fichiers: [...(x.avec ? [{ nom: x.avec[0], src: x.avec[1], donne: true }] : []), { nom: x.nom || 'programme.py', src, corrige: x.corrige }], ...x, avec: undefined, corrige: undefined, nom: undefined });
const T = 'factory/production-line-2/machine/MCH-007';
const capteurs = `
import random

class VirtualSensors:
    def read_all(self):
        return {
            "temperature": round(random.uniform(70.0, 85.0), 2),
            "vibration": round(random.uniform(1.5, 3.5), 2),
            "pressure": round(random.uniform(5.0, 7.0), 2),
            "energy": round(random.uniform(1.0, 2.0), 2),
        }
`;
const comp = '\n\n> [!plus] Complément\n> Ce programme n’est pas dans le cours : il met en code une idée du cours.';

export default [
// ── Le dispositif virtuel du cours ──
P('config', 'virtuel', 4, 'L’identité du dispositif', 'La première brique du cours : DeviceConfig.', 'Écris la classe `DeviceConfig` de la machine **MCH-007**, une `Bottle Filling Machine` de la `Production Line 2`. Elle mesure toutes les **5** secondes, son état est `RUNNING`, et `created_at` prend l’heure de **création de l’objet**.', `
import time
from dataclasses import dataclass, field

#§ la classe DeviceConfig, avec ses six champs
@⟦dataclass⟧
class DeviceConfig:
    device_id: ⟦str⟧ = "MCH-007"
    device_type: str = "Bottle Filling Machine"
    location: str = "Production Line 2"
    sampling_interval: ⟦int⟧ = ⟦5⟧
    status: str = "RUNNING"
    created_at: float = field(⟦default_factory⟧=time.time)
#§

config = DeviceConfig()
print(config)
`, [
  { n: 'L’identifiant est MCH-007', py: 'config.device_id', v: "'MCH-007'" },
  { n: 'Une mesure toutes les 5 secondes', py: 'config.sampling_interval', v: '5' },
  { n: 'Le type, le lieu et l’état', py: '(config.device_type, config.location, config.status)', v: "('Bottle Filling Machine', 'Production Line 2', 'RUNNING')" },
  { n: 'On peut créer une autre machine', py: 'DeviceConfig(device_id="MCH-008").device_id', v: "'MCH-008'" },
  { n: 'Chaque machine a sa propre heure de création', py: '(lambda a: (time.sleep(3), DeviceConfig().created_at - a.created_at > 2)[1])(DeviceConfig())', d: 'Avec created_at = time.time(), l’heure est calculée une seule fois, à la lecture de la classe.' },
], { nom: 'config.py', indices: ['`@dataclass` écrit le constructeur à ta place.', 'Chaque champ s’écrit `nom: type = valeur`.', 'Pour l’heure : `field(default_factory=time.time)`, **sans parenthèses** après `time.time`.'], lecon: 'Un dispositif sans identité unique est inutilisable parmi des milliers : `device_id` est la première chose à définir.' }),
P('capteurs', 'virtuel', 4, 'Les capteurs virtuels', 'Des valeurs au hasard, mais réalistes.', 'Écris la classe `VirtualSensors` : une méthode par grandeur, puis `read_all` qui renvoie le dictionnaire complet.\n\n| Grandeur | Plage |\n|---|---|\n| `temperature` | 70 à 85 °C |\n| `vibration` | 1,5 à 3,5 mm/s |\n| `pressure` | 5 à 7 bar |\n| `energy` | 1 à 2 kW |\n\nToutes les valeurs sont arrondies à **deux décimales**.', `
import random

class VirtualSensors:
    #§ les quatre lectures
    def read_temperature(⟦self⟧):
        return ⟦round⟧(random.⟦uniform⟧(70.0, 85.0), ⟦2⟧)
    def read_vibration(self):
        return round(random.uniform(1.5, 3.5), 2)
    def read_pressure(self):
        return round(random.uniform(5.0, 7.0), 2)
    def read_energy(self):
        return round(random.uniform(1.0, 2.0), 2)
    #§

    def read_all(self):
        #§ le dictionnaire des quatre mesures
        return {
            "temperature": ⟦self.read_temperature()⟧,
            "vibration": self.read_vibration(),
            "pressure": self.read_pressure(),
            "energy": self.read_energy(),
        }
        #§

telemetry_data = VirtualSensors().read_all()
print(telemetry_data)
`, [
  { n: 'Les quatre mesures, avec les bons noms', py: 'sorted(VirtualSensors().read_all().keys())', v: "['energy', 'pressure', 'temperature', 'vibration']" },
  { n: 'La température reste entre 70 et 85 °C', py: 'all(70 <= VirtualSensors().read_all()["temperature"] <= 85 for i in range(200))' },
  { n: 'La vibration reste entre 1,5 et 3,5', py: 'all(1.5 <= VirtualSensors().read_all()["vibration"] <= 3.5 for i in range(200))' },
  { n: 'La pression reste entre 5 et 7', py: 'all(5 <= VirtualSensors().read_all()["pressure"] <= 7 for i in range(200))' },
  { n: 'L’énergie reste entre 1 et 2', py: 'all(1 <= VirtualSensors().read_all()["energy"] <= 2 for i in range(200))' },
  { n: 'Deux décimales au plus', py: 'all(round(v, 2) == v for v in VirtualSensors().read_all().values())', d: 'round(valeur, 2) garde deux décimales.' },
  { n: 'Les valeurs changent d’une lecture à l’autre', py: 'len(set([VirtualSensors().read_all()["temperature"] for i in range(20)])) > 5' },
], { nom: 'capteurs.py', indices: ['`random.uniform(a, b)` tire un nombre décimal entre a et b.', 'Dans `read_all`, on appelle les méthodes avec `self.`'], lecon: 'Trois qualités à citer : plages **réalistes**, capteurs **indépendants**, conception **extensible**.' }),
P('publier', 'virtuel', 4, 'Publier la télémétrie', 'La troisième brique : JSON, topic, QoS 1.', `Écris \`publish_telemetry\` : elle transforme la mesure en **JSON**, la publie en **QoS 1** sur \`${T}/telemetry\`, puis affiche si l’envoi a réussi. Crée ensuite le client \`MCH-007-Device\` et connecte-le au broker local.`, `
import json
import paho.mqtt.client as mqtt

TOPIC = "${T}/telemetry"

def publish_telemetry(client, telemetry):
    #§ transformer en JSON, publier en QoS 1, afficher le résultat
    payload = ⟦json.dumps(telemetry)⟧
    result = client.⟦publish⟧(TOPIC, payload, ⟦qos=1¦1⟧)
    if result.rc == ⟦0¦mqtt.MQTT_ERR_SUCCESS⟧:
        print(f"Publié sur {TOPIC}")
    else:
        print(f"Échec: {result.rc}")
    #§

#§ créer le client et le connecter à localhost, port 1883
client = mqtt.Client(client_id="MCH-007-Device")
client.connect("localhost", ⟦1883⟧, 60)
#§
publish_telemetry(client, VirtualSensors().read_all())
`, [
  { n: 'Le client MCH-007-Device se connecte sur le port 1883', client: { id: 'MCH-007-Device', port: 1883 } },
  { n: 'Un message part sur le bon topic', pubs: [`${T}/telemetry`, 1] },
  { n: 'Le contenu est du JSON avec les quatre mesures', charge: [`${T}/telemetry`, 'len(m) == 4 and 70 <= m["temperature"] <= 85'] },
  { n: 'La QoS vaut 1 : au moins une fois', qos: [`${T}/telemetry`, 1] },
  { n: 'Le programme annonce la réussite', sortie: 'publi' },
], { nom: 'publication.py', avec: ['capteurs.py', capteurs], indices: ['`json.dumps` transforme un dictionnaire en texte.', '`client.publish(topic, texte, qos=1)` renvoie un résultat dont `.rc` vaut 0 quand le message est parti.'], lecon: '`rc == 0` veut dire « bien parti », pas « bien reçu ». L’accusé `PUBACK` arrive plus tard, par la boucle réseau.' }),
P('boucle', 'virtuel', 3, 'La boucle du dispositif', 'Mesurer, communiquer, attendre, recommencer.', `MCH-007 publie une mesure **toutes les 5 secondes**, sans fin. Chaque message porte aussi l’identifiant de la machine (\`device_id\`) et l’heure (\`timestamp\`).\n\nLa page fait tourner ton programme pendant **une minute simulée**.`, `
import json, time
import paho.mqtt.client as mqtt

DEVICE_ID = "MCH-007"
TOPIC = "${T}/telemetry"
client = mqtt.Client(client_id=DEVICE_ID)
client.connect("localhost", 1883, 60)
client.loop_start()
sensors = VirtualSensors()

#§ sans fin : mesurer, compléter, publier en JSON, attendre 5 secondes
while ⟦True⟧:
    m = sensors.⟦read_all()⟧
    m["device_id"] = DEVICE_ID
    m["timestamp"] = ⟦time.time()⟧
    client.publish(TOPIC, json.dumps(m), qos=1)
    time.⟦sleep(5)⟧
#§
`, [
  { n: '12 à 13 messages en une minute', pubs: [`${T}/telemetry`, 12, 13], d: '60 / 5 = 12 messages par minute.' },
  { n: 'Chaque message dit de quelle machine il vient', charge: [`${T}/telemetry`, 'm["device_id"] == "MCH-007"', 'tous'] },
  { n: 'Chaque message porte l’heure', charge: [`${T}/telemetry`, 'm["timestamp"] > 1000000'] },
], { nom: 'dispositif.py', avec: ['capteurs.py', capteurs], monde: { duree: 60 }, indices: ['La mesure se fait **dans** la boucle, sinon toutes les valeurs sont les mêmes.', '`time.sleep(5)` se place à la fin du tour.'], lecon: '86 400 secondes par jour, une mesure toutes les 5 s : **17 280 messages par jour** et par machine.' }),
P('etat', 'virtuel', 3, 'L’étape Process', 'Un état calculé à partir de seuils.', 'La règle : `warning` si la température dépasse **82 °C**, `fault` au-dessus de **90 °C**, `normal` sinon. Écris `etat(t)`, puis ajoute l’état à la mesure avant de la publier.', `
import json
import paho.mqtt.client as mqtt

def etat(t):
    #§ renvoyer "fault", "warning" ou "normal"
    if t > ⟦90⟧:
        return "fault"
    if t > ⟦82⟧:
        return "warning"
    return "normal"
    #§

client = mqtt.Client(client_id="MCH-007")
client.connect("localhost", 1883, 60)
mesure = {"temperature": 84.2, "vibration": 2.1}
#§ ajouter l'état à la mesure, puis la publier
mesure[⟦"etat"⟧] = etat(mesure["temperature"])
client.publish("${T}/telemetry", json.dumps(⟦mesure⟧), qos=1)
#§
`, [
  { n: '75 °C est normal', py: 'etat(75)', v: "'normal'" }, { n: '82 °C pile est encore normal', py: 'etat(82)', v: "'normal'", d: '« Dépasse » veut dire strictement plus grand.' }, { n: '84,2 °C est un warning', py: 'etat(84.2)', v: "'warning'" }, { n: '95 °C est un fault', py: 'etat(95)', v: "'fault'", d: 'Teste le seuil le plus haut en premier.' },
  { n: 'Le message publié contient l’état', charge: [`${T}/telemetry`, 'm["etat"] == "warning" and m["temperature"] == 84.2'] },
], { indices: ['Le seuil le plus **haut** se teste en premier.', 'Un dictionnaire s’agrandit en écrivant `mesure["etat"] = …`.'], lecon: 'C’est l’étape **Process** du cycle. Avec `uniform(70, 85)`, le simulateur du cours ne produit jamais de `fault` : il faut simuler une panne.' }),
P('cycle', 'fondamentaux', 2, 'Capter, décider, agir', 'Le cycle d’un dispositif, dans une serre.', 'Une serre mesure l’humidité du sol. Écris `decider(humidite, pompe)` : la pompe **s’allume** sous 30 %, **s’éteint** au-dessus de 45 %, et **ne change pas** entre les deux. Puis fais passer les mesures une par une.' + comp, `
mesures = [50, 38, 29, 34, 41, 46, 40, 28]

def decider(humidite, pompe):
    #§ renvoyer True (allumée) ou False (éteinte)
    if humidite < ⟦30⟧:
        return ⟦True⟧
    if humidite > ⟦45⟧:
        return ⟦False⟧
    return ⟦pompe⟧
    #§

pompe = False
journal = []
for h in mesures:
    #§ décider, puis garder l'état dans le journal
    pompe = decider(⟦h, pompe⟧)
    journal.⟦append⟧(pompe)
    #§
    print(h, "%", "pompe allumée" if pompe else "pompe éteinte")
`, [
  { n: 'Sous 30 %, la pompe s’allume', py: 'decider(29, False)', v: 'True' }, { n: 'Au-dessus de 45 %, elle s’éteint', py: 'decider(46, True)', v: 'False' }, { n: 'Entre les deux, elle garde son état', py: '(decider(40, True), decider(40, False))', v: '(True, False)' },
  { n: 'Le journal suit les huit mesures', py: 'journal', v: '[False, False, True, True, True, False, False, True]' },
], { indices: ['Entre les deux seuils, on renvoie l’état **reçu en paramètre**.'], lecon: 'Le capteur **mesure**, le programme **décide**, l’actionneur (la pompe) **agit**. Deux seuils évitent que la pompe s’allume et s’éteigne sans arrêt.' }),
// ── MQTT ──
P('abonne', 'mqtt', 3, 'S’abonner et réagir', 'Le tableau de bord qui surveille toutes les machines.', 'Écris le tableau de bord : à la **connexion**, il s’abonne en QoS 1 à la télémétrie de **toutes les machines de toutes les lignes**. À chaque message, il affiche une alerte si la température dépasse **82**.\n\nLes topics : `factory/<ligne>/machine/<id>/telemetry`.', `
import json
import paho.mqtt.client as mqtt

def on_connect(client, userdata, flags, rc):
    #§ s'abonner
    client.⟦subscribe⟧(⟦"factory/+/machine/+/telemetry"⟧, qos=1)
    #§

def on_message(client, userdata, msg):
    #§ lire le JSON, trouver la machine dans le topic, alerter au-dessus de 82
    m = json.⟦loads⟧(msg.⟦payload⟧)
    machine = msg.⟦topic⟧.split("/")[⟦3¦-2⟧]
    if m["temperature"] > 82:
        print("ALERTE", machine, m["temperature"])
    #§

client = mqtt.Client(client_id="dashboard")
#§ brancher les deux fonctions, se connecter, écouter sans fin
client.on_connect = ⟦on_connect⟧
client.on_message = on_message
client.connect("localhost", 1883, 60)
client.⟦loop_forever⟧()
#§
`, [
  { n: 'L’abonnement attrape toutes les machines, et seulement leur télémétrie', abonne: ['factory/+/machine/+/telemetry'], q: 1, d: 'Un + par niveau variable : la ligne et la machine.' },
  { n: 'Trois messages reçus, pas les commandes', recoit: 3 },
  { n: 'Alerte pour MCH-012, à 88,1 °C', sortie: 'ALERTE.*MCH-012.*88\\.1' },
  { n: 'Une seule alerte', lignes: 1 },
], { nom: 'dashboard.py', monde: { duree: 30, arrive: [[1, 'factory/line-1/machine/MCH-003/telemetry', '{"temperature": 75.2}', { qos: 1 }], [3, 'factory/line-2/machine/MCH-012/telemetry', '{"temperature": 88.1}', { qos: 1 }], [4, 'factory/line-2/machine/MCH-012/commands', '{"action": "stop"}', { qos: 1 }], [6, 'factory/line-2/machine/MCH-007/telemetry', '{"temperature": 82.0}', { qos: 1 }]] }, indices: ['`+` remplace **un seul** niveau, `#` tout ce qui suit.', 'Le topic découpé : `["factory", "line-2", "machine", "MCH-012", "telemetry"]`. On compte à partir de 0.', '`loop_forever()` garde le programme en écoute.'], lecon: 'S’abonner **dans `on_connect`** : après une coupure, la reconnexion refait l’abonnement toute seule.' }),
P('commandes', 'mqtt', 4, 'Recevoir une commande', 'La machine obéit, puis annonce son état.', `MCH-007 écoute \`${T}/commands\` en **QoS 1**. Le message est \`{"action": "stop"}\` ou \`{"action": "start"}\`. Elle change son état, puis publie \`STOPPED\` ou \`RUNNING\` sur \`${T}/status\`, avec **retain** : un tableau de bord qui arrive plus tard connaît l’état tout de suite.`, `
import json
import paho.mqtt.client as mqtt

BASE = "${T}"
status = "RUNNING"

def on_message(client, userdata, msg):
    #§ changer l'état selon la commande, puis le publier avec retain
    ⟦global⟧ status
    action = json.loads(msg.payload)[⟦"action"⟧]
    if action == "stop":
        status = "STOPPED"
    elif action == "start":
        status = "RUNNING"
    client.publish(BASE + ⟦"/status"⟧, status, qos=1, ⟦retain⟧=True)
    #§

client = mqtt.Client(client_id="MCH-007")
client.on_message = on_message
client.connect("localhost", 1883, 60)
#§ s'abonner aux commandes, puis écouter
client.subscribe(BASE + ⟦"/commands"⟧, ⟦qos=1¦1⟧)
client.loop_forever()
#§
`, [
  { n: 'Abonnement aux commandes en QoS 1', abonne: [`${T}/commands`], q: 1 },
  { n: 'Après stop, l’état est STOPPED', py: 'status', v: "'STOPPED'" },
  { n: 'Après stop puis start, l’état revient à RUNNING', monde: { arrive: [[1, `${T}/commands`, '{"action": "stop"}', { qos: 1 }], [5, `${T}/commands`, '{"action": "start"}', { qos: 1 }]] }, py: 'status', v: "'RUNNING'" },
  { n: 'L’état est publié une fois', pubs: [`${T}/status`, 1] },
  { n: 'Le broker garde le dernier état (retain)', retain: [`${T}/status`, true] },
], { nom: 'machine.py', monde: { duree: 20, arrive: [[2, `${T}/commands`, '{"action": "stop"}', { qos: 1 }]] }, indices: ['`global status` est nécessaire pour **modifier** la variable du programme.', 'La machine **lit** `/commands` et **écrit** `/status`.'], lecon: 'Une commande en QoS 1 peut arriver **deux fois**. « stop » reçu deux fois donne le même état : l’action est sans danger. « Ajouter 10 litres » demanderait la QoS 2.' }),
P('securise', 'securite', 4, 'Une connexion sécurisée', 'TLS, identité, bon port.', 'Le broker de production `broker.usine.tn` refuse les anonymes et n’accepte que **MQTT sur TLS** (port **8883**). Connecte la machine : autorité de certification `ca.pem`, certificat `mch-007.pem`, clé `mch-007.key`, utilisateur `MCH-007`, mot de passe lu dans la variable `secret`. Publie ensuite `{"etat": "ok"}` en QoS 1 sur `usine/mch-007/telemetrie`.' + comp, `
import json
import paho.mqtt.client as mqtt

secret = "k7!pQ2"   # en vrai : lu dans un fichier protégé
client = mqtt.Client(client_id="MCH-007")
#§ chiffrer avec TLS, s'identifier, se connecter au bon port
client.⟦tls_set⟧(ca_certs="ca.pem", certfile=⟦"mch-007.pem"⟧, keyfile="mch-007.key")
client.⟦username_pw_set⟧("MCH-007", ⟦secret⟧)
client.connect("broker.usine.tn", ⟦8883⟧, 60)
#§
client.publish("usine/mch-007/telemetrie", json.dumps({"etat": "ok"}), qos=1)
`, [
  { n: 'La liaison est chiffrée, sur le port 8883', client: { tls: true, port: 8883 } },
  { n: 'La machine s’identifie avec son propre nom', client: { user: 'MCH-007' } },
  { n: 'La mesure part', pubs: ['usine/mch-007/telemetrie', 1] },
], { nom: 'machine.py', monde: { hote: 'broker.usine.tn', compte: ['MCH-007', 'k7!pQ2'] }, indices: ['`tls_set` s’appelle **avant** `connect`.', '1883 : en clair. 8883 : sur TLS.'], lecon: 'Trois piliers en trois lignes : TLS **chiffre**, l’identité **authentifie**, et l’ACL du broker **autorise**.' }),
// ── Edge ──
P('moyenne', 'edge', 4, 'Agréger à l’edge', 'Soixante secondes de mesures, un seul message.', 'La passerelle lit la température **toutes les 5 secondes**. Au lieu d’envoyer chaque mesure, elle publie **toutes les 12 mesures** un résumé sur `usine/ligne2/resume` : `moyenne` (une décimale), `max` et `n`, le nombre de mesures.\n\nLa page simule **3 minutes**.' + comp, `
import json, random, time
import paho.mqtt.client as mqtt

client = mqtt.Client(client_id="passerelle")
client.connect("localhost", 1883, 60)
client.loop_start()
tampon = []

while True:
    tampon.append(round(random.uniform(70.0, 85.0), 2))
    #§ à 12 mesures : publier le résumé, puis vider le tampon
    if len(tampon) == ⟦12⟧:
        resume = {
            "moyenne": round(⟦sum(tampon) / len(tampon)⟧, 1),
            "max": ⟦max(tampon)⟧,
            "n": len(tampon),
        }
        client.publish("usine/ligne2/resume", json.dumps(resume), qos=1)
        ⟦tampon = []¦tampon.clear()⟧
    #§
    time.sleep(5)
`, [
  { n: 'Trois résumés en 3 minutes', pubs: ['usine/ligne2/resume', 3], d: '36 mesures, 12 par résumé.' },
  { n: 'Chaque résumé porte sur 12 mesures', charge: ['usine/ligne2/resume', 'm["n"] == 12', 'tous'], d: 'Le tampon doit être vidé après l’envoi.' },
  { n: 'La moyenne et le maximum sont plausibles', charge: ['usine/ligne2/resume', '70 <= m["moyenne"] <= m["max"] <= 85', 'tous'] },
  { n: 'Rien d’autre ne part vers le cloud', pubs: ['#', 3] },
], { nom: 'passerelle.py', monde: { duree: 176 }, indices: ['`sum(tampon) / len(tampon)` donne la moyenne.', 'Sans vider le tampon, il n’y aura qu’un seul résumé.'], lecon: '**12 fois moins** de messages, donc moins de bande passante et moins de coût. Le `max` évite de cacher un pic dans la moyenne.' }),
P('urgence', 'edge', 5, 'Décider sur place', 'Arrêter la machine sans attendre le cloud.', 'La température arrive sur `usine/m7/temperature` (un nombre). Au-dessus de **90 °C**, la passerelle publie **immédiatement** `stop` en **QoS 1** sur `usine/m7/commande`. Elle ne le fait **qu’une fois** par surchauffe : une nouvelle commande ne part que si la température est redescendue sous 90 entre-temps.' + comp, `
import paho.mqtt.client as mqtt

arretee = False

def on_message(client, userdata, msg):
    global arretee
    t = float(msg.payload)
    #§ au premier dépassement : stop. Sous le seuil : prête pour la prochaine alerte
    if t > ⟦90⟧ and ⟦not arretee¦arretee == False⟧:
        client.publish("usine/m7/commande", ⟦"stop"⟧, qos=⟦1⟧)
        arretee = ⟦True⟧
    elif t <= 90:
        arretee = ⟦False⟧
    #§

client = mqtt.Client(client_id="passerelle")
client.on_message = on_message
client.connect("localhost", 1883, 60)
client.subscribe("usine/m7/temperature")
client.loop_forever()
`, [
  { n: 'Deux surchauffes, deux commandes', pubs: ['usine/m7/commande', 2], d: 'Les mesures : 88, 91, 93, 89, 95.' },
  { n: 'La commande part en QoS 1', qos: ['usine/m7/commande', 1] },
  { n: 'Aucune commande si tout va bien', monde: { arrive: [[1, 'usine/m7/temperature', '80'], [2, 'usine/m7/temperature', '90']] }, pubs: ['usine/m7/commande', 0], d: '90 pile ne dépasse pas 90.' },
], { nom: 'passerelle.py', monde: { duree: 30, arrive: [[1, 'usine/m7/temperature', '88'], [2, 'usine/m7/temperature', '91'], [3, 'usine/m7/temperature', '93'], [4, 'usine/m7/temperature', '89'], [5, 'usine/m7/temperature', '95']] }, indices: ['Une variable retient que la commande est déjà partie.', 'Le contenu d’un message est du texte : `float(...)` le transforme en nombre.'], lecon: 'Décision en quelques millisecondes et **même sans Internet** : c’est la raison d’être de l’edge.' }),
P('coupure', 'edge', 4, 'Survivre à une coupure', 'Garder les mesures, puis les renvoyer.', 'Le réseau tombe de la **12e à la 32e seconde**. `client.publish(…)` renvoie alors un résultat dont `rc` **n’est pas 0**. Écris `envoyer(mesure)` : elle ajoute la mesure à la file, puis vide la file **dans l’ordre** tant que les envois réussissent.\n\nUne mesure toutes les 5 secondes, pendant une minute. **Aucune ne doit manquer.**' + comp, `
import json, time
import paho.mqtt.client as mqtt

client = mqtt.Client(client_id="passerelle")
client.connect("localhost", 1883, 60)
client.loop_start()
file = []

def envoyer(mesure):
    #§ mettre dans la file, puis envoyer tout ce qui attend, dans l'ordre
    file.⟦append(mesure)⟧
    while ⟦file¦len(file) > 0⟧:
        r = client.publish("usine/m7/telemetrie", json.dumps(file[⟦0⟧]), qos=1)
        if r.rc != ⟦0⟧:
            ⟦break¦return⟧
        file.⟦pop(0)⟧
    #§

for i in range(12):
    envoyer({"n": i})
    print("mesure", i, "en attente :", len(file))
    time.sleep(5)
`, [
  { n: 'Les 12 mesures arrivent au broker', pubs: ['usine/m7/telemetrie', 12] },
  { n: 'La première est la mesure 0', charge: ['usine/m7/telemetrie', 'm["n"] == 0'] },
  { n: 'La dernière est la mesure 11 : l’ordre est gardé', charge: ['usine/m7/telemetrie', 'm["n"] == 11', -1] },
  { n: 'La file se remplit pendant la coupure', sortie: 'en attente : 4' },
  { n: 'Elle est vide à la fin', py: 'len(file)', v: '0' },
], { nom: 'passerelle.py', monde: { duree: 90, arrive: [[12, '', '', { coupe: true }], [32, '', '', { coupe: false }]] }, indices: ['On ne retire une mesure **qu’après** un envoi réussi.', 'Au premier échec, on sort de la boucle : le réseau est coupé, inutile d’insister.', '`file.pop(0)` retire la plus ancienne.'], lecon: 'C’est le ***store and forward*** : stocker localement, transmettre au retour du réseau.' }),
P('anomalie', 'edge', 5, 'Repérer un écart', 'Comparer à la moyenne des dernières mesures.', 'Écris `anomalie(historique, v)` : vrai si `v` s’écarte de **plus de 5** de la moyenne des **5 dernières** valeurs. Avec moins de 5 valeurs, on ne peut pas juger : la réponse est `False`.' + comp, `
def anomalie(historique, v):
    #§ moins de 5 valeurs : False. Sinon, comparer à la moyenne des 5 dernières
    if len(historique) < ⟦5⟧:
        return ⟦False⟧
    dernieres = historique[⟦-5:⟧]
    moyenne = sum(dernieres) / ⟦5¦len(dernieres)⟧
    return ⟦abs(v - moyenne)¦abs(moyenne - v)⟧ > 5
    #§

vues = []
for v in [75, 76, 74, 75, 75, 76, 88, 75]:
    if anomalie(vues, v):
        print("anomalie :", v)
    else:
        vues.append(v)
`, [
  { n: '88 est une anomalie', py: 'anomalie([75, 76, 74, 75, 75], 88)', v: 'True' }, { n: '76 est normal', py: 'anomalie([75, 76, 74, 75, 75], 76)', v: 'False' }, { n: 'Une chute compte aussi', py: 'anomalie([75, 75, 75, 75, 75], 60)', v: 'True', d: 'L’écart se mesure en valeur absolue : abs(…).' }, { n: 'Pas de jugement avec 3 valeurs', py: 'anomalie([75, 75, 75], 200)', v: 'False' }, { n: 'Seules les 5 dernières comptent', py: 'anomalie([10, 10, 10, 10, 75, 75, 75, 75, 75], 76)', v: 'False' },
  { n: 'Le programme signale seulement 88', sortie: '^anomalie : 88$' }, { n: 'Une seule ligne affichée', lignes: 1 },
], { nom: 'anomalie.py', indices: ['`liste[-5:]` prend les cinq dernières valeurs.', '`abs(x)` donne la distance, sans le signe.'], lecon: 'Un seuil fixe rate une dérive. Comparer à l’historique récent s’adapte à chaque machine.' }),
// ── Sécurité : ACL ──
{ id: 'acl-machine', chap: 'securite', section: 'securite-2', titre: 'Les droits d’une machine', resume: 'Le moindre privilège, dans un fichier ACL.', enonce: `Écris les droits de **MCH-007** dans le format de Mosquitto. Elle peut **publier** sa télémétrie et **lire** ses commandes, rien d’autre.\n\n- \`${T}/telemetry\`\n- \`${T}/commands\``, moteur: 'iot', mode: 'acl', lang: 'text', fichiers: [{ nom: 'acl.txt', src: `
#§ l'utilisateur, puis une ligne par droit : topic write … ou topic read …
⟦user⟧ MCH-007
topic ⟦write⟧ ${T}/telemetry
topic ⟦read⟧ ${T}/⟦commands⟧
#§
` }], acces: [['MCH-007', 'write', `${T}/telemetry`, true], ['MCH-007', 'read', `${T}/commands`, true], ['MCH-007', 'write', `${T}/commands`, false], ['MCH-007', 'write', 'factory/production-line-2/machine/MCH-008/telemetry', false], ['MCH-007', 'read', 'factory/production-line-2/machine/MCH-008/commands', false], ['INCONNU', 'write', `${T}/telemetry`, false]], indices: ['Une ligne `user`, puis les droits de cet utilisateur.', 'Publier : `write`. S’abonner : `read`.'], lecon: 'Une machine piratée ne peut alors ni commander ses voisines ni publier à leur place.' },
{ id: 'acl-usine', chap: 'securite', section: 'securite-2', titre: 'Les droits de toute l’usine', resume: 'Trois utilisateurs, des jokers bien placés.', enonce: 'Les topics suivent `usine/<ligne>/<machine>/<telemetrie ou commande>`. Écris les droits :\n\n- `dashboard` **lit** la télémétrie de toutes les machines, et rien d’autre ;\n- `controle` **lit** la télémétrie et **publie** les commandes de toutes les machines ;\n- `M4` **publie** sa télémétrie et **lit** ses commandes, sur `ligne1`.', moteur: 'iot', mode: 'acl', lang: 'text', fichiers: [{ nom: 'acl.txt', src: `
#§ dashboard
user dashboard
topic ⟦read⟧ usine/⟦+/+⟧/telemetrie
#§

#§ controle
user controle
topic read usine/+/+/⟦telemetrie⟧
topic ⟦write⟧ usine/+/+/⟦commande⟧
#§

#§ M4
user M4
topic write usine/⟦ligne1/M4⟧/telemetrie
topic ⟦read⟧ usine/ligne1/M4/commande
#§
` }], acces: [['dashboard', 'read', 'usine/ligne1/M4/telemetrie', true], ['dashboard', 'read', 'usine/ligne2/M9/telemetrie', true], ['dashboard', 'read', 'usine/ligne1/M4/commande', false], ['dashboard', 'write', 'usine/ligne1/M4/commande', false], ['controle', 'read', 'usine/ligne2/M9/telemetrie', true], ['controle', 'write', 'usine/ligne2/M9/commande', true], ['controle', 'write', 'usine/ligne2/M9/telemetrie', false], ['M4', 'write', 'usine/ligne1/M4/telemetrie', true], ['M4', 'read', 'usine/ligne1/M4/commande', true], ['M4', 'write', 'usine/ligne1/M5/telemetrie', false], ['M4', 'write', 'usine/ligne1/M4/commande', false]], indices: ['`usine/#` est tentant, mais il donne aussi accès aux commandes.', 'Deux niveaux variables : deux `+`.'], lecon: 'Un `#` dans une ACL mérite toujours une seconde lecture.' },
// ── AWS ──
...[
  ['regle-chaude', 'La règle des 82 °C', 'SELECT, FROM, WHERE sur des messages MQTT.', 'Écris la règle IoT Core qui garde la **température** et la **vibration** de toute machine, sur toute ligne, quand la température **dépasse 82**. Topics : `factory/<ligne>/machine/<id>/telemetry`.', `
#§ la règle complète
SELECT ⟦temperature, vibration⟧
FROM '⟦factory/+/machine/+/telemetry⟧'
WHERE temperature ⟦>⟧ 82
#§
`, [['factory/line-1/machine/MCH-003/telemetry', { temperature: 75.1, vibration: 2.2, energy: 1.1 }], ['factory/line-2/machine/MCH-007/telemetry', { temperature: 84.6, vibration: 3.1, energy: 1.8 }], ['factory/line-2/machine/MCH-007/status', { temperature: 90, vibration: 1 }], ['factory/line-2/machine/MCH-012/telemetry', { temperature: 82, vibration: 1.9, energy: 1.2 }], ['factory/line-3/machine/MCH-020/telemetry', { temperature: 91.3, vibration: 3.4, energy: 1.9 }]], ['`FROM` contient un filtre de topic, avec les jokers de MQTT.', '« Dépasse » : strictement plus grand.'], 'L’**action** de la règle, choisie à part, dit où envoyer le résultat : DynamoDB, Lambda, Kinesis ou S3.'],
  ['regle-topic', 'Garder le nom de la machine', 'topic(n) et AS.', 'Le message ne contient pas le nom de la machine : il est dans le **topic**. Garde l’identifiant sous le nom `machine`, et `pressure` sous le nom `pression`, quand la pression est **inférieure à 5 ou supérieure à 7**.\n\n`topic(4)` renvoie le 4e niveau du topic, compté à partir de **1**.' + comp, `
#§ les deux champs renommés, le filtre, la condition
SELECT topic(⟦4⟧) ⟦AS⟧ machine, pressure AS ⟦pression⟧
FROM 'factory/+/machine/+/telemetry'
WHERE pressure < 5 ⟦OR⟧ pressure > 7
#§
`, [['factory/line-1/machine/MCH-003/telemetry', { pressure: 6.1 }], ['factory/line-1/machine/MCH-004/telemetry', { pressure: 4.7 }], ['factory/line-2/machine/MCH-007/telemetry', { pressure: 7.4 }], ['factory/line-2/machine/MCH-008/telemetry', { pressure: 7 }], ['factory/line-2/machine/MCH-008/commands', { pressure: 9 }]], ['factory = 1, la ligne = 2, machine = 3, l’identifiant = 4.', 'Deux cas possibles : `OR`.'], 'Le topic porte le **contexte**, le message porte la **mesure** : la règle réunit les deux avant le stockage.'],
].map(([id, titre, resume, enonce, src, messages, indices, lecon]) => ({ id, chap: 'aws', section: 'aws-2', titre, resume, enonce, moteur: 'iot', mode: 'regle', lang: 'sql', messages, fichiers: [{ nom: 'regle.sql', src: src.replace(/#§/g, '--§') }], indices, lecon })),
P('shadow', 'aws', 2, 'Le delta du Device Shadow', 'Ce que l’objet doit changer à son retour.', 'Le shadow garde l’état **voulu** (`desired`) et l’état **réel** (`reported`). Écris `delta(shadow)` : le dictionnaire des réglages voulus qui sont **différents ou absents** de l’état réel. Puis `appliquer(shadow)` met l’état réel à jour.' + comp, `
shadow = {
    "desired": {"vanne": "ouverte", "debit": 12, "mode": "auto"},
    "reported": {"vanne": "fermee", "debit": 12},
}

def delta(shadow):
    #§ les réglages voulus qui ne sont pas encore réels
    voulu = shadow["desired"]
    reel = shadow[⟦"reported"⟧]
    ecart = {}
    for cle, valeur in voulu.⟦items⟧():
        if ⟦reel.get(cle)⟧ != valeur:
            ecart[cle] = ⟦valeur¦voulu[cle]⟧
    return ecart
    #§

def appliquer(shadow):
    #§ recopier chaque écart dans l'état réel
    for cle, valeur in delta(shadow).items():
        shadow[⟦"reported"⟧][cle] = valeur
    #§

print("À changer :", delta(shadow))
appliquer(shadow)
print("Reste :", delta(shadow))
`, [
  { n: 'La vanne et le mode sont à changer, pas le débit', py: 'delta({"desired": {"vanne": "ouverte", "debit": 12, "mode": "auto"}, "reported": {"vanne": "fermee", "debit": 12}})', v: "{'vanne': 'ouverte', 'mode': 'auto'}" },
  { n: 'Rien à changer quand tout est pareil', py: 'delta({"desired": {"a": 1}, "reported": {"a": 1, "b": 2}})', v: '{}' },
  { n: 'Après appliquer, il ne reste aucun écart', py: 'delta(shadow)', v: '{}' },
  { n: 'La vanne est vraiment ouverte', py: 'shadow["reported"]["vanne"]', v: "'ouverte'" },
], { nom: 'shadow.py', indices: ['`reel.get(cle)` renvoie `None` si le réglage est absent, sans erreur.', '`for cle, valeur in voulu.items()` parcourt les deux à la fois.'], lecon: 'L’application écrit dans `desired`, l’objet écrit dans `reported`. Personne n’a besoin d’être en ligne en même temps.' }),
// ── Chasse aux bugs ──
...[
  ['bug-json', 'virtuel', 4, 'La mesure refusée', 'Le programme s’arrête au moment de publier.', 'La passerelle doit publier la mesure en JSON sur `usine/m1/telemetrie`. Elle s’arrête sur une erreur.', `
import json
import paho.mqtt.client as mqtt

client = mqtt.Client(client_id="m1")
client.connect("localhost", 1883, 60)
mesure = {"temperature": 74.5, "pression": 6.1}
client.publish("usine/m1/telemetrie", mesure, qos=1)
`, `
import json
import paho.mqtt.client as mqtt

client = mqtt.Client(client_id="m1")
client.connect("localhost", 1883, 60)
mesure = {"temperature": 74.5, "pression": 6.1}
client.publish("usine/m1/telemetrie", json.dumps(mesure), qos=1)
`, [{ n: 'Le message est du JSON', charge: ['usine/m1/telemetrie', 'm["temperature"] == 74.5'] }], {}, 'Un dictionnaire Python n’est pas du texte. `json.dumps` à l’envoi, `json.loads` à la réception.'],
  ['bug-seuils', 'virtuel', 3, 'Jamais en panne', 'À 95 °C, la machine n’est qu’en « warning ».', 'La règle : `warning` au-dessus de 82, `fault` au-dessus de 90.', `
def etat(t):
    if t > 82:
        return "warning"
    if t > 90:
        return "fault"
    return "normal"

print(etat(75), etat(85), etat(95))
`, `
def etat(t):
    if t > 90:
        return "fault"
    if t > 82:
        return "warning"
    return "normal"

print(etat(75), etat(85), etat(95))
`, [{ n: '95 °C est un fault', py: 'etat(95)', v: "'fault'", d: '95 dépasse aussi 82 : le premier test répond avant l’autre.' }, { n: '85 °C reste un warning', py: 'etat(85)', v: "'warning'" }, { n: '75 °C reste normal', py: 'etat(75)', v: "'normal'" }], {}, 'Avec des `return` en cascade, le seuil le plus **strict** passe en premier.'],
  ['bug-heure', 'virtuel', 4, 'Tous nés à la même seconde', 'Deux machines créées à 10 secondes d’écart ont la même date.', '`created_at` doit être l’heure de création de **chaque** machine.', `
import time
from dataclasses import dataclass, field

@dataclass
class DeviceConfig:
    device_id: str
    created_at: float = time.time()

a = DeviceConfig("MCH-007")
time.sleep(10)
b = DeviceConfig("MCH-008")
print("écart :", b.created_at - a.created_at, "secondes")
`, `
import time
from dataclasses import dataclass, field

@dataclass
class DeviceConfig:
    device_id: str
    created_at: float = field(default_factory=time.time)

a = DeviceConfig("MCH-007")
time.sleep(10)
b = DeviceConfig("MCH-008")
print("écart :", b.created_at - a.created_at, "secondes")
`, [{ n: 'Les deux machines ont 10 secondes d’écart', py: 'b.created_at - a.created_at', v: '10.0', d: 'time.time() est appelé une seule fois, quand Python lit la classe.' }], {}, '`default_factory` reçoit une **fonction**, appelée à chaque création.'],
  ['bug-abonnement', 'mqtt', 4, 'Le tableau de bord muet', 'Il devrait recevoir la télémétrie de toutes les machines.', 'Les topics : `usine/<ligne>/<machine>/telemetrie`. Deux messages arrivent, aucun ne s’affiche.', `
import paho.mqtt.client as mqtt

def on_message(client, userdata, msg):
    print(msg.topic, msg.payload)

client = mqtt.Client(client_id="dashboard")
client.on_message = on_message
client.connect("localhost", 1883, 60)
client.subscribe("usine/+/telemetrie", qos=1)
client.loop_forever()
`, `
import paho.mqtt.client as mqtt

def on_message(client, userdata, msg):
    print(msg.topic, msg.payload)

client = mqtt.Client(client_id="dashboard")
client.on_message = on_message
client.connect("localhost", 1883, 60)
client.subscribe("usine/+/+/telemetrie", qos=1)
client.loop_forever()
`, [{ n: 'Les deux télémétries sont reçues', recoit: 2 }, { n: 'L’abonnement ne prend pas les commandes', monde: { arrive: [[1, 'usine/ligne1/m1/commande', 'stop']] }, recoit: 0 }], { duree: 20, arrive: [[1, 'usine/ligne1/m1/telemetrie', '74.2'], [2, 'usine/ligne2/m8/telemetrie', '71.9']] }, 'Un `+` vaut **un** niveau. Compte les `/` du topic et ceux du filtre : il en faut autant.'],
  ['bug-vide', 'edge', 4, 'Le résumé qui plante', 'Sans mesure pendant une minute, la passerelle s’arrête.', 'Quand le capteur est débranché, la liste est vide. Dans ce cas, `resume` doit renvoyer `None`.', `
def resume(mesures):
    return {"moyenne": sum(mesures) / len(mesures), "n": len(mesures)}

for minute in [[74, 76], [], [80, 82]]:
    print(resume(minute))
`, `
def resume(mesures):
    if len(mesures) == 0:
        return None
    return {"moyenne": sum(mesures) / len(mesures), "n": len(mesures)}

for minute in [[74, 76], [], [80, 82]]:
    print(resume(minute))
`, [{ n: 'Une minute vide donne None', py: 'resume([])', v: 'None' }, { n: 'Les autres minutes sont résumées', py: 'resume([80, 82])', v: "{'moyenne': 81.0, 'n': 2}" }, { n: 'Le programme va jusqu’au bout', lignes: 3 }], {}, 'Une panne de capteur fait partie de la vie d’un objet : le programme doit la prévoir.'],
].map(([id, chap, s, titre, resume, enonce, src, corrige, tests, monde, lecon]) => P(id, chap, s, titre, resume, enonce, src, tests, { corrige, monde, lecon, bug: true })),
{ id: 'bug-acl', chap: 'securite', section: 'securite-2', titre: 'Le capteur qui commande', resume: 'Le thermomètre du magasin peut éteindre les fours.', enonce: 'Le thermomètre `T1` ne doit que **publier** sa température sur `boulangerie/magasin/T1/temperature`. Réduis ses droits.', moteur: 'iot', mode: 'acl', lang: 'text', bug: true, fichiers: [{ nom: 'acl.txt', src: `
user T1
topic readwrite boulangerie/#
`, corrige: `
user T1
topic write boulangerie/magasin/T1/temperature
` }], acces: [['T1', 'write', 'boulangerie/magasin/T1/temperature', true], ['T1', 'write', 'boulangerie/ligne1/four/F-03/commande', false], ['T1', 'read', 'boulangerie/ligne1/four/F-03/telemetrie', false], ['T1', 'read', 'boulangerie/magasin/T1/temperature', false, 'Il publie seulement : write suffit.']], indices: [], lecon: 'Il est bien **authentifié**, et pourtant dangereux : il lui manquait une **autorisation** précise.' },
{ id: 'bug-regle', chap: 'aws', section: 'aws-2', titre: 'La règle qui ne se déclenche jamais', resume: 'Aucune alerte, même à 95 °C.', enonce: 'La règle doit garder tous les messages de télémétrie au-dessus de 82 °C, sur toutes les lignes.', moteur: 'iot', mode: 'regle', lang: 'sql', bug: true, messages: [['factory/line-1/machine/M1/telemetry', { temperature: 95 }], ['factory/line-2/machine/M2/telemetry', { temperature: 70 }], ['factory/line-2/machine/M3/telemetry', { temperature: 83 }]], fichiers: [{ nom: 'regle.sql', src: `
SELECT *
FROM 'factory/+/telemetry'
WHERE temperature > '82'
`, corrige: `
SELECT *
FROM 'factory/+/machine/+/telemetry'
WHERE temperature > 82
` }], indices: [], lecon: 'Deux erreurs : un filtre trop **court**, et un nombre écrit comme un **texte**.' },
];
