import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { dateClotureValide, dateOuvertureValide } from '../../../donnees/simulees/dates.js';
import { avantLaCloture, pendantLaVente } from '../../../donnees/simulees/ventes.js';
import { creerApplication } from '../../../src/demarrage/application.js';
import { Horloge } from '../../../src/ventes-aux-encheres/application/ports/horloge.js';
import { DepotVentesEnMemoire } from '../../../src/ventes-aux-encheres/infrastructure/persistance/depot-ventes-en-memoire.js';
import { SolvabiliteSimulee } from '../../../src/ventes-aux-encheres/infrastructure/solvabilite/solvabilite-simulee.js';

class HorlogeReglable extends Horloge {
  instant = pendantLaVente();

  maintenant() {
    return this.instant;
  }
}

const corpsVente = (surcharges = {}) => ({
  vendeurId: 'vendeur-1',
  titre: 'Montre ancienne',
  description: 'Montre à gousset de 1920',
  prixDepart: 100,
  incrementMinimal: 10,
  prixReserve: 150,
  dateOuverture: dateOuvertureValide().toISOString(),
  dateCloture: dateClotureValide().toISOString(),
  ...surcharges,
});

let api;
let depot;
let horloge;

beforeEach(() => {
  horloge = new HorlogeReglable();
  depot = new DepotVentesEnMemoire();
  api = request(
    creerApplication({
      depotVentes: depot,
      verificationSolvabilite: new SolvabiliteSimulee({
        'vendeur-1': 1000,
        'client-2': 1000,
        'client-3': 1000,
        'client-pauvre': 50,
      }),
      horloge,
    }),
  );
});

const agir = (id, action, corps) => api.post(`/ventes/${id}/${action}`).send(corps);
const encherir = (id, montant, clientId = 'client-2') => agir(id, 'encheres', { clientId, montant });
const lire = async (id) => (await api.get(`/ventes/${id}`)).body;

const creer = async () => (await api.post('/ventes').send(corpsVente())).body.id;
const creerValidee = async () => {
  const id = await creer();
  await agir(id, 'valider', { administrateurId: 'admin-1' }).expect(200);
  return id;
};
const creerOuverte = async () => {
  const id = await creerValidee();
  await agir(id, 'ouvrir').expect(200);
  return id;
};

describe('POST /ventes', () => {
  it('crée une vente en attente de validation', async () => {
    const { status, body } = await api.post('/ventes').send(corpsVente());

    const { titre: _titre, description: _description, ...conditions } = corpsVente();
    expect(status).toBe(201);
    expect(body).toMatchObject({ ...conditions, statut: 'EN_ATTENTE_VALIDATION', devise: 'EUR', encheres: [] });
    expect(await lire(body.id)).toEqual(body);
  });

  it.each([
    ['sans titre', { titre: '' }],
    ['avec un prix négatif', { prixDepart: -1 }],
    ['avec un incrément nul', { incrementMinimal: 0 }],
    ['avec une réserve sous le prix de départ', { prixReserve: 99 }],
    ['avec des dates inversées', { dateOuverture: corpsVente().dateCloture, dateCloture: corpsVente().dateOuverture }],
    ['avec une date illisible', { dateOuverture: 'demain' }],
    ['avec une date nulle', { dateOuverture: null }],
  ])('refuse une vente %s', async (_libelle, surcharges) => {
    const { status, body } = await api.post('/ventes').send(corpsVente(surcharges));

    expect(status).toBe(422);
    expect(body.message).toEqual(expect.any(String));
  });

  it('refuse un corps absent ou un JSON mal formé', async () => {
    await api.post('/ventes').expect(422);
    await api.post('/ventes').set('Content-Type', 'application/json').send('{"titre":').expect(400);
  });
});

describe('Valider, refuser, ouvrir', () => {
  it('valide puis ouvre une vente', async () => {
    const id = await creerValidee();
    expect(await lire(id)).toMatchObject({ statut: 'PROGRAMMEE', administrateurId: 'admin-1' });

    const { body } = await agir(id, 'ouvrir').expect(200);
    expect(body.statut).toBe('OUVERTE');
  });

  it.each([
    ['avec un motif', 'Objet interdit', 'Objet interdit'],
    ['sans motif', undefined, null],
  ])('refuse une vente %s', async (_libelle, motif, attendu) => {
    const { body } = await agir(await creer(), 'refuser', { administrateurId: 'admin-1', motif }).expect(200);

    expect(body).toMatchObject({ statut: 'REFUSEE', motifRefus: attendu });
  });

  it('exige un administrateur', async () => {
    const id = await creer();

    await agir(id, 'valider').expect(422);
    await agir(id, 'refuser').expect(422);
    expect((await lire(id)).statut).toBe('EN_ATTENTE_VALIDATION');
  });

  it("refuse d'ouvrir une vente non validée, ou trop tôt", async () => {
    await agir(await creer(), 'ouvrir').expect(409);

    const id = await creerValidee();
    horloge.instant = new Date(dateOuvertureValide().getTime() - 1);
    const { body } = await agir(id, 'ouvrir').expect(409);
    expect(body.erreur).toBe('OuverturePrematuree');
    expect((await lire(id)).statut).toBe('PROGRAMMEE');
  });
});

describe('Annuler', () => {
  it("n'autorise que le vendeur, une seule fois", async () => {
    const id = await creer();

    await agir(id, 'annuler', { demandeurId: 'client-2' }).expect(403);
    const { body } = await agir(id, 'annuler', { demandeurId: 'vendeur-1' }).expect(200);
    expect(body.statut).toBe('ANNULEE');
    await agir(id, 'annuler', { demandeurId: 'vendeur-1' }).expect(409);
  });

  it('refuse après une enchère acceptée', async () => {
    const id = await creerOuverte();
    await encherir(id, 100).expect(201);

    const { body } = await agir(id, 'annuler', { demandeurId: 'vendeur-1' }).expect(409);
    expect(body.erreur).toBe('AnnulationApresEnchere');
  });
});

describe('Enchérir', () => {
  it('accepte les enchères et met à jour le montant minimal', async () => {
    const id = await creerOuverte();
    const minimum = async () => (await api.get(`/ventes/${id}/montant-minimal`).expect(200)).body;
    expect(await minimum()).toEqual({ valeur: 100, devise: 'EUR' });

    const { body } = await encherir(id, 100).expect(201);
    await encherir(id, 110, 'client-3').expect(201);

    expect(await minimum()).toEqual({ valeur: 120, devise: 'EUR' });
    const { encheres } = await lire(id);
    expect(encheres.map((e) => [e.encherisseurId, e.montant])).toEqual([['client-2', 100], ['client-3', 110]]);
    expect(encheres[0].id).toBe(body.id);
  });

  it.each([
    ['du vendeur', 200, 'vendeur-1'],
    ['sous le montant minimal', 109.99, 'client-3'],
    ["d'un client insolvable", 110, 'client-pauvre'],
    ["d'un client inconnu", 110, 'inconnu'],
    ['dont le montant est un texte', '110', 'client-3'],
  ])('refuse une enchère %s sans changer la vente', async (_libelle, montant, clientId) => {
    const id = await creerOuverte();
    await encherir(id, 100).expect(201);
    const avant = await lire(id);

    await encherir(id, montant, clientId).expect(422);

    expect(await lire(id)).toEqual(avant);
  });

  it("refuse si la vente n'est pas ouverte ou si la période est terminée", async () => {
    await encherir(await creerValidee(), 100).expect(422);

    const id = await creerOuverte();
    horloge.instant = dateClotureValide();
    await encherir(id, 100).expect(422);
  });

  it("n'accepte qu'une seule de deux enchères simultanées de même montant", async () => {
    const id = await creerOuverte();

    const reponses = await Promise.all([encherir(id, 100), encherir(id, 100, 'client-3')]);

    expect(reponses.map((r) => r.status).sort()).toEqual([201, 422]);
    expect((await lire(id)).encheres).toHaveLength(1);
  });

  it('prolonge la clôture de deux minutes, plusieurs fois si besoin', async () => {
    const MINUTE = 60_000;
    const id = await creerOuverte();

    horloge.instant = avantLaCloture(MINUTE);
    await encherir(id, 100).expect(201);
    expect((await lire(id)).dateCloture).toBe(avantLaCloture(-2 * MINUTE).toISOString());

    horloge.instant = avantLaCloture(-MINUTE);
    await encherir(id, 110).expect(201);
    expect((await lire(id)).dateCloture).toBe(avantLaCloture(-4 * MINUTE).toISOString());
  });
});

describe('Erreurs', () => {
  it.each([
    ['get', ''],
    ['get', '/montant-minimal'],
    ['post', '/valider'],
    ['post', '/refuser'],
    ['post', '/ouvrir'],
    ['post', '/annuler'],
  ])('renvoie 404 pour une vente inconnue : %s %s', async (methode, chemin) => {
    const { body } = await api[methode](`/ventes/inconnue${chemin}`).expect(404);

    expect(body.erreur).toBe('VenteIntrouvable');
  });

  it('renvoie 404 pour une enchère sur une vente inconnue', async () => {
    await encherir('inconnue', 100).expect(404);
  });

  it('renvoie 404 en JSON pour une route inconnue', async () => {
    const { body } = await api.get('/nimporte-quoi').expect(404);

    expect(body.erreur).toBe('RouteInconnue');
  });

  it("ne dévoile pas le détail d'une erreur technique", async () => {
    const journal = vi.spyOn(console, 'error').mockImplementation(() => {});
    depot.trouverParId = async () => {
      throw new Error('base indisponible');
    };

    const { body } = await api.get('/ventes/v1').expect(500);

    expect(JSON.stringify(body)).not.toContain('base indisponible');
    expect(journal).toHaveBeenCalledOnce();
    journal.mockRestore();
  });
});
