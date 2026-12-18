/**
 * Port : donne l'instant courant.
 *
 * L'heure vient du serveur, jamais du client, et peut être fixée dans les tests.
 */
export class Horloge {
  /** @returns {Date} */
  maintenant() {
    throw new Error(`${this.constructor.name} doit implémenter maintenant()`);
  }
}
