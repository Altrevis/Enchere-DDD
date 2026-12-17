/**
 * Valeurs simulées pour les tests unitaires des dates d'une vente.
 *
 * Ce sont des fonctions et non des constantes : chaque appel renvoie une
 * nouvelle Date, pour qu'un test qui en modifie une n'affecte pas les autres.
 */

export const dateOuvertureValide = () => new Date('2027-01-10T09:00:00.000Z');

export const dateClotureValide = () => new Date('2027-01-17T18:00:00.000Z');

export const autreDateValide = () => new Date('2027-02-01T12:00:00.000Z');

export const dateInvalide = () => new Date('pas une date');

/** Valeurs qui ne sont pas des objets Date et doivent être refusées. */
export const valeursQuiNeSontPasDesDates = () => [
  ['undefined', undefined],
  ['null', null],
  ['une chaîne ISO', '2027-01-10T09:00:00.000Z'],
  ['un timestamp', 1799571600000],
  ['un objet quelconque', {}],
];
