import { ErreurDomaine } from '../../../noyau-partage/domaine/erreurs/erreur-domaine.js';

/** La date d'ouverture n'est pas strictement antérieure à la date de clôture (INV-01). */
export class PeriodeVenteInvalide extends ErreurDomaine {
  constructor() {
    super("La date d'ouverture doit être strictement antérieure à la date de clôture.");
  }
}
