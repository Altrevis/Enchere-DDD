/**
 * Erreur levée quand une règle métier n'est pas respectée.
 *
 * Toutes les erreurs du domaine en héritent : la couche interface peut ainsi
 * les distinguer d'une erreur technique (base indisponible, bug…).
 */
export class ErreurDomaine extends Error {
  constructor(message) {
    super(message);
    this.name = new.target.name;
  }
}
