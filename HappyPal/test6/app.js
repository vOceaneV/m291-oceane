// HappyPAL : charge data.json ; chaque page (accueil, recherche, livre, fiche) en affiche sa part.
const page = document.body.dataset.page;
const conteneur = document.getElementById("liste-cartes"); // présent sur recherche.html seulement
const zoneEtat = document.getElementById("etat");

const MSG_CHARGEMENT = "Chargement de ta bibliothèque…";
const MSG_ERREUR = "Oups, impossible de charger tes livres. Vérifie que data.json est bien à côté de index.html.";
const MSG_VIDE = "Ta bibliothèque est vide : ajoute une fiche pour voir ton premier livre.";
const MSG_AUCUN = "Aucun livre ne correspond à ta recherche.";
const MSG_LIVRE_INCONNU = "Ce livre n’existe pas dans ta bibliothèque. Retourne à l’accueil pour en choisir un.";
const MSG_STOCKAGE = "Impossible d’enregistrer : ton navigateur bloque le stockage local.";

const ETATS = {
  bibliotheque: { nom: "Bibliothèque", sous: "Lus" },
  pal: { nom: "PAL", sous: "À lire" },
  wishlist: { nom: "Wish list", sous: "À acheter" }
};
// Où part un livre quand on appuie sur « Déplacer »
const CIBLES = { bibliotheque: "pal", pal: "bibliotheque", wishlist: "pal" };

const CLE_MODIFS = "happypal-modifs";
const CLE_AJOUTS = "happypal-ajouts";

let tousLesLieux = [];

/* ---------- Outils ---------- */

function el(balise, classe, texte) {
  const e = document.createElement(balise);
  if (classe) { e.className = classe; }
  if (texte !== undefined) { e.textContent = texte; }
  return e;
}

function normaliser(texte) {
  return String(texte).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function libelleEtat(etat) {
  return ETATS[etat] ? ETATS[etat].nom + " · " + ETATS[etat].sous : etat;
}

function creerBadge(etat) {
  const badge = el("span", "badge", libelleEtat(etat));
  badge.dataset.etat = etat;
  return badge;
}

function creerPlaceholder(fiche, classe) {
  const vide = el("div", classe + " couverture--absente");
  vide.setAttribute("role", "img");
  vide.setAttribute("aria-label", "Pas de couverture pour " + fiche.titre);
  return vide;
}

function creerCouverture(fiche, classe) {
  if (!fiche.couverture) {
    return creerPlaceholder(fiche, classe);
  }
  const img = el("img", classe);
  img.alt = "Couverture de " + fiche.titre;
  img.src = fiche.couverture;
  img.addEventListener("error", function () {
    img.replaceWith(creerPlaceholder(fiche, classe));
  });
  return img;
}

function lire(cle, defaut) {
  try {
    const valeur = localStorage.getItem(cle);
    return valeur ? JSON.parse(valeur) : defaut;
  } catch (erreur) {
    return defaut;
  }
}

function ecrire(cle, valeur) {
  try {
    localStorage.setItem(cle, JSON.stringify(valeur));
    return true;
  } catch (erreur) {
    return false;
  }
}

/* ---------- Données : data.json + ce que tu as modifié ou ajouté ---------- */

function fusionner(donnees) {
  const modifs = lire(CLE_MODIFS, {});
  const ajouts = lire(CLE_AJOUTS, []);
  return donnees.concat(ajouts).map(function (fiche) {
    return Object.assign({}, fiche, modifs[fiche.id]);
  });
}

function enregistrerModif(id, champs) {
  const modifs = lire(CLE_MODIFS, {});
  modifs[id] = Object.assign({}, modifs[id], champs);
  return ecrire(CLE_MODIFS, modifs);
}

function ajouterFiche(champs) {
  const id = tousLesLieux.reduce(function (max, f) { return Math.max(max, f.id); }, 0) + 1;
  const ajouts = lire(CLE_AJOUTS, []);
  ajouts.push(Object.assign({ id: id }, champs));
  return ecrire(CLE_AJOUTS, ajouts) ? id : null;
}

function fichesDe(etat) {
  return tousLesLieux.filter(function (f) { return f.etat === etat; });
}

function trouverFiche(id) {
  return tousLesLieux.find(function (f) { return f.id === Number(id); });
}

function remplirTypes(liste) {
  const types = [];
  tousLesLieux.forEach(function (f) {
    if (f.type && types.indexOf(f.type) === -1) { types.push(f.type); }
  });
  types.sort();
  types.forEach(function (type) {
    const option = el("option", "", type);
    option.value = type;
    liste.append(option);
  });
}

/* ---------- Cartes ---------- */

function afficherLieux(liste) {
  conteneur.textContent = "";

  liste.forEach(function (fiche) {
    const carte = el("article", "carte");

    const titre = el("h2", "carte__titre");
    const lien = el("a", "", fiche.titre);
    lien.href = "livre.html?id=" + fiche.id;
    titre.append(lien);

    const corps = el("div", "carte__corps");
    corps.append(
      titre,
      el("p", "carte__auteur", fiche.auteur),
      el("p", "carte__type", fiche.type || ""),
      creerBadge(fiche.etat)
    );

    carte.append(creerCouverture(fiche, "carte__couverture"), corps);
    conteneur.append(carte);
  });
}

/* ---------- Accueil ---------- */

function afficherAccueil() {
  Object.keys(ETATS).forEach(function (etat) {
    const compteur = document.querySelector('.tile[href$="etat=' + etat + '"] .tile__count');
    if (compteur) { compteur.textContent = fichesDe(etat).length; }
  });
  remplirTypes(document.getElementById("type"));
  zoneEtat.textContent = tousLesLieux.length + " livres";
}

/* ---------- Recherche (et pages d'étagère) ---------- */

function afficherRecherche() {
  const params = new URLSearchParams(window.location.search);
  const q = params.get("q") || "";
  const type = params.get("type") || "";
  const etat = ETATS[params.get("etat")] ? params.get("etat") : "";

  const formulaire = document.getElementById("recherche");
  remplirTypes(formulaire.elements.type);
  formulaire.elements.q.value = q;
  formulaire.elements.type.value = type;
  formulaire.querySelectorAll('input[name="etat"]').forEach(function (puce) {
    puce.checked = puce.value === etat;
  });
  document.getElementById("avance").open = etat !== "" || type !== "";

  // Un clic sur une puce ou un choix de type relance la recherche
  formulaire.addEventListener("change", function (evenement) {
    if (evenement.target.name !== "q") { formulaire.requestSubmit(); }
  });

  const mot = normaliser(q.trim());
  const resultats = tousLesLieux.filter(function (f) {
    return (etat === "" || f.etat === etat) &&
      (type === "" || f.type === type) &&
      (mot === "" || normaliser(f.titre).includes(mot) || normaliser(f.auteur).includes(mot));
  });

  let resume = resultats.length + (resultats.length > 1 ? " résultats" : " résultat");
  if (etat) { resume += " · état : " + ETATS[etat].nom; }
  if (type) { resume += " · type : " + type; }
  if (q.trim()) { resume += " · « " + q.trim() + " »"; }

  if (resultats.length === 0) {
    conteneur.textContent = "";
    zoneEtat.textContent = MSG_AUCUN;
    return;
  }
  afficherLieux(resultats);
  zoneEtat.textContent = resume;
}

/* ---------- Fiche d'un livre ---------- */

function afficherLivre() {
  const livre = document.getElementById("livre");
  const fiche = trouverFiche(new URLSearchParams(window.location.search).get("id"));
  if (!fiche) {
    zoneEtat.textContent = MSG_LIVRE_INCONNU;
    return;
  }
  zoneEtat.textContent = "";
  document.title = "HappyPAL — " + fiche.titre;
  const retour = document.getElementById("retour");
  retour.href = "recherche.html?etat=" + fiche.etat;

  const badge = creerBadge(fiche.etat);
  const deplacer = el("button", "bouton bouton--plein");
  deplacer.type = "button";
  const confirmation = el("p", "confirmation");
  confirmation.setAttribute("role", "status");
  confirmation.hidden = true;

  function majBouton() {
    deplacer.textContent = "Déplacer vers " + ETATS[CIBLES[fiche.etat]].nom;
  }
  majBouton();

  deplacer.addEventListener("click", function () {
    const cible = CIBLES[fiche.etat];
    confirmation.hidden = false;
    if (!enregistrerModif(fiche.id, { etat: cible })) {
      confirmation.textContent = MSG_STOCKAGE;
      return;
    }
    fiche.etat = cible;
    badge.textContent = libelleEtat(cible);
    badge.dataset.etat = cible;
    retour.href = "recherche.html?etat=" + cible;
    majBouton();
    confirmation.textContent = "✓ Fiche déplacée dans " + ETATS[cible].nom;
  });

  const modifier = el("a", "bouton bouton--bloc", "Modifier la fiche");
  modifier.href = "fiche.html?id=" + fiche.id;

  const actions = el("div", "livre__actions");
  actions.append(deplacer, modifier);

  const corps = el("div", "livre__corps");
  corps.append(
    el("h1", "livre__titre", fiche.titre),
    el("p", "livre__auteur", fiche.auteur),
    badge,
    el("p", "livre__type", fiche.type ? "Type : " + fiche.type : ""),
    el("p", "livre__resume", fiche.resume || ""),
    actions,
    confirmation
  );

  livre.append(creerCouverture(fiche, "livre__couverture"), corps);
}

/* ---------- Nouvelle fiche / modifier la fiche ---------- */

function afficherFormulaire() {
  const formulaire = document.getElementById("formulaire");
  const id = new URLSearchParams(window.location.search).get("id");
  const fiche = id ? trouverFiche(id) : null;

  if (id && !fiche) {
    formulaire.hidden = true;
    zoneEtat.textContent = MSG_LIVRE_INCONNU;
    document.getElementById("formulaire-titre").hidden = false;
    return;
  }

  const types = document.getElementById("types");
  const dejaVus = [];
  tousLesLieux.forEach(function (f) {
    if (f.type && dejaVus.indexOf(f.type) === -1) {
      dejaVus.push(f.type);
      const option = el("option");
      option.value = f.type;
      types.append(option);
    }
  });

  if (fiche) {
    document.getElementById("formulaire-titre").textContent = "Modifier la fiche";
    document.title = "HappyPAL — Modifier " + fiche.titre;
    document.getElementById("retour").href = "livre.html?id=" + fiche.id;
    ["titre", "auteur", "type", "etat", "couverture", "resume"].forEach(function (nom) {
      formulaire.elements[nom].value = fiche[nom] || "";
    });
  }

  formulaire.addEventListener("submit", function (evenement) {
    evenement.preventDefault();
    const champs = {};
    ["titre", "auteur", "type", "etat", "couverture", "resume"].forEach(function (nom) {
      champs[nom] = formulaire.elements[nom].value.trim();
    });
    const idFinal = fiche ? (enregistrerModif(fiche.id, champs) ? fiche.id : null) : ajouterFiche(champs);
    if (idFinal === null) {
      zoneEtat.textContent = MSG_STOCKAGE;
      return;
    }
    window.location.href = "livre.html?id=" + idFinal;
  });
}

/* ---------- Chargement ---------- */

function demarrer(donnees) {
  tousLesLieux = fusionner(donnees);
  if (tousLesLieux.length === 0 && page !== "fiche") {
    zoneEtat.textContent = MSG_VIDE;
    return;
  }
  zoneEtat.textContent = "";
  if (page === "accueil") { afficherAccueil(); }
  if (page === "recherche") { afficherRecherche(); }
  if (page === "livre") { afficherLivre(); }
  if (page === "fiche") { afficherFormulaire(); }
}

// Secours : une page ouverte par double-clic (file://) ne peut pas faire fetch.
// On charge alors data.js, une copie de data.json. En ligne et avec Live Server, il ne sert pas.
function chargerSecours() {
  const script = document.createElement("script");
  script.src = "data.js";
  script.addEventListener("load", function () { demarrer(window.DONNEES_SECOURS); });
  script.addEventListener("error", function () { zoneEtat.textContent = MSG_ERREUR; });
  document.head.append(script);
}

zoneEtat.textContent = MSG_CHARGEMENT;

fetch("data.json")
  .then(function (reponse) {
    if (!reponse.ok) {
      throw new Error("Erreur " + reponse.status + " en chargeant data.json");
    }
    return reponse.json();
  })
  .then(demarrer)
  .catch(function (erreur) {
    console.error(erreur);
    if (window.location.protocol === "file:") {
      chargerSecours();
    } else {
      zoneEtat.textContent = MSG_ERREUR;
    }
  });
