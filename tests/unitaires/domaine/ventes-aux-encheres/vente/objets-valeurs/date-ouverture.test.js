import { describe, it, expect } from 'vitest';
import { DateOuverture } from '../../../../../../src/ventes-aux-encheres/domaine/vente/objets-valeurs/date-ouverture.js';
import { DateOuvertureInvalide } from '../../../../../../src/ventes-aux-encheres/domaine/erreurs/date-ouverture-invalide.js';
import { ErreurDomaine } from '../../../../../../src/noyau-partage/domaine/erreurs/erreur-domaine.js';
import {
  dateOuvertureValide,
  autreDateValide,
  dateInvalide,
  valeursQuiNeSontPasDesDates,
} from '../../../../../../donnees/simulees/dates.js';

describe("DateOuverture : définir la date d'ouverture (étape 5, RG-04)", () => {
  describe('constructeur', () => {
    it('accepte une date valide', () => {
      expect(() => new DateOuverture(dateOuvertureValide())).not.toThrow();
    });

    it.each(valeursQuiNeSontPasDesDates())('refuse %s', (_libelle, valeur) => {
      expect(() => new DateOuverture(valeur)).toThrow(DateOuvertureInvalide);
    });

    it('refuse une Date invalide', () => {
      expect(() => new DateOuverture(dateInvalide())).toThrow(DateOuvertureInvalide);
    });

    it('lève une erreur de domaine', () => {
      expect(() => new DateOuverture(null)).toThrow(ErreurDomaine);
    });

    it("n'est pas modifiée si la Date d'origine change après la création", () => {
      const source = dateOuvertureValide();
      const date = new DateOuverture(source);

      source.setFullYear(2000);

      expect(date.valeur).toEqual(dateOuvertureValide());
    });

    it("est immuable : impossible d'y ajouter une propriété", () => {
      const date = new DateOuverture(dateOuvertureValide());

      expect(Object.isFrozen(date)).toBe(true);
      expect(() => {
        date.autre = 'valeur';
      }).toThrow(TypeError);
    });
  });

  describe('valeur', () => {
    it("renvoie l'instant de la date d'ouverture", () => {
      const date = new DateOuverture(dateOuvertureValide());

      expect(date.valeur).toEqual(dateOuvertureValide());
    });

    it("renvoie une copie : la modifier ne change pas l'objet valeur", () => {
      const date = new DateOuverture(dateOuvertureValide());

      date.valeur.setFullYear(2000);

      expect(date.valeur).toEqual(dateOuvertureValide());
    });

    it("ne peut pas être réaffectée", () => {
      const date = new DateOuverture(dateOuvertureValide());

      expect(() => {
        date.valeur = autreDateValide();
      }).toThrow(TypeError);
    });
  });

  describe('egale', () => {
    it('est vraie pour deux dates au même instant', () => {
      const date = new DateOuverture(dateOuvertureValide());

      expect(date.egale(new DateOuverture(dateOuvertureValide()))).toBe(true);
    });

    it('est fausse pour deux instants différents', () => {
      const date = new DateOuverture(dateOuvertureValide());

      expect(date.egale(new DateOuverture(autreDateValide()))).toBe(false);
    });

    it("est fausse pour une Date brute, même au même instant", () => {
      const date = new DateOuverture(dateOuvertureValide());

      expect(date.egale(dateOuvertureValide())).toBe(false);
    });

    it.each([
      ['undefined', undefined],
      ['null', null],
    ])('est fausse pour %s', (_libelle, valeur) => {
      const date = new DateOuverture(dateOuvertureValide());

      expect(date.egale(valeur)).toBe(false);
    });
  });
});
