/**
 * Traduit une vente en objet JSON.
 *
 * @param {import('../../../domaine/vente/entites/vente.js').Vente} vente
 */
export function representerVente(vente) {
  const { prixDepart, incrementMinimal, prixReserve, periode } = vente.conditions;

  return {
    id: vente.id,
    objetId: vente.objetId,
    vendeurId: vente.vendeurId,
    administrateurId: vente.administrateurId,
    statut: vente.statut,
    motifRefus: vente.motifRefus?.valeur ?? null,
    devise: prixDepart.devise,
    prixDepart: prixDepart.valeur,
    incrementMinimal: incrementMinimal.valeur,
    prixReserve: prixReserve?.valeur ?? null,
    dateOuverture: periode.dateOuverture.valeur.toISOString(),
    dateCloture: periode.dateCloture.valeur.toISOString(),
    encheres: vente.encheres.map((enchere) => ({
      id: enchere.id,
      encherisseurId: enchere.encherisseurId,
      montant: enchere.montant.valeur,
      dateDepot: enchere.dateDepot.toISOString(),
    })),
  };
}
