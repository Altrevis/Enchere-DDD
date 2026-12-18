import { describe, expect, it } from 'vitest';
import { ErreurDomaine } from '../../../../../src/noyau-partage/domaine/erreurs/erreur-domaine.js';
import { Identifiant } from '../../../../../src/noyau-partage/domaine/objets-valeurs/identifiant.js';

describe('Identifiant', () => {
  it('conserve sa valeur', () => {
    expect(new Identifiant('vendeur-1').valeur).toBe('vendeur-1');
  });

  it.each([undefined, null, 42, '', '   '])('refuse une valeur invalide : %j', (valeur) => {
    expect(() => new Identifiant(valeur, 'Le vendeur')).toThrow(new ErreurDomaine('Le vendeur est obligatoire'));
  });

  it('est comparé par sa valeur', () => {
    expect(new Identifiant('a').egale(new Identifiant('a'))).toBe(true);
    expect(new Identifiant('a').egale(new Identifiant('b'))).toBe(false);
    expect(new Identifiant('a').egale('a')).toBe(false);
  });

  it('est immuable', () => {
    expect(Object.isFrozen(new Identifiant('a'))).toBe(true);
  });
});
