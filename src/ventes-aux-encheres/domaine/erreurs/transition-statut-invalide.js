import { ErreurDomaine } from '../../../noyau-partage/domaine/erreurs/erreur-domaine.js'

export class TransitionStatutInvalide extends ErreurDomaine {
    constructor(action, statut) {
        super(`Impossible de ${action} un lot avec le statut ${statut}`)
    }
}