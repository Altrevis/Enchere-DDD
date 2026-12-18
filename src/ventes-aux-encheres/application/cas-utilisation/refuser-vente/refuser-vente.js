import { VenteIntrouvable } from '../../../domaine/erreurs/vente-introuvable.js';
import { MotifRefus } from '../../../domaine/vente/objets-valeurs/motif-refus.js';

/** Cas d'utilisation : un administrateur refuse une vente (étape 10, RG-06). */
export class RefuserVente {
  #depotVentes;

  /** @param {import('../../../domaine/depots/depot-ventes.js').DepotVentes} depotVentes */
  constructor(depotVentes) {
    this.#depotVentes = depotVentes;
  }

  /**
   * @param {object} commande
   * @param {string} commande.venteId
   * @param {string} commande.administrateurId
   * @param {string|null} [commande.motif]
   * @returns {Promise<void>}
   * @throws {ErreurDomaine} si le refus est invalide : rien n'est alors enregistré.
   */
  async executer({ venteId, administrateurId, motif = null }) {
    const vente = await this.#depotVentes.trouverParId(venteId);
    if (!vente) {
      throw new VenteIntrouvable(venteId);
    }

    vente.refuser(administrateurId, motif === null ? null : new MotifRefus(motif));

    await this.#depotVentes.enregistrer(vente);
  }
}
