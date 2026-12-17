CREATE TYPE "statut_vente" AS ENUM (
  'EN_ATTENTE_VALIDATION',
  'REFUSEE',
  'PROGRAMMEE',
  'OUVERTE',
  'CLOTUREE',
  'ANNULEE'
);

CREATE TABLE "utilisateur" (
  "id" uuid PRIMARY KEY,
  "username" varchar(254) NOT NULL,
  "email" varchar(254) UNIQUE NOT NULL,
  "mot_de_passe" varchar(255) NOT NULL,
  "verifie" bool DEFAULT false
);

CREATE TABLE "vente" (
  "id" uuid PRIMARY KEY,
  "objet_id" uuid,
  "vendeur_id" uuid NOT NULL,
  "administrateur_id" uuid,
  "statut" statut_vente NOT NULL DEFAULT 'EN_ATTENTE_VALIDATION',
  "motif_refus" varchar(500),
  "devise" char(3) NOT NULL DEFAULT 'EUR',
  "prix_depart" decimal(12,2) NOT NULL,
  "increment_minimal" decimal(12,2) NOT NULL,
  "prix_reserve" decimal(12,2),
  "date_ouverture" timestamp NOT NULL,
  "date_cloture" timestamp NOT NULL,
  "acquereur_id" uuid,
  "montant_final" decimal(12,2)
);

CREATE TABLE "objet" (
  "id" uuid PRIMARY KEY,
  "titre" varchar(150) NOT NULL,
  "description" text NOT NULL
);

CREATE TABLE "enchere" (
  "id" uuid PRIMARY KEY,
  "vente_id" uuid NOT NULL,
  "encherisseur_id" uuid NOT NULL,
  "montant" decimal(12,2) NOT NULL,
  "date_depot" timestamp NOT NULL
);

CREATE UNIQUE INDEX ON "enchere" ("vente_id", "montant");

COMMENT ON COLUMN "vente"."prix_depart" IS '>= 0';

COMMENT ON COLUMN "vente"."increment_minimal" IS '> 0';

ALTER TABLE "vente" ADD CONSTRAINT "vend" FOREIGN KEY ("vendeur_id") REFERENCES "utilisateur" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "vente" ADD CONSTRAINT "acquiert" FOREIGN KEY ("acquereur_id") REFERENCES "utilisateur" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "vente" ADD CONSTRAINT "valide_ou_refuse" FOREIGN KEY ("administrateur_id") REFERENCES "utilisateur" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "objet" ADD CONSTRAINT "porte_sur" FOREIGN KEY ("id") REFERENCES "vente" ("objet_id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "enchere" ADD CONSTRAINT "recoit" FOREIGN KEY ("vente_id") REFERENCES "vente" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "enchere" ADD CONSTRAINT "encherit" FOREIGN KEY ("encherisseur_id") REFERENCES "utilisateur" ("id") DEFERRABLE INITIALLY IMMEDIATE;
