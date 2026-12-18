import { DepotVentes } from '../../domaine/depots/depot-ventes.js';

/**
 * Dépôt en mémoire : les ventes sont perdues à l'arrêt du serveur.
 *
 * Toutes les lectures renvoient la même instance de la vente. Une enchère est donc toujours
 * vérifiée sur l'état le plus récent : deux enchères simultanées ne peuvent pas être acceptées
 * sur la même meilleure enchère. Un dépôt en base devra, lui, contrôler la version.
 */
export class DepotVentesEnMemoire extends DepotVentes {
  #ventes = new Map();
  #objets = new Map();

  async ajouter(vente, objet) {
    this.#objets.set(objet.id, objet);
    this.#ventes.set(vente.id, vente);
  }

  async trouverParId(id) {
    return this.#ventes.get(id) ?? null;
  }

  async enregistrer(vente) {
    this.#ventes.set(vente.id, vente);
  }
}
