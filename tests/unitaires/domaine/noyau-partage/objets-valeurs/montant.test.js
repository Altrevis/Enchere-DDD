import { describe, expect, it } from 'vitest';
import { ErreurDomaine } from '../../../../../src/noyau-partage/domaine/erreurs/erreur-domaine.js';
import { Montant } from '../../../../../src/noyau-partage/domaine/objets-valeurs/montant.js';

describe('Montant', () => {
  it('garde sa valeur et sa devise, EUR par défaut', () => {
    expect(new Montant(100).valeur).toBe(100);
    expect(new Montant(100).devise).toBe('EUR');
    expect(new Montant(100, 'USD').devise).toBe('USD');
  });

  it('accepte zéro', () => {
    expect(new Montant(0).estNul()).toBe(true);
    expect(new Montant(1).estNul()).toBe(false);
  });

  it.each([undefined, null, -1, Number.NaN, Infinity, '100'])('refuse la valeur %j', (valeur) => {
    expect(() => new Montant(valeur)).toThrow(ErreurDomaine);
  });

  it.each([null, '', 'eur', 'EURO', 12])('refuse la devise %j', (devise) => {
    expect(() => new Montant(100, devise)).toThrow(ErreurDomaine);
  });

  it('est immuable', () => {
    const montant = new Montant(100);

    expect(Object.isFrozen(montant)).toBe(true);
    expect(() => { montant.valeur = 1; }).toThrow(TypeError);
  });

  it('se compare à un montant de même devise', () => {
    expect(new Montant(100).estSuperieurOuEgalA(new Montant(99))).toBe(true);
    expect(new Montant(100).estSuperieurOuEgalA(new Montant(100))).toBe(true);
    expect(new Montant(100).estSuperieurOuEgalA(new Montant(101))).toBe(false);
  });

  it('refuse de comparer des devises différentes', () => {
    expect(() => new Montant(100).estSuperieurOuEgalA(new Montant(1, 'USD'))).toThrow(ErreurDomaine);
  });

  it('est égal à un montant de même valeur et de même devise seulement', () => {
    expect(new Montant(100).egale(new Montant(100))).toBe(true);
    expect(new Montant(100).egale(new Montant(101))).toBe(false);
    expect(new Montant(100).egale(new Montant(100, 'USD'))).toBe(false);
    expect(new Montant(100).egale(100)).toBe(false);
    expect(new Montant(100).egale(null)).toBe(false);
  });
});
