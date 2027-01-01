# Waste Collection Schedule Card by Lutarym

**English** · [Deutsch](README.de.md) · [Français](README.fr.md) · [日本語](README.ja.md)

![Preview of the card in different sizes, with one and with two bins due](docs/preview.png)

Lovelace card for the **Waste Collection Schedule** integration. It shows in large type which bin has to go out on which day:

- The card takes on the colour of the next bin due and shows the collection day in large type.
- If several bins are due on the same day, each gets its own colour area, and the number is shown at the top.
- Later dates are shown in small type below.

**Version: 2.10.1**

## Installation via HACS

1. Open HACS, Custom repositories, and add this repository as type **Dashboard**.
2. Install the card and reload Home Assistant.
3. HACS adds the resource automatically.

## Configuration in the editor

The card can be set up in the dashboard with the visual editor. Bins can be added, removed and edited there. The card and editor are available in German, English, French and Japanese, following the language set in Home Assistant.

## Size and wide view

- **Sections view:** Set the height and width in the card editor under “Layout”. The content scales with it.
- **Other views:** The height follows the content or the `height` option.
- Wide cards show the later dates to the right of the bin that is due. Narrow, tall cards show the text above the bin. Very small cards omit the later dates, but a bin for tomorrow stays visible.

## Demo mode

With `demo: true` the card shows sample data without needing real sensors. The four bins have dates today, tomorrow, in 5 days and in 12 days. This lets you check the look and the animation before the integration is set up.

```yaml
type: custom:lutarym-waste-collection-card
demo: true
```

## Configuration in YAML

```yaml
type: custom:lutarym-waste-collection-card
put_out: vorabend
show_dates: true
show_badges: true
animate: true
demo: false
bins:
  - entity: sensor.waste_collection_schedule_general_waste
    name: General waste
    color: "#3b3b3b"
  - entity: sensor.waste_collection_schedule_paper
    name: Paper
    color: "#2f6fbf"
  - entity: sensor.waste_collection_schedule_recycling
    name: Recycling
    color: "#e8a317"
  - entity: sensor.waste_collection_schedule_organic_waste
    name: Organic waste
    color: "#7a5230"
```

| Option | Required | Default | Description |
|---|---|---|---|
| `show_dates` | no | true | Shows the collection date below each bin |
| `show_badges` | no | true | Shows “Today” and “Tomorrow” for upcoming dates |
| `put_out` | no | vorabend | Hint for putting the bin out: `vorabend` (the evening before) or `morgens` (in the morning) |
| `height` | no | automatic | Fixed height in pixels. In the sections view the size set there applies |
| `animate` | no | true | Turns the animations on or off |
| `demo` | no | false | Shows sample data instead of real sensors |
| `bins` | yes, except in demo mode | | List of bins |
| `bins[].entity` | yes, except in demo mode | | Sensor of the integration |
| `bins[].name` | no | Waste type or name of the sensor | Display name of the bin |
| `bins[].color` | no | #888888 | Colour of the bin as a hex value |

## Versions

| Version | Changes |
|---|---|
| 2.11.0 | Card, editor and README in German, English, French and Japanese |
| 2.10.1 | Fixed: the bin for tomorrow stays visible on very flat cards |
| 2.10.0 | The height can be set freely and the content scales with it, wide view, new option `height` |
| 2.9.0 | The sensor may provide the days until collection instead of the date |
| 2.8.0 | “Glass card” and “Man with bins” removed. The options `style` and `title` no longer exist and are ignored if they are still present |
| 2.7.0 | New “Large bin” view as default, also for several bins on the same day, new option `put_out` |

Older versions are listed in the [German README](README.de.md#versionen).

## Note

The card reads the collection day from the `date` attribute of the sensor. If it is missing, it reads the state and understands:

- the days until collection, for example `0`, `1`, `5 days` or `in 5 days`
- `today`, `tomorrow` and `day after tomorrow`, and the same words in German, French and Japanese
- a date in the format `DD.MM.YYYY` or `YYYY-MM-DD`

For all other values “no date” is shown.

## License

GNU General Public License v3.0 (GPL-3.0), see [LICENSE](LICENSE).
