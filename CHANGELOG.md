# Changelog

## 2.9.0 - 2027-01-01

### Features
- **`animations: false`**: stops everything that moves in the header, for a dashboard or a single view, and keeps what the scene shows. Nothing changes without it, and the reduced motion setting of the system still stops them everywhere.

## 2.8.3 - 2026-12-30

### Fixes
- **Motorsport, the grid** (#79): the chequered flag no longer hides the face of the marshal who waves it.
- **Motorsport, the race**: `flag` knows the virtual safety car (`vsc`), in yellow like the safety car; it was shown green.
- **Flags of the track**: `motorcycle` reads them in capitals too and knows the same ones as `motorsport`; `DOUBLE YELLOW` and `VSC_ENDING` are yellow. They were all shown green.
- **Title, subtitle and status**: given as an entity id (`title`, `subtitle`, `status.text`, `status.color`), they follow the entity; they kept the value it had when the header was drawn.
- **Tabs**: a tab row scrolled by hand is found again where it was after the header has folded and unfolded.
- The icon no longer blinks when the sidebar button comes or goes, and an address with a lone `%` no longer stops the header.

## 2.8.2 - 2026-12-30

### Fixes
- **Pictures in Safari and the iOS and macOS apps** (#79): the people of the sports scenes and the painted cars could turn into question marks when the header was shown again.
- **Standings** (#79): sensors that are `unavailable`, `unknown` or missing no longer bring an empty board, nor the race in place of the grid; between two known drivers, the row stays blank. A score, a clock or a name whose entity is missing no longer shows the entity's id.
- **Tabs**: a tab row scrolled by hand no longer goes back to the active tab each time the header is drawn again, and in the compact bar the active tab is always in sight.
- Once the dashboards are left, the header stops following its entities and lets go of the last dashboard; the pictures kept for colors that change are limited.

### Performance
- Unfolding the header at the top of the page no longer builds its scene again, and a subtitle or a status that changes no longer has it read again.
- The animations move twelve times a second, with the same motion: two to three times less work in Safari.
- The page is laid out again after the header comes in only in Safari and the apps built on it, which need it.
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster.

## 2.8.1 - 2026-12-29

### Performance
- The header is 40 % lighter (491 → 296 KB): the pictures of the sports are in a file of their own, `dashboard-header.sports.js`, loaded the first time a sport is shown. The Marketplace installs it with the header; for a manual install, copy it next to `dashboard-header.js`.

## 2.8.0 - 2026-12-29

### Features
- **27 sports scenes** (#74): `motorsport` (the grid, the race with its standings, the pits), `soccer`, `tennis`, `golf`, `ice_hockey`, `rugby`, `american_football`, `basketball`, `handball`, `volleyball`, `beach_volleyball`, `baseball`, `cycling`, `motorcycle`, `rally`, `athletics`, `swimming`, `skiing`, `sailing`, `surfing`, `equestrian`, `judo`, `boxing`, `petanque`, `darts`, `esports` and `sports`, with their usual and French names (`f1`, `football`, `nba`, `velo`…). They show the score, the clock, the standings and the colors of the teams given in `scene_state`, and come alive while `live` is on. Their players are served by jsDelivr and loaded only by these scenes; plainer ones are drawn while it cannot be reached.

### Performance
- The header is drawn once per frame, however many templates and states change together, and not at all while the page is hidden. The toolbar is measured again only when something changed.

### Fixes
- **Cars**: an empty `vehicles` list (a template that finds none) draws the empty road; the header stayed blank.

## 2.7.0 - 2026-12-28

### Features
- **Cars scene**: a car of the catalogue is `model` (and `paint`), as in the garage and in the cards. `car`, its name in 2.6.0, still works.

## 2.6.0 - 2026-12-28

### Features
- **Your own car in the garage and cars scenes**: one of the 456 cars of the catalogue, in a factory paint or any other colour — `model` and `paint` in the garage, `{ car, paint }` items of `vehicles` in the cars scene. The drawings are served by jsDelivr and loaded only when a car is chosen; without a choice nothing changes.

## 2.5.1 - 2026-12-27

### Fixes
- **Cars and garage**: a vehicle without a picture, and the car of the garage, are a new, more detailed green one.
- When a status or a scene changes, the header is updated in place instead of being written again: hover, focus and animations are kept.

## 2.5.0 - 2026-12-24

### Features
- **The same rooms as the ha-* cards**: each room has the wall and the floor its `room_type` has there (striped wallpaper, tiles, bricks, boards, parquet…), by day and by night, instead of the same plain wall for all. The cards take the furniture of these scenes.

### Fixes
- `scene`: `terrace` and `patio` show the terrace (`exterieur`), `balcony` the loggia; they showed the house. The room names of the ha-* cards (`room_type`) all work too, `entry` and `games` included.

## 2.4.2 - 2026-12-22

### Fixes
- `bathroom` and `toilet` scenes: draw the bathtub (shower, foam) and the toilet (paper roll, brush) of ha-room-card's lights card.

## 2.4.1 - 2026-12-22

### Fixes
- Phones: keep the title, the status, the scene and the tabs clear of the strip reserved at the edge of the screen (a camera, a status capsule), as Home Assistant's own toolbar does.
- Phones, `phone_height: tall`: the scenes drawn smaller are no longer cut at the right.

## 2.4.0 - 2026-12-22

### Features
- Draw fewer things on phones: a room keeps two or three pieces of furniture, plus what is going on in it (an open window, a running machine, a TV, a fan or a light that is on), five at most.
- Add `phone_height: tall`, a taller band on phones (118 px instead of 90) with a larger scene under the title and the buttons.

## 2.3.1 - 2026-12-22

### Fixes
- Show the header on the first load even when Home Assistant builds the dashboard after the module has run, or rebuilds it: it no longer takes a change of tab to appear.

## 2.3.0 - 2026-12-22

### Features
- Open the windows of the rooms with their sensors (`window`), and show the real weather (`weather`) and day or night (`sun`) behind the panes.
- Draw a French window in place of the window with `window_type`: `french_window` (two leaves) or `french_window_single` (one leaf), with a railing outside or on the garden (`railing: false`); `window_single` draws a window with a single sash.
- Give the living rooms several windows, each with its own sensor, type, railing, shutter and place (`windows`).
- Choose the order of the kitchen, the dining table and the lounge in `living_dining_room` (`zones`), with an open kitchen (`cooking`, `oven`, `hood` and the dishwasher).
- Add a ceiling light to the lounge of `living_dining_room`, and light each part of the room on its own (`dining_lights`, `lounge_lights`, `kitchen_lights`), with an optional floor lamp beside the sofa (`floor_lamp`).
- Give the `nursery` scene a window with its roller shutter (`shutter`), as the other bedrooms.
- Add an optional fan, air purifier and air conditioner to the rooms (`fan`, `purifier`, `aircon`), animated while they run.
- Draw the Midea PortaSplit with `aircon_model: portasplit`, its hose going out by the window and its outdoor unit behind the panes.
- Add an optional Christmas tree to the living rooms (`christmas_tree`).
- Redraw every light: lamps, screens, neon and LED strips now fade with the distance instead of a flat halo, stronger in the dark theme.

## 2.2.0 - 2026-12-22

### Features
- Show the dishwasher in the `living_dining_room` scene (`dishwasher`), and the washing machine and the dryer in the `bathroom` scene (`washer`, `dryer`), while they are on. They are animated by state as in ha-smart-appliance-card: running, paused, delayed start, finished, action required and error.
- Use the same drawings and states for the washing machine and the dryer of the `laundry` scene and the built-in dishwasher of the `kitchen` scene.
- Redraw the `kitchen` scene with full-height units, so that the oven and the dishwasher keep their real proportions.
- Follow what the TV does (`tv`) in the `living_room`, `living_dining_room` and `game_room` scenes: playing, paused (no longer shown as off), on its home screen or simply on.
- Add an optional TV to the `bedroom` and `teen_room` scenes, drawn when `tv` is given.
- Read `run` as an active state in every scene.
- Draw these appliances open with `dishwasher_door`, `washer_door` and `dryer_door`, even when they are off.

## 2.1.0 - 2026-12-21

### Features
- Give the sun rounded rays, a golden gradient and a soft glow in daytime scenes. The moon and overcast skies keep their previous appearance.

## 2.0.0 - 2026-12-21

### Breaking changes
- The `séjour` and `sejour` aliases now select the combined living and dining room. Use `salon` or `living_room` to keep the previous layout.

### Features
- Add `living_dining_room` with a dining area, pendant light, TV and shutter.
- Add a loggia (`loggia` or `lodgia`) with string lights and a blind that follows the cover position.
- Refresh the day and night illustrations, including system hardware, energy flows and presence markers. On phones, people and zone labels now sit below the toolbar.

## 1.13.0 - 2026-12-19

### Features
- The status pill takes a `tap_action`, as Home Assistant's cards do: `navigate`, `url`, `more-info`, `toggle`, `perform-action` or `none` — e.g. open the view listing the alerts the pill counts. Reachable from the keyboard too (Enter or Space) (#52).

## 1.12.0 - 2026-12-17

### Features
- Weather scene: add `wind_threshold` under `scene_state` (default `30` km/h; accepts a number, entity id or template, converted from m/s, mph or kn when given by an entity) to choose the wind speed at which the windsock and anemometer animate (#49).

## 1.11.0 - 2026-12-16

### Features
- Set `menu_button: false` on a dashboard or a view to hide the sidebar button drawn by the header (#47).

## 1.10.1 - 2026-12-12

### Fixes
- **Compact bar: the view tabs follow the ha-* buttons**: the active pill was tinted; every pill is now an outline on a see-through face (18 % of the text colour), radius 18 px, the same height, and the active one shows by its accent outline, icon and text, never a fill.
- Compact bar: the active view tab is outlined in the accent (1.5 px) with its icon and text in the accent, as the selected tab pill of the ha-* panels' folded bar.

## 1.10.0 - 2026-12-05

### Features
- A `scene_state` key can take a **list** of entities, templates or literals: the scene follows the first one that is active (on, cleaning, returning…), so it moves when any of them does — two robot vacuums on the `equipements` scene, every light of a floor; the counts (`updates`, `tasks`, `overdue`) add up. The `vehicles` and `people` lists are unchanged (#43).

## 1.9.0 - 2026-12-01

### Features
- Two new scenes (#40): `updates` (a screen listing the updates waiting to install, Home Assistant's own first, the count in a badge; a progress bar and a turning refresh arrow while installing, a green tick when all is up to date) and `people` (each person's avatar — their picture, else their initial — floats as a pin over the house when home, over a zone's pin with its name, or grayed on a cloud when away; the house lit and the count beside it when someone is home; two zone pins at most, three avatars per place and a `+N` bubble beyond). People are `person.*` entities or objects whose state can be an entity or a template. French names work too: `mises_a_jour`, `personnes` / `presence`.

## 1.8.1 - 2026-11-30

### Fixes
- The banner shows again when the file is loaded from a bare URL (the Marketplace resource `/local/community/…`, `extra_module_url`, a manual resource) (#34). Since 1.7.4 such a copy handed over to a copy re-imported under a cache key, which left some browsers with no banner at all; it now runs at once, as up to 1.7.3, and only checks with the server in the background whether the file changed: a newer file replaces the browser's cached copy and runs on the next page load.

## 1.8.0 - 2026-11-30

### Features
- Four new scenes for dashboards organised by kind of device (#31): `heating` (heat rising over the radiator, the thermostat showing the temperature with its ring in the heating mode's color — comfort, eco, frost, off —, the boiler's flame), `lighting` (pendant lamps and a floor lamp lit by count or all at once, wall sockets with a plug and a green LED for each one on, a LED strip in its color), `weather` (the sky of a weather entity's condition: sun or moon, clouds, rain, snow, lightning, fog; the windsock and the anemometer in the wind, a thermometer) and `todo` (a sticky note per task to do on a cork board, a green tick when none is left, the first note red when one is overdue). French names work too: `chauffage`, `eclairage` / `lumieres`, `meteo`, `a_faire` / `suivi`.
- The new scenes stay neutral when an entity is `unknown`, `unavailable` or missing: no heat and no red thermostat ring, a plain sky, an empty cork board rather than the "all done" tick. The weather scene converts temperatures in °F / K and wind speeds in m/s / mph / kn.

### Fixes
- Teen room and game room: a missing LED strip or neon sign entity no longer draws a black strip, it stays off.

## 1.7.4 - 2026-11-30

### Fixes
- Browser cache: a copy loaded from a bare URL (`frontend: extra_module_url`, a manual resource) no longer runs an old release kept by the browser (Safari above all) and keeps the up-to-date Marketplace resource from running. It asks the server whether the file changed (a 304 when it did not) and runs it under a URL that carries the file's ETag, so an update shows on the next page load. Once on 1.7.4, no cache to clear after an update.

## 1.7.3 - 2026-11-30

### Fixes
- Tabs: the banner keeps following the tab changes on dashboards with many views. A view already shown once is brought back by Home Assistant without any change the banner sees, and its own view index may be updated only later: after a few tab changes the banner stayed on an earlier view. The current view now comes from the address first, and the banner is drawn once more a little after each navigation.

## 1.7.2 - 2026-11-28

### Fixes
- Subviews: the banner's back button works again (#27). Since Home Assistant made its back arrow a link to `back_path`, a click sent to the hidden arrow was ignored; the button now calls Home Assistant's own back (`back_path`, else the page you came from), or clicks the link inside the arrow.

## 1.7.1 - 2026-11-27

### Fixes
- The banner no longer checks the page every 1.5 s: a theme switch (applied on the page's root element), a dashboard saved, a panel added or a theme edited (Home Assistant's `lovelace_updated`, `panels_updated` and `themes_updated` events, open to every user) and coming back to the tab redraw it when they happen.

## 1.7.0 - 2026-11-27

### Features
- New scenes: `pool` (outdoor: ripples while the pump runs, underwater light, heat pump fan, robot cleaner, cover rolled to its position), `game_room` (neon sign in its color, arcade cabinet, pool table under its lamp, TV and console), `living_room` (floor lamp, sofa, TV, roller shutter), `kitchen` (lights under the cabinets, hob steaming while cooking, oven lit, hood fan, dishwasher programme) and `dining_room` (pendant lamp and candle, roller shutter). French names work too: `piscine`, `salle_de_jeux`, `salon`, `cuisine`, `salle_a_manger`.
- Seven more: `cellar` (wine racks, water heater, humidity drops, leak sensor), `attic` (roof window and its shutter), `guest_room` (a suitcase when a guest stays), `home_cinema` (projector beam, film on the screen, sound waves), `gym` (treadmill belt, standing fan), `workshop` (3D printer at work, table saw) and `veranda` (roof blinds, ceiling fan, hanging lights) — also `cave`, `grenier`, `chambre_d_amis`, `cinema`, `salle_de_sport`, `atelier`.
- Scene names may contain an apostrophe (`chambre d'amis`).

## 1.6.0 - 2026-11-26

### Features
- Subviews get the banner (#22): no tabs, a back button in place of the sidebar button — it clicks Home Assistant's own back arrow, so `back_path` keeps working —, the subview's title and icon, the dashboard's title as subtitle. A subview may have its own `dashboard_header:` block (`enabled: false` turns it off there); `subviews: false` in the dashboard's block keeps the native header on subviews. Subviews used to keep the native header: set `subviews: false` to keep it that way.
- `mode: auto` (#22): compact where Home Assistant lays the page out for a phone, illustrated elsewhere, switched live on rotation and resizing. `compact_below: <px>` sets the window width to switch at instead.

## 1.5.0 - 2026-11-26

### Features
- Thirteen new scenes: the rooms of the house — `bathroom` (bath steaming with the humidity, extractor fan), `toilet` (free / occupied sign), `bedroom` (bedside lamps, roller shutter, sleep), `nursery` (night light, mobile turning with the music), `kids_room`, `teen_room` (PC screen, LED strip in its color), `garage` (sectional door at its position, car inside or away), `hallway` (motion sensor), `office` (screens, desk lamp, "on air" light), `laundry` (washer and dryer drums turning) —, `entrance` (outside: porch light, doorbell, letterbox flag, parcel), `entryway` (inside: lock LED, alarm keypad) and `garden` (sprinkler, robot mower, garden lamps).
- The new scenes have English names, with their French names as aliases (`salle_de_bain`, `chambre_bebe`, `jardin`…). Scene names may be written with spaces, dashes and accents (`Salle de bain`, `chambre-bébé`).
- `entrance` now picks the new outside `entrance` scene (it was an alias of `couloir`); the hallway shows a room door instead of the front door.

## 1.4.1 - 2026-11-24

### Maintenance
- The card source is split into ES modules: `src/` (entry `src/index.js`), cut at its sections, with the translations in one file per language (`i18n/<lang>.js`). `scripts/bundle.mjs` concatenates them back, in their original order, into the same single file and per-language files as before; the tests evaluate that bundle.

## 1.4.0 - 2026-11-22

### Features
- App panels: add-on pages opened from the sidebar (ingress, e.g. Terminal & SSH at `/core_ssh`) get a banner too, set by URL path under `dashboard_header.panels:` of any dashboard. The banner takes the place of the panel's small header, sidebar button included, and the app's frame keeps the rest of the height; kiosk mode is left untouched. Load the file with `frontend: extra_module_url` too for app pages opened first.
- Energy panel: the built-in `/energy` panel gets the full banner (its tabs, buttons and folding), set under `panels: energy:` with a block per tab under `views:`.
- Energy scene layouts for its tabs (`scene_state.layout`): `overview` (grid line, gas meter and water tap with today's use), `electricity` (Linky in the Tempo color, solar panels, battery) and `now` (power running from the grid and the panels to the house, back to the grid when exporting).
- Loaded twice (dashboard resource and `extra_module_url`), only the first copy runs.

## 1.3.4 - 2026-11-21

### Fixes
- Phones: the sun of the Home, Energy and Family scenes no longer sits under the title and the icon (or half out of the band). On narrow screens it is anchored to the right, just left of the house, whatever the phone's width.

## 1.3.3 - 2026-11-21

### Fixes
- The room kept for Home Assistant's buttons at the right of the band is measured again whenever their row changes width: some of them come after the page is drawn, and the status pill could run under them (the + and search buttons).

## 1.3.2 - 2026-11-20

### Fixes
- Safari: the dashboard no longer stays laid out a sidebar's width wider than the window now and then after loading (the right column and the toolbar's buttons, the edit pencil among them, out of sight until a trip through the edit mode). The banner is no longer redrawn by the first message of its states subscription, which only repeats what it has just drawn, and a little after it comes in the page is laid out again with the sidebar in place.

## 1.3.1 - 2026-11-20

### Fixes
- A CSS color given to `accent`, `status.color` (a template or an entity state too) or `scene_state.bin` stays a single value: one carrying `;`, braces, `url()` or quotes is ignored and the scene's color is used.

### Performance
- The banner follows only the entities its configuration reads (`subscribe_entities`), instead of every state change of the home.

## 1.3.0 - 2026-11-20

### Features
- Cars scene layouts: `driveway` (the cars in front of the house and its garage, a car away leaves a dashed spot) and `station` (price totem, canopy, the car with a low tank at the pump); vehicles accept `{ picture, home, low }`, prices `{ label: entity / template / value }`.

### Fixes
- The sidebar button is back on phones: the banner draws it in front of the title whenever Home Assistant's would show (notification dot included) and opens the sidebar the same way.

## 1.2.0 - 2026-11-19

### Features
- Cars scene: the roadside of ha-vehicle-card (sky gradient, sun or moon, drifting clouds, hills, street lamp lit at night, bush, 10 px road) and each car drawn as its own picture — `scene_state.vehicles` takes picture entities (`image.*`, ha-renault-picture, a device tracker with a picture) or URLs, up to three; plain cars as in ha-vehicle-card otherwise.

## 1.1.0 - 2026-11-19

### Features
- The icon badge is back in front of the dashboard title (per-scene MDI icon, `icon` option to choose another).

## 1.0.1 - 2026-11-19

### Fixes
- No icon badge in front of the dashboard title any more: the title starts the header (the `icon` option is removed).

## 1.0.0 - 2026-11-19

### Features
- Illustrated dashboard headers in the style of the ha-* cards, set per dashboard with a top-level `dashboard_header:` block: a 90 px scene with the dashboard's title, a live subtitle, a status pill and text tabs.
- Eight scenes: house, devices, cars, energy, system, security, family and outdoor, each following the home through `scene_state` (lit windows, robot vacuum, Tempo color, rack LEDs, alarm and lock, school flag and bin, rain and terrace lamp).
- Compact mode (one bar, pill tabs), and an illustrated header that folds to the compact bar when scrolling.
- Title, subtitle, status text and color, and scene states from entities or templates, followed live.
- Day and night scenes from the Home Assistant theme, or forced with `illustration_theme`.
- Home Assistant's own toolbar kept and restyled (sidebar button, search, Assist, dashboard menu); native header in edit mode, on subviews, on views with `enabled: false` and on dashboards without the block.
- Per-view overrides, phone layout (scene under the buttons, status dot, scrolling tabs), 22 languages.
