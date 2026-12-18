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

  /**
   * @param {string} _id
   * @returns {Promise<import('../vente/entites/vente.js').Vente|null>} null si elle n'existe pas.
   */
  async trouverParId(_id) {
    throw new Error(`${this.constructor.name} doit implémenter trouverParId()`);
  }

  /**
   * Enregistre les changements d'une vente existante, avec ses enchères.
   *
   * L'implémentation doit refuser l'enregistrement si la vente a été modifiée depuis sa
   * lecture : deux enchères simultanées ne doivent pas être acceptées toutes les deux.
   *
   * @param {import('../vente/entites/vente.js').Vente} _vente
   * @returns {Promise<void>}
   */
  async enregistrer(_vente) {
    throw new Error(`${this.constructor.name} doit implémenter enregistrer()`);
  }
}
