# Développeur du projet:
Leo BENAZETH M1 Full Stack
Enzo LIGEOUR M1 Full Stack
Omar AMRI M1 Full Stack

# Conceptualisation

## 1. Contexte

Une entreprise souhaite développer une plateforme de vente aux enchères permettant à des particuliers de mettre des objets en vente et à d'autres particuliers d'en faire l'acquisition.

Chaque vente possède ses propres conditions, définies par le vendeur lors de sa création. La plateforme doit garantir le respect de ces conditions (100 % de validité) tout au long du cycle de vie de la vente.

L'objectif est de concevoir puis de réaliser le modèle métier de cette application en mobilisant les principes du Domain-Driven Design.

## 2. Identification des entités et objet-valeurs

### 2.1 Entités

Une entité a une identité propre, qui reste la même pendant tout son cycle de vie, même si ses attributs changent.

| Entité | Description | Agrégat (voir partie 6) |
|---|---|---|
| **Vente** | Mise aux enchères d'un objet par un vendeur, selon ses conditions. Elle a un statut qui évolue (voir partie 8). | **Racine** de l'agrégat Vente |
| **Enchère** | Offre d'un montant déposée par un enchérisseur, à un instant donné, sur une vente. | Dans l'agrégat Vente |
| **Objet** | Bien mis en vente (titre, description). | Dans l'agrégat Vente |
| **Client** | Toute personne inscrite sur la plateforme. Il peut créer des ventes et enchérir sur celles des autres. | **Racine** de l'agrégat Client |
| **Administrateur** | Employé de l'entreprise. Il valide ou refuse les ventes proposées par les clients. | **Racine** de l'agrégat Administrateur |

**Vendeur** et **Enchérisseur** ne sont pas des entités, mais des **rôles** qu'un `Client` joue sur une vente donnée :
- **Vendeur** : le client qui a créé la vente. La `Vente` garde son `ClientId`.
- **Enchérisseur** : un client qui dépose une enchère sur une vente dont il n'est pas le vendeur. Chaque `Enchere` garde son `ClientId`.

Un même client peut donc être vendeur sur une vente et enchérisseur sur une autre.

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
| **Attribution** | À la clôture, attribution de l'objet à l'enchérisseur le plus offrant qui peut payer, si son enchère atteint au moins le prix de réserve. |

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

- **RG-14** — À la clôture, l'objet est attribué à **l'enchérisseur ayant fait l'offre la plus haute parmi ceux qui peuvent payer**, au montant de sa propre meilleure enchère, à condition que ce montant atteigne le prix de réserve s'il existe. Si le meilleur enchérisseur ne peut pas payer, on passe au suivant, et ainsi de suite.
- **RG-15** — Si aucune enchère n'a été déposée, ou si aucun enchérisseur solvable n'a proposé un montant atteignant le prix de réserve, la vente se termine **sans acquéreur** et l'objet n'est pas vendu.

## 5. Invariants métier

Un invariant est une condition qui doit être vraie **à tout moment**. Chaque invariant est garanti par un seul élément du modèle, indiqué dans la colonne « Garant ».

| Id | Invariant | Garant | Règles |
|---|---|---|---|
| **INV-01** | Les conditions d'une vente sont cohérentes : date d'ouverture < date de clôture, montants positifs, incrément minimal > 0, prix de réserve (s'il existe) ≥ prix de départ. | `ConditionsVente`, `PeriodeVente` | RG-04, RG-05 |
| **INV-02** | Les conditions sont fixées à la création et ne changent plus ensuite. Seule la prolongation automatique (INV-07) modifie la date de clôture. | `Vente` | Contexte |
| **INV-03** | Une vente ne peut s'ouvrir que si un administrateur l'a validée. | `Vente` | RG-06 |
| **INV-04** | Une enchère n'est acceptée que si la vente est **Ouverte** et que l'instant du dépôt est dans la période de la vente. | `Vente` | RG-08 |
| **INV-05** | Le montant d'une enchère est ≥ au prix de départ s'il n'y a pas encore d'enchère, sinon ≥ à la meilleure enchère + l'incrément minimal. Les enchères acceptées sont donc strictement croissantes, et la meilleure enchère est toujours la dernière acceptée. | `Vente` (via `ConditionsVente`) | RG-09, RG-10 |
| **INV-06** | L'enchérisseur n'est jamais le vendeur, ni un compte multiple du vendeur. | `Vente` (même identifiant) + service `DetectionComptesMultiples` | RG-03, RG-07 |
| **INV-07** | Si une enchère est acceptée moins de deux minutes avant la clôture, la date de clôture est repoussée de deux minutes, autant de fois que nécessaire. | `Vente` (via `PeriodeVente.prolonger`) | RG-12 |
| **INV-08** | Une vente ne peut être annulée que si aucune enchère n'a été acceptée et qu'elle n'est ni clôturée, ni refusée, ni déjà annulée. | `Vente` | RG-13 |
| **INV-09** | Une vente clôturée, annulée ou refusée est dans un état définitif : plus aucune enchère ni modification. | `Vente` (via `StatutVente`) | RG-13, RG-14 |
| **INV-10** | À la clôture, les enchérisseurs sont examinés du plus offrant au moins offrant, en ne retenant que la meilleure enchère de chacun. La vente est **Attribuée** au premier qui est solvable et dont l'enchère atteint le prix de réserve (s'il existe), au montant de cette enchère. Dès qu'une enchère est sous le prix de réserve, ou s'il n'y a aucune enchère, la vente se termine **Sans acquéreur**. | `Vente` + service `VerificationSolvabilite` | RG-11, RG-14, RG-15 |
| **INV-11** | Une adresse email ne correspond qu'à un seul compte, et le mot de passe a été confirmé à l'inscription. | `Client` (via `Email`, `MotDePasse`) + unicité vérifiée par le dépôt des clients | RG-01 |

## 6. Agrégats et racines

### 6.1 Agrégats

| Agrégat | Racine | Contenu | Invariants protégés | Références externes (par identifiant) |
|---|---|---|---|---|
| **Vente** | `Vente` | Entités `Enchere` et `Objet` ; objets valeurs `ConditionsVente`, `PeriodeVente`, `StatutVente`, `ResultatVente` | INV-01 à INV-10 | `ClientId` du vendeur, `ClientId` de chaque enchérisseur, `AdministrateurId` du validateur |
| **Client** | `Client` | Objets valeurs `Email`, `MotDePasse`, adresses IP connues (`AdresseIP`) | INV-11 | — |
| **Administrateur** | `Administrateur` | Identité et email de l'employé | — | — |

`Enchere` et `Objet` sont des entités, car elles ont une identité, mais elles **ne sont accessibles qu'en passant par la racine `Vente`**. Personne ne crée ni ne modifie une enchère directement : on appelle `vente.encherir(...)`.

### 6.2 Commandes de la racine `Vente`

| Commande | Effet | Événement de domaine émis |
|---|---|---|
| `creer(vendeurId, objet, conditions)` | Crée la vente au statut *En attente de validation* | `VenteCreee` |
| `valider(administrateurId)` / `refuser(administrateurId, motif)` | Passe à *Programmée* / *Refusée* | `VenteValidee` / `VenteRefusee` |
| `ouvrir(maintenant)` | Passe à *Ouverte* si la date d'ouverture est atteinte | `VenteOuverte` |
| `encherir(encherisseurId, montant, maintenant)` | Vérifie INV-04 à INV-06, ajoute l'enchère et applique INV-07 si besoin | `EnchereAcceptee`, éventuellement `VenteProlongee` |
| `annuler(demandeurId, maintenant)` | Vérifie que le demandeur est le vendeur, puis INV-08 | `VenteAnnulee` |
| `cloturer(maintenant, solvabilite)` | Refuse si la date de clôture (peut-être repoussée) n'est pas atteinte, puis calcule le `ResultatVente` selon INV-10, en interrogeant `solvabilite` pour chaque enchérisseur examiné | `VenteCloturee` |

### 6.3 Services de domaine

Ces règles portent sur **plusieurs agrégats** : elles ne peuvent donc pas être garanties par un seul d'entre eux.

| Service | Rôle | Règles |
|---|---|---|
| `DetectionComptesMultiples` | Compare les adresses IP du vendeur et de l'enchérisseur avant `vente.encherir(...)`. Refuse l'enchère s'il les considère comme la même personne. | RG-03, RG-07 |
| `VerificationSolvabilite` | Interroge le système de paiement (via une interface du domaine) pour savoir si un client peut payer un montant. Il est appelé au dépôt de l'enchère, puis à la clôture pour chaque enchérisseur examiné (du plus offrant au moins offrant). | RG-11, RG-14 |

## 7. Diagramme des concepts métier

![Diagramme métier](<Diagramme métier.png>)

Relations principales :

- Un **Client** crée 0 à n **Ventes**, dont il est le vendeur.
- Un **Client** dépose 0 à n **Enchères**, en tant qu'enchérisseur, sur les ventes des autres.
- Un **Administrateur** valide ou refuse 0 à n **Ventes**.
- Une **Vente** porte sur 1 **Objet** et reçoit 0 à n **Enchères**.
- Une **Vente** a 1 **ConditionsVente** (prix de départ, incrément minimal, prix de réserve optionnel, **PeriodeVente**), 1 **StatutVente** et, une fois clôturée, 1 **ResultatVente**.
- Une **Enchère** a 1 **Montant**, exprimé dans la même devise que les conditions de la vente.

## 8. Cycle de vie d'une vente

```mermaid
stateDiagram-v2
    state "En attente de validation" as EnAttente
    state "Programmée" as Programmee
    state "Ouverte" as Ouverte
    state "Refusée" as Refusee
    state "Annulée" as Annulee
    state "Clôturée" as Cloturee
    state "Attribuée" as Attribuee
    state "Sans acquéreur" as SansAcquereur

    [*] --> EnAttente : creer (vendeur)
    EnAttente --> Refusee : refuser (admin)
    EnAttente --> Programmee : valider (admin)
    Programmee --> Ouverte : date d'ouverture atteinte
    Ouverte --> Ouverte : encherir<br/>(+2 min si dans les 2 dernières minutes)
    Ouverte --> Cloturee : date de clôture atteinte
    EnAttente --> Annulee : annuler (vendeur)
    Programmee --> Annulee : annuler (vendeur)
    Ouverte --> Annulee : annuler (vendeur)<br/>si aucune enchère acceptée

    state Cloturee {
        [*] --> Attribuee : enchérisseur solvable le plus offrant<br/>avec une enchère ≥ réserve
        [*] --> SansAcquereur : aucune enchère, ou aucun<br/>enchérisseur solvable ≥ réserve
    }

    Refusee --> [*]
    Annulee --> [*]
    Cloturee --> [*]
```

| Depuis | Événement / commande | Vers | Condition |
|---|---|---|---|
| — | `creer` (vendeur) | En attente de validation | Conditions valides (INV-01) |
| En attente de validation | `refuser` (admin) | Refusée | — |
| En attente de validation | `valider` (admin) | Programmée | Date de clôture encore à venir |
| Programmée | date d'ouverture atteinte | Ouverte | — |
| Ouverte | `encherir` | Ouverte | INV-04 à INV-06 ; prolongation si INV-07 |
| Ouverte | date de clôture atteinte | Clôturée (Attribuée / Sans acquéreur) | Résultat calculé selon INV-10 |
| En attente, Programmée, Ouverte | `annuler` (vendeur) | Annulée | Aucune enchère acceptée (INV-08) |

*Refusée*, *Annulée* et *Clôturée* sont des **états finaux** (INV-09).

## 9. Justification des choix de conception

1. **Les enchères font partie de l'agrégat `Vente`.** Les règles importantes (montant minimal, période, prolongation, annulation, attribution) dépendent à la fois des conditions de la vente **et** de toutes les enchères déjà acceptées. Pour qu'elles restent vraies, elles doivent être vérifiées dans une seule transaction, donc dans un seul agrégat. Contrepartie : deux enchères simultanées sur la même vente sont traitées l'une après l'autre, avec un contrôle de version (verrouillage optimiste). C'est voulu : deux enchères ne doivent jamais être acceptées en même temps sur la même « meilleure enchère ».
2. **Vendeur et Enchérisseur sont des rôles, pas des agrégats.** Un même client peut être vendeur sur une vente et enchérisseur sur une autre. La `Vente` garde seulement des `ClientId` (le vendeur, et l'enchérisseur de chaque enchère). On évite ainsi de dupliquer le client et on respecte la règle « entre agrégats, on se référence par identifiant ».
3. **Les objets valeurs concentrent la validation.** `Montant`, `PeriodeVente` et `ConditionsVente` refusent toute valeur invalide dès leur création : une vente aux conditions incohérentes ne peut donc pas exister. Ils sont immuables : `PeriodeVente.prolonger()` renvoie une nouvelle période au lieu de modifier l'existante.
4. **Les règles entre agrégats passent par des services de domaine.** La `Vente` ne connaît ni les adresses IP ni le solde des clients. La détection des comptes multiples et la vérification de solvabilité sont donc dans des services de domaine. Ces services s'appuient sur des interfaces, ce qui permet de remplacer l'analyse IP ou le prestataire de paiement sans toucher au modèle.
5. **Le temps est passé en paramètre (`maintenant`).** Les commandes reçoivent l'instant courant au lieu de lire l'horloge système. Les règles qui dépendent du temps (période, deux dernières minutes, clôture) deviennent ainsi déterministes et faciles à tester. Même si la tâche planifiée qui clôture la vente se déclenche en retard ou trop tôt (après une prolongation), `cloturer` et `encherir` vérifient eux-mêmes la date : aucune enchère hors période ne peut être acceptée.
6. **La validation par un administrateur est un état du cycle de vie.** Le statut *En attente de validation* empêche qu'une vente non validée reçoive des enchères, sans ajouter de règle à part.
7. **Si le meilleur enchérisseur ne peut pas payer, on passe au suivant.** Plutôt que de terminer la vente sans acquéreur, l'objet est attribué à l'enchérisseur solvable le plus offrant, au montant de sa propre enchère et seulement si celle-ci atteint le prix de réserve. Le vendeur a ainsi plus de chances de vendre, sans jamais vendre sous son prix de réserve. Comme toutes les enchères sont conservées dans l'agrégat `Vente`, la racine peut faire ce calcul seule, en demandant la solvabilité au service de domaine.
8. **Les événements de domaine** (`EnchereAcceptee`, `VenteProlongee`, `VenteCloturee`…) rendent les changements importants visibles. Le reste de l'application (notifications, paiement) peut y réagir sans être lié à l'agrégat `Vente`.
