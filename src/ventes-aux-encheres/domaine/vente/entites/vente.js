import { randomUUID } from 'node:crypto';
import { ErreurDomaine } from '../../../../noyau-partage/domaine/erreurs/erreur-domaine.js';
import { Identifiant } from '../../../../noyau-partage/domaine/objets-valeurs/identifiant.js';
import { AnnulationApresEnchere } from '../../erreurs/annulation-apres-enchere.js';
import { AnnulationImpossible } from '../../erreurs/annulation-impossible.js';
import { AnnulationNonAutorisee } from '../../erreurs/annulation-non-autorisee.js';
import { ConditionsVente } from '../objets-valeurs/conditions-vente.js';
import { MotifRefus } from '../objets-valeurs/motif-refus.js';
import { ResultatVente } from '../objets-valeurs/resultat-vente.js';
import { StatutVente, validerStatutVente } from '../objets-valeurs/statut-vente.js';
import { Enchere } from './enchere.js';
import { OuverturePrematuree } from '../../erreurs/ouverture-prematuree.js';
import { TransitionStatutInvalide } from '../../erreurs/transition-statut-invalide.js';

/**
 * Racine de l'agrégat Vente.
 *
 * Chaque objet valeur garantit sa propre cohérence, la racine garantit celle de l'ensemble.
 */
export class Vente {
  #id;
  #objetId;
  #vendeurId;
  #administrateurId;
  #statut;
  #motifRefus;
  #conditions;
  #encheres;
  #resultat;

  /**
   * Reconstitue une vente existante. Pour une nouvelle vente, utiliser `Vente.creer`.
   *
   * @param {object} vente
   * @param {string} vente.id
   * @param {string} vente.objetId
   * @param {string} vente.vendeurId
   * @param {string|null} [vente.administrateurId]
   * @param {string} [vente.statut] une valeur de StatutVente
   * @param {MotifRefus|null} [vente.motifRefus]
   * @param {ConditionsVente} vente.conditions
   * @param {Enchere[]} [vente.encheres] de la plus ancienne à la plus récente
   * @param {ResultatVente|null} [vente.resultat]
   */
  constructor({
    id,
    objetId,
    vendeurId,
    administrateurId = null,
    statut = StatutVente.EN_ATTENTE_VALIDATION,
    motifRefus = null,
    conditions,
    encheres = [],
    resultat = null,
  }) {
    if (!(conditions instanceof ConditionsVente)) {
      throw new ErreurDomaine('Les conditions de la vente sont obligatoires');
    }
    if (motifRefus !== null && !(motifRefus instanceof MotifRefus)) {
      throw new ErreurDomaine('Le motif de refus est invalide');
    }
    if (resultat !== null && !(resultat instanceof ResultatVente)) {
      throw new ErreurDomaine('Le résultat de la vente est invalide');
    }
    this.#encheres = validerEncheres(encheres);
    if (!this.#encheres.every((enchere) => enchere.montant.aMemeDeviseQue(conditions.prixDepart))) {
      throw new ErreurDomaine('Les enchères doivent être dans la devise de la vente');
    }
    const montantFinal = resultat?.montantFinal ?? null;
    if (montantFinal !== null && !montantFinal.aMemeDeviseQue(conditions.prixDepart)) {
      throw new ErreurDomaine('Le montant final doit être dans la devise de la vente');
    }

    this.#id = id;
    this.#objetId = new Identifiant(objetId, "L'objet de la vente");
    this.#vendeurId = new Identifiant(vendeurId, 'Le vendeur de la vente');
    this.#administrateurId =
      administrateurId === null ? null : new Identifiant(administrateurId, "L'administrateur de la vente");
    this.#statut = validerStatutVente(statut);
    this.#motifRefus = motifRefus;
    this.#conditions = conditions;
    this.#resultat = resultat;
  }

  /** Crée une nouvelle vente, en attente de validation (RG-06). */
  static creer({ objetId, vendeurId, conditions }) {
    return new Vente({ id: randomUUID(), objetId, vendeurId, conditions });
  }

  /** @returns {Montant} le montant à partir duquel la prochaine enchère peut être acceptée (INV-05). */
  montantMinimalProchaineEnchere() {
    return this.#conditions.montantMinimal(this.meilleureEnchere?.montant ?? null);
  }

  /**
   * Accepte l'enchère d'un client, qui devient enchérisseur sur cette vente.
   * Elle devient la meilleure enchère, et prolonge la vente si la clôture est proche (INV-07).
   *
   * @param {object} offre
   * @param {string} offre.encherisseurId
   * @param {Montant} offre.montant
   * @param {Date} offre.maintenant
   * @returns {Enchere} l'enchère acceptée.
   * @throws {ErreurDomaine} si l'enchère est refusée : la vente reste alors inchangée.
   */
  encherir({ encherisseurId, montant, maintenant }) {
    const enchere = new Enchere({ encherisseurId, montant, dateDepot: maintenant });

    if (this.#statut !== StatutVente.OUVERTE) {
      throw new ErreurDomaine("La vente n'est pas ouverte");
    }
    if (!this.#conditions.periode.contient(maintenant)) {
      throw new ErreurDomaine("L'enchère est en dehors de la période de la vente");
    }
    if (encherisseurId === this.#vendeurId.valeur) {
      throw new ErreurDomaine('Le vendeur ne peut pas enchérir sur sa propre vente');
    }
    const minimum = this.montantMinimalProchaineEnchere();
    if (!montant.estSuperieurOuEgalA(minimum)) {
      throw new ErreurDomaine(`L'enchère doit être d'au moins ${minimum.valeur} ${minimum.devise}`);
    }

    if (this.#conditions.periode.estDansLesDeuxDernieresMinutes(maintenant)) {
      this.#conditions = this.#conditions.prolonger();
    }
    this.#encheres.push(enchere);
    return enchere;
  }

  valider(administrateurId) {
    this.#exigerStatut(StatutVente.EN_ATTENTE_VALIDATION, 'valider');
    this.#administrateurId = new Identifiant(administrateurId, "L'administrateur de la vente");
    this.#statut = StatutVente.PROGRAMMEE;
  }

  refuser(administrateurId, motif = null) {
    this.#exigerStatut(StatutVente.EN_ATTENTE_VALIDATION, 'refuser');
    if (motif !== null && !(motif instanceof MotifRefus)) {
      throw new ErreurDomaine('Le motif de refus est invalide');
    }
    this.#administrateurId = new Identifiant(administrateurId, "L'administrateur de la vente");
    this.#motifRefus = motif;
    this.#statut = StatutVente.REFUSEE;
  }

  ouvrir(maintenant) {
    this.#exigerStatut(StatutVente.PROGRAMMEE, 'ouvrir');
    if (!(maintenant instanceof Date) || Number.isNaN(maintenant.getTime())) {
      throw new ErreurDomaine("L'instant courant doit être une date valide");
    }
    if (maintenant < this.#conditions.periode.dateOuverture.valeur) {
      throw new OuverturePrematuree();
    }
    this.#statut = StatutVente.OUVERTE;
  }

  #exigerStatut(attendu, action) {
    if (this.#statut !== attendu) {
      throw new TransitionStatutInvalide(action, this.#statut);
    }
  }

  get id() {
    return this.#id;
  }

  get objetId() {
    return this.#objetId.valeur;
  }

  get vendeurId() {
    return this.#vendeurId.valeur;
  }

  get administrateurId() {
    return this.#administrateurId?.valeur ?? null;
  }

  get statut() {
    return this.#statut;
  }

  /** @returns {MotifRefus|null} */
  get motifRefus() {
    return this.#motifRefus;
  }

  /** @returns {ConditionsVente} */
  get conditions() {
    return this.#conditions;
  }

  /** @returns {Enchere[]} une copie, de la plus ancienne à la plus récente */
  get encheres() {
    return [...this.#encheres];
  }

  /** @returns {Enchere|null} la dernière acceptée, car les montants sont strictement croissants */
  get meilleureEnchere() {
    return this.#encheres.at(-1) ?? null;
  }

  /** @returns {ResultatVente|null} null tant que la vente n'a pas de résultat */
  get resultat() {
    return this.#resultat;
  }

  /**
   * Le vendeur annule sa vente
   *
   * Possible tant que la vente est en attente de validation, programmée ou ouverte,
   * et qu'aucune enchère n'a été acceptée.
   * En cas de refus, la vente reste inchangée.
   *
   * @param {string} demandeurId le client qui demande l'annulation
   * @throws {AnnulationNonAutorisee} si le demandeur n'est pas le vendeur
   * @throws {AnnulationImpossible} si la vente est clôturée, refusée ou déjà annulée
   * @throws {AnnulationApresEnchere} si une enchère a déjà été acceptée
   */
  annuler(demandeurId) {
    if (demandeurId !== this.#vendeurId.valeur) {
      throw new AnnulationNonAutorisee();
    }
    if (!STATUTS_ANNULABLES.includes(this.#statut)) {
      throw new AnnulationImpossible();
    }
    if (this.#encheres.length > 0) {
      throw new AnnulationApresEnchere();
    }
    this.#statut = StatutVente.ANNULEE;
  }
}

const STATUTS_ANNULABLES = Object.freeze([
  StatutVente.EN_ATTENTE_VALIDATION,
  StatutVente.PROGRAMMEE,
  StatutVente.OUVERTE,
]);

function validerEncheres(encheres) {
  if (!Array.isArray(encheres) || !encheres.every((enchere) => enchere instanceof Enchere)) {
    throw new ErreurDomaine('Les enchères de la vente sont invalides');
  }
  const croissantes = encheres.every(
    (enchere, i) => i === 0 || !encheres[i - 1].montant.estSuperieurOuEgalA(enchere.montant),
  );
  if (!croissantes) {
    throw new ErreurDomaine('Les enchères de la vente doivent être strictement croissantes');
  }
  return [...encheres];
}
