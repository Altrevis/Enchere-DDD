import { Montant } from '../../src/noyau-partage/domaine/objets-valeurs/montant.js';
import { Enchere } from '../../src/ventes-aux-encheres/domaine/vente/entites/enchere.js';

/**
 * Enchères simulées, telles qu'un dépôt les lirait dans la table `enchere`
 * */

export const lignesEnchere = () => [
  {
    id: 'enchere-1',
    vente_id: 'v1',
    encherisseur_id: 'client-2',
    montant: '100.00',
    date_depot: new Date('2027-01-11T10:00:00.000Z'),
  },
  {
    id: 'enchere-2',
    vente_id: 'v1',
    encherisseur_id: 'client-3',
    montant: '110.00',
    date_depot: new Date('2027-01-12T15:30:00.000Z'),
  },
];

export const versEnchere = (ligne, devise = 'EUR') =>
  new Enchere({
    id: ligne.id,
    encherisseurId: ligne.encherisseur_id,
    montant: new Montant(Number(ligne.montant), devise),
    dateDepot: ligne.date_depot,
  });

/** Enchères acceptées de la vente `v1`. */
export const encheresAcceptees = () => lignesEnchere().map((ligne) => versEnchere(ligne));
