Développeur du projet:
Leo BENAZETH M1 Full Stack
Enzo LIGEOUR M1 Full Stack

# Conceptualisation

## 1. Contexte

Une entreprise souhaite développer une plateforme de vente aux enchères permettant à des particuliers de mettre des objets en vente et à d'autres particuliers d'en faire l'acquisition.

Chaque vente possède ses propres conditions, définies par le vendeur lors de sa création. La plateforme doit garantir le respect de ces conditions (100 % de validité) tout au long du cycle de vie de la vente.

L'objectif est de concevoir puis de réaliser le modèle métier de cette application en mobilisant les principes du Domain-Driven Design.

## 2. Identification des entités et objet-valeurs

### 2.1 Entités

| Acteur | Description |
|---|---|
| **Client** | Toute personne inscrite sur la plateforme. Il peut participer aux enchères et créer des ventes. |
| **Vendeur** | Rôle d'un client **sur une vente précise** : celui qui l'a créée. Un client est vendeur sur ses propres ventes et reste un simple client (enchérisseur potentiel) sur les autres. |
| **Enchérisseur** | Client qui dépose une enchère sur une vente dont il n'est pas le vendeur. |
| **Administrateur** | Employé de l'entreprise. Il valide ou refuse les ventes proposées par les clients. |

### 2.2 Objets valeurs

| Objet valeur | Composition | Invariants / comportement | Règles liées |
|---|---|---|---|
| **Montant** | valeur, devise | Valeur positive ou nulle. Comparaison (`≥`, `>`) et addition entre montants de même devise. Utilisé pour le prix de départ, l'incrément minimal, le prix de réserve et le montant d'une enchère. | RG-04, RG-05, RG-09, RG-10 |
| **Email** | adresse | Format d'adresse email valide. Deux emails identiques désignent le même compte. | RG-01 |
| **MotDePasse** | empreinte (hash) | Créé à partir du mot de passe et de sa confirmation, qui doivent être identiques. Seule l'empreinte est conservée. | RG-01 |
| **AdresseIP** | adresse | Format IPv4/IPv6 valide. Sert à rapprocher des comptes ayant la même origine. | RG-03 |
| **PeriodeVente** | date d'ouverture, date de clôture | La date d'ouverture est strictement antérieure à la date de clôture. Indique si un instant est dans la période et s'il tombe dans les deux dernières minutes. `prolonger(2 min)` renvoie une **nouvelle** période avec la clôture repoussée. | RG-04, RG-08, RG-12 |
| **ConditionsVente** | prix de départ, incrément minimal, prix de réserve (optionnel), période | Incrément minimal strictement positif. Prix de réserve, s'il existe, supérieur ou égal au prix de départ. Calcule le montant minimal accepté pour la prochaine enchère : le prix de départ s'il n'y a aucune enchère, sinon meilleure enchère + incrément minimal. Indique si le prix de réserve est atteint. | RG-04, RG-05, RG-09, RG-10, RG-14 |
| **StatutVente** | valeur énumérée | En attente de validation, Refusée, Programmée, Ouverte, Clôturée, Annulée. Seules les transitions du cycle de vie sont autorisées. | RG-06, RG-13 |
| **ResultatVente** | acquéreur (optionnel), montant final (optionnel) | Soit « Attribuée » (acquéreur et montant renseignés), soit « Sans acquéreur » (aucun des deux). | RG-14, RG-15 |
| **Identifiants** (ClientId, VenteId, EnchereId, ObjetId) | valeur unique | Identifiants typés, pour ne pas confondre l'identifiant d'une vente avec celui d'un client. | — |

## 3. Glossaire

| Terme | Définition |
|---|---|
| **Client** | Toute personne inscrite sur la plateforme. Il peut participer aux enchères et créer des ventes. |
| **Vendeur** | Rôle d'un client **sur une vente précise** : celui qui l'a créée. Un client est vendeur sur ses propres ventes et reste un simple client (enchérisseur potentiel) sur les autres. |
| **Enchérisseur** | Client qui dépose une enchère sur une vente dont il n'est pas le vendeur. |
| **Vente** | Mise aux enchères d'un objet par un vendeur, selon les conditions qu'il a définies. |
| **Objet** | Bien mis en vente. |
| **Enchère** | Offre d'un montant déposée par un enchérisseur sur une vente. |
| **Prix de départ** | Montant minimal de la première enchère. |
| **Incrément minimal** | Écart minimal entre une nouvelle enchère et la meilleure enchère existante. |
| **Prix de réserve** | Prix optionnel, en dessous duquel le vendeur refuse de céder son objet. |
| **Date d'ouverture / de clôture** | Bornes de la période pendant laquelle les enchères sont acceptées. |
| **Meilleure enchère** | Enchère acceptée au montant le plus élevé sur une vente. |
| **Attribution** | Attribuer l'objet au meilleur enchérisseur à la clôture. |

## 4. Règles métier

### 4.1 Inscription et comptes

- **RG-01** — L'inscription se fait avec une adresse email, un mot de passe et la confirmation de ce mot de passe. Les deux mots de passe doivent être identiques.
- **RG-02** — Toute personne inscrite est un client. Elle devient vendeur uniquement sur les ventes qu'elle crée et enrichisseur si elle enrichie sur une enchère.
- **RG-03** — La plateforme détecte les comptes multiples (analyse des adresses IP) afin d'empêcher un vendeur d'enchérir sur sa propre vente via un second compte.

### 4.2 Création et validation d'une vente

- **RG-04** — Chaque vente possède obligatoirement un **prix de départ**, un **incrément minimal**, une **date d'ouverture** et une **date de clôture**, définis par le vendeur à la création.
- **RG-05** — Le vendeur peut définir un **prix de réserve**, en dessous duquel il refuse de céder son objet.
- **RG-06** — Une vente proposée par un client doit être **acceptée par un administrateur** avant d'être publiée. L'administrateur peut la refuser.

### 4.3 Dépôt d'une enchère

- **RG-07** — Un vendeur ne peut pas enchérir sur une vente dont il est à l'origine (y compris via un compte multiple, voir RG-03).
- **RG-08** — Une enchère ne peut être déposée que pendant la période d'ouverture de la vente : ni avant la date d'ouverture, ni après la date de clôture.
- **RG-09** — La première enchère doit être **supérieure ou égale au prix de départ**.
- **RG-10** — Toute enchère suivante doit dépasser la meilleure enchère existante d'un montant **au moins égal à l'incrément minimal**.
- **RG-11** — L'enchérisseur doit disposer des fonds nécessaires pour payer le montant de son enchère.

### 4.4 Prolongation

- **RG-12** — Toute enchère acceptée dans les **deux dernières minutes** d'une vente repousse sa date de clôture de **deux minutes**. Cette règle peut s'appliquer autant de fois que nécessaire au cours d'une même vente.

### 4.5 Annulation

- **RG-13** — Le vendeur peut annuler sa vente **tant qu'aucune enchère n'a été acceptée** et que la vente **n'est pas clôturée**.

### 4.6 Clôture et attibution

- **RG-14** — À la clôture, l'objet est attribué au **meilleur enchérisseur**, à condition que le prix de réserve, s'il existe, ait été atteint et que l'enchérisseur puisse payer.
- **RG-15** — Si aucune enchère n'a été déposée, ou si le prix de réserve n'est pas atteint, la vente se termine **sans acquéreur** et l'objet n'est pas vendu.
