import { ErreurDomaine } from '../../../../noyau-partage/domaine/erreurs/erreur-domaine.js';

const LONGUEUR_MAX = 500;

/**
 * Objet valeur : raison donnée par l'administrateur qui refuse une vente (RG-06).
 *
 * Immuable et comparé par sa valeur, jamais par sa référence.
 */
export class MotifRefus {
  #valeur;

  /**
   * @param {string} texte
   * @throws {ErreurDomaine} si le texte est vide ou trop long.
   */
  constructor(texte) {
    if (typeof texte !== 'string' || texte.trim() === '') {
      throw new ErreurDomaine('Le motif de refus ne peut pas être vide');
    }
    if (texte.trim().length > LONGUEUR_MAX) {
      throw new ErreurDomaine(`Le motif de refus ne peut pas dépasser ${LONGUEUR_MAX} caractères`);
    }
    this.#valeur = texte.trim();
    Object.freeze(this);
  }

  get valeur() {
    return this.#valeur;
  }

  /** @returns {boolean} vrai si `autre` est un MotifRefus de même texte. */
  egale(autre) {
    return autre instanceof MotifRefus && autre.#valeur === this.#valeur;
  }
}
