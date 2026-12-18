import { describe, it, expect } from 'vitest';
import { PeriodeVenteInvalide } from '../../../../../src/ventes-aux-encheres/domaine/erreurs/periode-vente-invalide.js';
import { ErreurDomaine } from '../../../../../src/noyau-partage/domaine/erreurs/erreur-domaine.js';

describe('PeriodeVenteInvalide', () => {
  it('est une erreur de domaine', () => {
    expect(new PeriodeVenteInvalide()).toBeInstanceOf(ErreurDomaine);
  });

  it('porte son propre nom', () => {
    expect(new PeriodeVenteInvalide().name).toBe('PeriodeVenteInvalide');
  });

  it('explique la règle non respectée', () => {
    expect(new PeriodeVenteInvalide().message).toBe(
      "La date d'ouverture doit être strictement antérieure à la date de clôture.",
    );
  });
});
