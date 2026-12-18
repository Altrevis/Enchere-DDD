import { ErreurDomaine } from '../../../noyau-partage/domaine/erreurs/erreur-domaine.js';

/** Une enchère a déjà été acceptée : la vente ne peut plus être annulée (RG-13, INV-08). */
export class AnnulationApresEnchere extends ErreurDomaine {
  constructor() {
    super("Une vente ne peut plus être annulée dès qu'une enchère a été acceptée.");
  }
}
