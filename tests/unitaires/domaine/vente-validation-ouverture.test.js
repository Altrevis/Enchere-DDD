import { describe, expect, it } from 'vitest';
import { conditionsValides } from '../../../donnees/simulees/conditions-vente.js';
import { dateClotureValide, dateOuvertureValide } from '../../../donnees/simulees/dates.js';
import { ErreurDomaine } from '../../../src/noyau-partage/domaine/erreurs/erreur-domaine.js';
import { OuverturePrematuree } from '../../../src/ventes-aux-encheres/domaine/erreurs/ouverture-prematuree.js';
import { TransitionStatutInvalide } from '../../../src/ventes-aux-encheres/domaine/erreurs/transition-statut-invalide.js';
import { Vente } from '../../../src/ventes-aux-encheres/domaine/vente/entites/vente.js';
import { MotifRefus } from '../../../src/ventes-aux-encheres/domaine/vente/objets-valeurs/motif-refus.js';
import { StatutVente } from '../../../src/ventes-aux-encheres/domaine/vente/objets-valeurs/statut-vente.js';

const venteAuStatut = (statut) =>
  new Vente({
    id: 'vente-1',
    objetId: 'objet-1',
    vendeurId: 'vendeur-1',
    statut,
    conditions: conditionsValides(),
  });

const venteEnAttente = () => venteAuStatut(StatutVente.EN_ATTENTE_VALIDATION);
const statutsSauf = (exclu) => Object.values(StatutVente).filter((statut) => statut !== exclu);

describe('Valider une vente (RG-06)', () => {
  it("programme la vente et retient l'administrateur", () => {
    const vente = venteEnAttente();

    vente.valider('admin-1');

    expect(vente.statut).toBe(StatutVente.PROGRAMMEE);
    expect(vente.administrateurId).toBe('admin-1');
  });

  it.each([undefined, null, '', '   '])('refuse une validation sans administrateur : %j', (administrateurId) => {
    const vente = venteEnAttente();

    expect(() => vente.valider(administrateurId)).toThrow(ErreurDomaine);
    expect(vente.statut).toBe(StatutVente.EN_ATTENTE_VALIDATION);
    expect(vente.administrateurId).toBeNull();
  });

  it.each(statutsSauf(StatutVente.EN_ATTENTE_VALIDATION))('ne valide pas une vente %s', (statut) => {
    const vente = venteAuStatut(statut);

    expect(() => vente.valider('admin-1')).toThrow(TransitionStatutInvalide);
    expect(vente.statut).toBe(statut);
    expect(vente.administrateurId).toBeNull();
  });
});

describe('Refuser une vente (RG-06)', () => {
  it("refuse la vente et retient l'administrateur et le motif", () => {
    const vente = venteEnAttente();

    vente.refuser('admin-1', new MotifRefus('Objet interdit'));

    expect(vente.statut).toBe(StatutVente.REFUSEE);
    expect(vente.administrateurId).toBe('admin-1');
    expect(vente.motifRefus.valeur).toBe('Objet interdit');
  });

  it('accepte un refus sans motif', () => {
    const vente = venteEnAttente();

    vente.refuser('admin-1');

    expect(vente.statut).toBe(StatutVente.REFUSEE);
    expect(vente.motifRefus).toBeNull();
  });

  it.each([
    ['sans administrateur', undefined, new MotifRefus('Objet interdit')],
    ['avec un motif non vérifié', 'admin-1', 'Objet interdit'],
  ])('laisse la vente inchangée si le refus est invalide : %s', (_libelle, administrateurId, motif) => {
    const vente = venteEnAttente();

    expect(() => vente.refuser(administrateurId, motif)).toThrow(ErreurDomaine);
    expect(vente.statut).toBe(StatutVente.EN_ATTENTE_VALIDATION);
    expect(vente.administrateurId).toBeNull();
    expect(vente.motifRefus).toBeNull();
  });

  it.each(statutsSauf(StatutVente.EN_ATTENTE_VALIDATION))('ne refuse pas une vente %s', (statut) => {
    const vente = venteAuStatut(statut);

    expect(() => vente.refuser('admin-1')).toThrow(TransitionStatutInvalide);
    expect(vente.statut).toBe(statut);
    expect(vente.administrateurId).toBeNull();
  });
});

describe('Ouvrir une vente (INV-03)', () => {
  it.each([
    ["pile à la date d'ouverture", dateOuvertureValide()],
    ["après la date d'ouverture", new Date(dateClotureValide().getTime() - 1)],
  ])('ouvre une vente validée %s', (_libelle, maintenant) => {
    const vente = venteEnAttente();
    vente.valider('admin-1');

    vente.ouvrir(maintenant);

    expect(vente.statut).toBe(StatutVente.OUVERTE);
  });

  it("refuse d'ouvrir avant la date d'ouverture", () => {
    const vente = venteAuStatut(StatutVente.PROGRAMMEE);
    const justeAvant = new Date(dateOuvertureValide().getTime() - 1);

    expect(() => vente.ouvrir(justeAvant)).toThrow(OuverturePrematuree);
    expect(vente.statut).toBe(StatutVente.PROGRAMMEE);
  });

  it.each([undefined, '2027-01-12', new Date('invalide')])('refuse un instant invalide : %j', (maintenant) => {
    const vente = venteAuStatut(StatutVente.PROGRAMMEE);

    expect(() => vente.ouvrir(maintenant)).toThrow(ErreurDomaine);
    expect(vente.statut).toBe(StatutVente.PROGRAMMEE);
  });

  it.each(statutsSauf(StatutVente.PROGRAMMEE))("refuse d'ouvrir une vente %s", (statut) => {
    const vente = venteAuStatut(statut);

    expect(() => vente.ouvrir(dateOuvertureValide())).toThrow(TransitionStatutInvalide);
    expect(vente.statut).toBe(statut);
  });
});