import { describe, expect, it } from 'vitest';
import { conditionsValides } from '../../../donnees/simulees/conditions-vente.js';
import { dateClotureValide, dateInvalide, dateOuvertureValide } from '../../../donnees/simulees/dates.js';
import { avantLaCloture, pendantLaVente, venteOuverte } from '../../../donnees/simulees/ventes.js';
import { ErreurDomaine } from '../../../src/noyau-partage/domaine/erreurs/erreur-domaine.js';
import { Montant } from '../../../src/noyau-partage/domaine/objets-valeurs/montant.js';
import { Enchere } from '../../../src/ventes-aux-encheres/domaine/vente/entites/enchere.js';
import { StatutVente } from '../../../src/ventes-aux-encheres/domaine/vente/objets-valeurs/statut-vente.js';

const offre = (montant, surcharges = {}) => ({
  encherisseurId: 'client-2',
  montant: new Montant(montant),
  maintenant: pendantLaVente(),
  ...surcharges,
});
const cloture = (vente) => vente.conditions.periode.dateCloture.valeur;

describe('Montant minimal de la prochaine enchère (étape 15, INV-05)', () => {
  it("est le prix de départ s'il n'y a aucune enchère", () => {
    expect(venteOuverte().montantMinimalProchaineEnchere().valeur).toBe(100);
  });

  it("est ensuite la meilleure enchère plus l'incrément minimal", () => {
    const vente = venteOuverte();
    vente.encherir(offre(130));

    expect(vente.montantMinimalProchaineEnchere().valeur).toBe(140);
  });

  it('reste exact avec des centimes', () => {
    const vente = venteOuverte({
      conditions: conditionsValides({ prixDepart: new Montant(1.1), incrementMinimal: new Montant(2.2) }),
    });
    vente.encherir(offre(1.1));

    expect(vente.montantMinimalProchaineEnchere().valeur).toBe(3.3);
    expect(() => vente.encherir(offre(3.3))).not.toThrow();
  });
});

describe('Accepter une enchère (étapes 16 et 23)', () => {
  it('fait du client un enchérisseur et de son offre la meilleure enchère', () => {
    const vente = venteOuverte();

    const enchere = vente.encherir(offre(100));

    expect(enchere.encherisseurId).toBe('client-2');
    expect(enchere.montant.valeur).toBe(100);
    expect(enchere.dateDepot).toEqual(pendantLaVente());
    expect(vente.meilleureEnchere).toBe(enchere);
    expect(vente.vendeurId).toBe('vendeur-1');
  });

  it('garde toutes les enchères, de la plus ancienne à la plus récente', () => {
    const vente = venteOuverte();
    vente.encherir(offre(100));
    vente.encherir(offre(110, { encherisseurId: 'client-3' }));

    expect(vente.encheres.map((e) => [e.encherisseurId, e.montant.valeur])).toEqual([
      ['client-2', 100],
      ['client-3', 110],
    ]);
  });

  it("accepte une enchère à l'instant exact de l'ouverture", () => {
    expect(() => venteOuverte().encherir(offre(100, { maintenant: dateOuvertureValide() }))).not.toThrow();
  });
});

describe('Refuser une enchère (étapes 17 à 21)', () => {
  it.each(Object.values(StatutVente).filter((statut) => statut !== StatutVente.OUVERTE))(
    'refuse si la vente est %s',
    (statut) => {
      expect(() => venteOuverte({ statut }).encherir(offre(100))).toThrow("La vente n'est pas ouverte");
    },
  );

  it.each([
    ["juste avant l'ouverture", new Date(dateOuvertureValide().getTime() - 1)],
    ["à l'instant de la clôture", dateClotureValide()],
    ['après la clôture', new Date(dateClotureValide().getTime() + 1)],
  ])('refuse %s', (_libelle, maintenant) => {
    expect(() => venteOuverte().encherir(offre(100, { maintenant }))).toThrow(/en dehors de la période/);
  });

  it('refuse le vendeur sur sa propre vente', () => {
    expect(() => venteOuverte().encherir(offre(100, { encherisseurId: 'vendeur-1' }))).toThrow(/propre vente/);
  });

  it('refuse une première enchère sous le prix de départ', () => {
    expect(() => venteOuverte().encherir(offre(99.99))).toThrow("L'enchère doit être d'au moins 100 EUR");
  });

  it("refuse une enchère sous la meilleure enchère plus l'incrément, accepte le montant exact", () => {
    const vente = venteOuverte();
    vente.encherir(offre(100));

    expect(() => vente.encherir(offre(109.99))).toThrow("L'enchère doit être d'au moins 110 EUR");
    expect(() => vente.encherir(offre(110))).not.toThrow();
  });

  it.each([
    ['sans enchérisseur', { encherisseurId: undefined }],
    ['dont le montant est un simple nombre', { montant: 100 }],
    ['dans une autre devise', { montant: new Montant(100, 'USD') }],
    ['à une date invalide', { maintenant: dateInvalide() }],
  ])('refuse une enchère %s', (_libelle, surcharges) => {
    expect(() => venteOuverte().encherir(offre(100, surcharges))).toThrow(ErreurDomaine);
  });

  it("laisse la vente inchangée, même dans les deux dernières minutes", () => {
    const vente = venteOuverte();
    vente.encherir(offre(100));

    expect(() => vente.encherir(offre(101, { maintenant: avantLaCloture(1000) }))).toThrow(ErreurDomaine);

    expect(vente.encheres).toHaveLength(1);
    expect(cloture(vente)).toEqual(dateClotureValide());
  });
});

describe('Prolonger la vente (étape 24, RG-12, INV-07)', () => {
  const MINUTE = 60 * 1000;

  it('ne change pas la clôture à deux minutes exactement ou plus', () => {
    const vente = venteOuverte();
    vente.encherir(offre(100, { maintenant: avantLaCloture(2 * MINUTE) }));

    expect(cloture(vente)).toEqual(dateClotureValide());
  });

  it('repousse la clôture de deux minutes à moins de deux minutes de la fin', () => {
    const vente = venteOuverte();
    vente.encherir(offre(100, { maintenant: avantLaCloture(2 * MINUTE - 1) }));

    expect(cloture(vente)).toEqual(avantLaCloture(-2 * MINUTE));
  });

  it('peut prolonger plusieurs fois, sans changer les autres conditions', () => {
    const vente = venteOuverte();
    vente.encherir(offre(100, { maintenant: avantLaCloture(1 * MINUTE) }));
    vente.encherir(offre(110, { maintenant: avantLaCloture(-1 * MINUTE) }));

    expect(cloture(vente)).toEqual(avantLaCloture(-4 * MINUTE));
    expect(vente.conditions.egale(conditionsValides({ periode: vente.conditions.periode }))).toBe(true);
  });
});

describe('Protéger les enchères', () => {
  const enchere = (montant) =>
    new Enchere({ encherisseurId: 'client-2', montant: new Montant(montant), dateDepot: pendantLaVente() });

  it("ne laisse pas ajouter une enchère depuis l'extérieur", () => {
    const vente = venteOuverte();
    vente.encheres.push(enchere(500));

    expect(vente.encheres).toHaveLength(0);
  });

  it('reconstitue une vente avec ses enchères', () => {
    const vente = venteOuverte({ encheres: [enchere(100), enchere(120)] });

    expect(vente.montantMinimalProchaineEnchere().valeur).toBe(130);
  });

  it.each([
    ['dans le désordre', [enchere(120), enchere(100)]],
    ['de même montant', [enchere(100), enchere(100)]],
    ['non vérifiées', [{ montant: 100 }]],
  ])('refuse de reconstituer des enchères %s', (_libelle, encheres) => {
    expect(() => venteOuverte({ encheres })).toThrow(ErreurDomaine);
  });
});
