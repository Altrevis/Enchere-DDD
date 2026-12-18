/**
 * Contrat du dépôt de l'agrégat Vente.
 *
 * Le domaine définit ce dont il a besoin, l'infrastructure l'implémente
 * (mémoire, PostgreSQL…) en héritant de cette classe.
 */
export class DepotVentes {
  /**
   * Ajoute une nouvelle vente avec l'objet vendu, qui fait partie du même agrégat :
   * les deux sont enregistrés ensemble, ou aucun des deux.
   *
   * @param {import('../vente/entites/vente.js').Vente} _vente
   * @param {import('../vente/entites/objet.js').Objet} _objet
   * @returns {Promise<void>}
   */
  async ajouter(_vente, _objet) {
    throw new Error(`${this.constructor.name} doit implémenter ajouter()`);
  }
}
