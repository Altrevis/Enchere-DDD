import { VenteIntrouvable } from '../../../domaine/erreurs/vente-introuvable.js';

/** Cas d'utilisation : un administrateur valide une vente, qui devient programmée (étape 9, RG-06). */
export class ValiderVente {
  #depotVentes;

  /** @param {import('../../../domaine/depots/depot-ventes.js').DepotVentes} depotVentes */
  constructor(depotVentes) {
    this.#depotVentes = depotVentes;
  }

  /**
   * @param {object} commande
   * @param {string} commande.venteId
   * @param {string} commande.administrateurId
   * @returns {Promise<void>}
   * @throws {ErreurDomaine} si la validation est refusée : rien n'est alors enregistré.
   */
  async executer({ venteId, administrateurId }) {
    const vente = await this.#depotVentes.trouverParId(venteId);
    if (!vente) {
      throw new VenteIntrouvable(venteId);
    }

    vente.valider(administrateurId);

    await this.#depotVentes.enregistrer(vente);
  }
}
