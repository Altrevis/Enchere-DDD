import { describe, it, expect } from 'vitest';
import { DateClotureInvalide } from '../../../../../src/ventes-aux-encheres/domaine/erreurs/date-cloture-invalide.js';
import { ErreurDomaine } from '../../../../../src/noyau-partage/domaine/erreurs/erreur-domaine.js';

describe('DateClotureInvalide', () => {
  it('est une erreur de domaine', () => {
    expect(new DateClotureInvalide()).toBeInstanceOf(ErreurDomaine);
  });

  it('porte son propre nom', () => {
    expect(new DateClotureInvalide().name).toBe('DateClotureInvalide');
  });

  it('explique la règle non respectée', () => {
    expect(new DateClotureInvalide().message).toBe('La date de clôture doit être une date valide.');
  });
});
