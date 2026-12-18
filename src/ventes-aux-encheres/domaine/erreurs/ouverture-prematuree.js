import { ErreurDomaine} from '../../../noyau-partage/erreurs/erreur-domaine.js'

export class OuverturePrematuree extends ErreurDomaine {
    constructor() {
        super(`Impossible d'ouvrir la vente aux enchères avant la date de début`)
    }
}