import { DateClotureInvalide } from '../../erreurs/date-cloture-invalide.js';

/**
 * Objet valeur : instant à partir duquel une vente n'accepte plus d'enchères.
 *
 * Obligatoire et défini par le vendeur à la création de la vente (RG-04).
 * Immuable et comparé par sa valeur, jamais par sa référence.
 */
export class DateCloture {
  #instant;

  /**
   * @param {Date} date
   * @throws {DateClotureInvalide} si la date est absente, n'est pas une Date ou est invalide.
   */
  constructor(date) {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
      throw new DateClotureInvalide();
    }
    this.#instant = date.getTime();
    Object.freeze(this);
  }

  /** @returns {Date} une copie : la modifier ne change pas l'objet valeur. */
  get valeur() {
    return new Date(this.#instant);
  }

  /** @returns {boolean} vrai si `autre` est une DateCloture au même instant. */
  egale(autre) {
    return autre instanceof DateCloture && autre.#instant === this.#instant;
  }
}
