# Waste Collection Schedule Card by Lutarym

[English](README.md) · [Deutsch](README.de.md) · **Français** · [日本語](README.ja.md)

![Aperçu de la carte en différentes tailles, avec un et deux bacs à sortir](docs/preview.png)

Carte Lovelace pour l’intégration **Waste Collection Schedule**. Elle affiche en grand quel bac doit être sorti et quel jour :

- La carte prend la couleur du prochain bac à sortir et indique en grand le jour de collecte.
- Si plusieurs bacs sont prévus le même jour, chacun a sa propre zone de couleur et leur nombre est indiqué en haut.
- Les dates suivantes figurent en petit en dessous.

**Version: 2.10.1**

## Installation avec HACS

1. Ouvrir HACS, Dépôts personnalisés, et ajouter ce dépôt avec le type **Tableau de bord**.
2. Installer la carte et recharger Home Assistant.
3. HACS ajoute automatiquement la ressource.

## Configuration dans l’éditeur

La carte se configure dans le tableau de bord avec l’éditeur visuel. Les bacs peuvent y être ajoutés, supprimés et modifiés. La carte et l’éditeur existent en allemand, anglais, français et japonais, selon la langue réglée dans Home Assistant.

## Taille et vue large

- **Vue Sections :** régler la hauteur et la largeur dans l’éditeur de la carte sous « Mise en page ». Le contenu s’adapte.
- **Autres vues :** la hauteur suit le contenu ou l’option `height`.
- Les cartes larges affichent les dates suivantes à droite du bac à sortir. Les cartes étroites et hautes affichent le texte au-dessus du bac. Les très petites cartes n’affichent pas les dates suivantes, mais un bac prévu pour demain reste visible.

## Mode démo

Avec `demo: true`, la carte affiche des données d’exemple sans capteurs réels. Les quatre bacs ont des dates aujourd’hui, demain, dans 5 jours et dans 12 jours. Cela permet de vérifier l’aspect et l’animation avant de configurer l’intégration.

```yaml
type: custom:lutarym-waste-collection-card
demo: true
```

## Configuration en YAML

```yaml
type: custom:lutarym-waste-collection-card
put_out: vorabend
show_dates: true
show_badges: true
animate: true
demo: false
bins:
  - entity: sensor.waste_collection_schedule_ordures_menageres
    name: Ordures ménagères
    color: "#3b3b3b"
  - entity: sensor.waste_collection_schedule_papier
    name: Papier
    color: "#2f6fbf"
  - entity: sensor.waste_collection_schedule_recyclage
    name: Recyclage
    color: "#e8a317"
  - entity: sensor.waste_collection_schedule_biodechets
    name: Biodéchets
    color: "#7a5230"
```

| Option | Obligatoire | Par défaut | Description |
|---|---|---|---|
| `show_dates` | non | true | Affiche la date de collecte sous chaque bac |
| `show_badges` | non | true | Affiche « Aujourd’hui » et « Demain » pour les dates proches |
| `put_out` | non | vorabend | Rappel pour sortir le bac : `vorabend` (la veille au soir) ou `morgens` (le matin) |
| `height` | non | automatique | Hauteur fixe en pixels. Dans la vue Sections, la taille réglée à cet endroit s’applique |
| `animate` | non | true | Active ou désactive les animations |
| `demo` | non | false | Affiche des données d’exemple au lieu des capteurs réels |
| `bins` | oui, sauf en mode démo | | Liste des bacs |
| `bins[].entity` | oui, sauf en mode démo | | Capteur de l’intégration |
| `bins[].name` | non | Type de déchet ou nom du capteur | Nom affiché du bac |
| `bins[].color` | non | #888888 | Couleur du bac en valeur hexadécimale |

## Versions

| Version | Modifications |
|---|---|
| 2.11.0 | Carte, éditeur et README en allemand, anglais, français et japonais |
| 2.10.1 | Correction : le bac de demain reste visible sur les cartes très plates |
| 2.10.0 | La hauteur est librement réglable et le contenu s’adapte, vue large, nouvelle option `height` |
| 2.9.0 | Le capteur peut aussi fournir le nombre de jours avant la collecte à la place de la date |
| 2.8.0 | « Carte en verre » et « Homme aux bacs » supprimés. Les options `style` et `title` n’existent plus et sont ignorées si elles sont encore présentes |
| 2.7.0 | Nouvel affichage « Grand bac » par défaut, aussi pour plusieurs bacs le même jour, nouvelle option `put_out` |

Les versions plus anciennes figurent dans le [README allemand](README.de.md#versionen).

## Remarque

La carte lit le jour de collecte dans l’attribut `date` du capteur. S’il manque, elle lit l’état et comprend :

- le nombre de jours avant la collecte, par exemple `0`, `1`, `5 jours` ou `dans 5 jours`
- `aujourd’hui`, `demain` et `après-demain`, ainsi que les mêmes mots en allemand, anglais et japonais
- une date au format `JJ.MM.AAAA` ou `AAAA-MM-JJ`

Pour toutes les autres valeurs, « aucune date » est affiché.

## Licence

GNU General Public License v3.0 (GPL-3.0), voir [LICENSE](LICENSE).
