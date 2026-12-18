import { randomUUID } from 'node:crypto';
import { ErreurDomaine } from '../../../../noyau-partage/domaine/erreurs/erreur-domaine.js';

const LONGUEUR_MAX_TITRE = 150;

export class Objet {
  #id;
  #titre;
  #description;

  constructor(id, titre, description) {
    this.#id = id;
    this.#titre = validerTexte(titre, 'Le titre');
    this.#description = validerTexte(description, 'La description');

    if (this.#titre.length > LONGUEUR_MAX_TITRE) {
      throw new ErreurDomaine(`Le titre ne peut pas dépasser ${LONGUEUR_MAX_TITRE} caractères`);
    }
  }

  static decrire(titre, description) {
    return new Objet(randomUUID(), titre, description);
  }

  get id() {
    return this.#id;
  }

  get titre() {
    return this.#titre;
  }

  get description() {
    return this.#description;
  }
}

function validerTexte(valeur, champ) {
  if (typeof valeur !== 'string' || valeur.trim() === '') {
    throw new ErreurDomaine(`${champ} de l'objet est obligatoire`);
  }
  return valeur.trim();
}
