import { randomUUID } from 'node:crypto';
import { ErreurDomaine } from '../../../../noyau-partage/domaine/erreurs/erreur-domaine.js';
import { ConditionsVente } from '../objets-valeurs/conditions-vente.js';
import { MotifRefus } from '../objets-valeurs/motif-refus.js';
import { ResultatVente } from '../objets-valeurs/resultat-vente.js';
import { StatutVente, validerStatutVente } from '../objets-valeurs/statut-vente.js';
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
    const montantFinal = resultat?.montantFinal ?? null;
    if (montantFinal !== null && !montantFinal.aMemeDeviseQue(conditions.prixDepart)) {
      throw new ErreurDomaine('Le montant final doit être dans la devise de la vente');
    }

    this.#id = id;
    this.#objetId = validerIdentifiant(objetId, "L'objet");
    this.#vendeurId = validerIdentifiant(vendeurId, 'Le vendeur');
    this.#administrateurId = administrateurId;
    this.#statut = validerStatutVente(statut);
    this.#motifRefus = motifRefus;
    this.#conditions = conditions;
    this.#resultat = resultat;
  }

  /** Crée une nouvelle vente, en attente de validation (RG-06). */
  static creer({ objetId, vendeurId, conditions }) {
    return new Vente({ id: randomUUID(), objetId, vendeurId, conditions });
  }

  valider(administrateurId) {
    this.#exigerStatut(StatutVente.EN_ATTENTE_VALIDATION, 'valider');
    this.#administrateurId = validerIdentifiant(administrateurId, "L'administrateur");
    this.#statut = StatutVente.PROGRAMMEE;
  }

  refuser(administrateurId, motif = null) {
    this.#exigerStatut(StatutVente.EN_ATTENTE_VALIDATION, 'refuser');
    if (motif !== null && !(motif instanceof MotifRefus)) {
      throw new ErreurDomaine('Le motif de refus est invalide');
    }
    this.#administrateurId = validerIdentifiant(administrateurId, "L'administrateur");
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

  /** @returns {MotifRefus|null} */
  get motifRefus() {
    return this.#motifRefus;
  }

  /** @returns {ConditionsVente} */
  get conditions() {
    return this.#conditions;
  }

  /** @returns {ResultatVente|null} null tant que la vente n'a pas de résultat */
  get resultat() {
    return this.#resultat;
  }
}

function validerIdentifiant(valeur, champ) {
  if (typeof valeur !== 'string' || valeur.trim() === '') {
    throw new ErreurDomaine(`${champ} de la vente est obligatoire`);
  }
  return valeur;
}
