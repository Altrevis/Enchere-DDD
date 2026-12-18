import { beforeEach, describe, expect, it } from 'vitest';
import { ErreurDomaine } from '../../../src/noyau-partage/domaine/erreurs/erreur-domaine.js';
import { CreerVente } from '../../../src/ventes-aux-encheres/application/cas-utilisation/creer-vente/creer-vente.js';
import { DepotVentes } from '../../../src/ventes-aux-encheres/domaine/depots/depot-ventes.js';
import { StatutVente } from '../../../src/ventes-aux-encheres/domaine/vente/objets-valeurs/statut-vente.js';
import { conditionsValides } from '../../../donnees/simulees/conditions-vente.js';
import { dateClotureValide, dateOuvertureValide } from '../../../donnees/simulees/dates.js';

class DepotVentesEspion extends DepotVentes {
  ajouts = [];

  async ajouter(vente, objet) {
    this.ajouts.push({ vente, objet });
  }
}

const commande = (surcharges = {}) => ({
  vendeurId: 'vendeur-1',
  titre: 'Montre ancienne',
  description: 'Montre à gousset de 1920',
  prixDepart: 100,
  incrementMinimal: 10,
  prixReserve: 150,
  dateOuverture: dateOuvertureValide(),
  dateCloture: dateClotureValide(),
  ...surcharges,
});

describe('CreerVente (étape 8, RG-04, RG-06)', () => {
  let depot;
  let creerVente;

  beforeEach(() => {
    depot = new DepotVentesEspion();
    creerVente = new CreerVente(depot);
  });

  it('enregistre une seule fois la vente avec les conditions du vendeur', async () => {
    await creerVente.executer(commande());

    expect(depot.ajouts).toHaveLength(1);
    const [{ vente }] = depot.ajouts;
    expect(vente.vendeurId).toBe('vendeur-1');
    expect(vente.conditions.egale(conditionsValides())).toBe(true);
  });

  it("enregistre l'objet décrit par le vendeur et le rattache à la vente", async () => {
    await creerVente.executer(commande());

    const [{ vente, objet }] = depot.ajouts;
    expect(objet.titre).toBe('Montre ancienne');
    expect(objet.description).toBe('Montre à gousset de 1920');
    expect(vente.objetId).toBe(objet.id);
  });

  it("renvoie l'identifiant de la vente enregistrée", async () => {
    const id = await creerVente.executer(commande());

    expect(id).toBe(depot.ajouts[0].vente.id);
  });

  it('accepte une autre devise et une vente sans prix de réserve', async () => {
    await creerVente.executer(commande({ devise: 'USD', prixReserve: undefined }));

    const { conditions } = depot.ajouts[0].vente;
    expect(conditions.prixDepart.devise).toBe('USD');
    expect(conditions.incrementMinimal.devise).toBe('USD');
    expect(conditions.prixReserve).toBeNull();
  });

  it('crée toujours la vente en attente de validation, même si un autre statut est demandé', async () => {
    await creerVente.executer(commande({ statut: StatutVente.OUVERTE }));

    expect(depot.ajouts[0].vente.statut).toBe(StatutVente.EN_ATTENTE_VALIDATION);
  });

  it.each([
    ['sans vendeur', { vendeurId: undefined }],
    ['sans titre', { titre: '' }],
    ['sans description', { description: '' }],
    ['avec un prix de départ négatif', { prixDepart: -1 }],
    ['avec un prix de départ qui est un texte', { prixDepart: '100' }],
    ['avec une devise invalide', { devise: 'eur' }],
    ['avec une date invalide', { dateOuverture: '2027-01-01' }],
    ['avec un incrément nul', { incrementMinimal: 0 }],
    ['avec une réserve sous le prix de départ', { prixReserve: 99 }],
    ['avec des dates inversées', { dateOuverture: dateClotureValide(), dateCloture: dateOuvertureValide() }],
  ])("refuse une vente %s et n'enregistre rien", async (_libelle, surcharges) => {
    await expect(creerVente.executer(commande(surcharges))).rejects.toThrow(ErreurDomaine);

    expect(depot.ajouts).toHaveLength(0);
  });

  it("transmet l'erreur si l'enregistrement échoue", async () => {
    depot.ajouter = async () => {
      throw new Error('base indisponible');
    };

    await expect(creerVente.executer(commande())).rejects.toThrow('base indisponible');
  });
});

describe('DepotVentes', () => {
  it("signale une implémentation qui n'a pas défini ajouter()", async () => {
    class DepotIncomplet extends DepotVentes {}

    await expect(new DepotIncomplet().ajouter()).rejects.toThrow('DepotIncomplet doit implémenter ajouter()');
  });
});
