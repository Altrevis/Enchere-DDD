import express from 'express';
import { AnnulerVente } from '../ventes-aux-encheres/application/cas-utilisation/annuler-vente/annuler-vente.js';
import { ConsulterMontantMinimal } from '../ventes-aux-encheres/application/cas-utilisation/consulter-montant-minimal/consulter-montant-minimal.js';
import { ConsulterVente } from '../ventes-aux-encheres/application/cas-utilisation/consulter-vente/consulter-vente.js';
import { CreerVente } from '../ventes-aux-encheres/application/cas-utilisation/creer-vente/creer-vente.js';
import { Encherir } from '../ventes-aux-encheres/application/cas-utilisation/encherir/encherir.js';
import { OuvrirVente } from '../ventes-aux-encheres/application/cas-utilisation/ouvrir-vente/ouvrir-vente.js';
import { RefuserVente } from '../ventes-aux-encheres/application/cas-utilisation/refuser-vente/refuser-vente.js';
import { ValiderVente } from '../ventes-aux-encheres/application/cas-utilisation/valider-vente/valider-vente.js';
import { ControleurVentes } from '../ventes-aux-encheres/interface/http/controleurs/controleur-ventes.js';
import { gererErreurs, routeInconnue } from '../ventes-aux-encheres/interface/http/intergiciels/gestion-erreurs.js';
import { creerRoutesVentes } from '../ventes-aux-encheres/interface/http/routes/routes-ventes.js';

/**
 * Assemble l'application Express. L'infrastructure est reçue en paramètre, ce qui permet
 * aux tests de fixer l'heure.
 *
 * @param {object} infrastructure
 * @param {import('../ventes-aux-encheres/domaine/depots/depot-ventes.js').DepotVentes} infrastructure.depotVentes
 * @param {import('../ventes-aux-encheres/domaine/services/verification-solvabilite.js').VerificationSolvabilite} infrastructure.verificationSolvabilite
 * @param {import('../ventes-aux-encheres/application/ports/horloge.js').Horloge} infrastructure.horloge
 */
export function creerApplication({ depotVentes, verificationSolvabilite, horloge }) {
  const controleur = new ControleurVentes({
    creerVente: new CreerVente(depotVentes),
    consulterVente: new ConsulterVente(depotVentes),
    validerVente: new ValiderVente(depotVentes),
    refuserVente: new RefuserVente(depotVentes),
    ouvrirVente: new OuvrirVente({ depotVentes, horloge }),
    annulerVente: new AnnulerVente(depotVentes),
    consulterMontantMinimal: new ConsulterMontantMinimal(depotVentes),
    encherir: new Encherir({ depotVentes, verificationSolvabilite, horloge }),
  });

  const application = express();
  application.use(express.json());
  application.use('/ventes', creerRoutesVentes(controleur));
  application.use(routeInconnue);
  application.use(gererErreurs);
  return application;
}
