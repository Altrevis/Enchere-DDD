import { randomUUID } from 'node:crypto';
import { ErreurDomaine } from '../../../../noyau-partage/domaine/erreurs/erreur-domaine.js';
import { Montant } from '../../../../noyau-partage/domaine/objets-valeurs/montant.js';

/**
 * Entité de l'agrégat Vente : offre d'un montant déposée par un enchérisseur.
 *
 * Elle ne se crée que par `Vente.encherir`, qui vérifie qu'elle est acceptable.
 * Une fois acceptée, elle ne change plus.
 */
export class Enchere {
  #id;
  #encherisseurId;
  #montant;
  #dateDepot;

  /**
   * @param {object} enchere
   * @param {string} [enchere.id] généré s'il n'est pas fourni
   * @param {string} enchere.encherisseurId identifiant du client qui enchérit
   * @param {Montant} enchere.montant
   * @param {Date} enchere.dateDepot
   */
  constructor({ id = randomUUID(), encherisseurId, montant, dateDepot }) {
    if (typeof encherisseurId !== 'string' || encherisseurId.trim() === '') {
      throw new ErreurDomaine("L'enchérisseur est obligatoire");
    }
    if (!(montant instanceof Montant)) {
      throw new ErreurDomaine("Le montant de l'enchère doit être un montant");
    }
    if (!(dateDepot instanceof Date) || Number.isNaN(dateDepot.getTime())) {
      throw new ErreurDomaine("La date de dépôt de l'enchère doit être une date valide");
    }
    this.#id = id;
    this.#encherisseurId = encherisseurId;
    this.#montant = montant;
    this.#dateDepot = new Date(dateDepot);
  }

  get id() {
    return this.#id;
  }

  get encherisseurId() {
    return this.#encherisseurId;
  }

  /** @returns {Montant} */
  get montant() {
    return this.#montant;
  }

  get dateDepot() {
    return new Date(this.#dateDepot);
  }
}
