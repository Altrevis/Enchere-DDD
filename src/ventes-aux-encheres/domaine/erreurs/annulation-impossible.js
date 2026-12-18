import { ErreurDomaine } from '../../../noyau-partage/domaine/erreurs/erreur-domaine.js';

/** La vente est déjà clôturée, refusée ou annulée : elle ne peut plus être annulée (INV-08). */
export class AnnulationImpossible extends ErreurDomaine {
  constructor() {
    super('Une vente clôturée, refusée ou déjà annulée ne peut pas être annulée.');
  }
}
