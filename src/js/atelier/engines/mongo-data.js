// The collections the MongoDB exercises work on. Dates are written as ISO texts and turned into dates.
const d = (s) => new Date(`${s}T00:00:00Z`);
export const DATA = {
  boutique: {
    products: [
      { _id: 101, name: 'ThinkPad X1', brand: 'Lenovo', category: 'ordinateur', price: 3200, stock: 4, specs: { ram: 16, ecran: 14 } },
      { _id: 102, name: 'IdeaPad 3', brand: 'Lenovo', category: 'ordinateur', price: 1450, stock: 12, specs: { ram: 8, ecran: 15 } },
      { _id: 103, name: 'Galaxy A55', brand: 'Samsung', category: 'smartphone', price: 1590, stock: 20, specs: { ram: 8, ecran: 6 } },
      { _id: 104, name: 'Galaxy S24', brand: 'Samsung', category: 'smartphone', price: 3400, stock: 6, specs: { ram: 12, ecran: 6 } },
      { _id: 105, name: 'Legion 5', brand: 'Lenovo', category: 'ordinateur', price: 4100, stock: 3, specs: { ram: 32, ecran: 16 } },
      { _id: 106, name: 'WH-CH720', brand: 'Sony', category: 'casque', price: 420, stock: 0 },
      { _id: 107, name: 'WH-1000XM5', brand: 'Sony', category: 'casque', price: 1350, stock: 5 },
      { _id: 108, name: 'MacBook Air', brand: 'Apple', category: 'ordinateur', price: 4300, stock: 7, specs: { ram: 16, ecran: 13 } },
      { _id: 109, name: 'iPhone 15', brand: 'Apple', category: 'smartphone', price: 3900, stock: 9, specs: { ram: 6, ecran: 6 } },
      { _id: 110, name: 'Yoga Slim', brand: 'Lenovo', category: 'ordinateur', price: 2000, stock: 0, specs: { ram: 16, ecran: 14 } },
    ],
    avis: [
      { _id: 1, produit_id: 101, client: 'Amine', note: 5 }, { _id: 2, produit_id: 101, client: 'Rim', note: 4 }, { _id: 3, produit_id: 103, client: 'Amine', note: 3 }, { _id: 4, produit_id: 107, client: 'Salma', note: 5 }, { _id: 5, produit_id: 103, client: 'Youssef', note: 4 },
    ],
  },
  entreprise: {
    departements: [{ _id: 10, nom: 'Informatique', responsable_id: 1 }, { _id: 20, nom: 'Finance', responsable_id: 4 }],
    employes: [
      { _id: 1, nom: 'Ben Ali', prenom: 'Sarra', poste: 'Ingénieure données', salaire: 3200, departement_id: 10, projets_ids: [100, 101] },
      { _id: 2, nom: 'Trabelsi', prenom: 'Sami', poste: 'Développeur', salaire: 2400, departement_id: 10, projets_ids: [100] },
      { _id: 3, nom: 'Jaziri', prenom: 'Ines', poste: 'Développeuse', salaire: 2600, departement_id: 10, projets_ids: [101, 102] },
      { _id: 4, nom: 'Mansour', prenom: 'Karim', poste: 'Comptable', salaire: 2900, departement_id: 20, projets_ids: [102] },
      { _id: 5, nom: 'Gharbi', prenom: 'Lina', poste: 'Analyste', salaire: 2100, departement_id: 20, projets_ids: [] },
    ],
    projets: [
      { _id: 100, nom: 'Plateforme Big Data', date_debut: d('2025-01-15'), date_fin: d('2025-09-30'), budget: 80000, chef_id: 1 },
      { _id: 101, nom: 'Site web', date_debut: d('2025-03-01'), date_fin: d('2025-06-30'), budget: 15000, chef_id: 3 },
      { _id: 102, nom: 'Paie', date_debut: d('2024-11-01'), date_fin: d('2025-04-30'), budget: 30000, chef_id: 4 },
    ],
  },
  capteurs: {
    mesures: Array.from({ length: 60 }, (_, i) => ({ _id: i + 1, machine: `M${40 + (i % 4)}`, minute: i, temperature: 60 + ((i * 7) % 31), vibration: Math.round((10 + ((i * 13) % 17)) * 10) / 100 })),
  },
  vide: {},
};
