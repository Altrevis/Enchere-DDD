import { VenteIntrouvable } from '../../../domaine/erreurs/vente-introuvable.js';

/** Cas d'utilisation : consulter une vente. Simple lecture, la vente n'est pas modifiée. */
export class ConsulterVente {
  #depotVentes;

  /** @param {import('../../../domaine/depots/depot-ventes.js').DepotVentes} depotVentes */
  constructor(depotVentes) {
    this.#depotVentes = depotVentes;
  }

  /**
   * @param {object} requete
   * @param {string} requete.venteId
   * @returns {Promise<import('../../../domaine/vente/entites/vente.js').Vente>}
   * @throws {VenteIntrouvable} si la vente n'existe pas.
   */
  async executer({ venteId }) {
    const vente = await this.#depotVentes.trouverParId(venteId);
    if (!vente) {
      throw new VenteIntrouvable(venteId);
    }
    return vente;
  }
}
