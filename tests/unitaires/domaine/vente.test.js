import { describe, expect, it } from 'vitest';
import { conditionsValides } from '../../../donnees/simulees/conditions-vente.js';
import { ErreurDomaine } from '../../../src/noyau-partage/domaine/erreurs/erreur-domaine.js';
import { Montant } from '../../../src/noyau-partage/domaine/objets-valeurs/montant.js';
import { Vente } from '../../../src/ventes-aux-encheres/domaine/vente/entites/vente.js';
import { MotifRefus } from '../../../src/ventes-aux-encheres/domaine/vente/objets-valeurs/motif-refus.js';
import { ResultatVente } from '../../../src/ventes-aux-encheres/domaine/vente/objets-valeurs/resultat-vente.js';
import { StatutVente } from '../../../src/ventes-aux-encheres/domaine/vente/objets-valeurs/statut-vente.js';

const nouvelleVente = (surcharges = {}) => ({
  objetId: 'objet-1',
  vendeurId: 'vendeur-1',
  conditions: conditionsValides(),
  ...surcharges,
});

describe('Créer une vente', () => {
  it('crée une vente en attente de validation avec les conditions du vendeur', () => {
    const vente = Vente.creer(nouvelleVente());

    expect(vente.statut).toBe(StatutVente.EN_ATTENTE_VALIDATION);
    expect(vente.objetId).toBe('objet-1');
    expect(vente.vendeurId).toBe('vendeur-1');
    expect(vente.conditions.egale(conditionsValides())).toBe(true);
    expect(vente.administrateurId).toBeNull();
    expect(vente.motifRefus).toBeNull();
    expect(vente.resultat).toBeNull();
  });

  it('donne un identifiant différent à chaque vente', () => {
    expect(Vente.creer(nouvelleVente()).id).not.toBe(Vente.creer(nouvelleVente()).id);
  });

  it.each([undefined, '', '   '])('refuse une vente sans objet : %j', (objetId) => {
    expect(() => Vente.creer(nouvelleVente({ objetId }))).toThrow(ErreurDomaine);
  });

  it.each([undefined, '', '   '])('refuse une vente sans vendeur : %j', (vendeurId) => {
    expect(() => Vente.creer(nouvelleVente({ vendeurId }))).toThrow(ErreurDomaine);
  });

  it.each([undefined, null, { prixDepart: 100 }])('refuse des conditions non vérifiées : %j', (conditions) => {
    expect(() => Vente.creer(nouvelleVente({ conditions }))).toThrow(ErreurDomaine);
  });
});

describe('Reconstituer une vente', () => {
  const resultat = (devise) =>
    new ResultatVente({ acquereurId: 'client-2', montantFinal: new Montant(200, devise) });

  it('retrouve une vente refusée avec son administrateur et son motif', () => {
    const vente = new Vente({
      id: 'v1',
      ...nouvelleVente(),
      statut: StatutVente.REFUSEE,
      administrateurId: 'admin-1',
      motifRefus: new MotifRefus('Objet interdit'),
    });

    expect(vente.id).toBe('v1');
    expect(vente.statut).toBe(StatutVente.REFUSEE);
    expect(vente.administrateurId).toBe('admin-1');
    expect(vente.motifRefus.valeur).toBe('Objet interdit');
  });

  it('retrouve une vente clôturée avec son résultat', () => {
    const vente = new Vente({ id: 'v1', ...nouvelleVente(), statut: StatutVente.CLOTUREE, resultat: resultat() });

    expect(vente.resultat.egale(resultat())).toBe(true);
  });

  it.each([
    ['un statut inconnu', { statut: 'VENDUE' }],
    ['un motif de refus non vérifié', { motifRefus: 'Objet interdit' }],
    ['un résultat non vérifié', { resultat: { acquereurId: 'client-2' } }],
    ['un montant final dans une autre devise', { resultat: resultat('USD') }],
  ])('refuse %s', (_libelle, surcharges) => {
    expect(() => new Vente({ id: 'v1', ...nouvelleVente(), ...surcharges })).toThrow(ErreurDomaine);
  });
});

describe('Encapsulation', () => {
  it("ne peut pas être modifiée depuis l'extérieur", () => {
    const vente = Vente.creer(nouvelleVente());

    expect(() => { vente.statut = StatutVente.OUVERTE; }).toThrow(TypeError);
    expect(() => { vente.conditions = conditionsValides(); }).toThrow(TypeError);
  });

  it('ne laisse pas modifier ses dates via les objets Date', () => {
    const vente = Vente.creer(nouvelleVente());

    vente.conditions.periode.dateCloture.valeur.setFullYear(2030);

    expect(vente.conditions.egale(conditionsValides())).toBe(true);
  });
});
