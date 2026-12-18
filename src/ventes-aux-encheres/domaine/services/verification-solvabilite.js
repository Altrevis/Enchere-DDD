import { ErreurDomaine } from '../../../noyau-partage/domaine/erreurs/erreur-domaine.js';

/**
 * Service de domaine : vérifie qu'un client peut payer un montant (RG-11).
 *
 * La Vente ne connaît pas le solde des clients. Le domaine porte la règle,
 * l'infrastructure implémente `peutPayer` (prestataire de paiement, simulation…).
 */
export class VerificationSolvabilite {
  /**
   * @param {string} _clientId
   * @param {import('../../../noyau-partage/domaine/objets-valeurs/montant.js').Montant} _montant
   * @returns {Promise<boolean>}
   */
  async peutPayer(_clientId, _montant) {
    throw new Error(`${this.constructor.name} doit implémenter peutPayer()`);
  }

  /** @throws {ErreurDomaine} si le client ne peut pas payer ce montant. */
  async exigerSolvabilite(clientId, montant) {
    if ((await this.peutPayer(clientId, montant)) !== true) {
      throw new ErreurDomaine("L'enchérisseur ne dispose pas des fonds nécessaires");
    }
  }
}
