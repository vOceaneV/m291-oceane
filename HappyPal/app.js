// HappyPAL : affiche une carte par fiche de data.json
const conteneur = document.getElementById("liste-cartes");
const zoneEtat = document.getElementById("etat");

const MSG_CHARGEMENT = "Chargement de ta bibliothèque…";
const MSG_ERREUR = "Oups, impossible de charger tes livres. Vérifie que data.json est bien à côté de index.html.";
const MSG_VIDE = "Ta bibliothèque est vide : ajoute une fiche dans data.json pour voir ton premier livre.";

const NOMS_ETAT = { bibliotheque: "Bibliothèque", pal: "PAL", wishlist: "Wish list" };

let tousLesLieux = [];

function afficherLieux(liste) {
  conteneur.textContent = "";

  liste.forEach(function (fiche) {
    const carte = document.createElement("article");
    carte.className = "carte";

    const couverture = document.createElement("img");
    couverture.className = "carte__couverture";
    couverture.src = fiche.couverture;
    couverture.alt = "Couverture de " + fiche.titre;
    couverture.loading = "lazy";

    const corps = document.createElement("div");
    corps.className = "carte__corps";

    const titre = document.createElement("h3");
    titre.className = "carte__titre";
    titre.textContent = fiche.titre;

    const auteur = document.createElement("p");
    auteur.className = "carte__auteur";
    auteur.textContent = fiche.auteur;

    const infos = document.createElement("div");
    infos.className = "carte__infos";

    const type = document.createElement("span");
    type.className = "carte__type";
    type.textContent = fiche.type;

    const etat = document.createElement("span");
    etat.className = "carte__etat";
    etat.dataset.etat = fiche.etat;
    etat.textContent = NOMS_ETAT[fiche.etat] || fiche.etat;

    const resume = document.createElement("p");
    resume.className = "carte__resume";
    resume.textContent = fiche.resume;

    infos.append(type, etat);
    corps.append(titre, auteur, infos, resume);
    carte.append(couverture, corps);
    conteneur.append(carte);
  });
}

zoneEtat.textContent = MSG_CHARGEMENT;

fetch("data.json")
  .then(function (reponse) {
    if (!reponse.ok) {
      throw new Error("Erreur " + reponse.status + " en chargeant data.json");
    }
    return reponse.json();
  })
  .then(function (donnees) {
    tousLesLieux = donnees;
    if (tousLesLieux.length === 0) {
      zoneEtat.textContent = MSG_VIDE;
      return;
    }
    afficherLieux(tousLesLieux);
    zoneEtat.textContent = tousLesLieux.length + " livres";
  })
  .catch(function (erreur) {
    console.error(erreur);
    zoneEtat.textContent = MSG_ERREUR;
  });
