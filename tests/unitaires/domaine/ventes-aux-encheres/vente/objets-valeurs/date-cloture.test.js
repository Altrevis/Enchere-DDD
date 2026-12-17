import { describe, it, expect } from 'vitest';
import { DateCloture } from '../../../../../../src/ventes-aux-encheres/domaine/vente/objets-valeurs/date-cloture.js';
import { DateOuverture } from '../../../../../../src/ventes-aux-encheres/domaine/vente/objets-valeurs/date-ouverture.js';
import { DateClotureInvalide } from '../../../../../../src/ventes-aux-encheres/domaine/erreurs/date-cloture-invalide.js';
import { ErreurDomaine } from '../../../../../../src/noyau-partage/domaine/erreurs/erreur-domaine.js';
import {
  dateClotureValide,
  autreDateValide,
  dateInvalide,
  valeursQuiNeSontPasDesDates,
} from '../../../../../../donnees/simulees/dates.js';

describe('DateCloture : définir la date de clôture (étape 6, RG-04)', () => {
  describe('constructeur', () => {
    it('accepte une date valide', () => {
      expect(() => new DateCloture(dateClotureValide())).not.toThrow();
    });

    it.each(valeursQuiNeSontPasDesDates())('refuse %s', (_libelle, valeur) => {
      expect(() => new DateCloture(valeur)).toThrow(DateClotureInvalide);
    });

    it('refuse une Date invalide', () => {
      expect(() => new DateCloture(dateInvalide())).toThrow(DateClotureInvalide);
    });

    it('lève une erreur de domaine', () => {
      expect(() => new DateCloture(null)).toThrow(ErreurDomaine);
    });

    it("n'est pas modifiée si la Date d'origine change après la création", () => {
      const source = dateClotureValide();
      const date = new DateCloture(source);

      source.setFullYear(2000);

      expect(date.valeur).toEqual(dateClotureValide());
    });

    it("est immuable : impossible d'y ajouter une propriété", () => {
      const date = new DateCloture(dateClotureValide());

      expect(Object.isFrozen(date)).toBe(true);
      expect(() => {
        date.autre = 'valeur';
      }).toThrow(TypeError);
    });
  });

  describe('valeur', () => {
    it("renvoie l'instant de la date de clôture", () => {
      const date = new DateCloture(dateClotureValide());

      expect(date.valeur).toEqual(dateClotureValide());
    });

    it("renvoie une copie : la modifier ne change pas l'objet valeur", () => {
      const date = new DateCloture(dateClotureValide());

      date.valeur.setFullYear(2000);

      expect(date.valeur).toEqual(dateClotureValide());
    });

    it('ne peut pas être réaffectée', () => {
      const date = new DateCloture(dateClotureValide());

      expect(() => {
        date.valeur = autreDateValide();
      }).toThrow(TypeError);
    });
  });

  describe('egale', () => {
    it('est vraie pour deux dates au même instant', () => {
      const date = new DateCloture(dateClotureValide());

      expect(date.egale(new DateCloture(dateClotureValide()))).toBe(true);
    });

    it('est fausse pour deux instants différents', () => {
      const date = new DateCloture(dateClotureValide());

      expect(date.egale(new DateCloture(autreDateValide()))).toBe(false);
    });

    it("est fausse pour une date d'ouverture, même au même instant", () => {
      const date = new DateCloture(dateClotureValide());

      expect(date.egale(new DateOuverture(dateClotureValide()))).toBe(false);
    });

    it('est fausse pour une Date brute, même au même instant', () => {
      const date = new DateCloture(dateClotureValide());

      expect(date.egale(dateClotureValide())).toBe(false);
    });

    it.each([
      ['undefined', undefined],
      ['null', null],
    ])('est fausse pour %s', (_libelle, valeur) => {
      const date = new DateCloture(dateClotureValide());

      expect(date.egale(valeur)).toBe(false);
    });
  });
});
