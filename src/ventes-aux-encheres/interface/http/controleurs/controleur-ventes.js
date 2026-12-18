import { representerVente } from './representation-vente.js';

/**
 * Traduit les requêtes HTTP en commandes, et les résultats en réponses.
 *
 * Aucune règle métier ici : le domaine refuse lui-même ce qui est invalide, et
 * l'intergiciel `gererErreurs` transforme ses erreurs en réponses.
 */
export class ControleurVentes {
  #casUtilisation;

  /** @param {object} casUtilisation les cas d'utilisation, par nom */
  constructor(casUtilisation) {
    this.#casUtilisation = casUtilisation;
  }

  creer = async (requete, reponse) => {
    const { dateOuverture, dateCloture, ...reste } = requete.body ?? {};
    const venteId = await this.#casUtilisation.creerVente.executer({
      ...reste,
      dateOuverture: versDate(dateOuverture),
      dateCloture: versDate(dateCloture),
    });
    await this.#repondreVente(reponse.status(201), venteId);
  };

  consulter = async (requete, reponse) => {
    await this.#repondreVente(reponse, requete.params.venteId);
  };

  valider = async (requete, reponse) => {
    const { venteId } = requete.params;
    const { administrateurId } = requete.body ?? {};
    await this.#casUtilisation.validerVente.executer({ venteId, administrateurId });
    await this.#repondreVente(reponse, venteId);
  };

  refuser = async (requete, reponse) => {
    const { venteId } = requete.params;
    const { administrateurId, motif } = requete.body ?? {};
    await this.#casUtilisation.refuserVente.executer({ venteId, administrateurId, motif });
    await this.#repondreVente(reponse, venteId);
  };

  ouvrir = async (requete, reponse) => {
    const { venteId } = requete.params;
    await this.#casUtilisation.ouvrirVente.executer({ venteId });
    await this.#repondreVente(reponse, venteId);
  };

  annuler = async (requete, reponse) => {
    const { venteId } = requete.params;
    const { demandeurId } = requete.body ?? {};
    await this.#casUtilisation.annulerVente.executer({ venteId, demandeurId });
    await this.#repondreVente(reponse, venteId);
  };

  consulterMontantMinimal = async (requete, reponse) => {
    const { venteId } = requete.params;
    reponse.json(await this.#casUtilisation.consulterMontantMinimal.executer({ venteId }));
  };

  encherir = async (requete, reponse) => {
    const { venteId } = requete.params;
    const { clientId, montant } = requete.body ?? {};
    const id = await this.#casUtilisation.encherir.executer({ venteId, clientId, montant });
    reponse.status(201).json({ id });
  };

  async #repondreVente(reponse, venteId) {
    reponse.json(representerVente(await this.#casUtilisation.consulterVente.executer({ venteId })));
  }
}

/** JSON n'a pas de dates. Ce qui n'est pas un texte est laissé tel quel : le domaine le refusera. */
function versDate(valeur) {
  return typeof valeur === 'string' ? new Date(valeur) : valeur;
}
