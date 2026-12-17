import { describe, it, expect } from 'vitest';
import { DateOuvertureInvalide } from '../../../../../src/ventes-aux-encheres/domaine/erreurs/date-ouverture-invalide.js';
import { ErreurDomaine } from '../../../../../src/noyau-partage/domaine/erreurs/erreur-domaine.js';

describe('DateOuvertureInvalide', () => {
  it('est une erreur de domaine', () => {
    expect(new DateOuvertureInvalide()).toBeInstanceOf(ErreurDomaine);
  });

  it('porte son propre nom', () => {
    expect(new DateOuvertureInvalide().name).toBe('DateOuvertureInvalide');
  });

  it('explique la règle non respectée', () => {
    expect(new DateOuvertureInvalide().message).toBe("La date d'ouverture doit être une date valide.");
  });
});
