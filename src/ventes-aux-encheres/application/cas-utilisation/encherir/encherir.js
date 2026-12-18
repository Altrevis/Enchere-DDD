import { Montant } from '../../../../noyau-partage/domaine/objets-valeurs/montant.js';
import { VenteIntrouvable } from '../../../domaine/erreurs/vente-introuvable.js';

/**
 * Cas d'utilisation : un client dépose une enchère et devient enchérisseur
 * sur cette vente (étape 16, RG-07 à RG-12).
 */
export class Encherir {
  #depotVentes;
  #verificationSolvabilite;
  #horloge;

  /**
   * @param {object} dependances
   * @param {import('../../../domaine/depots/depot-ventes.js').DepotVentes} dependances.depotVentes
   * @param {import('../../../domaine/services/verification-solvabilite.js').VerificationSolvabilite} dependances.verificationSolvabilite
   * @param {import('../../ports/horloge.js').Horloge} dependances.horloge
   */
  constructor({ depotVentes, verificationSolvabilite, horloge }) {
    this.#depotVentes = depotVentes;
    this.#verificationSolvabilite = verificationSolvabilite;
    this.#horloge = horloge;
  }

  /**
   * @param {object} commande
   * @param {string} commande.venteId
   * @param {string} commande.clientId client qui enchérit
   * @param {number} commande.montant dans la devise de la vente
   * @returns {Promise<string>} l'identifiant de l'enchère acceptée.
   * @throws {VenteIntrouvable} si la vente n'existe pas.
   * @throws {ErreurDomaine} si l'enchère est refusée : rien n'est alors enregistré.
   */
  async executer({ venteId, clientId, montant }) {
    const maintenant = this.#horloge.maintenant();
    const vente = await this.#depotVentes.trouverParId(venteId);
    if (!vente) {
      throw new VenteIntrouvable();
    }

    const montantPropose = new Montant(montant, vente.conditions.prixDepart.devise);
    await this.#verificationSolvabilite.exigerSolvabilite(clientId, montantPropose);
    const enchere = vente.encherir({ encherisseurId: clientId, montant: montantPropose, maintenant });

    await this.#depotVentes.enregistrer(vente);

    return enchere.id;
  }
}
