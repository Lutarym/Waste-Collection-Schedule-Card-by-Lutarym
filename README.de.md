# Waste Collection Schedule Card by Lutarym

[English](README.md) · **Deutsch** · [Français](README.fr.md) · [日本語](README.ja.md)

![Vorschau der Karte in verschiedenen Größen, mit einer und mit zwei fälligen Tonnen](docs/preview.png)

Lovelace-Karte für die Integration **Waste Collection Schedule**. Sie zeigt groß, welche Tonne an welchem Tag rausmuss:

- Die Karte nimmt die Farbe der nächsten fälligen Tonne an und nennt groß den Abholtag.
- Sind mehrere Tonnen am selben Tag fällig, bekommt jede ein eigenes Farbfeld, und oben steht die Anzahl.
- Spätere Termine stehen klein darunter.

**Version: 2.10.1**

## Installation über HACS

1. HACS öffnen, Benutzerdefinierte Repositories, dieses Repository als Typ **Dashboard** hinzufügen.
2. Die Karte installieren und Home Assistant neu laden.
3. Die Ressource wird von HACS automatisch eingetragen.

## Konfiguration über den Editor

Die Karte lässt sich im Dashboard über den visuellen Editor einrichten. Tonnen können dort hinzugefügt, entfernt und bearbeitet werden. Karte und Editor gibt es auf Deutsch, Englisch, Französisch und Japanisch, je nach Sprache in Home Assistant.

## Größe und breite Ansicht

- **Abschnitte-Ansicht:** Höhe und Breite im Karten-Editor unter „Layout“ einstellen. Der Inhalt skaliert mit.
- **Andere Ansichten:** Die Höhe richtet sich nach dem Inhalt oder nach der Option `height`.
- Breite Karten zeigen die späteren Termine rechts neben der fälligen Tonne. Schmale, hohe Karten zeigen den Text über der Tonne. In sehr kleinen Karten entfallen die späteren Termine, eine Tonne für morgen bleibt aber sichtbar.

## Demo-Modus

Mit `demo: true` zeigt die Karte Beispieldaten an, ohne dass echte Sensoren nötig sind. Die vier Tonnen haben Termine heute, morgen, in 5 Tagen und in 12 Tagen. So lässt sich das Aussehen und die Animation prüfen, bevor die Integration eingerichtet ist.

```yaml
type: custom:lutarym-waste-collection-card
demo: true
```

## Konfiguration in YAML

```yaml
type: custom:lutarym-waste-collection-card
put_out: vorabend
show_dates: true
show_badges: true
animate: true
demo: false
bins:
  - entity: sensor.waste_collection_schedule_restmulltonne
    name: Restmüll
    color: "#3b3b3b"
  - entity: sensor.waste_collection_schedule_papiertonne
    name: Papier
    color: "#2f6fbf"
  - entity: sensor.waste_collection_schedule_gelbe_tonne
    name: Gelbe Tonne
    color: "#e8a317"
  - entity: sensor.waste_collection_schedule_biotonne
    name: Biotonne
    color: "#7a5230"
```

| Option | Pflicht | Standard | Beschreibung |
|---|---|---|---|
| `show_dates` | nein | true | Zeigt das Abholdatum unter jeder Tonne |
| `show_badges` | nein | true | Zeigt „Heute“ und „Morgen“ bei anstehenden Terminen |
| `put_out` | nein | vorabend | Hinweis zum Rausstellen: „vorabend“ (Heute Abend rausstellen) oder „morgens“ (Morgen früh rausstellen) |
| `height` | nein | automatisch | Feste Höhe in Pixel. In der Abschnitte-Ansicht zählt die dort eingestellte Größe |
| `animate` | nein | true | Schaltet die Animationen ein oder aus |
| `demo` | nein | false | Zeigt Beispieldaten statt echter Sensoren |
| `bins` | ja, außer im Demo-Modus | | Liste der Tonnen |
| `bins[].entity` | ja, außer im Demo-Modus | | Sensor der Integration |
| `bins[].name` | nein | Abfallart oder Name des Sensors | Anzeigename der Tonne |
| `bins[].color` | nein | #888888 | Farbe der Tonne als Hex-Wert |

## Versionen

| Version | Änderungen |
|---|---|
| 2.11.0 | Karte, Editor und README auf Deutsch, Englisch, Französisch und Japanisch |
| 2.10.1 | Fehler behoben: Auf sehr flachen Karten bleibt die Tonne für morgen sichtbar |
| 2.10.0 | Die Höhe ist frei einstellbar und der Inhalt skaliert mit, breite Ansicht, neue Option `height` |
| 2.9.0 | Der Sensor darf statt des Datums auch die Tage bis zur Abholung liefern |
| 2.8.0 | „Glaskarte“ und „Mann mit Tonnen“ entfernt. Die Optionen `style` und `title` entfallen und werden ignoriert, wenn sie noch eingetragen sind |
| 2.7.0 | Neue Darstellung „Große Tonne“ als Standard, auch für mehrere Tonnen am selben Tag, neue Option `put_out` |
| 2.6.1 | Comic-Szene ohne Sprechblasen, die Farbe der Tonne zeigt die Abholung |
| 2.6.0 | Mann mit Tonnen als Comic-Szene mit realistischen Größen, ohne three.js |
| 2.5.1 | Mann mit Tonnen kompakter, maximale Breite 300 px |
| 2.5.0 | Mann mit Tonnen als echte 3D-Szene mit three.js 0.185.1 (geladen von jsDelivr) |
| 2.4.0 | Mann mit Tonnen als eine gemeinsame 16:9 Szene: Der Mann holt die Tonnen aus dem Hinterhof an die Straße, Farbe und Sprechblase zeigen die Abholung |
| 2.3.0 | Mann mit Tonnen mit realistischen Größenverhältnissen, Tonne auf Rädern, Abholung durch Rollen zum Rand |
| 2.2.0 | Neue Darstellung „Mann mit Tonnen“: Köder und Schubkarre, die Tonnen werden nach vorn geholt. Ersetzt die Comic-Tonnen |
| 2.1.0 | Neue Darstellung „Comic-Tonnen“ mit Figuren für Restmüll, Papier, Gelbe Tonne und Biotonne (ersetzt durch 2.2.0) |
| 2.0.0 | Neue Darstellung Glaskarte mit 3D-Animation am Abholtag, Auswahl der Darstellung im Editor (Option `style`) |
| 1.0.0 | Erste große Version: Abreißkalender-Konzept, Versionssprung auf 1.0.0 |
| 0.12.0 | Komplett neues Konzept: Abreißkalender statt Tonnenfiguren, Blatt reißt am Abholtag ab |
| 0.11.0 | Versionsnummer erhöht, keine Funktionsänderung |
| 0.10.0 | Komplett neues Design und neue Animation: schlafende Tonnen, Aufwachen, Party mit Hut und Konfetti |
| 0.9.0 | Comic-Stil zurück, ohne Müllwagen. Am Abholtag hüpft die Tonne, der Deckel fliegt auf, Funken springen heraus, das Gesicht zwinkert |
| 0.8.0 | Ruhigeres Kachel-Design (ersetzt durch 0.9.0) |
| 0.7.0 | Müllwagen fährt vorbei und holt die Tonnen ab, neue Option `show_truck` |
| 0.6.5 | Versionsnummer angeglichen, keine Funktionsänderung |
| 0.5.0 | Comic-Stil mit Gesicht, Quetsch-und-Streck-Animation, Sprechblasen für „Heute“ und „Morgen“ |
| 0.4.0 | Versionsnummer angeglichen, keine Funktionsänderung |
| 0.3.1 | Animation läuft auch bei aktiver Einstellung „Bewegung reduzieren“ |
| 0.3.0 | Demo-Modus mit Beispieldaten |
| 0.2.0 | Visueller Editor, neue Optionen `show_dates`, `show_badges` und `animate` |
| 0.1.0 | Erste Version mit Animation und Tonnenfarben |

## Hinweis

Die Karte liest den Abholtag aus dem Attribut `date` des Sensors. Fehlt es, liest sie den Zustand und versteht dort:

- die Tage bis zur Abholung, zum Beispiel `0`, `1`, `5 Tage` oder `in 5 Tagen`
- `heute`, `morgen` und `übermorgen`, ebenso auf Englisch, Französisch und Japanisch
- ein Datum im Format `TT.MM.JJJJ` oder `JJJJ-MM-TT`

Bei allen anderen Werten wird „kein Termin“ angezeigt.

## Lizenz

GNU General Public License v3.0 (GPL-3.0), siehe [LICENSE](LICENSE).
