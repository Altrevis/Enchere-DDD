import { ErreurDomaine } from '../../../../noyau-partage/domaine/erreurs/erreur-domaine.js';
import { Montant } from '../../../../noyau-partage/domaine/objets-valeurs/montant.js';
import { PeriodeVente } from './periode-vente.js';

/**
 * Objet valeur : conditions fixées par le vendeur à la création de la vente (RG-04, RG-05).
 *
 * Garantit leur cohérence (INV-01) : des conditions incohérentes ne peuvent pas exister.
 * Immuable et comparé par sa valeur, jamais par sa référence.
 */
export class ConditionsVente {
  #prixDepart;
  #incrementMinimal;
  #prixReserve;
  #periode;

  /**
   * @param {object} conditions
   * @param {Montant} conditions.prixDepart
   * @param {Montant} conditions.incrementMinimal
   * @param {Montant|null} [conditions.prixReserve]
   * @param {PeriodeVente} conditions.periode
   * @throws {ErreurDomaine} si une condition manque ou si elles sont incohérentes.
   */
  constructor({ prixDepart, incrementMinimal, prixReserve = null, periode }) {
    verifierMontant(prixDepart, 'Le prix de départ');
    verifierMontant(incrementMinimal, "L'incrément minimal");
    if (prixReserve !== null) {
      verifierMontant(prixReserve, 'Le prix de réserve');
    }
    if (!(periode instanceof PeriodeVente)) {
      throw new ErreurDomaine('La période de la vente est obligatoire');
    }

    const montants = [incrementMinimal, prixReserve].filter((montant) => montant !== null);
    if (!montants.every((montant) => montant.aMemeDeviseQue(prixDepart))) {
      throw new ErreurDomaine("Tous les montants d'une vente doivent être dans la même devise");
    }
    if (incrementMinimal.estNul()) {
      throw new ErreurDomaine("L'incrément minimal doit être strictement positif");
    }
    if (prixReserve !== null && !prixReserve.estSuperieurOuEgalA(prixDepart)) {
      throw new ErreurDomaine('Le prix de réserve ne peut pas être inférieur au prix de départ');
    }

    this.#prixDepart = prixDepart;
    this.#incrementMinimal = incrementMinimal;
    this.#prixReserve = prixReserve;
    this.#periode = periode;
    Object.freeze(this);
  }

  /** @returns {Montant} */
  get prixDepart() {
    return this.#prixDepart;
  }

  /** @returns {Montant} */
  get incrementMinimal() {
    return this.#incrementMinimal;
  }

  /** @returns {Montant|null} */
  get prixReserve() {
    return this.#prixReserve;
  }

  /** @returns {PeriodeVente} */
  get periode() {
    return this.#periode;
  }

  /**
   * @param {Montant|null} meilleurMontant montant de la meilleure enchère, null s'il n'y en a pas
   * @returns {Montant} le montant minimal de la prochaine enchère (RG-09, RG-10).
   */
  montantMinimal(meilleurMontant) {
    return meilleurMontant === null ? this.#prixDepart : meilleurMontant.ajouter(this.#incrementMinimal);
  }

  /** @returns {ConditionsVente} les mêmes conditions, avec une période prolongée (INV-07). */
  prolonger() {
    return new ConditionsVente({
      prixDepart: this.#prixDepart,
      incrementMinimal: this.#incrementMinimal,
      prixReserve: this.#prixReserve,
      periode: this.#periode.prolonger(),
    });
  }

  /** @returns {boolean} vrai si `autre` contient exactement les mêmes conditions. */
  egale(autre) {
    return (
      autre instanceof ConditionsVente &&
      this.#prixDepart.egale(autre.#prixDepart) &&
      this.#incrementMinimal.egale(autre.#incrementMinimal) &&
      (this.#prixReserve?.egale(autre.#prixReserve) ?? autre.#prixReserve === null) &&
      this.#periode.egale(autre.#periode)
    );
  }
}

function verifierMontant(valeur, champ) {
  if (!(valeur instanceof Montant)) {
    throw new ErreurDomaine(`${champ} doit être un montant`);
  }
}
