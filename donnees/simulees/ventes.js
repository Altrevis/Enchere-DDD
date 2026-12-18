import { Vente } from '../../src/ventes-aux-encheres/domaine/vente/entites/vente.js';
import { StatutVente } from '../../src/ventes-aux-encheres/domaine/vente/objets-valeurs/statut-vente.js';
import { conditionsValides } from './conditions-vente.js';
import { dateClotureValide, dateOuvertureValide } from './dates.js';

/** Vente ouverte de `vendeur-1` : départ 100 €, incrément 10 €, sans enchère. */
export const venteOuverte = (surcharges = {}) =>
  new Vente({
    id: 'vente-1',
    objetId: 'objet-1',
    vendeurId: 'vendeur-1',
    statut: StatutVente.OUVERTE,
    conditions: conditionsValides(),
    ...surcharges,
  });

/** Instant situé dans la période, loin de la clôture. */
export const pendantLaVente = () => new Date(dateOuvertureValide().getTime() + 60 * 60 * 1000);

export const avantLaCloture = (millisecondes) => new Date(dateClotureValide().getTime() - millisecondes);
