import { describe, it, expect } from 'vitest';
import { ErreurDomaine } from '../../../../../src/noyau-partage/domaine/erreurs/erreur-domaine.js';

describe('ErreurDomaine', () => {
  it('est une Error JavaScript', () => {
    expect(new ErreurDomaine('règle non respectée')).toBeInstanceOf(Error);
  });

  it('conserve le message', () => {
    expect(new ErreurDomaine('règle non respectée').message).toBe('règle non respectée');
  });

  it('prend le nom de sa classe', () => {
    expect(new ErreurDomaine('règle non respectée').name).toBe('ErreurDomaine');
  });

  it("prend le nom de la classe qui en hérite", () => {
    class RegleEnfreinte extends ErreurDomaine {}

    expect(new RegleEnfreinte('règle non respectée').name).toBe('RegleEnfreinte');
  });
});
