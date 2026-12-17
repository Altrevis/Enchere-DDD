import { DateOuvertureInvalide } from '../../erreurs/date-ouverture-invalide.js';

/**
 * Objet valeur : instant à partir duquel une vente accepte des enchères.
 *
 * Obligatoire et défini par le vendeur à la création de la vente (RG-04).
 * Immuable et comparé par sa valeur, jamais par sa référence.
 */
export class DateOuverture {
  #instant;

  /**
   * @param {Date} date
   * @throws {DateOuvertureInvalide} si la date est absente, ce n'est pas une Date ou c'est invalide.
   */
  constructor(date) {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
      throw new DateOuvertureInvalide();
    }
    this.#instant = date.getTime();
    Object.freeze(this);
  }

  /** @returns {Date} une copie : la modifier ne change pas l'objet valeur. */
  get valeur() {
    return new Date(this.#instant);
  }

  /** @returns {boolean} vrai si `autre` est une DateOuverture au même instant. */
  egale(autre) {
    return autre instanceof DateOuverture && autre.#instant === this.#instant;
  }
}
