import { describe, it, expect } from 'vitest';
import { PeriodeVente } from '../../../../../../src/ventes-aux-encheres/domaine/vente/objets-valeurs/periode-vente.js';
import { DateOuverture } from '../../../../../../src/ventes-aux-encheres/domaine/vente/objets-valeurs/date-ouverture.js';
import { DateCloture } from '../../../../../../src/ventes-aux-encheres/domaine/vente/objets-valeurs/date-cloture.js';
import { PeriodeVenteInvalide } from '../../../../../../src/ventes-aux-encheres/domaine/erreurs/periode-vente-invalide.js';
import { DateOuvertureInvalide } from '../../../../../../src/ventes-aux-encheres/domaine/erreurs/date-ouverture-invalide.js';
import { DateClotureInvalide } from '../../../../../../src/ventes-aux-encheres/domaine/erreurs/date-cloture-invalide.js';
import {
  dateOuvertureValide,
  dateClotureValide,
  autreDateValide,
} from '../../../../../../donnees/simulees/dates.js';

const ouverture = () => new DateOuverture(dateOuvertureValide());
const cloture = () => new DateCloture(dateClotureValide());

describe('PeriodeVente : refuser des dates inversées (étape 7, INV-01)', () => {
  describe('constructeur', () => {
    it('accepte une ouverture antérieure à la clôture', () => {
      const periode = new PeriodeVente(ouverture(), cloture());

      expect(periode.dateOuverture.valeur).toEqual(dateOuvertureValide());
      expect(periode.dateCloture.valeur).toEqual(dateClotureValide());
    });

    it('refuse des dates inversées', () => {
      const ouvertureTardive = new DateOuverture(dateClotureValide());
      const cloturePrecoce = new DateCloture(dateOuvertureValide());

      expect(() => new PeriodeVente(ouvertureTardive, cloturePrecoce)).toThrow(PeriodeVenteInvalide);
    });

    it('refuse une ouverture et une clôture au même instant', () => {
      const clotureImmediate = new DateCloture(dateOuvertureValide());

      expect(() => new PeriodeVente(ouverture(), clotureImmediate)).toThrow(PeriodeVenteInvalide);
    });

    it("accepte une clôture une milliseconde après l'ouverture", () => {
      const juste = new DateCloture(new Date(dateOuvertureValide().getTime() + 1));

      expect(() => new PeriodeVente(ouverture(), juste)).not.toThrow();
    });

    it.each([
      ['undefined', undefined],
      ['une Date brute', dateOuvertureValide()],
      ['une DateCloture', cloture()],
    ])("refuse %s comme date d'ouverture", (_libelle, valeur) => {
      expect(() => new PeriodeVente(valeur, cloture())).toThrow(DateOuvertureInvalide);
    });

    it.each([
      ['undefined', undefined],
      ['une Date brute', dateClotureValide()],
      ['une DateOuverture', ouverture()],
    ])('refuse %s comme date de clôture', (_libelle, valeur) => {
      expect(() => new PeriodeVente(ouverture(), valeur)).toThrow(DateClotureInvalide);
    });

    it('est immuable', () => {
      const periode = new PeriodeVente(ouverture(), cloture());

      expect(Object.isFrozen(periode)).toBe(true);
      expect(() => {
        periode.dateCloture = new DateCloture(autreDateValide());
      }).toThrow(TypeError);
    });
  });

  describe('egale', () => {
    const periode = new PeriodeVente(ouverture(), cloture());

    it('est vraie pour deux périodes aux mêmes dates', () => {
      expect(periode.egale(new PeriodeVente(ouverture(), cloture()))).toBe(true);
    });

    it("est fausse si l'ouverture diffère", () => {
      const autreOuverture = new DateOuverture(new Date(dateOuvertureValide().getTime() + 1));

      expect(periode.egale(new PeriodeVente(autreOuverture, cloture()))).toBe(false);
    });

    it('est fausse si la clôture diffère', () => {
      const autreCloture = new DateCloture(autreDateValide());

      expect(periode.egale(new PeriodeVente(ouverture(), autreCloture))).toBe(false);
    });

    it.each([
      ['undefined', undefined],
      ['null', null],
    ])('est fausse pour %s', (_libelle, valeur) => {
      expect(periode.egale(valeur)).toBe(false);
    });
  });
});
