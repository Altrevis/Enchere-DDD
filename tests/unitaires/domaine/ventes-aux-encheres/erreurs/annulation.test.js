import { describe, expect, it } from 'vitest';
import { ErreurDomaine } from '../../../../../src/noyau-partage/domaine/erreurs/erreur-domaine.js';
import { AnnulationApresEnchere } from '../../../../../src/ventes-aux-encheres/domaine/erreurs/annulation-apres-enchere.js';
import { AnnulationImpossible } from '../../../../../src/ventes-aux-encheres/domaine/erreurs/annulation-impossible.js';
import { AnnulationNonAutorisee } from '../../../../../src/ventes-aux-encheres/domaine/erreurs/annulation-non-autorisee.js';
import { VenteIntrouvable } from '../../../../../src/ventes-aux-encheres/domaine/erreurs/vente-introuvable.js';

describe.each([
  [AnnulationNonAutorisee, [], 'Seul le vendeur peut annuler sa vente.'],
  [AnnulationImpossible, [], 'Une vente clôturée, refusée ou déjà annulée ne peut pas être annulée.'],
  [AnnulationApresEnchere, [], "Une vente ne peut plus être annulée dès qu'une enchère a été acceptée."],
  [VenteIntrouvable, ['v1'], "Aucune vente ne correspond à l'identifiant v1."],
])('%o', (Erreur, args, message) => {
  it('est une erreur de domaine', () => {
    expect(new Erreur(...args)).toBeInstanceOf(ErreurDomaine);
  });

  it('porte son propre nom', () => {
    expect(new Erreur(...args).name).toBe(Erreur.name);
  });

  it('explique la règle non respectée', () => {
    expect(new Erreur(...args).message).toBe(message);
  });
});
