import { VenteIntrouvable } from '../../../domaine/erreurs/vente-introuvable.js';

/**
 * Cas d'utilisation : un vendeur annule sa vente (étapes 13 et 14, RG-13, INV-08).
 *
 * La vente vérifie elle-même que le demandeur est son vendeur et qu'elle peut encore être annulée.
 */
export class AnnulerVente {
  #depotVentes;

  /** @param {import('../../../domaine/depots/depot-ventes.js').DepotVentes} depotVentes */
  constructor(depotVentes) {
    this.#depotVentes = depotVentes;
  }

  /**
   * @param {object} commande
   * @param {string} commande.venteId
   * @param {string} commande.demandeurId
   * @returns {Promise<void>}
   * @throws {ErreurDomaine}
   */
  async executer({ venteId, demandeurId }) {
    const vente = await this.#depotVentes.trouverParId(venteId);
    if (vente === null) {
      throw new VenteIntrouvable(venteId);
    }

    vente.annuler(demandeurId);

    await this.#depotVentes.enregistrer(vente);
  }
}
