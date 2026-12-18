import { Router } from 'express';

/** @param {import('../controleurs/controleur-ventes.js').ControleurVentes} controleur */
export function creerRoutesVentes(controleur) {
  const routes = Router();

  routes.post('/', controleur.creer);
  routes.get('/:venteId', controleur.consulter);
  routes.post('/:venteId/valider', controleur.valider);
  routes.post('/:venteId/refuser', controleur.refuser);
  routes.post('/:venteId/ouvrir', controleur.ouvrir);
  routes.post('/:venteId/annuler', controleur.annuler);
  routes.get('/:venteId/montant-minimal', controleur.consulterMontantMinimal);
  routes.post('/:venteId/encheres', controleur.encherir);

  return routes;
}
