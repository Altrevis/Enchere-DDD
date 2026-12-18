import { ErreurDomaine } from '../erreurs/erreur-domaine.js';

/**
 * Objet valeur : identifiant d'une entité (vendeur, objet, administrateur…).
 */
export class Identifiant {
  #valeur;

  /**
   * @param {string} valeur
   * @param {string} [libelle] désigne ce qui est identifié dans le message d'erreur
   * @throws {ErreurDomaine} si la valeur n'est pas une chaîne non vide.
   */
  constructor(valeur, libelle = "L'identifiant") {
    if (typeof valeur !== 'string' || valeur.trim() === '') {
      throw new ErreurDomaine(`${libelle} est obligatoire`);
    }
    this.#valeur = valeur;
    Object.freeze(this);
  }

  get valeur() {
    return this.#valeur;
  }

  /** @returns {boolean} vrai si `autre` est un Identifiant de même valeur. */
  egale(autre) {
    return autre instanceof Identifiant && autre.#valeur === this.#valeur;
  }
}
