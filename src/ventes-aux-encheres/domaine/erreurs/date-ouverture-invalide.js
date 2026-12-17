import { ErreurDomaine } from '../../../noyau-partage/domaine/erreurs/erreur-domaine.js';

/** La date d'ouverture fournie n'est pas une date valide (RG-04). */
export class DateOuvertureInvalide extends ErreurDomaine {
  constructor() {
    super("La date d'ouverture doit être une date valide.");
  }
}
