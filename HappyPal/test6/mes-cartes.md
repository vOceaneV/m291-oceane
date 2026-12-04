# Mes cartes — HappyPAL

## Le conteneur
- Page : `recherche.html` (les 3 étagères y mènent : `recherche.html?etat=pal`, etc.)
- Élément : `<div id="liste-cartes" class="cartes">`
- Une fiche de data.json = un `<article class="carte">`

## Relevé d'une carte (d'après la maquette 02-recherche-filtre)

| Élément | Classe | Étiquette de data.json |
|---|---|---|
| img (src, alt) | carte__couverture | couverture (alt : « Couverture de » + titre) |
| h2 > a (vers livre.html?id=) | carte__titre | titre |
| p | carte__auteur | auteur |
| p | carte__type | type |
| span | badge | etat (affiché « PAL · À lire », « Bibliothèque · Lus », « Wish list · À acheter ») |

Le résumé, lui, s'affiche sur la fiche du livre (`livre.html`, maquette 03-detail-mobile).

## Pages
- `index.html` : accueil (maquettes 01 et 04) — recherche, recherche avancée, 3 étagères avec compteurs
- `recherche.html` : résultats + filtres état et type (maquette 02)
- `livre.html` : fiche d'un livre, « Déplacer vers… » et « Modifier la fiche » (maquette 03)
- `fiche.html` : « + Nouvelle fiche » et « Modifier la fiche » (formulaire)

## Carte écrite à la main (copiée avant suppression)
```html
<article class="carte">
  <img class="carte__couverture" src="images/promets-moi-d-aimer.jpg" alt="Couverture de Promets-moi d'aimer">
  <div class="carte__corps">
    <h2 class="carte__titre"><a href="livre.html?id=3">Promets-moi d'aimer</a></h2>
    <p class="carte__auteur">Inès Leia</p>
    <p class="carte__type">new romance</p>
    <span class="badge" data-etat="pal">PAL · À lire</span>
  </div>
</article>
```
