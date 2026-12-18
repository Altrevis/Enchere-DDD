import { ErreurDomaine } from '../../../../noyau-partage/domaine/erreurs/erreur-domaine.js';

/** Objet valeur énuméré : étape du cycle de vie d'une vente. */
export const StatutVente = Object.freeze({
  EN_ATTENTE_VALIDATION: 'EN_ATTENTE_VALIDATION',
  REFUSEE: 'REFUSEE',
  PROGRAMMEE: 'PROGRAMMEE',
  OUVERTE: 'OUVERTE',
  CLOTUREE: 'CLOTUREE',
  ANNULEE: 'ANNULEE',
});

/** @throws {ErreurDomaine} si le statut n'existe pas. */
export function validerStatutVente(statut) {
  if (!Object.values(StatutVente).includes(statut)) {
    throw new ErreurDomaine(`Statut de vente inconnu : ${statut}`);
  }
  return statut;
}
