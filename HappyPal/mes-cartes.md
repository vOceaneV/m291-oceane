# Mes cartes — HappyPAL

## Le conteneur
- Élément : `<div class="cartes">`
- id : `liste-cartes`
- Une fiche = un `<article class="carte">`

## Relevé d'une carte (exemple : « Promets-moi de vivre »)

| Élément | Classe | Texte écrit à la main | Étiquette de data.json |
|---|---|---|---|
| img (src, alt) | carte__couverture | images/promets-moi-de-vivre.jpg | couverture (alt : « Couverture de » + titre) |
| h3 | carte__titre | Promets-moi de vivre | titre |
| p | carte__auteur | Inès Leia | auteur |
| span | carte__type | new romance | type |
| span | carte__etat | Bibliothèque | etat (affiché via NOMS_ETAT) |
| p | carte__resume | Anastasia a perdu l’envie de sourire… | resume |

## Ordre dans la carte
article.carte > img.carte__couverture + div.carte__corps > (h3.carte__titre, p.carte__auteur, div.carte__infos > (span.carte__type, span.carte__etat), p.carte__resume)

## Carte écrite à la main (copiée avant suppression)
```html
<article class="carte">
  <img class="carte__couverture" src="images/promets-moi-de-vivre.jpg" alt="Couverture de Promets-moi de vivre">
  <div class="carte__corps">
    <h3 class="carte__titre">Promets-moi de vivre</h3>
    <p class="carte__auteur">Inès Leia</p>
    <div class="carte__infos">
      <span class="carte__type">new romance</span>
      <span class="carte__etat" data-etat="bibliotheque">Bibliothèque</span>
    </div>
    <p class="carte__resume">Anastasia a perdu l’envie de sourire…</p>
  </div>
</article>
```
