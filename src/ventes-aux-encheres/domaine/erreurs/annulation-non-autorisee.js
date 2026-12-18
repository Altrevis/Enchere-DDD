import { ErreurDomaine } from '../../../noyau-partage/domaine/erreurs/erreur-domaine.js';

/** Un autre client que le vendeur demande l'annulation de la vente (RG-13). */
export class AnnulationNonAutorisee extends ErreurDomaine {
  constructor() {
    super('Seul le vendeur peut annuler sa vente.');
  }
}
