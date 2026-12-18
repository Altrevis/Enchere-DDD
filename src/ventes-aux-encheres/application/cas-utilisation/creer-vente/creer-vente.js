import { Montant } from '../../../../noyau-partage/domaine/objets-valeurs/montant.js';
import { Objet } from '../../../domaine/vente/entites/objet.js';
import { Vente } from '../../../domaine/vente/entites/vente.js';
import { ConditionsVente } from '../../../domaine/vente/objets-valeurs/conditions-vente.js';
import { DateCloture } from '../../../domaine/vente/objets-valeurs/date-cloture.js';
import { DateOuverture } from '../../../domaine/vente/objets-valeurs/date-ouverture.js';
import { PeriodeVente } from '../../../domaine/vente/objets-valeurs/periode-vente.js';

/**
 * Cas d'utilisation : un vendeur crée une vente (étape 8, RG-04, RG-06).
 *
 * Il traduit la commande en objets du domaine, qui vérifient eux-mêmes les règles métier.
 */
export class CreerVente {
  #depotVentes;

  /** @param {import('../../../domaine/depots/depot-ventes.js').DepotVentes} depotVentes */
  constructor(depotVentes) {
    this.#depotVentes = depotVentes;
  }

  /**
   * @param {object} commande
   * @param {string} commande.vendeurId
   * @param {string} commande.titre titre de l'objet à vendre
   * @param {string} commande.description description de l'objet à vendre
   * @param {number} commande.prixDepart
   * @param {number} commande.incrementMinimal
   * @param {number} [commande.prixReserve]
   * @param {string} [commande.devise] EUR par défaut
   * @param {Date} commande.dateOuverture
   * @param {Date} commande.dateCloture
   * @returns {Promise<string>} l'identifiant de la vente, en attente de validation.
   * @throws {ErreurDomaine} si une règle métier n'est pas respectée : rien n'est alors enregistré.
   */
  async executer({
    vendeurId,
    titre,
    description,
    prixDepart,
    incrementMinimal,
    prixReserve = null,
    devise,
    dateOuverture,
    dateCloture,
  }) {
    const objet = Objet.decrire(titre, description);
    const conditions = new ConditionsVente({
      prixDepart: new Montant(prixDepart, devise),
      incrementMinimal: new Montant(incrementMinimal, devise),
      prixReserve: prixReserve === null ? null : new Montant(prixReserve, devise),
      periode: new PeriodeVente(new DateOuverture(dateOuverture), new DateCloture(dateCloture)),
    });
    const vente = Vente.creer({ objetId: objet.id, vendeurId, conditions });

    await this.#depotVentes.ajouter(vente, objet);

    return vente.id;
  }
}
