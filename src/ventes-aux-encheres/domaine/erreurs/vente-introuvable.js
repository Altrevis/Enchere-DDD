import { ErreurDomaine } from '../../../noyau-partage/domaine/erreurs/erreur-domaine.js';

/** Aucune vente ne correspond à l'identifiant demandé. */
export class VenteIntrouvable extends ErreurDomaine {
  constructor(venteId) {
    super(venteId === undefined ? "Cette vente n'existe pas." : `Aucune vente ne correspond à l'identifiant ${venteId}.`);
  }
}
