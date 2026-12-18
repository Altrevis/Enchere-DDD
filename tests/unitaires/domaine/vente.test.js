import { describe, expect, it } from 'vitest';
import { ErreurDomaine } from '../../../src/noyau-partage/domaine/erreurs/erreur-domaine.js';
import { DateClotureInvalide } from '../../../src/ventes-aux-encheres/domaine/erreurs/date-cloture-invalide.js';
import { DateOuvertureInvalide } from '../../../src/ventes-aux-encheres/domaine/erreurs/date-ouverture-invalide.js';
import { PeriodeVenteInvalide } from '../../../src/ventes-aux-encheres/domaine/erreurs/periode-vente-invalide.js';
import { StatutVente, Vente } from '../../../src/ventes-aux-encheres/domaine/vente/entites/vente.js';
import { PeriodeVente } from '../../../src/ventes-aux-encheres/domaine/vente/objets-valeurs/periode-vente.js';

const conditions = (surcharges = {}) => ({
  objetId: 'objet-1',
  vendeurId: 'vendeur-1',
  prixDepart: 100,
  incrementMinimal: 10,
  prixReserve: 150,
  dateOuverture: new Date('2027-01-01T10:00:00Z'),
  dateCloture: new Date('2027-01-08T10:00:00Z'),
  ...surcharges,
});

describe('Créer une vente', () => {
  it('crée une vente en attente de validation avec les conditions du vendeur', () => {
    const vente = Vente.creer(conditions());

    expect(vente.statut).toBe(StatutVente.EN_ATTENTE_VALIDATION);
    expect(vente.objetId).toBe('objet-1');
    expect(vente.vendeurId).toBe('vendeur-1');
    expect(vente.devise).toBe('EUR');
    expect(vente.prixDepart).toBe(100);
    expect(vente.incrementMinimal).toBe(10);
    expect(vente.prixReserve).toBe(150);
    expect(vente.dateOuverture).toEqual(new Date('2027-01-01T10:00:00Z'));
    expect(vente.dateCloture).toEqual(new Date('2027-01-08T10:00:00Z'));
    expect(vente.administrateurId).toBeNull();
    expect(vente.motifRefus).toBeNull();
    expect(vente.acquereurId).toBeNull();
    expect(vente.montantFinal).toBeNull();
  });

  it('donne un identifiant différent à chaque vente', () => {
    expect(Vente.creer(conditions()).id).not.toBe(Vente.creer(conditions()).id);
  });

  it('accepte une vente sans prix de réserve', () => {
    expect(Vente.creer(conditions({ prixReserve: undefined })).prixReserve).toBeNull();
  });

  it.each([undefined, '', '   '])("refuse une vente sans objet : %j", (objetId) => {
    expect(() => Vente.creer(conditions({ objetId }))).toThrow(ErreurDomaine);
  });

  it.each([undefined, '', '   '])('refuse une vente sans vendeur : %j', (vendeurId) => {
    expect(() => Vente.creer(conditions({ vendeurId }))).toThrow(ErreurDomaine);
  });

  it.each(['eur', 'EURO', 12])('refuse une devise invalide : %j', (devise) => {
    expect(() => Vente.creer(conditions({ devise }))).toThrow(ErreurDomaine);
  });
});

describe('Refuser des conditions incohérentes (INV-01)', () => {
  it.each([undefined, -1, Number.NaN, '100'])('refuse un prix de départ invalide : %j', (prixDepart) => {
    expect(() => Vente.creer(conditions({ prixDepart, prixReserve: undefined }))).toThrow(ErreurDomaine);
  });

  it('accepte un prix de départ nul', () => {
    expect(Vente.creer(conditions({ prixDepart: 0 })).prixDepart).toBe(0);
  });

  it.each([undefined, 0, -5])('refuse un incrément minimal non strictement positif : %j', (incrementMinimal) => {
    expect(() => Vente.creer(conditions({ incrementMinimal }))).toThrow(ErreurDomaine);
  });

  it('refuse un prix de réserve inférieur au prix de départ, accepte un prix égal', () => {
    expect(() => Vente.creer(conditions({ prixReserve: 99 }))).toThrow(ErreurDomaine);
    expect(Vente.creer(conditions({ prixReserve: 100 })).prixReserve).toBe(100);
  });

  it.each([
    ['inversées', '2027-01-08T10:00:00Z', '2027-01-01T10:00:00Z'],
    ['égales', '2027-01-01T10:00:00Z', '2027-01-01T10:00:00Z'],
  ])('refuse des dates %s', (_, ouverture, cloture) => {
    expect(() =>
      Vente.creer(conditions({ dateOuverture: new Date(ouverture), dateCloture: new Date(cloture) })),
    ).toThrow(PeriodeVenteInvalide);
  });

  it.each([undefined, '2027-01-01', new Date('invalide')])("refuse une date d'ouverture invalide : %j", (dateOuverture) => {
    expect(() => Vente.creer(conditions({ dateOuverture }))).toThrow(DateOuvertureInvalide);
  });

  it.each([undefined, '2027-01-08', new Date('invalide')])('refuse une date de clôture invalide : %j', (dateCloture) => {
    expect(() => Vente.creer(conditions({ dateCloture }))).toThrow(DateClotureInvalide);
  });

  it('expose sa période de vente comme objet valeur', () => {
    const vente = Vente.creer(conditions());

    expect(vente.periode).toBeInstanceOf(PeriodeVente);
    expect(vente.periode.dateOuverture.valeur).toEqual(new Date('2027-01-01T10:00:00Z'));
    expect(vente.periode.dateCloture.valeur).toEqual(new Date('2027-01-08T10:00:00Z'));
  });
});

describe("Reconstituer une vente", () => {
  it('refuse un statut inconnu', () => {
    expect(() => new Vente({ id: 'v1', ...conditions(), statut: 'VENDUE' })).toThrow(ErreurDomaine);
  });

  it('exige un acquéreur et un montant final renseignés ensemble', () => {
    const base = { id: 'v1', ...conditions(), statut: StatutVente.CLOTUREE };

    expect(() => new Vente({ ...base, acquereurId: 'client-2' })).toThrow(ErreurDomaine);
    expect(() => new Vente({ ...base, montantFinal: 200 })).toThrow(ErreurDomaine);
    expect(new Vente({ ...base, acquereurId: 'client-2', montantFinal: 200 }).montantFinal).toBe(200);
  });
});

describe('Encapsulation', () => {
  it("ne peut pas être modifiée depuis l'extérieur", () => {
    const vente = Vente.creer(conditions());

    expect(() => { vente.statut = StatutVente.OUVERTE; }).toThrow(TypeError);
  });

  it('ne laisse pas modifier ses dates via les objets Date', () => {
    const dateCloture = new Date('2027-01-08T10:00:00Z');
    const vente = Vente.creer(conditions({ dateCloture }));

    dateCloture.setFullYear(2030);
    vente.dateCloture.setFullYear(2030);

    expect(vente.dateCloture).toEqual(new Date('2027-01-08T10:00:00Z'));
  });
});
