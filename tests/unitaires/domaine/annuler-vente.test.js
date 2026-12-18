import { describe, expect, it } from 'vitest';
import { conditionsValides } from '../../../donnees/simulees/conditions-vente.js';
import { encheresAcceptees } from '../../../donnees/simulees/encheres.js';
import { AnnulationApresEnchere } from '../../../src/ventes-aux-encheres/domaine/erreurs/annulation-apres-enchere.js';
import { AnnulationImpossible } from '../../../src/ventes-aux-encheres/domaine/erreurs/annulation-impossible.js';
import { AnnulationNonAutorisee } from '../../../src/ventes-aux-encheres/domaine/erreurs/annulation-non-autorisee.js';
import { Vente } from '../../../src/ventes-aux-encheres/domaine/vente/entites/vente.js';
import { StatutVente } from '../../../src/ventes-aux-encheres/domaine/vente/objets-valeurs/statut-vente.js';

const venteAuStatut = (statut, encheres = []) =>
  new Vente({ id: 'v1', objetId: 'objet-1', vendeurId: 'vendeur-1', conditions: conditionsValides(), statut, encheres });

describe('Annuler sa vente (étape 13, RG-13, INV-08)', () => {
  it.each([StatutVente.EN_ATTENTE_VALIDATION, StatutVente.PROGRAMMEE, StatutVente.OUVERTE])(
    'le vendeur annule une vente %s',
    (statut) => {
      const vente = venteAuStatut(statut);

      vente.annuler('vendeur-1');

      expect(vente.statut).toBe(StatutVente.ANNULEE);
    },
  );

  it.each([StatutVente.CLOTUREE, StatutVente.REFUSEE, StatutVente.ANNULEE])(
    "refuse l'annulation d'une vente %s et la laisse inchangée",
    (statut) => {
      const vente = venteAuStatut(statut);

      expect(() => vente.annuler('vendeur-1')).toThrow(AnnulationImpossible);
      expect(vente.statut).toBe(statut);
    },
  );
});

describe("Refuser l'annulation dès qu'une enchère est acceptée (RG-13, INV-08)", () => {
  it('refuse l\'annulation d\'une vente ouverte qui a des enchères et la laisse inchangée', () => {
    const vente = venteAuStatut(StatutVente.OUVERTE, encheresAcceptees());

    expect(() => vente.annuler('vendeur-1')).toThrow(AnnulationApresEnchere);
    expect(vente.statut).toBe(StatutVente.OUVERTE);
    expect(vente.encheres).toHaveLength(2);
  });

  it('refuse dès la première enchère acceptée', () => {
    const vente = venteAuStatut(StatutVente.OUVERTE, encheresAcceptees().slice(0, 1));

    expect(() => vente.annuler('vendeur-1')).toThrow(AnnulationApresEnchere);
  });
});

describe("Refuser l'annulation demandée par un autre client que le vendeur (étape 14, RG-13)", () => {
  it.each(['client-2', undefined, null, ''])('refuse la demande de %j et laisse la vente inchangée', (demandeurId) => {
    const vente = venteAuStatut(StatutVente.PROGRAMMEE);

    expect(() => vente.annuler(demandeurId)).toThrow(AnnulationNonAutorisee);
    expect(vente.statut).toBe(StatutVente.PROGRAMMEE);
  });

  it("refuse un autre client même sur une vente qui n'est plus annulable", () => {
    expect(() => venteAuStatut(StatutVente.CLOTUREE).annuler('client-2')).toThrow(AnnulationNonAutorisee);
  });
});
