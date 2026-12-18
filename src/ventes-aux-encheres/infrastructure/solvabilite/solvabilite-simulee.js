import { VerificationSolvabilite } from '../../domaine/services/verification-solvabilite.js';

/** Remplace un prestataire de paiement : chaque client a un solde fixe, nul s'il est inconnu. */
export class SolvabiliteSimulee extends VerificationSolvabilite {
  #soldes;

  /** @param {Record<string, number>} soldes solde de chaque client, par identifiant */
  constructor(soldes) {
    super();
    this.#soldes = new Map(Object.entries(soldes));
  }

  async peutPayer(clientId, montant) {
    return (this.#soldes.get(clientId) ?? 0) >= montant.valeur;
  }
}
