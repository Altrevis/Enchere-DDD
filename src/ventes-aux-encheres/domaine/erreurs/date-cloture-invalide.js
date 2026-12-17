import { ErreurDomaine } from '../../../noyau-partage/domaine/erreurs/erreur-domaine.js';

/** La date de clôture fournie n'est pas une date valide (RG-04). */
export class DateClotureInvalide extends ErreurDomaine {
  constructor() {
    super('La date de clôture doit être une date valide.');
  }
}
