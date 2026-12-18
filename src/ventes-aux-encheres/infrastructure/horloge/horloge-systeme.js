import { Horloge } from '../../application/ports/horloge.js';

/** Donne l'heure du serveur. */
export class HorlogeSysteme extends Horloge {
  maintenant() {
    return new Date();
  }
}
