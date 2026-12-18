import { describe, expect, it } from 'vitest';
import { ErreurDomaine } from '../../../../../../src/noyau-partage/domaine/erreurs/erreur-domaine.js';
import { MotifRefus } from '../../../../../../src/ventes-aux-encheres/domaine/vente/objets-valeurs/motif-refus.js';

describe('MotifRefus (RG-06)', () => {
  it('garde le texte sans espaces superflus', () => {
    expect(new MotifRefus('  Objet interdit ').valeur).toBe('Objet interdit');
  });

  it.each([undefined, null, '', '   ', 12])('refuse un motif vide ou invalide : %j', (texte) => {
    expect(() => new MotifRefus(texte)).toThrow(ErreurDomaine);
  });

  it('accepte 500 caractères et refuse au-delà', () => {
    expect(new MotifRefus('a'.repeat(500)).valeur).toHaveLength(500);
    expect(() => new MotifRefus('a'.repeat(501))).toThrow(ErreurDomaine);
  });

  it('est immuable', () => {
    expect(Object.isFrozen(new MotifRefus('Objet interdit'))).toBe(true);
  });

  it('est égal à un motif de même texte seulement', () => {
    const motif = new MotifRefus('Objet interdit');

    expect(motif.egale(new MotifRefus('Objet interdit'))).toBe(true);
    expect(motif.egale(new MotifRefus('Photo manquante'))).toBe(false);
    expect(motif.egale('Objet interdit')).toBe(false);
  });
});
