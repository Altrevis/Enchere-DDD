import { beforeEach, describe, expect, it } from 'vitest';
import { conditionsValides } from '../../../donnees/simulees/conditions-vente.js';
import { AnnulerVente } from '../../../src/ventes-aux-encheres/application/cas-utilisation/annuler-vente/annuler-vente.js';
import { DepotVentes } from '../../../src/ventes-aux-encheres/domaine/depots/depot-ventes.js';
import { encheresAcceptees } from '../../../donnees/simulees/encheres.js';
import { AnnulationApresEnchere } from '../../../src/ventes-aux-encheres/domaine/erreurs/annulation-apres-enchere.js';
import { AnnulationImpossible } from '../../../src/ventes-aux-encheres/domaine/erreurs/annulation-impossible.js';
import { AnnulationNonAutorisee } from '../../../src/ventes-aux-encheres/domaine/erreurs/annulation-non-autorisee.js';
import { VenteIntrouvable } from '../../../src/ventes-aux-encheres/domaine/erreurs/vente-introuvable.js';
import { Vente } from '../../../src/ventes-aux-encheres/domaine/vente/entites/vente.js';
import { StatutVente } from '../../../src/ventes-aux-encheres/domaine/vente/objets-valeurs/statut-vente.js';

class DepotVentesEnMemoire extends DepotVentes {
  ventes = new Map();
  enregistrements = [];

  async trouverParId(venteId) {
    return this.ventes.get(venteId) ?? null;
  }

  async enregistrer(vente) {
    this.enregistrements.push(vente);
  }
}

const vente = (statut = StatutVente.PROGRAMMEE, encheres = []) =>
  new Vente({ id: 'v1', objetId: 'objet-1', vendeurId: 'vendeur-1', conditions: conditionsValides(), statut, encheres });

describe('AnnulerVente (étapes 13 et 14, RG-13)', () => {
  let depot;
  let annulerVente;

  beforeEach(() => {
    depot = new DepotVentesEnMemoire();
    annulerVente = new AnnulerVente(depot);
  });

  it('annule la vente du vendeur et enregistre une seule fois le changement', async () => {
    depot.ventes.set('v1', vente());

    await annulerVente.executer({ venteId: 'v1', demandeurId: 'vendeur-1' });

    expect(depot.enregistrements).toHaveLength(1);
    expect(depot.enregistrements[0].statut).toBe(StatutVente.ANNULEE);
  });

  it.each([
    ['demandée par un autre client', 'client-2', StatutVente.PROGRAMMEE, AnnulationNonAutorisee],
    ["d'une vente clôturée", 'vendeur-1', StatutVente.CLOTUREE, AnnulationImpossible, []],
    ["d'une vente qui a des enchères", 'vendeur-1', StatutVente.OUVERTE, AnnulationApresEnchere, encheresAcceptees()],
  ])("refuse l'annulation %s et n'enregistre rien", async (_libelle, demandeurId, statut, Erreur, encheres = []) => {
    depot.ventes.set('v1', vente(statut, encheres));

    await expect(annulerVente.executer({ venteId: 'v1', demandeurId })).rejects.toThrow(Erreur);

    expect(depot.enregistrements).toHaveLength(0);
    expect(depot.ventes.get('v1').statut).toBe(statut);
  });

  it("refuse l'annulation d'une vente inconnue", async () => {
    await expect(annulerVente.executer({ venteId: 'inconnue', demandeurId: 'vendeur-1' })).rejects.toThrow(
      VenteIntrouvable,
    );
  });
});

describe('DepotVentes (annulation)', () => {
  class DepotIncomplet extends DepotVentes {}

  it.each(['trouverParId', 'enregistrer'])("signale une implémentation qui n'a pas défini %s()", async (methode) => {
    await expect(new DepotIncomplet()[methode]()).rejects.toThrow(`DepotIncomplet doit implémenter ${methode}()`);
  });
});
