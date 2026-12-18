import { describe, expect, it } from 'vitest';
import { ErreurDomaine } from '../../../../../../src/noyau-partage/domaine/erreurs/erreur-domaine.js';
import { Montant } from '../../../../../../src/noyau-partage/domaine/objets-valeurs/montant.js';
import { conditionsValides, periodeValide } from '../../../../../../donnees/simulees/conditions-vente.js';

describe('ConditionsVente : refuser des conditions incohérentes (étape 7, INV-01)', () => {
  it('garde les conditions du vendeur', () => {
    const conditions = conditionsValides();

    expect(conditions.prixDepart.egale(new Montant(100))).toBe(true);
    expect(conditions.incrementMinimal.egale(new Montant(10))).toBe(true);
    expect(conditions.prixReserve.egale(new Montant(150))).toBe(true);
    expect(conditions.periode.egale(periodeValide())).toBe(true);
  });

  it('accepte un prix de départ nul', () => {
    expect(conditionsValides({ prixDepart: new Montant(0) }).prixDepart.estNul()).toBe(true);
  });

  it('accepte des conditions sans prix de réserve', () => {
    expect(conditionsValides({ prixReserve: undefined }).prixReserve).toBeNull();
  });

  it('refuse un incrément minimal nul', () => {
    expect(() => conditionsValides({ incrementMinimal: new Montant(0) })).toThrow(
      "L'incrément minimal doit être strictement positif",
    );
  });

  it('refuse un prix de réserve inférieur au prix de départ, accepte un prix égal', () => {
    expect(() => conditionsValides({ prixReserve: new Montant(99) })).toThrow(
      'Le prix de réserve ne peut pas être inférieur au prix de départ',
    );
    expect(conditionsValides({ prixReserve: new Montant(100) }).prixReserve.valeur).toBe(100);
  });

  it.each(['incrementMinimal', 'prixReserve'])('refuse un montant dans une autre devise : %s', (champ) => {
    expect(() => conditionsValides({ [champ]: new Montant(200, 'USD') })).toThrow(/même devise/);
  });

  it.each([
    ['prixDepart', undefined],
    ['prixDepart', 100],
    ['incrementMinimal', undefined],
    ['incrementMinimal', 10],
    ['prixReserve', 150],
    ['periode', undefined],
    ['periode', {}],
  ])('refuse %s = %j', (champ, valeur) => {
    expect(() => conditionsValides({ [champ]: valeur })).toThrow(ErreurDomaine);
  });

  it('est immuable', () => {
    const conditions = conditionsValides();

    expect(Object.isFrozen(conditions)).toBe(true);
    expect(() => { conditions.prixDepart = new Montant(1); }).toThrow(TypeError);
  });

  it('est égale à des conditions identiques seulement', () => {
    const sansReserve = () => conditionsValides({ prixReserve: null });

    expect(conditionsValides().egale(conditionsValides())).toBe(true);
    expect(sansReserve().egale(sansReserve())).toBe(true);
    expect(conditionsValides().egale(sansReserve())).toBe(false);
    expect(sansReserve().egale(conditionsValides())).toBe(false);
    expect(conditionsValides().egale(conditionsValides({ prixDepart: new Montant(90) }))).toBe(false);
    expect(conditionsValides().egale(null)).toBe(false);
  });
});
