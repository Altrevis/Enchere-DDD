import { randomUUID } from 'node:crypto';
import { ErreurDomaine } from '../../../../noyau-partage/domaine/erreurs/erreur-domaine.js';
import { DateCloture } from '../objets-valeurs/date-cloture.js';
import { DateOuverture } from '../objets-valeurs/date-ouverture.js';
import { PeriodeVente } from '../objets-valeurs/periode-vente.js';

export const StatutVente = Object.freeze({
  EN_ATTENTE_VALIDATION: 'EN_ATTENTE_VALIDATION',
  REFUSEE: 'REFUSEE',
  PROGRAMMEE: 'PROGRAMMEE',
  OUVERTE: 'OUVERTE',
  CLOTUREE: 'CLOTUREE',
  ANNULEE: 'ANNULEE',
});

const DEVISE_PAR_DEFAUT = 'EUR';
const LONGUEUR_MAX_MOTIF_REFUS = 500;

export class Vente {
  #id;
  #objetId;
  #vendeurId;
  #administrateurId;
  #statut;
  #motifRefus;
  #devise;
  #prixDepart;
  #incrementMinimal;
  #prixReserve;
  #periode;
  #acquereurId;
  #montantFinal;

  constructor({
    id,
    objetId,
    vendeurId,
    administrateurId = null,
    statut = StatutVente.EN_ATTENTE_VALIDATION,
    motifRefus = null,
    devise = DEVISE_PAR_DEFAUT,
    prixDepart,
    incrementMinimal,
    prixReserve = null,
    dateOuverture,
    dateCloture,
    acquereurId = null,
    montantFinal = null,
  }) {
    this.#id = id;
    this.#objetId = validerIdentifiant(objetId, "L'objet");
    this.#vendeurId = validerIdentifiant(vendeurId, 'Le vendeur');
    this.#administrateurId = administrateurId;
    this.#statut = validerStatut(statut);
    this.#motifRefus = validerMotifRefus(motifRefus);
    this.#devise = validerDevise(devise);

    this.#prixDepart = validerMontant(prixDepart, 'Le prix de départ');
    this.#incrementMinimal = validerMontant(incrementMinimal, "L'incrément minimal");
    if (this.#incrementMinimal === 0) {
      throw new ErreurDomaine("L'incrément minimal doit être strictement positif");
    }
    if (prixReserve !== null) {
      this.#prixReserve = validerMontant(prixReserve, 'Le prix de réserve');
      if (this.#prixReserve < this.#prixDepart) {
        throw new ErreurDomaine('Le prix de réserve ne peut pas être inférieur au prix de départ');
      }
    } else {
      this.#prixReserve = null;
    }

    this.#periode = new PeriodeVente(new DateOuverture(dateOuverture), new DateCloture(dateCloture));

    if ((acquereurId === null) !== (montantFinal === null)) {
      throw new ErreurDomaine("L'acquéreur et le montant final doivent être renseignés ensemble");
    }
    this.#acquereurId = acquereurId;
    this.#montantFinal = montantFinal === null ? null : validerMontant(montantFinal, 'Le montant final');
  }

  static creer({ objetId, vendeurId, devise, prixDepart, incrementMinimal, prixReserve, dateOuverture, dateCloture }) {
    return new Vente({
      id: randomUUID(),
      objetId,
      vendeurId,
      devise,
      prixDepart,
      incrementMinimal,
      prixReserve,
      dateOuverture,
      dateCloture,
    });
  }

  get id() {
    return this.#id;
  }

  get objetId() {
    return this.#objetId;
  }

  get vendeurId() {
    return this.#vendeurId;
  }

  get administrateurId() {
    return this.#administrateurId;
  }

  get statut() {
    return this.#statut;
  }

  get motifRefus() {
    return this.#motifRefus;
  }

  get devise() {
    return this.#devise;
  }

  get prixDepart() {
    return this.#prixDepart;
  }

  get incrementMinimal() {
    return this.#incrementMinimal;
  }

  get prixReserve() {
    return this.#prixReserve;
  }

  /** @returns {PeriodeVente} */
  get periode() {
    return this.#periode;
  }

  get dateOuverture() {
    return this.#periode.dateOuverture.valeur;
  }

  get dateCloture() {
    return this.#periode.dateCloture.valeur;
  }

  get acquereurId() {
    return this.#acquereurId;
  }

  get montantFinal() {
    return this.#montantFinal;
  }
}

function validerIdentifiant(valeur, champ) {
  if (typeof valeur !== 'string' || valeur.trim() === '') {
    throw new ErreurDomaine(`${champ} de la vente est obligatoire`);
  }
  return valeur;
}

function validerStatut(statut) {
  if (!Object.values(StatutVente).includes(statut)) {
    throw new ErreurDomaine(`Statut de vente inconnu : ${statut}`);
  }
  return statut;
}

function validerMotifRefus(motif) {
  if (motif === null) {
    return null;
  }
  if (typeof motif !== 'string' || motif.trim() === '') {
    throw new ErreurDomaine('Le motif de refus ne peut pas être vide');
  }
  if (motif.trim().length > LONGUEUR_MAX_MOTIF_REFUS) {
    throw new ErreurDomaine(`Le motif de refus ne peut pas dépasser ${LONGUEUR_MAX_MOTIF_REFUS} caractères`);
  }
  return motif.trim();
}

function validerDevise(devise) {
  if (typeof devise !== 'string' || !/^[A-Z]{3}$/.test(devise)) {
    throw new ErreurDomaine('La devise doit être un code ISO de 3 lettres majuscules');
  }
  return devise;
}

function validerMontant(valeur, champ) {
  if (typeof valeur !== 'number' || !Number.isFinite(valeur)) {
    throw new ErreurDomaine(`${champ} doit être un nombre`);
  }
  if (valeur < 0) {
    throw new ErreurDomaine(`${champ} ne peut pas être négatif`);
  }
  return valeur;
}
