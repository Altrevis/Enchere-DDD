import { HorlogeSysteme } from '../ventes-aux-encheres/infrastructure/horloge/horloge-systeme.js';
import { DepotVentesEnMemoire } from '../ventes-aux-encheres/infrastructure/persistance/depot-ventes-en-memoire.js';
import { SolvabiliteSimulee } from '../ventes-aux-encheres/infrastructure/solvabilite/solvabilite-simulee.js';
import { creerApplication } from './application.js';

const PORT = process.env.PORT || 3000;

/** Clients de démonstration. Un client absent de cette liste n'a pas d'argent. */
const SOLDES = {
  'vendeur-1': 10_000,
  'client-2': 10_000,
  'client-3': 10_000,
  'client-pauvre': 50,
};

const application = creerApplication({
  depotVentes: new DepotVentesEnMemoire(),
  verificationSolvabilite: new SolvabiliteSimulee(SOLDES),
  horloge: new HorlogeSysteme(),
});

application.listen(PORT, (erreur) => {
  if (erreur) {
    throw erreur;
  }
  console.log(`API des ventes aux enchères : http://localhost:${PORT}`);
});
