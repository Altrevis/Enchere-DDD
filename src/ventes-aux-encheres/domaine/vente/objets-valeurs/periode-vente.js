import { DateCloture } from './date-cloture.js';
import { DateOuverture } from './date-ouverture.js';
import { DateClotureInvalide } from '../../erreurs/date-cloture-invalide.js';
import { DateOuvertureInvalide } from '../../erreurs/date-ouverture-invalide.js';
import { PeriodeVenteInvalide } from '../../erreurs/periode-vente-invalide.js';

/**
 * Objet valeur : période pendant laquelle une vente accepte des enchères.
 *
 * Garantit que l'ouverture est strictement antérieure à la clôture (INV-01) :
 * une période aux dates inversées ne peut pas exister.
 * Immuable et comparé par sa valeur, jamais par sa référence.
 */
export class PeriodeVente {
  #dateOuverture;
  #dateCloture;

  /**
   * @param {DateOuverture} dateOuverture
   * @param {DateCloture} dateCloture
   * @throws {DateOuvertureInvalide} si `dateOuverture` n'est pas une DateOuverture.
   * @throws {DateClotureInvalide} si `dateCloture` n'est pas une DateCloture.
   * @throws {PeriodeVenteInvalide} si l'ouverture n'est pas strictement antérieure à la clôture.
   */
  constructor(dateOuverture, dateCloture) {
    if (!(dateOuverture instanceof DateOuverture)) {
      throw new DateOuvertureInvalide();
    }
    if (!(dateCloture instanceof DateCloture)) {
      throw new DateClotureInvalide();
    }
    if (dateOuverture.valeur >= dateCloture.valeur) {
      throw new PeriodeVenteInvalide();
    }
    this.#dateOuverture = dateOuverture;
    this.#dateCloture = dateCloture;
    Object.freeze(this);
  }

  /** @returns {DateOuverture} */
  get dateOuverture() {
    return this.#dateOuverture;
  }

  /** @returns {DateCloture} */
  get dateCloture() {
    return this.#dateCloture;
  }

  /** @returns {boolean} vrai si `autre` est une PeriodeVente aux mêmes dates. */
  egale(autre) {
    return (
      autre instanceof PeriodeVente &&
      this.#dateOuverture.egale(autre.#dateOuverture) &&
      this.#dateCloture.egale(autre.#dateCloture)
    );
  }
}
