import { describe, expect, it } from 'vitest';
import { ErreurDomaine } from '../../../../../../src/noyau-partage/domaine/erreurs/erreur-domaine.js';
import { Montant } from '../../../../../../src/noyau-partage/domaine/objets-valeurs/montant.js';
import { ResultatVente } from '../../../../../../src/ventes-aux-encheres/domaine/vente/objets-valeurs/resultat-vente.js';

const attribuee = () => new ResultatVente({ acquereurId: 'client-2', montantFinal: new Montant(200) });

describe('ResultatVente (RG-14, RG-15)', () => {
  it("garde l'acquéreur et le montant final d'une vente attribuée", () => {
    expect(attribuee().acquereurId).toBe('client-2');
    expect(attribuee().montantFinal.valeur).toBe(200);
  });

  it('peut être sans acquéreur', () => {
    expect(new ResultatVente().acquereurId).toBeNull();
    expect(new ResultatVente().montantFinal).toBeNull();
  });

  it.each([
    ['un acquéreur sans montant final', { acquereurId: 'client-2' }],
    ['un montant final sans acquéreur', { montantFinal: new Montant(200) }],
    ['un montant final qui est un simple nombre', { acquereurId: 'client-2', montantFinal: 200 }],
  ])('refuse %s', (_libelle, resultat) => {
    expect(() => new ResultatVente(resultat)).toThrow(ErreurDomaine);
  });

  it('est immuable', () => {
    expect(Object.isFrozen(attribuee())).toBe(true);
  });

  it('est égal à un résultat identique seulement', () => {
    expect(attribuee().egale(attribuee())).toBe(true);
    expect(new ResultatVente().egale(new ResultatVente())).toBe(true);
    expect(attribuee().egale(new ResultatVente())).toBe(false);
    expect(new ResultatVente().egale(attribuee())).toBe(false);
    expect(attribuee().egale(null)).toBe(false);
  });
});
