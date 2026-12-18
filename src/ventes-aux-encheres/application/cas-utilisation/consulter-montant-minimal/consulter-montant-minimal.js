import { VenteIntrouvable } from '../../../domaine/erreurs/vente-introuvable.js';

/**
 * Cas d'utilisation : un client consulte le montant minimal de la prochaine enchère
 * (étape 15, RG-09, RG-10).
 *
 * Simple lecture : la vente n'est pas modifiée et le client ne devient pas enchérisseur.
 */
export class ConsulterMontantMinimal {
  #depotVentes;

  /** @param {import('../../../domaine/depots/depot-ventes.js').DepotVentes} depotVentes */
  constructor(depotVentes) {
    this.#depotVentes = depotVentes;
  }

  /**
   * @param {object} requete
   * @param {string} requete.venteId
   * @returns {Promise<{valeur: number, devise: string}>}
   * @throws {VenteIntrouvable} si la vente n'existe pas.
   */
  async executer({ venteId }) {
    const vente = await this.#depotVentes.trouverParId(venteId);
    if (!vente) {
      throw new VenteIntrouvable();
    }

    const { valeur, devise } = vente.montantMinimalProchaineEnchere();
    return { valeur, devise };
  }
}
