import { VenteIntrouvable } from '../../../domaine/erreurs/vente-introuvable.js';

/** Cas d'utilisation : le système ouvre une vente programmée (étapes 11 et 12, INV-03). */
export class OuvrirVente {
  #depotVentes;
  #horloge;

  /**
   * @param {object} dependances
   * @param {import('../../../domaine/depots/depot-ventes.js').DepotVentes} dependances.depotVentes
   * @param {import('../../ports/horloge.js').Horloge} dependances.horloge
   */
  constructor({ depotVentes, horloge }) {
    this.#depotVentes = depotVentes;
    this.#horloge = horloge;
  }

  /**
   * @param {object} commande
   * @param {string} commande.venteId
   * @returns {Promise<void>}
   * @throws {ErreurDomaine} si la vente ne peut pas s'ouvrir : rien n'est alors enregistré.
   */
  async executer({ venteId }) {
    const vente = await this.#depotVentes.trouverParId(venteId);
    if (!vente) {
      throw new VenteIntrouvable(venteId);
    }

    vente.ouvrir(this.#horloge.maintenant());

    await this.#depotVentes.enregistrer(vente);
  }
}
