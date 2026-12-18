import { describe, expect, it } from 'vitest';
import { ErreurDomaine } from '../../../src/noyau-partage/domaine/erreurs/erreur-domaine.js';
import { Objet } from '../../../src/ventes-aux-encheres/domaine/vente/entites/objet.js';

describe("Décrire l'objet à vendre", () => {
  it('crée un objet avec un titre et une description, sans espaces superflus', () => {
    const objet = Objet.decrire('  Montre ancienne ', ' Montre à gousset de 1920  ');

    expect(objet.titre).toBe('Montre ancienne');
    expect(objet.description).toBe('Montre à gousset de 1920');
  });

  it('donne un identifiant différent à chaque objet', () => {
    const premier = Objet.decrire('Montre', 'Une montre');
    const second = Objet.decrire('Montre', 'Une montre');

    expect(premier.id).not.toBe(second.id);
  });

  it.each([undefined, '', '   '])('refuse un titre vide : %j', (titre) => {
    expect(() => Objet.decrire(titre, 'Une montre')).toThrow(ErreurDomaine);
  });

  it.each([undefined, '', '   '])('refuse une description vide : %j', (description) => {
    expect(() => Objet.decrire('Montre', description)).toThrow(ErreurDomaine);
  });

  it('accepte un titre de 150 caractères et refuse au-delà', () => {
    expect(Objet.decrire('a'.repeat(150), 'Une montre').titre).toHaveLength(150);
    expect(() => Objet.decrire('a'.repeat(151), 'Une montre')).toThrow(ErreurDomaine);
  });

  it("ne peut pas être modifié depuis l'extérieur", () => {
    const objet = Objet.decrire('Montre', 'Une montre');

    expect(() => { objet.titre = ''; }).toThrow(TypeError);
  });
});
