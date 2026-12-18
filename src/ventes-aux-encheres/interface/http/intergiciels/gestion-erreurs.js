import { ErreurDomaine } from '../../../../noyau-partage/domaine/erreurs/erreur-domaine.js';
import { AnnulationApresEnchere } from '../../../domaine/erreurs/annulation-apres-enchere.js';
import { AnnulationImpossible } from '../../../domaine/erreurs/annulation-impossible.js';
import { AnnulationNonAutorisee } from '../../../domaine/erreurs/annulation-non-autorisee.js';
import { OuverturePrematuree } from '../../../domaine/erreurs/ouverture-prematuree.js';
import { TransitionStatutInvalide } from '../../../domaine/erreurs/transition-statut-invalide.js';
import { VenteIntrouvable } from '../../../domaine/erreurs/vente-introuvable.js';

/** Les erreurs du domaine absentes de cette liste donnent un code 422. */
const CODES_HTTP = new Map([
  [VenteIntrouvable, 404],
  [AnnulationNonAutorisee, 403],
  [AnnulationImpossible, 409],
  [AnnulationApresEnchere, 409],
  [OuverturePrematuree, 409],
  [TransitionStatutInvalide, 409],
]);

export function routeInconnue(requete, reponse) {
  reponse.status(404).json({
    erreur: 'RouteInconnue',
    message: `La route ${requete.method} ${requete.path} n'existe pas.`,
  });
}

/** Express reconnaît un gestionnaire d'erreurs à ses quatre paramètres. */
export function gererErreurs(erreur, _requete, reponse, suivant) {
  if (reponse.headersSent) {
    suivant(erreur);
    return;
  }
  if (erreur instanceof ErreurDomaine) {
    const code = CODES_HTTP.get(erreur.constructor) ?? 422;
    reponse.status(code).json({ erreur: erreur.name, message: erreur.message });
    return;
  }
  // Erreurs d'Express sur la requête elle-même : JSON mal formé, corps trop gros…
  if (erreur.status >= 400 && erreur.status < 500) {
    reponse.status(erreur.status).json({ erreur: 'RequeteInvalide', message: 'La requête est invalide.' });
    return;
  }
  console.error(erreur);
  reponse.status(500).json({ erreur: 'ErreurInterne', message: 'Une erreur interne est survenue.' });
}
