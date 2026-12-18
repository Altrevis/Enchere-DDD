import { Montant } from '../../src/noyau-partage/domaine/objets-valeurs/montant.js';
import { ConditionsVente } from '../../src/ventes-aux-encheres/domaine/vente/objets-valeurs/conditions-vente.js';
import { DateCloture } from '../../src/ventes-aux-encheres/domaine/vente/objets-valeurs/date-cloture.js';
import { DateOuverture } from '../../src/ventes-aux-encheres/domaine/vente/objets-valeurs/date-ouverture.js';
import { PeriodeVente } from '../../src/ventes-aux-encheres/domaine/vente/objets-valeurs/periode-vente.js';
import { dateClotureValide, dateOuvertureValide } from './dates.js';

export const periodeValide = () =>
  new PeriodeVente(new DateOuverture(dateOuvertureValide()), new DateCloture(dateClotureValide()));

/** Conditions valides, dont certaines peuvent être remplacées pour les besoins d'un test. */
export const conditionsValides = (surcharges = {}) =>
  new ConditionsVente({
    prixDepart: new Montant(100),
    incrementMinimal: new Montant(10),
    prixReserve: new Montant(150),
    periode: periodeValide(),
    ...surcharges,
  });
