import { ErreurDomaine } from '../erreurs/erreur-domaine.js';

const DEVISE_PAR_DEFAUT = 'EUR';

/**
 * Objet valeur : somme d'argent positive ou nulle, dans une devise.
 *
 * Immuable et comparé par sa valeur, jamais par sa référence.
 */
export class Montant {
  #valeur;
  #devise;

  /**
   * @param {number} valeur
   * @param {string} [devise] code ISO de 3 lettres majuscules, EUR par défaut
   * @throws {ErreurDomaine} si la valeur ou la devise est invalide.
   */
  constructor(valeur, devise = DEVISE_PAR_DEFAUT) {
    if (typeof valeur !== 'number' || !Number.isFinite(valeur)) {
      throw new ErreurDomaine('Un montant doit être un nombre');
    }
    if (valeur < 0) {
      throw new ErreurDomaine('Un montant ne peut pas être négatif');
    }
    if (arrondirAuCentime(valeur) !== valeur) {
      throw new ErreurDomaine('Un montant ne peut pas avoir plus de deux décimales');
    }
    if (typeof devise !== 'string' || !/^[A-Z]{3}$/.test(devise)) {
      throw new ErreurDomaine('La devise doit être un code ISO de 3 lettres majuscules');
    }
    this.#valeur = valeur;
    this.#devise = devise;
    Object.freeze(this);
  }

  get valeur() {
    return this.#valeur;
  }

  get devise() {
    return this.#devise;
  }

  estNul() {
    return this.#valeur === 0;
  }

  /** @param {Montant} autre */
  aMemeDeviseQue(autre) {
    return this.#devise === autre.#devise;
  }

  /**
   * @param {Montant} autre
   * @throws {ErreurDomaine} si les devises sont différentes.
   */
  estSuperieurOuEgalA(autre) {
    if (!this.aMemeDeviseQue(autre)) {
      throw new ErreurDomaine('Impossible de comparer des montants de devises différentes');
    }
    return this.#valeur >= autre.#valeur;
  }

  /**
   * @param {Montant} autre
   * @returns {Montant} un nouveau montant, égal à la somme des deux.
   * @throws {ErreurDomaine} si les devises sont différentes.
   */
  ajouter(autre) {
    if (!this.aMemeDeviseQue(autre)) {
      throw new ErreurDomaine("Impossible d'additionner des montants de devises différentes");
    }
    return new Montant(arrondirAuCentime(this.#valeur + autre.#valeur), this.#devise);
  }

  /** @returns {boolean} vrai si `autre` est un Montant de même valeur et de même devise. */
  egale(autre) {
    return autre instanceof Montant && autre.#valeur === this.#valeur && autre.#devise === this.#devise;
  }
}

/** Évite les erreurs des nombres à virgule : 1.1 + 2.2 vaut 3.3 et non 3.3000000000000003. */
function arrondirAuCentime(valeur) {
  return Math.round(valeur * 100) / 100;
}
