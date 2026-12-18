import { describe, expect, it } from 'vitest';
import { conditionsValides } from '../../../donnees/simulees/conditions-vente.js';
import { encheresAcceptees, lignesEnchere, versEnchere } from '../../../donnees/simulees/encheres.js';
import { ErreurDomaine } from '../../../src/noyau-partage/domaine/erreurs/erreur-domaine.js';
import { Montant } from '../../../src/noyau-partage/domaine/objets-valeurs/montant.js';
import { Enchere } from '../../../src/ventes-aux-encheres/domaine/vente/entites/enchere.js';
import { Vente } from '../../../src/ventes-aux-encheres/domaine/vente/entites/vente.js';

const enchere = (surcharges = {}) => ({
  id: 'e1',
  encherisseurId: 'client-2',
  montant: new Montant(100),
  dateDepot: new Date('2027-01-11T10:00:00.000Z'),
  ...surcharges,
});

describe('Enchere', () => {
  it('se reconstitue depuis une ligne de la table enchere', () => {
    const e = versEnchere(lignesEnchere()[0]);

    expect(e.id).toBe('enchere-1');
    expect(e.encherisseurId).toBe('client-2');
    expect(e.montant.egale(new Montant(100))).toBe(true);
    expect(e.dateDepot.toISOString()).toBe('2027-01-11T10:00:00.000Z');
  });

  it.each([
    ['sans enchérisseur', { encherisseurId: '' }],
    ['avec un montant non vérifié', { montant: 100 }],
    ['avec une date invalide', { dateDepot: new Date('pas une date') }],
    ['avec une date qui est un texte', { dateDepot: '2027-01-11' }],
  ])('refuse une enchère %s', (_libelle, surcharges) => {
    expect(() => new Enchere(enchere(surcharges))).toThrow(ErreurDomaine);
  });

  it('ne laisse pas modifier sa date de dépôt', () => {
    const e = new Enchere(enchere());

    e.dateDepot.setFullYear(2030);

    expect(e.dateDepot.getUTCFullYear()).toBe(2027);
  });
});

describe('Vente reconstituée avec ses enchères', () => {
  const vente = (encheres) =>
    new Vente({ id: 'v1', objetId: 'objet-1', vendeurId: 'vendeur-1', conditions: conditionsValides(), encheres });

  it('retrouve ses enchères acceptées', () => {
    expect(vente(encheresAcceptees()).encheres.map((e) => e.id)).toEqual(['enchere-1', 'enchere-2']);
  });

  it("n'a aucune enchère par défaut", () => {
    expect(Vente.creer({ objetId: 'objet-1', vendeurId: 'vendeur-1', conditions: conditionsValides() }).encheres).toEqual([]);
  });

  it('ne laisse pas modifier ses enchères depuis l’extérieur', () => {
    const v = vente(encheresAcceptees());

    v.encheres.pop();

    expect(v.encheres).toHaveLength(2);
  });

  it.each([
    ['des enchères non vérifiées', [{ montant: 100 }]],
    ['une liste invalide', 'enchere-1'],
    ['une enchère dans une autre devise', [new Enchere(enchere({ montant: new Montant(100, 'USD') }))]],
  ])('refuse %s', (_libelle, encheres) => {
    expect(() => vente(encheres)).toThrow(ErreurDomaine);
  });
});
