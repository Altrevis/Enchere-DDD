import { beforeEach, describe, expect, it } from 'vitest';
import { pendantLaVente, venteOuverte } from '../../../donnees/simulees/ventes.js';
import { ErreurDomaine } from '../../../src/noyau-partage/domaine/erreurs/erreur-domaine.js';
import { ConsulterMontantMinimal } from '../../../src/ventes-aux-encheres/application/cas-utilisation/consulter-montant-minimal/consulter-montant-minimal.js';
import { Encherir } from '../../../src/ventes-aux-encheres/application/cas-utilisation/encherir/encherir.js';
import { Horloge } from '../../../src/ventes-aux-encheres/application/ports/horloge.js';
import { DepotVentes } from '../../../src/ventes-aux-encheres/domaine/depots/depot-ventes.js';
import { VenteIntrouvable } from '../../../src/ventes-aux-encheres/domaine/erreurs/vente-introuvable.js';
import { VerificationSolvabilite } from '../../../src/ventes-aux-encheres/domaine/services/verification-solvabilite.js';

class DepotVentesEspion extends DepotVentes {
  enregistrements = [];

  constructor(vente) {
    super();
    this.vente = vente;
  }

  async trouverParId(id) {
    return id === this.vente.id ? this.vente : null;
  }

  async enregistrer(vente) {
    this.enregistrements.push(vente);
  }
}

class SolvabiliteSimulee extends VerificationSolvabilite {
  fonds = { 'client-2': 1000, 'vendeur-1': 1000 };

  async peutPayer(clientId, montant) {
    return (this.fonds[clientId] ?? 0) >= montant.valeur;
  }
}

class HorlogeFixe extends Horloge {
  maintenant() {
    return pendantLaVente();
  }
}

let depot;
let encherir;
let consulter;

beforeEach(() => {
  depot = new DepotVentesEspion(venteOuverte());
  encherir = new Encherir({
    depotVentes: depot,
    verificationSolvabilite: new SolvabiliteSimulee(),
    horloge: new HorlogeFixe(),
  });
  consulter = new ConsulterMontantMinimal(depot);
});

describe('ConsulterMontantMinimal (étape 15)', () => {
  it('suit les enchères déposées', async () => {
    expect(await consulter.executer({ venteId: 'vente-1' })).toEqual({ valeur: 100, devise: 'EUR' });

    await encherir.executer({ venteId: 'vente-1', clientId: 'client-2', montant: 120 });

    expect(await consulter.executer({ venteId: 'vente-1' })).toEqual({ valeur: 130, devise: 'EUR' });
  });

  it("ne modifie pas la vente et ne fait pas du client un enchérisseur", async () => {
    await consulter.executer({ venteId: 'vente-1' });

    expect(depot.vente.encheres).toHaveLength(0);
    expect(depot.enregistrements).toHaveLength(0);
  });

  it('refuse une vente inconnue', async () => {
    await expect(consulter.executer({ venteId: 'inconnue' })).rejects.toThrow(VenteIntrouvable);
  });
});

describe('Encherir (étape 16)', () => {
  it("enregistre la vente, dont le client est devenu enchérisseur, et renvoie l'identifiant de l'enchère", async () => {
    const id = await encherir.executer({ venteId: 'vente-1', clientId: 'client-2', montant: 100 });

    expect(depot.enregistrements).toEqual([depot.vente]);
    const { meilleureEnchere } = depot.vente;
    expect(meilleureEnchere.id).toBe(id);
    expect(meilleureEnchere.encherisseurId).toBe('client-2');
    expect(meilleureEnchere.dateDepot).toEqual(pendantLaVente());
  });

  it('refuse une vente inconnue', async () => {
    await expect(
      encherir.executer({ venteId: 'inconnue', clientId: 'client-2', montant: 100 }),
    ).rejects.toThrow(VenteIntrouvable);
  });

  it.each([
    ['un client qui ne peut pas payer (RG-11)', { montant: 1001 }, /fonds nécessaires/],
    ['le vendeur (RG-07)', { clientId: 'vendeur-1' }, /propre vente/],
    ['un montant insuffisant (RG-09)', { montant: 99 }, /au moins 100 EUR/],
    ['un montant négatif', { montant: -1 }, /négatif/],
  ])("refuse %s et n'enregistre rien", async (_libelle, surcharges, message) => {
    const tentative = encherir.executer({
      venteId: 'vente-1',
      clientId: 'client-2',
      montant: 100,
      ...surcharges,
    });

    await expect(tentative).rejects.toThrow(ErreurDomaine);
    await expect(tentative).rejects.toThrow(message);
    expect(depot.vente.encheres).toHaveLength(0);
    expect(depot.enregistrements).toHaveLength(0);
  });
});

describe('Contrats à implémenter', () => {
  it.each([
    ['DepotVentes.trouverParId', () => new DepotVentes().trouverParId()],
    ['DepotVentes.enregistrer', () => new DepotVentes().enregistrer()],
    ['VerificationSolvabilite.peutPayer', () => new VerificationSolvabilite().peutPayer()],
    ['Horloge.maintenant', async () => new Horloge().maintenant()],
  ])("%s signale une implémentation manquante", async (_libelle, appel) => {
    await expect(appel()).rejects.toThrow(/doit implémenter/);
  });
});
