import { ErreurDomaine } from '../../../../noyau-partage/domaine/erreurs/erreur-domaine.js';
import { Montant } from '../../../../noyau-partage/domaine/objets-valeurs/montant.js';

/**
 * Objet valeur : résultat d'une vente clôturée (RG-14, RG-15).
 *
 * Soit « Attribuée » (acquéreur et montant final), soit « Sans acquéreur » (aucun des deux).
 * Immuable et comparé par sa valeur, jamais par sa référence.
 */
export class ResultatVente {
  #acquereurId;
  #montantFinal;

  /**
   * @param {object} [resultat] vide si la vente est sans acquéreur
   * @param {string|null} [resultat.acquereurId]
   * @param {Montant|null} [resultat.montantFinal]
   * @throws {ErreurDomaine} si un seul des deux est renseigné, ou si le montant n'en est pas un.
   */
  constructor({ acquereurId = null, montantFinal = null } = {}) {
    if ((acquereurId === null) !== (montantFinal === null)) {
      throw new ErreurDomaine("L'acquéreur et le montant final doivent être renseignés ensemble");
    }
    if (montantFinal !== null && !(montantFinal instanceof Montant)) {
      throw new ErreurDomaine('Le montant final doit être un montant');
    }
    this.#acquereurId = acquereurId;
    this.#montantFinal = montantFinal;
    Object.freeze(this);
  }

  /** @returns {string|null} */
  get acquereurId() {
    return this.#acquereurId;
  }

  /** @returns {Montant|null} */
  get montantFinal() {
    return this.#montantFinal;
  }

  /** @returns {boolean} vrai si `autre` a le même acquéreur et le même montant final. */
  egale(autre) {
    return (
      autre instanceof ResultatVente &&
      this.#acquereurId === autre.#acquereurId &&
      (this.#montantFinal?.egale(autre.#montantFinal) ?? autre.#montantFinal === null)
    );
  }
}
