# Commandes Postman

Lancer d'abord le serveur avec `npm start`. Pour les requêtes avec un corps, choisir **Body > raw > JSON**.

Remplacer `VENTE_ID` par l'`id` renvoyé à la création de la vente.

## 1. Créer une vente

`POST http://localhost:3000/ventes`

```json
{
  "vendeurId": "vendeur-1",
  "titre": "Montre ancienne",
  "description": "Montre à gousset de 1920",
  "prixDepart": 100,
  "incrementMinimal": 10,
  "prixReserve": 150,
  "dateOuverture": "2026-12-01T09:00:00.000Z",
  "dateCloture": "2027-12-31T18:00:00.000Z"
}
```

Réponse : `201`, statut `EN_ATTENTE_VALIDATION`

## 2. Consulter une vente

`GET http://localhost:3000/ventes/VENTE_ID`

Réponse : `200`

## 3. Valider la vente

`POST http://localhost:3000/ventes/VENTE_ID/valider`

```json
{ "administrateurId": "admin-1" }
```

Réponse : `200`, statut `PROGRAMMEE`

## 4. Ouvrir la vente

`POST http://localhost:3000/ventes/VENTE_ID/ouvrir` (sans corps)

Réponse : `200`, statut `OUVERTE`

## 5. Voir le montant minimal de la prochaine enchère

`GET http://localhost:3000/ventes/VENTE_ID/montant-minimal`

Réponse : `200`, `{ "valeur": 100, "devise": "EUR" }`

## 6. Enchérir

`POST http://localhost:3000/ventes/VENTE_ID/encheres`

```json
{ "clientId": "client-2", "montant": 100 }
```

Réponse : `201`, avec l'`id` de l'enchère

## 7. Refuser une vente

Sur une **nouvelle vente**, pas encore validée.

`POST http://localhost:3000/ventes/VENTE_ID/refuser`

```json
{ "administrateurId": "admin-1", "motif": "Objet interdit" }
```

Réponse : `200`, statut `REFUSEE`

## 8. Annuler une vente

Sur une **nouvelle vente**, sans enchère.

`POST http://localhost:3000/ventes/VENTE_ID/annuler`

```json
{ "demandeurId": "vendeur-1" }
```

Réponse : `200`, statut `ANNULEE`

## Cas refusés

Les quatre enchères se testent après l'étape 6, sur la même vente ouverte.

| Cas | Requête | Corps | Réponse |
|---|---|---|---|
| Le vendeur enchérit sur sa vente | `POST /ventes/VENTE_ID/encheres` | `{ "clientId": "vendeur-1", "montant": 110 }` | `422` |
| Enchère trop basse | `POST /ventes/VENTE_ID/encheres` | `{ "clientId": "client-3", "montant": 105 }` | `422` |
| Client sans assez d'argent | `POST /ventes/VENTE_ID/encheres` | `{ "clientId": "client-pauvre", "montant": 110 }` | `422` |
| Client inconnu | `POST /ventes/VENTE_ID/encheres` | `{ "clientId": "inconnu", "montant": 110 }` | `422` |
| Annuler après une enchère | `POST /ventes/VENTE_ID/annuler` | `{ "demandeurId": "vendeur-1" }` | `409` |
| Annuler la vente d'un autre | `POST /ventes/VENTE_ID/annuler` | `{ "demandeurId": "client-2" }` | `403` |
| Valider une vente déjà validée | `POST /ventes/VENTE_ID/valider` | `{ "administrateurId": "admin-1" }` | `409` |
| Vente inconnue | `GET /ventes/inconnue` | — | `404` |

Clients disponibles : `vendeur-1`, `client-2` et `client-3` (10 000 € chacun), `client-pauvre` (50 €).
