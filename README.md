# ha-dashboard-header

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-dashboard-header/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-dashboard-header/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-dashboard-header/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-dashboard-header/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-dashboard-header/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-dashboard-header/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-dashboard-header)](https://github.com/juju35/ha-dashboard-header/releases/latest)
[![jsDelivr](https://data.jsdelivr.com/v1/package/gh/juju35/vehicle-images/badge)](https://www.jsdelivr.com/package/gh/juju35/vehicle-images)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-dashboard-header/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/images/icon.svg" alt="Dashboard Header" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-dashboard-header">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

**Illustrated headers for your Home Assistant dashboards**, in the style of the ha-* cards: each dashboard gets a 90 px scene (a house, devices, cars, energy, a server rack, security, family, a terrace, a garden, a pool, a veranda, the entrance, every room of the house, heating, lighting, the weather, tasks to do, updates and who is home) that follows the state of your home, with its title, a live subtitle, a status pill and calm text tabs — or a compact bar with pill tabs. Light and dark, with day and night scenes.

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-maison.png" alt="House scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-maison-dark.png" alt="House scene, dark" width="420"> |

## Features

- **Sixty-eight scenes**, one per kind of dashboard, room or page: `maison`, `equipements`, `voitures`, `energie`, `systeme`, `securite`, `famille`, `exterieur` (English names work too: `home`, `devices`, `cars`, `energy`, `system`, `security`, `family`, `outdoor`).
- **Rooms, entrances, garden, pool, loggia and veranda**: `living_room`, `living_dining_room`, `kitchen`, `dining_room`, `bathroom`, `toilet`, `bedroom`, `nursery`, `kids_room`, `teen_room`, `garage`, `hallway`, `office`, `laundry`, `game_room`, `guest_room`, `home_cinema`, `gym`, `workshop`, `cellar`, `attic`, `entrance` (outside), `entryway` (inside), `garden`, `pool`, `loggia`, `veranda` (their French names work too: `salon`, `séjour`, `cuisine`, `salle_a_manger`, `chambre_d_amis`, `cinema`, `salle_de_sport`, `atelier`, `cave`, `grenier`, `salle_de_bain`, `toilettes`, `chambre_parents`, `chambre_bebe`, `chambre_enfant`, `chambre_ado`, `couloir`, `bureau`, `buanderie`, `salle_de_jeux`, `entree`, `entree_interieure`, `jardin`, `piscine`, `lodgia`, `veranda`; spaces and accents are fine: `Salle de bain`, `chambre bébé`).
- **Pages by kind**: `heating` (radiator, thermostat, boiler), `lighting` (lights and plugs), `weather` (the sky of your weather entity) and `todo` (a sticky note per task), `updates` (the updates waiting to install) and `people` (who is home, in a zone or away) — French names work too: `chauffage`, `eclairage`, `meteo`, `a_faire` / `suivi`, `mises_a_jour`, `personnes` / `presence`.
- **Sports**: 27 scenes, from `soccer` to `esports` — a grid, a pit stop or a race with its standings for Formula 1, a stadium in the colors of both teams with the score and the clock, a ring, a pool, a village square for a game of pétanque… See [Sports](#sports).
- **The scene follows your home**: lit windows when the lights are on, the robot vacuum leaving its dock, the meter showing today's Tempo color, a blinking LED on the server rack, the alarm shield turning red, rain on the terrace… (`scene_state`, any entity or template).
- **Live title, subtitle and status pill** from entities or templates, rendered by Home Assistant.
- **Two modes**: `illustrated` (band + text tabs) or `compact` (one bar, pill tabs) — or `auto`: illustrated on a computer, compact on a phone. The illustrated header **folds to the compact bar when you scroll**, and unfolds at the top.
- **Day and night**: the scene follows the Home Assistant theme (dark theme = night), or is forced with `illustration_theme`.
- **Nothing native is lost**: Home Assistant's own toolbar stays — sidebar button, search, Assist and the dashboard menu work as before, restyled as round buttons. Edit mode and dashboards without the option keep the native header.
- **Per view**: a view can change the scene, the subtitle, the status… or turn the header off.
- **Subviews**: the header follows into subviews, with a back button (Home Assistant's own, `back_path` included), the subview's title and icon, and the dashboard's title as a breadcrumb.
- **App panels too**: add-on pages of the sidebar (Terminal & SSH, File editor…) can get a banner above the app.
- **Energy panel**: a layout per tab — grid, gas and water today; the Linky in its Tempo color with solar panels and battery; live power running to the house.
- Phones: a room keeps its main pieces and shows what is going on in it, the status becomes a dot, tabs scroll; an optional taller band (`phone_height: tall`) puts the scene under the title and the buttons.
- Designed for the [ha-neutral](https://github.com/juju35/ha-neutral) theme, works with any theme.

## Prerequisites

Home Assistant 2025.6 or later.

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-dashboard-header&category=plugin)

Then click **Install**, and reload your browser when the Marketplace asks you to.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-dashboard-header` — Type: **Dashboard**
3. Open **Dashboard Header** and click **Install**
4. Clear your browser cache and refresh

The Marketplace adds the resource `/local/community/ha-dashboard-header/dashboard-header.js` for you.

### Manual

1. Download `dashboard-header.js` and `dashboard-header.sports.js` (the pictures of the [sports](#sports)) from the [latest release](https://github.com/juju35/ha-dashboard-header/releases/latest)
2. Copy them to `/config/www/`
3. Go to **Settings → Dashboards → ⋮ → Resources** → Add resource:
   - URL: `/local/dashboard-header.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

The header is set per dashboard, at the top level of the dashboard's YAML (**Edit dashboard → ⋮ → Raw configuration editor**), next to `views:`. A dashboard without `dashboard_header:` keeps the native header.

### Minimal

```yaml
dashboard_header:
  scene: maison
views:
  - title: Home
    # …
```

### A full example

```yaml
dashboard_header:
  scene: maison
  mode: illustrated            # or compact, or auto (compact on phones)
  collapse_on_scroll: true     # fold to the compact bar when scrolling
  title: Home                  # default: the dashboard's title
  subtitle: >-
    {{ now().strftime('%A %-d %B') }} · {{ states('sensor.outdoor_temperature') }} °C ·
    {{ states.person | selectattr('state', 'eq', 'home') | list | count }} at home
  status:
    text: "{{ 'All good' if is_state('binary_sensor.problems', 'off') else 'Check' }}"
    color: "{{ 'green' if is_state('binary_sensor.problems', 'off') else 'red' }}"
    tap_action:                # optional: a click on the pill opens a view
      action: navigate
      navigation_path: /dashboard-home/alerts
  scene_state:
    lights: light.all_lights
views:
  - title: Home
  - title: Garage
    dashboard_header:          # this view only
      scene: voitures
      scene_state:
        vehicles: [image.suv_picture, image.city_car_picture]
  - title: Terrace
    dashboard_header:
      scene: exterieur
      scene_state:
        rain: binary_sensor.rain_next_hour
        lamp: light.terrace
```

### Pages by kind: heating, lighting, weather, to do, updates, people

Dashboards organised by kind of device rather than by room have their own scenes:

```yaml
views:
  - title: Heating
    dashboard_header:
      scene: heating               # or chauffage
      scene_state:
        heating: "{{ state_attr('climate.living_room', 'hvac_action') }}"
        temperature: sensor.living_room_temperature
        mode: select.radiators_preset   # comfort, eco, frost…
        boiler: binary_sensor.boiler_flame
  - title: Lighting
    dashboard_header:
      scene: lighting              # or eclairage
      scene_state:
        lights: "{{ states.light | selectattr('state', 'eq', 'on') | list | count }}"
        plugs: "{{ states.switch | selectattr('state', 'eq', 'on') | list | count }}"
        led: light.shelf_strip
  - title: Weather
    dashboard_header:
      scene: weather               # or meteo
      scene_state:
        condition: weather.home
        temperature: sensor.outdoor_temperature
        wind: sensor.wind_speed
        wind_threshold: 10       # km/h (default 30)
  - title: To do
    dashboard_header:
      scene: todo                  # or a_faire, suivi
      scene_state:
        tasks: todo.chores         # a to-do list's state is its number of items to do
        overdue: binary_sensor.chores_overdue
  - title: Updates
    dashboard_header:
      scene: updates               # or mises_a_jour
      scene_state:
        updates: "{{ states.update | selectattr('state', 'eq', 'on') | list | count }}"
        installing: "{{ states.update | selectattr('attributes.in_progress', 'eq', true) | list | count > 0 }}"
  - title: People
    dashboard_header:
      scene: people                # or personnes, presence
      scene_state:
        people:                    # person entities: their picture, name and state (home, a zone, away)
          - person.alex
          - person.sam
          - name: Guest            # or an object: name, picture, color, and a state given by an entity or a template
            state: device_tracker.guest_phone
```

### Sports

One scene per sport, for a dashboard that follows a team, a championship or a race weekend:

| Scene | Also accepted | What it reads |
|---|---|---|
| `motorsport` | `f1`, `formula_1`, `racing`, `nascar` | `live`, `variant`, `lights`, `lap`, `flag`, `standings`, `countdown`, `number`, `car_color`, `rival_color` |
| `soccer` | `football`, `foot` | `live`, `score`, `clock`, `home_color`, `away_color` |
| `american_football` | `nfl`, `football_americain` | as `soccer` |
| `rugby` | | as `soccer` |
| `ice_hockey` | `hockey`, `nhl` | as `soccer` |
| `handball` | `hand` | as `soccer` |
| `volleyball` | `volley` | as `soccer` |
| `basketball` | `basket`, `nba` | as `soccer`, and `shot_clock` |
| `beach_volleyball` | `beach_volley` | `live`, `home_color`, `away_color` |
| `baseball` | `mlb` | `live`, `home_sets`, `away_sets` (the runs of each inning), `home_color`, `away_color` |
| `tennis` | | `live`, `surface`, `home`, `away`, `home_sets`, `away_sets`, `home_color`, `away_color` |
| `judo` | | `live`, `clock`, `home`, `away`, `home_sets`, `away_sets`, `away_color` |
| `boxing` | `boxe` | `live`, `lap` (the round), `clock`, `home_color`, `away_color` |
| `golf` | | `hole`, `standings`, `flag_color`, `cart_color` |
| `cycling` | `velo`, `cyclisme` | `live`, `distance`, `jersey`, `model`, `paint` |
| `motorcycle` | `moto`, `motogp` | `live`, `lap`, `flag`, `standings` |
| `rally` | `wrc`, `rallye` | `live`, `lap` (the stage), `clock`, `number`, `car_color`, `model`, `paint` |
| `athletics` | `athletisme` | `live`, `clock`, `lap` (a word under the time) |
| `swimming` | `natation`, `diving` | `live`, `standings` (the times) |
| `skiing` | `ski`, `biathlon` | `score` (targets hit, 0 to 5) |
| `sailing` | `voile`, `regatta` | `live`, `home_color`, `away_color` |
| `surfing` | `surf` | `score` (the height of the swell) |
| `equestrian` | `equitation` | `live`, `clock`, `score`, `jersey` |
| `petanque` | `boules` | `score` |
| `darts` | `flechettes` | `home_sets`, `away_sets` (what is left after each throw), `home_color` |
| `esports` | `esport` | `score`, `home`, `away`, `home_color`, `away_color` |
| `sports` | `sport`, `multisport` | `home_color`, `away_color` |

```yaml
views:
  - title: Formula 1
    dashboard_header:
      scene: motorsport            # or f1
      scene_state:
        live: binary_sensor.race_in_progress   # the grid before, the race with its standings while it is on
        lap: "LAP {{ states('sensor.race_lap') }}"
        flag: sensor.track_status              # green, yellow, red, blue, white, sc, vsc
        standings:                             # five at most
          - name: "{{ state_attr('sensor.race_order', 'p1') }}"
            color: "#1f4fc4"
          - name: "{{ state_attr('sensor.race_order', 'p2') }}"
            gap: sensor.race_gap_p2
            color: "#e8622a"
  - title: Football
    dashboard_header:
      scene: soccer                # or football
      scene_state:
        live: sensor.my_team       # on, or the `IN` state of a team tracker
        score: "{{ state_attr('sensor.my_team', 'team_score') }} - {{ state_attr('sensor.my_team', 'opponent_score') }}"
        clock: "{{ state_attr('sensor.my_team', 'clock') }}"
        home_color: "#2459bd"
        away_color: red
```

- `live`: an on state, or `in`, `live`, `in progress`, `started`. The public jumps, the ball and the boats move, the cars shake, the floodlights come on.
- `variant` (motorsport): `grid`, `race` or `pit` to keep one of the three views; without it, the grid gives way to the race when `live` is on or `standings` has someone. `lights` is how many starting lights are on (0 to 5), `countdown` the time shown in the pits.
- `standings`: a list of names, or of `{ name, gap, color }`, each an entity or a template if you like. A name that is `unknown`, `unavailable` or whose entity is missing leaves its row blank; with nobody known, there are no standings.
- Colors: a name (`red`, `blue`, `green`, `amber`, `violet`, `cyan`, `gray`), `#rrggbb` (with or without its `#`) or `rgb(…)`. The players, the public and the board wear them.
- `surface` (tennis): `clay`, `grass` or `hard`.
- `model` and `paint` (cycling, rally): another [car of the catalogue](#a-car-of-the-catalogue) than the decorated one.
- A board stays blank for what is not given: no score or name is made up.

The sports are drawn by `dashboard-header.sports.js`, next to the header, loaded the first time one is shown. The players and riders are drawings of [`sports/`](sports), served by [jsDelivr](https://www.jsdelivr.com) from this repository: a sports scene loads its own (about 60 kB), the browser then keeps them. While jsDelivr cannot be reached, plainer players are drawn in the same poses and colors, and the real ones take their place once it answers. The other scenes never contact it.

### Options reference

| Option | Default | Description |
|---|---|---|
| `scene` | `maison` | The illustration: `maison`, `equipements`, `voitures`, `energie`, `systeme`, `securite`, `famille`, `exterieur`, a room (`living_room`, `living_dining_room`, `kitchen`, `dining_room`, `bathroom`, `toilet`, `bedroom`, `nursery`, `kids_room`, `teen_room`, `garage`, `hallway`, `office`, `laundry`, `game_room`, `guest_room`, `home_cinema`, `gym`, `workshop`, `cellar`, `attic`), `entrance`, `entryway`, `garden`, `pool`, `loggia`, `veranda`, a page by kind (`heating`, `lighting`, `weather`, `todo`, `updates`, `people`), a sport ([list](#sports)), or `none` (band without a picture). English and French aliases accepted (`terrace` for `exterieur`, `balcony` for `loggia`…), and the room names of the cards' `room_type`. |
| `mode` | `illustrated` | `illustrated` (90 px band and text tabs), `compact` (64 px bar, pill tabs) or `auto` (compact where Home Assistant lays the page out for a phone, illustrated elsewhere; follows rotation and resizing). |
| `phone_height` | `normal` | Height of the illustrated band on phones: `normal` (90 px) or `tall` (118 px: the scene is larger, under the title and the buttons). Computers and tablets are not changed. |
| `compact_below` | — | With `mode: auto`: switch to compact under this window width, in px (e.g. `600`), instead of Home Assistant's phone layout. |
| `collapse_on_scroll` | `true` | Illustrated mode: fold to the compact bar once the page scrolls, unfold at the top. |
| `title` | dashboard title | Text, entity id or template. |
| `subtitle` | — | Text, entity id or template. |
| `menu_button` | `true` | Set to `false` to hide the sidebar button drawn by the header. The subview back button and Home Assistant toolbar are unchanged. |
| `icon` | per scene | MDI icon of the badge, e.g. `mdi:home-assistant`. |
| `accent` | per scene | Badge, active tab and default status color: a palette name (`green`, `amber`, `blue`, `cyan`, `violet`, `red`, `gray`) or any CSS color. |
| `status.text` | — | Status pill text: text, entity id or template. No pill without it. |
| `status.entity` | — | Show this entity's state as the status text (instead of `status.text`). |
| `status.color` | accent | Pill color: palette name, CSS color or template. |
| `status.tap_action` | — | What a click on the pill does, as on Home Assistant's cards: `navigate` (`navigation_path`, `navigation_replace`), `url` (`url_path`, opened in a new tab), `more-info` (`entity`, else the status entity), `toggle` (`entity`), `perform-action` (`perform_action`, `data`, `target`) or `none`. |
| `scene_state` | — | What the scene shows: see below. Each value is an entity id, a template or a literal, or a list of them. |
| `illustration_theme` | theme | `day` or `night` to force the scene; by default dark theme = night. |
| `animations` | `true` | The moving parts of the scenes: `false` stops everything that moves in the header, as the reduced motion setting of the system does for all of them. What the scene shows stays. |
| `enabled` | `true` | In a view's block: `false` keeps the native header on that view. |
| `subviews` | `true` | Dashboard block: `false` keeps the native header on subviews (a subview with its own block still gets the banner). See [Subviews](#subviews). |
| `panels` | — | Dashboard block only: header blocks of app panels and of the Energy panel by URL path, see [App panels](#app-panels-add-ons) and [Energy panel](#energy-panel). |

Every option can be set again in a view's own `dashboard_header:` block; it overlays the dashboard's block (`scene_state` and `status` are merged key by key).

### Subviews

A subview (`subview: true`) gets the banner too, without tabs (Home Assistant shows none there). A back button takes the place of the sidebar button: it is Home Assistant's own, so `back_path` keeps working. The title is the subview's, its `icon` replaces the scene's, and the dashboard's title shows as the subtitle. A subview may have its own `dashboard_header:` block like any view:

```yaml
views:
  - title: Living room lights
    path: living-room-lights
    subview: true
    back_path: /dashboard-home/living-room
    icon: mdi:sofa
    dashboard_header:
      subtitle: "{{ states.light | selectattr('state', 'eq', 'on') | list | count }} on"
```

Set `subviews: false` in the dashboard's block to keep the native header on its subviews.

### App panels (add-ons)

App pages opened from the sidebar (add-on ingress, e.g. **Terminal & SSH** at `/core_ssh`) have no YAML of their own. List them by their URL path under `panels:` in the `dashboard_header:` block of any dashboard; each entry takes the same options as a dashboard block (no tabs, no folding):

```yaml
dashboard_header:
  scene: maison
  panels:
    core_ssh:                  # the path after the address: /core_ssh
      scene: systeme
      mode: compact            # leaves the most room to the app
      title: Terminal
      subtitle: "{{ states('sensor.processor_use') }} % CPU"
views:
  # …
```

The banner sits above the app's frame and takes the place of the panel's small header (its sidebar button is drawn in the banner); the app keeps the rest of the height. A dashboard that only holds the list can keep its native header with `enabled: false`. In kiosk mode the app page is left untouched.

A dashboard resource is only loaded once a dashboard has been opened. For the banner to show when an app page is opened first (a bookmark, a reload), load the file on every page too, in `configuration.yaml`:

```yaml
frontend:
  extra_module_url:
    - /local/community/ha-dashboard-header/dashboard-header.js
```

The dashboard resource can stay: the second copy does nothing. A bare URL like this one has no cache key, so the file also checks with the server in the background whether it changed: a browser that kept an old release (Safari above all) gets the new file on the next page load. The `panels:` lists are read once per page load, from every dashboard of the sidebar, and again after a dashboard is edited.

### Energy panel

The built-in **Energy** panel (`/energy`) is drawn by the same dashboard root, so it gets the full banner — its own tabs (Overview, Electricity, Now…), Home Assistant's buttons, folding on scroll. Its configuration is generated, so its block goes in the `panels:` list under `energy`, with a block per tab under `views:` (keyed by the tab's path: `overview`, `electricity`, `gas`, `water`, `now`). The `energie` scene has a layout per tab:

```yaml
dashboard_header:
  panels:
    energy:
      scene: energie
      title: Energy
      views:
        overview:
          subtitle: "{{ states('sensor.energy_today') }} kWh today"
          scene_state:
            layout: overview
            electricity: sensor.energy_today
            gas: sensor.gas_today
            water: sensor.water_today
        electricity:
          icon: mdi:home-lightning-bolt
          status: { entity: sensor.tempo_today, color: blue }
          scene_state:
            layout: electricity
            tempo: sensor.tempo_today
            period: sensor.tariff_period
            solar: sensor.solar_power
            battery: sensor.battery_level
        now:
          icon: mdi:flash
          status: { entity: sensor.house_power, color: amber }
          scene_state:
            layout: now
            grid: sensor.grid_power
            solar: sensor.solar_power
```

The `panels:` lists are read when the panel opens (see [App panels](#app-panels-add-ons)); no `extra_module_url` is needed for the Energy panel when the resource is loaded, but it helps when `/energy` is the first page opened.

### Scene states

A key can also take a **list** of entities, templates or literals — two robot vacuums, every light of the floor… The scene then follows the first one that is active (on, cleaning, returning…), so it moves when any of them does; the counts (`updates`, `tasks`, `overdue`) add up ([#43](https://github.com/juju35/ha-dashboard-header/issues/43)):

```yaml
dashboard_header:
  scene: equipements
  scene_state:
    vacuum:
      - vacuum.roomba_bathroom
      - vacuum.roomba_living_room
```

| Scene | Key | Shows |
|---|---|---|
| `maison` | `lights` | Lit windows when on. |
| `equipements` | `vacuum` | The robot leaves its dock and sweeps while `cleaning` / `returning`. |
| | `appliance` | A programme bar runs on the dishwasher when on. |
| | `printer` | The printer LED blinks red when on (an alert). |
| `voitures` | `vehicles` | The cars parked on the road, up to three: a list of picture entities (the `image.*` entity of the car's integration or of [ha-renault-picture](https://github.com/juju35/ha-renault-picture), a device tracker with a picture) or picture URLs, each drawn as the car's own picture as in [ha-vehicle-card](https://github.com/juju35/ha-vehicle-card); or a number of plain cars (default 2). An item can be an object `{ picture, home, low }`, or `{ model, paint, home, low }` for a [car of the catalogue](#a-car-of-the-catalogue): `home` (a device tracker, a binary sensor or a template) says whether the car is at home, `low` whether its tank is low. |
| | `layout` | `road` (default), `driveway` — the cars on the driveway of the house, a car away leaves its spot empty —, or `station` — a price totem, the car with a low tank at the pump. A template can switch it (e.g. `station` when a range drops low). |
| | `prices` | Station layout: up to two prices for the totem, `{ label: entity / template / value }`, e.g. `{ Diesel: sensor.cheapest_diesel }`. |
| `energie` | `tempo` | The meter's screen in today's Tempo color (`bleu`/`blue`, `blanc`/`white`, `rouge`/`red`). |
| | `power` | The meter's bolt pulses when on. |
| | `layout` | `overview`, `electricity` or `now`: the layouts made for the Energy panel's tabs (below); the meter between two pylons otherwise. |
| | `electricity`, `gas`, `water` | Overview: today's use, shown with its unit over the grid line, the gas meter and the water tap. The gas meter and the tap only show when given. |
| | `tempo`, `period` | Electricity: the Linky on the wall in today's Tempo color; both shown as text over the pylon (e.g. `Blue · HC`). |
| | `solar` | Electricity: panels on the roof (a power above 0 or "on"). Now: the panels' output, running to the house. |
| | `battery` | Electricity: a home battery filled to its charge (%), red under 20 %, amber under 50 %. |
| | `grid` | Now: power drawn from the grid, running from the pylon to the house; a negative value (export) runs back, in green. |
| | `total` | Now: the house's power on its roof; by default `grid` + `solar`. |
| | `lights` | Overview and electricity: lit windows (lit by default). |
| `systeme` | `alert` | One rack LED blinks amber (`warning`, or any "on" state) or red (`error`, `critical`). |
| `securite` | `alarm` | The shield: green when armed, amber pending, red flashing when triggered, gray disarmed. |
| | `lock` | The door LED: green locked, amber unlocked, red open or jammed. |
| | `camera_privacy` | The camera LED turns violet when on. |
| `famille` | `school` | The school flag is up when on, down when off. |
| | `bin` | A bin in the collection's color (`jaune`/`yellow`, `vert`/`green`, `bleu`/`blue`, `marron`/`brown`, `gris`/`gray` or a CSS color); none when empty or off. |
| `exterieur` | `rain` | Rain falls from the cloud when on. |
| | `lamp` | The terrace lamp is lit when on. |
| `bathroom` | `light` | The ceiling light is on. |
| | `humidity` | Steam rises over the bath from 70 % (or when on). |
| | `fan` | The extractor fan turns when on. |
| | `washer`, `washer_door`, `dryer`, `dryer_door` | The washing machine and the dryer beside the bathtub, see [Appliances](#appliances). |
| `toilet` | `light`, `fan` | Ceiling light on, extractor fan turning. |
| | `occupied` | The door sign turns red (occupied) or green (free). |
| `bedroom` | `lights` | The bedside lamps are lit. |
| | `shutter` | The roller shutter: a cover position (100 = open) or `open` / `closed`. |
| | `sleep` | "zZ" rise over the bed when on. |
| | `tv` | Optional: a TV on its cabinet, only drawn when this key is given; a progress bar runs while `playing`, a pause sign while `paused`, the home screen's tiles when `idle`, a plain picture when just `on`. Any entity will do: a media player, a switch, a smart plug… |
| `nursery` | `night_light` | The night light glows on the dresser. |
| | `shutter` | The window's roller shutter. |
| | `sleep` | "zZ" rise over the crib. |
| | `music` | The mobile sways over the crib. |
| `kids_room` | `lights`, `sleep`, `shutter` | Ceiling light and star lamp, "zZ" over the bed, the roller shutter. |
| `teen_room` | `lights` | The ceiling light is on. |
| | `pc` | The screen and the PC's LEDs light up. |
| | `led` | The LED strip along the ceiling in this color (a palette name or CSS color; violet when simply on). |
| | `tv` | Optional: a TV on its cabinet, only drawn when this key is given; a progress bar runs while `playing`, a pause sign while `paused`, the home screen's tiles when `idle`, a plain picture when just `on`. Any entity will do: a media player, a switch, a smart plug… |
| `garage` | `door` | The sectional door raised to its position (`open`, `closed`, `opening` / `closing` pulsing, or a cover position). |
| | `car` | The car inside (default), or its empty spot when off. |
| | `light` | The ceiling light is on. |
| | `model`, `paint` | Your car instead of the green one: a [car of the catalogue](#a-car-of-the-catalogue) and, if you like, another paint. |
| `hallway` | `lights` | The ceiling lights and the console lamp are lit. |
| | `motion` | The motion sensor blinks red. |
| | `door` | The room door is ajar when on. |
| `office` | `pc` | Both screens light up. |
| | `lamp` | The desk lamp is lit. |
| | `busy` | The "ON AIR" light turns red during a call. |
| `laundry` | `washer`, `washer_door`, `dryer`, `dryer_door` | The washing machine and the dryer, see [Appliances](#appliances). |
| `entrance` | `light` | The porch light and the windows are lit. |
| | `door` | The front door is open. |
| | `doorbell` | The doorbell rings when on. |
| | `mailbox` | The letterbox flag is up when on. |
| | `parcel` | A parcel waits on the doorstep. |
| `entryway` | `lights` | The ceiling light is on. |
| | `lock` | The lock LED: green locked, amber unlocked, red open or jammed. |
| | `alarm` | The keypad LED: green armed, amber blinking pending, red triggered, gray disarmed. |
| | `door` | The front door is open. |
| `garden` | `watering` | The sprinkler sprays when on. |
| | `mower` | The robot mower leaves its station while mowing. |
| | `lights` | The garden lamps are lit. |
| `pool` | `pump` | Ripples run on the water while the filtration pump runs. |
| | `light` | The pool light glows under the water. |
| | `heater` | The heat pump's fan turns and its LED is amber. |
| | `cleaner` | The robot cleaner crosses the bottom of the pool. |
| | `cover` | The cover rolled over the water to its closed share (`open`, `closed`, or a cover position, 100 = open). |
| `game_room` | `lights` | The long lamp over the pool table is lit. |
| | `tv` | The TV screen lights up: a progress bar runs while `playing`, a pause sign while `paused`, the home screen's tiles when `idle`, a plain picture when just `on`. Any entity will do: a media player, a switch, a smart plug… |
| | `arcade` | The arcade cabinet's screen lights up. |
| | `neon` | The "PLAY" neon sign in this color (a palette name or CSS color; violet when simply on). |
| `living_dining_room` (`séjour`, `sejour`) | `lights` | The pendants above the dining table and in the lounge light up (and the lights under the kitchen cabinets). Use `salon` or `living_room` to keep the previous lounge-only scene. |
| | `tv` | The television in the seating area lights up: a progress bar runs while `playing`, a pause sign while `paused`, the home screen's tiles when `idle`, a plain picture when just `on`. Any entity will do: a media player, a switch, a smart plug… |
| | `shutter` | The roller shutter by the dining table. |
| | `dishwasher`, `dishwasher_door` | The dishwasher beside the window (in the kitchen when there is one), see [Appliances](#appliances). |
| | `dining_lights`, `lounge_lights`, `kitchen_lights` | The lights of one part of the room, in place of `lights`. |
| | `floor_lamp` | A floor lamp beside the sofa, drawn when given, lit when on. |
| | `zones` | The parts of the room, left to right: `kitchen`, `dining`, `lounge`, see [Several windows and the order of the room](#several-windows-and-the-order-of-the-room). |
| | `cooking`, `oven`, `hood` | With a `kitchen` zone: as in the `kitchen` scene. |
| `living_room` | `lights` | The floor lamp is lit. |
| | `floor_lamp` | The floor lamp on its own sensor, in place of `lights`. |
| | `tv` | The TV lights up: a progress bar runs while `playing`, a pause sign while `paused`, the home screen's tiles when `idle`, a plain picture when just `on`. Any entity will do: a media player, a switch, a smart plug… |
| | `shutter` | The window's roller shutter. |
| `kitchen` | `lights` | The lights under the wall cabinets are on. |
| | `cooking` | The hob is on, steam rises over the pan. |
| | `oven` | The oven is lit inside. |
| | `hood` | The hood's fan turns. |
| | `dishwasher`, `dishwasher_door` | The built-in dishwasher, see [Appliances](#appliances). |
| `dining_room` | `lights` | The pendant lamp and the candle are lit. |
| | `shutter` | The window's roller shutter. |
| `cellar` | `lights` | The bare bulb is lit. |
| | `humidity` | Drops bead on the walls from 70 % (or when on). |
| | `water_heater` | Heat rises over the water heater and its LED is amber. |
| | `leak` | A puddle on the floor, the leak sensor blinks red. |
| `attic` | `lights` | The bulb under the roof is lit. |
| | `skylight` | The roof window's shutter, down to its closed share. |
| `guest_room` | `lights` | The bedside lamp is lit. |
| | `shutter` | The window's roller shutter. |
| | `occupied` | A suitcase beside the bed when a guest is staying. |
| | `sleep` | "zZ" rise over the bed. |
| `home_cinema` | `projector` | A film on the screen and the projector's beam. |
| | `lights` | The wall sconces are lit. |
| | `sound` | Sound waves come out of the speaker. |
| `gym` | `treadmill` | The treadmill's belt runs and its screen lights up. |
| | `fan` | The standing fan turns. |
| | `lights` | The ceiling lights are on. |
| `workshop` | `lights` | The shop lamp is on. |
| | `printer` | The 3D printer's head moves and the part grows. |
| | `saw` | The table saw's blade turns. |
| `loggia` (also `lodgia`) | `lights` | The string lights above the armchairs glow. |
| | `blinds` | The front blind follows a cover position (100 = open), `open` or `closed`. |
| `veranda` | `blinds` | The roof blinds drawn to their closed share (`open`, `closed`, or a cover position, 100 = open). |
| | `lights` | The hanging lights are lit. |
| | `fan` | The ceiling fan turns. |
| `heating` | `heating` | Heat rises over the radiator, its valve turns red and the thermostat's ring pulses when on (`heat`, `heating`, `comfort`… — e.g. the `hvac_action` of a climate entity). Bound directly, a climate entity gives its HVAC mode (`heat` while merely set to heat), not whether it is heating: prefer its `hvac_action`, as in the example. `unknown` / `unavailable` heats nothing. |
| | `temperature` | The temperature shown on the thermostat. |
| | `mode` | The thermostat's ring color: red for `comfort` / `heat` / `boost` / `home`, blue for `eco` / `away` / `night` / `sleep`, cyan for `frost`, gray for `off`; neutral when `unknown`, `unavailable`, `none` or the entity is missing (red while it heats). |
| | `boiler` | The boiler's flame burns and its LED is green. |
| `lighting` | `lights` | The three pendant lamps and the floor lamp: a number lights that many, an on state all of them (e.g. a count of lights on, or a light group). |
| | `plugs` | The wall sockets: a plug in and a green LED for each one on (a number or an on state, up to three); the side table's lamp with the first one. |
| | `led` | The LED strip under the shelf in this color (a palette name or CSS color; amber when simply on). |
| `weather` | `condition` | The sky of a weather entity's state: `sunny` / `clear-night` (sun, or moon in a dark theme), `partlycloudy` (default when not given), `cloudy`, `rainy` / `pouring` (rain), `snowy` (snow), `lightning` / `lightning-rainy` (a flash), `fog`, `windy`; a plain sky when `unknown`, `unavailable` or the entity is missing. |
| | `temperature` | The thermometer rises from −10 to 40 °C, blue at 0 °C or less (an entity in °F or K is converted). |
| | `wind` | From `wind_threshold` (default `30` km/h, or an on state) the windsock flies and the anemometer turns (an entity in m/s, mph or kn is converted; a plain number is read as km/h). |
| | `wind_threshold` | Speed threshold in km/h (default `30`, number, entity id or template) at which the wind animation starts (an entity in m/s, mph or kn is converted). |
| `todo` | `tasks` | A sticky note per task on the cork board, up to six (a to-do entity's state is its number of items to do); a green tick when none is left (`0` or `off`); an empty board when `unknown`, `unavailable` or the entity is missing. |
| | `overdue` | The first note turns red and pulses, a day is circled on the calendar. |
| `updates` | `updates` | A row per update on the screen, up to three (Home Assistant's own first), and the count in a badge (amber); a big green tick when none is left (`0`, `off`, `unknown`, `unavailable` or the entity missing). A number is a count (e.g. the update entities on), an on state one update. |
| | `installing` | While updates wait: a progress bar runs on the first row and the refresh arrow turns (blue). |
| `people` | `people` | A list of up to six people: `person.*` entities (their picture, else their initial on a color of the palette; their state) or objects `{ entity, name, picture, color, state }` whose `state` can be an entity (a device tracker…) or a template. Each avatar floats as a pin over where they are: over the house (lit, with the count) when `home`, over a zone's pin with its name when in a zone (two pins at most: a third zone joins the second one's label), grayed on a cloud when `not_home`, `unknown` or missing. Three avatars at most per place, the rest in a `+N` bubble. |

"On" means `on`, `true`, `open`, `home`, `cleaning`, `running`, `armed_*`, a number above 0…

### A car of the catalogue

The cars scene and the garage can show your own car: one of the 456 cars of [juju35/vehicle-images](https://github.com/juju35/vehicle-images), in a factory paint or any other colour. [Browse the catalogue](https://juju35.github.io/vehicle-images/) for its id and its paints, or [ask for a missing model](https://github.com/juju35/vehicle-images/issues/new?template=model_request.yml).

```yaml
# The cars scene: up to three, mixed with pictures if you like
scene: voitures
scene_state:
  vehicles:
    - model: renault-espace
      home: device_tracker.suv
    - model: renault-captur
      paint: "#335688"         # optional: the drawing's own paint by default
```

```yaml
# The garage
scene: garage
scene_state:
  door: cover.garage_door
  car: device_tracker.suv      # whether it is inside
  model: renault-espace
```

The drawings are served by [jsDelivr](https://www.jsdelivr.com): the header loads those it shows, the browser then keeps them. Without internet access the green car is drawn instead. A header with no such option never contacts jsDelivr, the [sports](#sports) aside.

### Appliances

The `living_dining_room` and `kitchen` scenes show the dishwasher, the `bathroom` and `laundry` scenes the washing machine and the dryer, with the animations of [ha-smart-appliance-card](https://github.com/juju35/ha-smart-appliance-card). Give each one its programme state (or a plain on / off) and, if you have it, its door:

```yaml
views:
  - title: Living room
    dashboard_header:
      scene: living_dining_room
      scene_state:
        dishwasher: sensor.dishwasher_operation_state
        dishwasher_door: sensor.dishwasher_door
  - title: Bathroom
    dashboard_header:
      scene: bathroom
      scene_state:
        washer: sensor.washer_operation_state
        washer_door: sensor.washer_door
        dryer: binary_sensor.dryer_running
```

| State | Shows |
|---|---|
| `run`, `running`, `on`… | The programme: steam, drops and a floor light (dishwasher), the turning drum (washing machine), tumbling laundry and heat (dryer). |
| `pause`, `paused` | A dimmed machine and a pause badge. |
| `delayedstart`, `delayed_start`, `waiting_to_start`… | A dimmed machine and a clock badge. |
| `finished`, `completed`, `program_ended`… | A green tick and sparkles. |
| `actionrequired` | An amber exclamation mark. |
| `error`, `failure`, `aborting` | A red exclamation mark. |
| `ready` | The machine, its display lit. |
| Anything else (`off`, `inactive`, `unavailable`…) | No machine in `living_dining_room` and `bathroom`, unless its door is open; a still one in `kitchen` and `laundry`. |

With its door `open` (or on), the machine is drawn open, even when it is off.

### Windows, weather, air and Christmas tree

These keys are optional: without them the scenes are drawn as before.

```yaml
dashboard_header:
  scene: maison
  scene_state:                     # for every room at once
    weather: weather.home
    sun: sun.sun
views:
  - title: Living room
    dashboard_header:
      scene: living_dining_room
      scene_state:
        window:                    # open as soon as one of them is
          - binary_sensor.living_room_window
          - binary_sensor.patio_door
        window_type: french_window # or french_window_single; a plain window without it
        fan: fan.living_room
        purifier: fan.air_purifier
        aircon: climate.living_room
        aircon_model: portasplit   # optional: a wall unit without it
        christmas_tree: light.christmas_tree
```

| Key | Scenes | Shows |
|---|---|---|
| `window` | `living_room`, `living_dining_room`, `bedroom`, `nursery`, `kids_room`, `guest_room`, `dining_room` | The window's sashes swung open when on or `open`. |
| `window_type` | same | `french_window` draws a double French window, glazed down to the floor, in place of the window; `french_window_single` one with a single leaf (`patio_door`, `porte-fenêtre` and `porte-fenêtre simple` work too). `window_single` draws a plain window with a single sash. It opens with `window` and takes the same shutter and weather. |
| `windows` | `living_room`, `living_dining_room` | Several windows, each with its own sensor, see [Several windows](#several-windows-and-the-order-of-the-room). |
| `railing` | same as `window` | A French window has a railing outside, as on a balcony; `false` opens it on a terrace and a garden instead. |
| `weather` | same as `window` | The weather behind the panes, from a weather entity: sun, clouds, rain, snow, fog, lightning. |
| `sun` | same | `sun.sun`: day or night behind the panes, whatever the theme. Without it, the theme decides. |
| `fan` | same, plus `teen_room` and `office` | A standing fan, its blades turning when on. |
| `purifier` | same, plus `teen_room` and `office` | An air purifier, clean air rising from it when on. |
| `aircon` | same, plus `teen_room` and `office` | A wall air conditioner: blue air when cooling (or simply on), red when heating, amber when drying. |
| `aircon_model` | as `aircon` | `portasplit` draws the Midea PortaSplit in place of the wall unit: its console on casters, its hose going out by the window (by the wall in a room without one) and its outdoor unit behind the panes. |
| `christmas_tree` | `living_room`, `living_dining_room` | A decorated tree in place of the plant, its lights twinkling when on. |

### Several windows and the order of the room

`windows` gives the living rooms up to four windows, left to right, each with its own sensor. `zones` gives the order of
the parts of `living_dining_room` (the dining table then the lounge by default; add `kitchen` for an open kitchen).

```yaml
scene: living_dining_room
scene_state:
  zones: [kitchen, dining, lounge]
  windows:
    - entity: binary_sensor.kitchen_french_window
      type: french_window
      zone: kitchen
    - entity: binary_sensor.living_room_french_window
      type: french_window
      railing: false
      zone: lounge
    - entity: binary_sensor.living_room_window   # a plain window of the lounge goes over the sofa
```

An entry takes `entity` (or a template), `type`, `railing`, `shutter`, `zone` and `side`; what it leaves out comes from
`window_type`, `railing` and `shutter`. A window stands at the left of its zone, or at its right with
`side: right`; without a `zone`, a French window goes
at the left of the room and a plain one over the sofa (give it a `side` to put it on the wall instead). The zones have French names too (`cuisine`, `salle à manger`,
`salon`), and the lounge is always drawn. On a wide screen a long room is drawn slightly smaller, clear of the title.

## Screenshots

### Scenes

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-equipements.png" alt="Devices scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-equipements-dark.png" alt="Devices scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-voitures.png" alt="Cars scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-voitures-dark.png" alt="Cars scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-energie.png" alt="Energy scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-energie-dark.png" alt="Energy scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-systeme.png" alt="System scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-systeme-dark.png" alt="System scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-securite.png" alt="Security scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-securite-dark.png" alt="Security scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-famille.png" alt="Family scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-famille-dark.png" alt="Family scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-exterieur.png" alt="Outdoor scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-exterieur-dark.png" alt="Outdoor scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-bathroom.png" alt="Bathroom scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-bathroom-dark.png" alt="Bathroom scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-toilet.png" alt="Toilet scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-toilet-dark.png" alt="Toilet scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-bedroom.png" alt="Bedroom scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-bedroom-dark.png" alt="Bedroom scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-nursery.png" alt="Nursery scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-nursery-dark.png" alt="Nursery scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-kids_room.png" alt="Kids room scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-kids_room-dark.png" alt="Kids room scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-teen_room.png" alt="Teen room scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-teen_room-dark.png" alt="Teen room scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-garage.png" alt="Garage scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-garage-dark.png" alt="Garage scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-hallway.png" alt="Hallway scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-hallway-dark.png" alt="Hallway scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-office.png" alt="Office scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-office-dark.png" alt="Office scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-laundry.png" alt="Laundry scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-laundry-dark.png" alt="Laundry scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-entrance.png" alt="Entrance (outside) scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-entrance-dark.png" alt="Entrance (outside) scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-entryway.png" alt="Entryway (inside) scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-entryway-dark.png" alt="Entryway (inside) scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-garden.png" alt="Garden scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-garden-dark.png" alt="Garden scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-pool.png" alt="Pool scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-pool-dark.png" alt="Pool scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-game_room.png" alt="Game room scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-game_room-dark.png" alt="Game room scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-living_room.png" alt="Living room scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-living_room-dark.png" alt="Living room scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-living_dining_room.png" alt="Combined living and dining room" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-living_dining_room-dark.png" alt="Combined living and dining room, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/tv-paused.png" alt="Living & dining: TV paused" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/tv-paused-dark.png" alt="Living & dining: TV paused, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/tv-idle.png" alt="Living & dining: TV on its home screen" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/tv-idle-dark.png" alt="Living & dining: TV on its home screen, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/french-window.png" alt="Bedroom: French window" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/french-window-dark.png" alt="Bedroom: French window, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/french-window-single.png" alt="Kids room: single French window, open" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/french-window-single-dark.png" alt="Kids room: single French window, open, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/living-windows.png" alt="Living room with two French windows and a window" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/living-windows-dark.png" alt="Living room with two French windows and a window, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/living-zones.png" alt="Living room: kitchen, dining table and lounge" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/living-zones-dark.png" alt="Living room: kitchen, dining table and lounge, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/living-zones-reversed.png" alt="Living room: lounge, dining table and kitchen" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/living-zones-reversed-dark.png" alt="Living room: lounge, dining table and kitchen, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/french-window-garden.png" alt="Bedroom: French window on the garden, without a railing" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/french-window-garden-dark.png" alt="Bedroom: French window on the garden, without a railing, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/bedroom-tv.png" alt="Bedroom with its TV" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/bedroom-tv-dark.png" alt="Bedroom with its TV, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/teen-tv.png" alt="Teen room with its TV" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/teen-tv-dark.png" alt="Teen room with its TV, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/dishwasher-open.png" alt="Living & dining: finished dishwasher, door open" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/dishwasher-open-dark.png" alt="Living & dining: finished dishwasher, door open, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/bathroom-washer-open.png" alt="Bathroom: washing machine off, door open" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/bathroom-washer-open-dark.png" alt="Bathroom: washing machine off, door open, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/laundry-open.png" alt="Laundry: washing machine and dryer open" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/laundry-open-dark.png" alt="Laundry: washing machine and dryer open, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/kitchen-dishwasher-open.png" alt="Kitchen: finished dishwasher, door open" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/kitchen-dishwasher-open-dark.png" alt="Kitchen: finished dishwasher, door open, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-kitchen.png" alt="Kitchen scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-kitchen-dark.png" alt="Kitchen scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-dining_room.png" alt="Dining room scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-dining_room-dark.png" alt="Dining room scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-cellar.png" alt="Cellar scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-cellar-dark.png" alt="Cellar scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-attic.png" alt="Attic scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-attic-dark.png" alt="Attic scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-guest_room.png" alt="Guest room scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-guest_room-dark.png" alt="Guest room scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-home_cinema.png" alt="Home cinema scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-home_cinema-dark.png" alt="Home cinema scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-gym.png" alt="Gym scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-gym-dark.png" alt="Gym scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-workshop.png" alt="Workshop scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-workshop-dark.png" alt="Workshop scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-loggia.png" alt="Loggia scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-loggia-dark.png" alt="Loggia scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-veranda.png" alt="Veranda scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-veranda-dark.png" alt="Veranda scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-heating.png" alt="Heating scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-heating-dark.png" alt="Heating scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-lighting.png" alt="Lighting scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-lighting-dark.png" alt="Lighting scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-weather.png" alt="Weather scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-weather-dark.png" alt="Weather scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-todo.png" alt="To do scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-todo-dark.png" alt="To do scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-updates.png" alt="Updates scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-updates-dark.png" alt="Updates scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/updates-done.png" alt="Updates scene: everything up to date" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/updates-done-dark.png" alt="Updates scene: everything up to date, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-people.png" alt="People scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-people-dark.png" alt="People scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/people-zones.png" alt="People scene: two zones, nobody home" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/people-zones-dark.png" alt="People scene: two zones, nobody home, dark" width="420"> |

### Sports scenes

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-soccer.png" alt="Football scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-soccer-dark.png" alt="Football scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-motorsport.png" alt="Motorsport scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-motorsport-dark.png" alt="Motorsport scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-american_football.png" alt="American football scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-american_football-dark.png" alt="American football scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-rugby.png" alt="Rugby scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-rugby-dark.png" alt="Rugby scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-ice_hockey.png" alt="Ice hockey scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-ice_hockey-dark.png" alt="Ice hockey scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-tennis.png" alt="Tennis scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-tennis-dark.png" alt="Tennis scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-golf.png" alt="Golf scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-golf-dark.png" alt="Golf scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-basketball.png" alt="Basketball scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-basketball-dark.png" alt="Basketball scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-handball.png" alt="Handball scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-handball-dark.png" alt="Handball scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-volleyball.png" alt="Volleyball scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-volleyball-dark.png" alt="Volleyball scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-beach_volleyball.png" alt="Beach volleyball scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-beach_volleyball-dark.png" alt="Beach volleyball scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-baseball.png" alt="Baseball scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-baseball-dark.png" alt="Baseball scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-cycling.png" alt="Cycling scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-cycling-dark.png" alt="Cycling scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-motorcycle.png" alt="Motorcycle scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-motorcycle-dark.png" alt="Motorcycle scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-rally.png" alt="Rally scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-rally-dark.png" alt="Rally scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-athletics.png" alt="Athletics scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-athletics-dark.png" alt="Athletics scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-swimming.png" alt="Swimming scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-swimming-dark.png" alt="Swimming scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-skiing.png" alt="Skiing and biathlon scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-skiing-dark.png" alt="Skiing and biathlon scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-sailing.png" alt="Sailing scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-sailing-dark.png" alt="Sailing scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-surfing.png" alt="Surfing scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-surfing-dark.png" alt="Surfing scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-equestrian.png" alt="Equestrian scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-equestrian-dark.png" alt="Equestrian scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-judo.png" alt="Judo scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-judo-dark.png" alt="Judo scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-boxing.png" alt="Boxing scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-boxing-dark.png" alt="Boxing scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-petanque.png" alt="Pétanque scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-petanque-dark.png" alt="Pétanque scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-darts.png" alt="Darts scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-darts-dark.png" alt="Darts scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-esports.png" alt="Esports scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-esports-dark.png" alt="Esports scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-sports.png" alt="Sports scene" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/scene-sports-dark.png" alt="Sports scene, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/motorsport-pit.png" alt="Motorsport scene: a pit stop" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/motorsport-pit-dark.png" alt="Motorsport scene: a pit stop, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/sports-colors.png" alt="Football scene in other colors" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/sports-colors-dark.png" alt="Football scene in other colors, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/phone-sport.png" alt="Football scene on a phone" width="260"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/phone-sport-dark.png" alt="Football scene on a phone, dark" width="260"> |

### Cars: driveway and station layouts

`layout: driveway` (one car away) and `layout: station` (prices, the car with a low tank at the pump):

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/cars-driveway.png" alt="Cars on the driveway" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/cars-driveway-dark.png" alt="Cars on the driveway, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/cars-station.png" alt="Cars at the station" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/cars-station-dark.png" alt="Cars at the station, dark" width="420"> |

### Cars of the catalogue

In the cars scene (`vehicles`) and in the garage (`model`):

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/cars-catalogue.png" alt="Cars of the catalogue" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/cars-catalogue-dark.png" alt="Cars of the catalogue, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/garage-catalogue.png" alt="A car of the catalogue in the garage" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/garage-catalogue-dark.png" alt="A car of the catalogue in the garage, dark" width="420"> |

### Energy panel layouts

`layout: overview` and `layout: electricity` (the `now` layout is in the animations):

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/energy-overview.png" alt="Energy overview layout" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/energy-overview-dark.png" alt="Energy overview layout, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/energy-electricity.png" alt="Energy electricity layout" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/energy-electricity-dark.png" alt="Energy electricity layout, dark" width="420"> |

### Compact mode and folded header

`mode: compact`, and an illustrated header folded after scrolling:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/compact.png" alt="Compact mode" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/compact-dark.png" alt="Compact mode, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/collapsed.png" alt="Folded header" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/collapsed-dark.png" alt="Folded header, dark" width="420"> |

### Phones

| Illustrated | Compact |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/phone.png" alt="Phone, illustrated" width="260"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/compact-phone.png" alt="Phone, compact" width="260"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/phone-dark.png" alt="Phone, illustrated, dark" width="260"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/compact-phone-dark.png" alt="Phone, compact, dark" width="260"> |

### Subviews

On a phone a room is drawn with two or three pieces of furniture, plus what is going on in it: an open window, a running
machine, a TV or a fan that is on, a light. Five things at most. `phone_height: tall` gives the scene more room:

```yaml
dashboard_header:
  phone_height: tall
```

| Normal, quiet | Normal, busy | Tall, quiet | Tall, busy |
|:---:|:---:|:---:|:---:|
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/phone-room.png" alt="Phone, quiet room" width="260"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/phone-room-busy.png" alt="Phone, busy room" width="260"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/phone-tall.png" alt="Phone, tall band, quiet room" width="260"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/phone-tall-busy.png" alt="Phone, tall band, busy room" width="260"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/phone-room-dark.png" alt="Phone, quiet room, dark" width="260"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/phone-room-busy-dark.png" alt="Phone, busy room, dark" width="260"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/phone-tall-dark.png" alt="Phone, tall band, quiet room, dark" width="260"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/phone-tall-busy-dark.png" alt="Phone, tall band, busy room, dark" width="260"> |

Illustrated on a computer, and `mode: auto` on a phone:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/subview.png" alt="Subview" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/subview-dark.png" alt="Subview, dark" width="420"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/subview-phone.png" alt="Subview on a phone" width="260"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/subview-phone-dark.png" alt="Subview on a phone, dark" width="260"> |

### Animations

Each animated state of the scenes (still when the system asks for reduced motion):

| | Light | Dark |
|---|---|---|
| Robot vacuum cleaning, dishwasher running | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/vacuum-cleaning.gif" alt="Vacuum cleaning" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/vacuum-cleaning-dark.gif" alt="Vacuum cleaning, dark" width="380"> |
| Alarm triggered, door open | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/alarm-triggered.gif" alt="Alarm triggered" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/alarm-triggered-dark.gif" alt="Alarm triggered, dark" width="380"> |
| System warning | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/system-warning.gif" alt="System warning" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/system-warning-dark.gif" alt="System warning, dark" width="380"> |
| Power draw on a red Tempo day | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/energy-power.gif" alt="Energy power" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/energy-power-dark.gif" alt="Energy power, dark" width="380"> |
| Motorsport: the race and its standings | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/motorsport-race.gif" alt="Motorsport: the race and its standings" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/motorsport-race-dark.gif" alt="Motorsport: the race and its standings, dark" width="380"> |
| A match being played | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/volleyball-live.gif" alt="A match being played" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/volleyball-live-dark.gif" alt="A match being played, dark" width="380"> |
| A regatta | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/sailing-live.gif" alt="A regatta" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/sailing-live-dark.gif" alt="A regatta, dark" width="380"> |
| Live power: grid and solar to the house | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/energy-now.gif" alt="Energy now" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/energy-now-dark.gif" alt="Energy now, dark" width="380"> |
| Rain, terrace lamp on | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/rain.gif" alt="Rain" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/rain-dark.gif" alt="Rain, dark" width="380"> |
| Bathroom: steam, extractor fan | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/bathroom-steam.gif" alt="Bathroom: steam, extractor fan" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/bathroom-steam-dark.gif" alt="Bathroom: steam, extractor fan, dark" width="380"> |
| Living & dining: window open in the rain | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/window-rain.gif" alt="Living & dining: window open in the rain" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/window-rain-dark.gif" alt="Living & dining: window open in the rain, dark" width="380"> |
| Bedroom: French window open in the rain | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/french-window-open.gif" alt="Bedroom: French window open in the rain" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/french-window-open-dark.gif" alt="Bedroom: French window open in the rain, dark" width="380"> |
| Bedroom: snow behind the window | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/bedroom-snow.gif" alt="Bedroom: snow behind the window" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/bedroom-snow-dark.gif" alt="Bedroom: snow behind the window, dark" width="380"> |
| Living room: storm behind the window | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/living-storm.gif" alt="Living room: storm behind the window" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/living-storm-dark.gif" alt="Living room: storm behind the window, dark" width="380"> |
| Living & dining: fan, purifier and air conditioner cooling | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/air-cooling.gif" alt="Living & dining: fan, purifier and air conditioner cooling" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/air-cooling-dark.gif" alt="Living & dining: fan, purifier and air conditioner cooling, dark" width="380"> |
| Living & dining: Midea PortaSplit cooling | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/portasplit-cooling.gif" alt="Living & dining: Midea PortaSplit cooling" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/portasplit-cooling-dark.gif" alt="Living & dining: Midea PortaSplit cooling, dark" width="380"> |
| Bedroom: air conditioner heating | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/air-heating.gif" alt="Bedroom: air conditioner heating" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/air-heating-dark.gif" alt="Bedroom: air conditioner heating, dark" width="380"> |
| Living room: Christmas tree | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/christmas-tree.gif" alt="Living room: Christmas tree" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/christmas-tree-dark.gif" alt="Living room: Christmas tree, dark" width="380"> |
| Living & dining: TV playing | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/tv-playing.gif" alt="Living & dining: TV playing" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/tv-playing-dark.gif" alt="Living & dining: TV playing, dark" width="380"> |
| Living & dining: dishwasher running | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/dishwasher-running.gif" alt="Living & dining: dishwasher running" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/dishwasher-running-dark.gif" alt="Living & dining: dishwasher running, dark" width="380"> |
| Living & dining: dishwasher paused | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/dishwasher-paused.gif" alt="Living & dining: dishwasher paused" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/dishwasher-paused-dark.gif" alt="Living & dining: dishwasher paused, dark" width="380"> |
| Living & dining: dishwasher finished | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/dishwasher-finished.gif" alt="Living & dining: dishwasher finished" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/dishwasher-finished-dark.gif" alt="Living & dining: dishwasher finished, dark" width="380"> |
| Living & dining: dishwasher error | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/dishwasher-error.gif" alt="Living & dining: dishwasher error" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/dishwasher-error-dark.gif" alt="Living & dining: dishwasher error, dark" width="380"> |
| Bathroom: washing machine and dryer running | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/bathroom-laundry.gif" alt="Bathroom: washing machine and dryer running" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/bathroom-laundry-dark.gif" alt="Bathroom: washing machine and dryer running, dark" width="380"> |
| Bathroom: washing machine waiting for a delayed start | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/bathroom-laundry-delayed.gif" alt="Bathroom: washing machine waiting for a delayed start" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/bathroom-laundry-delayed-dark.gif" alt="Bathroom: washing machine waiting for a delayed start, dark" width="380"> |
| Toilet occupied, fan on | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/toilet-occupied.gif" alt="Toilet occupied, fan on" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/toilet-occupied-dark.gif" alt="Toilet occupied, fan on, dark" width="380"> |
| Bedroom asleep, shutter down | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/bedroom-sleep.gif" alt="Bedroom asleep, shutter down" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/bedroom-sleep-dark.gif" alt="Bedroom asleep, shutter down, dark" width="380"> |
| Nursery: lullaby, mobile turning | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/nursery-music.gif" alt="Nursery: lullaby, mobile turning" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/nursery-music-dark.gif" alt="Nursery: lullaby, mobile turning, dark" width="380"> |
| Kids room asleep | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/kids-sleep.gif" alt="Kids room asleep" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/kids-sleep-dark.gif" alt="Kids room asleep, dark" width="380"> |
| Garage door opening | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/garage-opening.gif" alt="Garage door opening" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/garage-opening-dark.gif" alt="Garage door opening, dark" width="380"> |
| Hallway: motion, door ajar | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/hallway-motion.gif" alt="Hallway: motion, door ajar" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/hallway-motion-dark.gif" alt="Hallway: motion, door ajar, dark" width="380"> |
| Office: on air during a call | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/office-busy.gif" alt="Office: on air during a call" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/office-busy-dark.gif" alt="Office: on air during a call, dark" width="380"> |
| Washer and dryer running | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/laundry-running.gif" alt="Washer and dryer running" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/laundry-running-dark.gif" alt="Washer and dryer running, dark" width="380"> |
| Doorbell ringing, parcel delivered | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/entrance-doorbell.gif" alt="Doorbell ringing, parcel delivered" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/entrance-doorbell-dark.gif" alt="Doorbell ringing, parcel delivered, dark" width="380"> |
| Entryway: door open, alarm pending | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/entryway-unlocked.gif" alt="Entryway: door open, alarm pending" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/entryway-unlocked-dark.gif" alt="Entryway: door open, alarm pending, dark" width="380"> |
| Garden: watering, mower out | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/garden-watering.gif" alt="Garden: watering, mower out" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/garden-watering-dark.gif" alt="Garden: watering, mower out, dark" width="380"> |
| Pool: filtration, light, heat pump, cleaner | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/pool-running.gif" alt="Pool: filtration, light, heat pump, cleaner" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/pool-running-dark.gif" alt="Pool: filtration, light, heat pump, cleaner, dark" width="380"> |
| Game room: arcade and TV on | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/game-room-playing.gif" alt="Game room: arcade and TV on" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/game-room-playing-dark.gif" alt="Game room: arcade and TV on, dark" width="380"> |
| Living room: TV on | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/living-room-tv.gif" alt="Living room: TV on" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/living-room-tv-dark.gif" alt="Living room: TV on, dark" width="380"> |
| Kitchen: cooking, oven, hood and dishwasher | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/kitchen-cooking.gif" alt="Kitchen: cooking, oven, hood and dishwasher" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/kitchen-cooking-dark.gif" alt="Kitchen: cooking, oven, hood and dishwasher, dark" width="380"> |
| Cellar: leak, humidity, water heater | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/cellar-leak.gif" alt="Cellar: leak, humidity, water heater" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/cellar-leak-dark.gif" alt="Cellar: leak, humidity, water heater, dark" width="380"> |
| Guest room: guest asleep | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/guest-room-staying.gif" alt="Guest room: guest asleep" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/guest-room-staying-dark.gif" alt="Guest room: guest asleep, dark" width="380"> |
| Home cinema: projector and sound on | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/home-cinema-playing.gif" alt="Home cinema: projector and sound on" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/home-cinema-playing-dark.gif" alt="Home cinema: projector and sound on, dark" width="380"> |
| Gym: treadmill and fan on | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/gym-running.gif" alt="Gym: treadmill and fan on" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/gym-running-dark.gif" alt="Gym: treadmill and fan on, dark" width="380"> |
| Workshop: 3D printing, saw on | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/workshop-busy.gif" alt="Workshop: 3D printing, saw on" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/workshop-busy-dark.gif" alt="Workshop: 3D printing, saw on, dark" width="380"> |
| Veranda: blinds closed, fan on | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/veranda-fan.gif" alt="Veranda: blinds closed, fan on" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/veranda-fan-dark.gif" alt="Veranda: blinds closed, fan on, dark" width="380"> |
| Heating: radiator, thermostat and boiler on | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/heating-on.gif" alt="Heating: radiator, thermostat and boiler on" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/heating-on-dark.gif" alt="Heating: radiator, thermostat and boiler on, dark" width="380"> |
| Weather: storm, wind | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/weather-storm.gif" alt="Weather: storm, wind" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/weather-storm-dark.gif" alt="Weather: storm, wind, dark" width="380"> |
| Weather: snow, below zero | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/weather-snow.gif" alt="Weather: snow, below zero" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/weather-snow-dark.gif" alt="Weather: snow, below zero, dark" width="380"> |
| To do: a task overdue | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/todo-overdue.gif" alt="To do: a task overdue" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/todo-overdue-dark.gif" alt="To do: a task overdue, dark" width="380"> |
| Updates: installing | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/updates-installing.gif" alt="Updates: installing" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-dashboard-header/main/screenshots/updates-installing-dark.gif" alt="Updates: installing, dark" width="380"> |

## How it works

The resource runs on every dashboard. On a dashboard whose configuration has a `dashboard_header:` block, it inserts its banner into the dashboard's header (`hui-root`) and hides the native title and tabs; the native toolbar is laid over the banner, so its buttons keep their behavior. It sets `--header-height` to the banner's height so the views start below it. Templates are rendered by Home Assistant (`render_template` subscriptions), entity states are followed live. On a subview it draws a back button that clicks Home Assistant's own (hidden) back arrow. In edit mode, on a view with `enabled: false` and on dashboards without the block, it removes itself and the native header is back. On an app panel listed under `panels:` (`ha-panel-app`), the banner is put before the app's frame, whose height is reduced by the banner's. The Energy panel (`ha-panel-energy`) renders a dashboard root of its own, with a generated configuration: its block is taken from `panels: energy:`.

Because it builds on the inside of Home Assistant's dashboard header, a frontend release that changes that header may need an update of this resource.

## Development

```sh
npm ci
npm run check          # build dist/dashboard-header.js and dashboard-header.sports.js, check the syntax
npm test               # unit tests
npm run screenshots    # README captures (needs ffmpeg and a Chromium)
```

## Translations

The few texts of the header (tab bar label) are in English, French, German, Spanish, Italian, Dutch, Portuguese, Polish, Serbian (Cyrillic and Latin), Romanian, Danish, Swedish, Bulgarian, Russian, Ukrainian, Hungarian, Slovak, Czech, Slovenian, Latvian and Greek, following Home Assistant's language.

## License

[MIT](LICENSE)

## Support

If this is useful to you, you can [buy me a coffee](https://buymeacoffee.com/julienstep9).
