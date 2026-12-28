// The README screenshots (PNG) and animations (GIF) rendered by scripts/screenshots.mjs.
// Every capture has a twin in the other theme ("-dark" for a light capture, "-light" for a dark one) that shows
// exactly the same state: only the theme differs (checked by test/screenshots.test.mjs).
// Mock data only: neutral titles, no real names.

const VIEWS = {
  maison: ["Home", "Information", "Living room", "Bedroom", "Kids", "Bathroom", "Entrance", "Terrace"],
  equipements: ["Vacuum", "Thermostats", "NAS", "Internet"],
  voitures: ["Fuel", "SUV", "Compact"],
  energie: ["Today", "Tempo", "Meter", "Water", "History"],
  systeme: ["System", "Network", "Containers", "Proxmox", "Backups"],
  securite: ["Alarm", "Cameras", "Detectors", "Access"],
  famille: ["Today", "Calendar", "School", "Parcels", "Transport"],
  exterieur: ["Terrace", "Garden", "Weather"],
  bathroom: ["Bathroom", "Heating", "Humidity"],
  toilet: ["Toilet", "Ventilation"],
  bedroom: ["Bedroom", "Shutters", "Climate"],
  nursery: ["Nursery", "Monitor", "Climate"],
  kids_room: ["Kids", "Lights", "Shutters"],
  teen_room: ["Teen", "PC", "Lights"],
  garage: ["Garage", "Car", "Tools"],
  hallway: ["Hallway", "Entrance", "Lights"],
  office: ["Office", "PC", "Climate"],
  laundry: ["Laundry", "Washer", "Dryer"],
  entrance: ["Entrance", "Doorbell", "Mail"],
  garden: ["Garden", "Watering", "Mower"],
  entryway: ["Entrance", "Alarm", "Lock"],
  pool: ["Pool", "Filtration", "Heating"],
  game_room: ["Game room", "Arcade", "Lights"],
  living_dining_room: ["Living & dining", "TV", "Lights", "Shutters"],
  living_room: ["Living room", "TV", "Shutters"],
  kitchen: ["Kitchen", "Oven", "Dishwasher"],
  dining_room: ["Dining room", "Lights", "Shutters"],
  cellar: ["Cellar", "Water heater", "Leaks"],
  attic: ["Attic", "Skylight", "Climate"],
  guest_room: ["Guest room", "Shutters", "Climate"],
  home_cinema: ["Cinema", "Projector", "Sound"],
  gym: ["Gym", "Treadmill", "Climate"],
  workshop: ["Workshop", "3D printer", "Tools"],
  loggia: ["Loggia", "Lights", "Blinds"],
  veranda: ["Veranda", "Blinds", "Climate"],
  heating: ["Heating", "Thermostats", "Boiler"],
  lighting: ["Lighting", "Lights", "Plugs"],
  weather: ["Weather", "Forecast", "Rain"],
  todo: ["To do", "Shopping", "Chores"],
  updates: ["Updates", "Add-ons", "Integrations"],
  people: ["People", "Map", "History"],
};

// One dashboard per scene: its title, views, and the header block of its YAML.
export const DASHBOARDS = {
  maison: { title: "Home", header: { scene: "maison", subtitle: "Thursday 19 November · 8 °C · 3 at home", status: { text: "All good", color: "green" }, scene_state: { lights: "on" } } },
  equipements: { title: "Devices", header: { scene: "equipements", subtitle: "Vacuum docked · dishwasher ends in 42 min", status: { text: "1 running", color: "amber" }, scene_state: { vacuum: "docked", appliance: "on" } } },
  voitures: {
    title: "Cars",
    header: {
      scene: "voitures",
      subtitle: "SUV 640 km · compact 410 km · diesel 1.62 €",
      status: { text: "Locked", color: "green" },
      // The car pictures of ha-vehicle-card's screenshots, served by scripts/screenshots.mjs.
      scene_state: { vehicles: ["https://pictures.test/espace.webp", "https://pictures.test/captur.webp"] },
    },
  },
  energie: { title: "Energy", header: { scene: "energie", subtitle: "Blue day · 1.24 kW · 8.4 kWh today", status: { text: "Blue day", color: "blue" }, scene_state: { tempo: "Bleu", power: "off" } } },
  systeme: { title: "System", header: { scene: "systeme", subtitle: "3 VMs · 14 containers · ↓ 1.8 Gbit/s", status: { text: "All up", color: "green" }, scene_state: { alert: "ok" } } },
  securite: { title: "Security", header: { scene: "securite", subtitle: "Disarmed · front door locked · 3 cameras private", status: { text: "Protected", color: "green" }, scene_state: { alarm: "disarmed", lock: "locked", camera_privacy: "on" } } },
  famille: { title: "Family", header: { scene: "famille", subtitle: "School tomorrow · yellow bin tomorrow morning", status: { text: "School tomorrow", color: "green" }, scene_state: { school: "on", bin: "yellow" } } },
  exterieur: { title: "Outdoor", header: { scene: "exterieur", subtitle: "8 °C · rain around 2 pm", status: { text: "Rain at 2 pm", color: "cyan" }, scene_state: { rain: "off", lamp: "off" } } },
  bathroom: { title: "Bathroom", header: { scene: "bathroom", subtitle: "22 °C · 58 % humidity", status: { text: "Dry", color: "green" }, scene_state: { light: "on", humidity: "58", fan: "off" } } },
  toilet: { title: "Toilet", header: { scene: "toilet", subtitle: "Free · fan off", status: { text: "Free", color: "green" }, scene_state: { light: "off", occupied: "off", fan: "off" } } },
  bedroom: { title: "Bedroom", header: { scene: "bedroom", subtitle: "19 °C · shutter 40 %", status: { text: "Comfort", color: "green" }, scene_state: { lights: "on", shutter: "40", sleep: "off" } } },
  nursery: { title: "Nursery", header: { scene: "nursery", subtitle: "20 °C · asleep for 1 h 12", status: { text: "Asleep", color: "violet" }, scene_state: { night_light: "on", sleep: "on", music: "off" } } },
  kids_room: { title: "Kids", header: { scene: "kids_room", subtitle: "20 °C · lights on", status: { text: "Awake", color: "amber" }, scene_state: { lights: "on", sleep: "off", shutter: "100" } } },
  teen_room: { title: "Teen", header: { scene: "teen_room", subtitle: "PC on · LED strip violet", status: { text: "Gaming", color: "violet" }, scene_state: { lights: "off", pc: "on", led: "violet" } } },
  garage: { title: "Garage", header: { scene: "garage", subtitle: "Door closed · car inside", status: { text: "Closed", color: "green" }, scene_state: { door: "closed", car: "on", light: "off" } } },
  hallway: { title: "Hallway", header: { scene: "hallway", subtitle: "Bedroom door closed · no motion", status: { text: "Calm", color: "green" }, scene_state: { lights: "on", motion: "off", door: "off" } } },
  office: { title: "Office", header: { scene: "office", subtitle: "21 °C · PC on", status: { text: "Working", color: "blue" }, scene_state: { pc: "on", lamp: "on", busy: "off" } } },
  laundry: { title: "Laundry", header: { scene: "laundry", subtitle: "Washer idle · dryer idle", status: { text: "Idle", color: "gray" }, scene_state: { washer: "off", dryer: "off" } } },
  entrance: { title: "Entrance", header: { scene: "entrance", subtitle: "Door locked · 1 letter", status: { text: "Mail", color: "blue" }, scene_state: { light: "off", door: "off", doorbell: "off", mailbox: "on", parcel: "off" } } },
  entryway: { title: "Entryway", header: { scene: "entryway", subtitle: "Front door locked · alarm armed away", status: { text: "Armed", color: "green" }, scene_state: { lights: "on", lock: "locked", alarm: "armed_away", door: "off" } } },
  garden: { title: "Garden", header: { scene: "garden", subtitle: "Soil 34 % · mower docked", status: { text: "All good", color: "green" }, scene_state: { watering: "off", mower: "docked", lights: "off" } } },
  pool: { title: "Pool", header: { scene: "pool", subtitle: "Water 26 °C · pH 7.2", status: { text: "Ready", color: "green" }, scene_state: { pump: "off", light: "off", heater: "off", cleaner: "off", cover: "open" } } },
  game_room: { title: "Game room", header: { scene: "game_room", subtitle: "Arcade off · TV off", status: { text: "Idle", color: "gray" }, scene_state: { lights: "on", tv: "off", arcade: "off", neon: "violet" } } },
  living_dining_room: { title: "Living & dining", header: { scene: "living_dining_room", subtitle: "21 °C · lights on", status: { text: "Comfort", color: "green" }, scene_state: { lights: "on", tv: "on", shutter: "25" } } },
  living_room: { title: "Living room", header: { scene: "living_room", subtitle: "21 °C · shutter 60 %", status: { text: "Comfort", color: "green" }, scene_state: { lights: "on", tv: "off", shutter: "60" } } },
  kitchen: { title: "Kitchen", header: { scene: "kitchen", subtitle: "Oven off · dishwasher idle", status: { text: "Idle", color: "gray" }, scene_state: { lights: "on", cooking: "off", oven: "off", hood: "off", dishwasher: "off" } } },
  dining_room: { title: "Dining room", header: { scene: "dining_room", subtitle: "20 °C · shutter open", status: { text: "Comfort", color: "green" }, scene_state: { lights: "on", shutter: "100" } } },
  cellar: { title: "Cellar", header: { scene: "cellar", subtitle: "13 °C · 68 % humidity", status: { text: "Dry", color: "green" }, scene_state: { lights: "off", humidity: "68", water_heater: "off", leak: "off" } } },
  attic: { title: "Attic", header: { scene: "attic", subtitle: "24 °C · skylight open", status: { text: "Open", color: "blue" }, scene_state: { lights: "off", skylight: "open" } } },
  guest_room: { title: "Guest room", header: { scene: "guest_room", subtitle: "18 °C · no guest", status: { text: "Free", color: "gray" }, scene_state: { lights: "off", shutter: "100", occupied: "off", sleep: "off" } } },
  home_cinema: { title: "Cinema", header: { scene: "home_cinema", subtitle: "Projector off · amplifier off", status: { text: "Off", color: "gray" }, scene_state: { projector: "off", lights: "on", sound: "off" } } },
  gym: { title: "Gym", header: { scene: "gym", subtitle: "19 °C · treadmill off", status: { text: "Idle", color: "gray" }, scene_state: { treadmill: "off", fan: "off", lights: "on" } } },
  workshop: { title: "Workshop", header: { scene: "workshop", subtitle: "3D printer idle · saw off", status: { text: "Idle", color: "gray" }, scene_state: { lights: "on", printer: "off", saw: "off" } } },
  loggia: { title: "Loggia", header: { scene: "loggia", subtitle: "String lights on · blinds 90% open", scene_state: { lights: "on", blinds: "90" } } },
  veranda: { title: "Veranda", header: { scene: "veranda", subtitle: "23 °C · blinds open", status: { text: "Comfort", color: "green" }, scene_state: { blinds: "open", lights: "off", fan: "off" } } },
  heating: { title: "Heating", header: { scene: "heating", subtitle: "20.5 °C · eco until 6 pm", status: { text: "Eco", color: "blue" }, scene_state: { heating: "off", temperature: "20.5", mode: "eco", boiler: "off" } } },
  lighting: { title: "Lighting", header: { scene: "lighting", subtitle: "2 lights on · 1 plug on", status: { text: "3 on", color: "amber" }, scene_state: { lights: "2", plugs: "1", led: "amber" } } },
  weather: { title: "Weather", header: { scene: "weather", subtitle: "12 °C · partly cloudy · wind 8 km/h", status: { text: "No rain", color: "green" }, scene_state: { condition: "partlycloudy", temperature: "12", wind: "8" } } },
  todo: { title: "To do", header: { scene: "todo", subtitle: "3 tasks · next: water the plants", status: { text: "3 to do", color: "violet" }, scene_state: { tasks: "3", overdue: "off" } } },
  updates: { title: "Updates", header: { scene: "updates", subtitle: "3 updates · Home Assistant Core 2026.12", status: { text: "3 updates", color: "amber" }, scene_state: { updates: "3", installing: "off" } } },
  people: {
    title: "People",
    header: {
      scene: "people",
      subtitle: "2 at home · 1 at work · 1 away",
      status: { text: "2 home", color: "green" },
      scene_state: { people: [{ name: "Alex", state: "home" }, { name: "Sam", state: "Work" }, { name: "Lou", state: "home" }, { name: "Max", state: "not_home" }] },
    },
  },
};
export const viewsOf = (scene) => VIEWS[scene].map((title, i) => ({ title, path: `v${i}` }));

// The house dashboard with a subview of the living room's lights.
const SUBVIEW = [
  { title: "Home", path: "v0" },
  { title: "Living room", path: "v1" },
  { title: "Bedroom", path: "v2" },
  { title: "Living room lights", path: "living-room-lights", subview: true, icon: "mdi:sofa", back_path: "/dashboard/v1" },
];

const shot = (file, theme, scene, extra = {}) => ({ file, theme, scene, width: 1280, narrow: false, scroll: 0, header: {}, ...extra });
const twins = (file, scene, extra) => [shot(file, "light", scene, extra), shot(`${file}-dark`, "dark", scene, extra)];

export const shots = [
  // The illustrated header of each scene, desktop (scene-<name>): scene-maison, scene-equipements, scene-voitures,
  // scene-energie, scene-systeme, scene-securite, scene-famille, scene-exterieur, scene-bathroom, scene-toilet,
  // scene-bedroom, scene-nursery, scene-kids_room, scene-teen_room, scene-garage, scene-hallway,
  // scene-office, scene-laundry, scene-entrance, scene-entryway, scene-garden, scene-pool, scene-game_room,
  // scene-living_dining_room, scene-living_room, scene-kitchen, scene-dining_room, scene-cellar, scene-attic, scene-guest_room,
  // scene-home_cinema, scene-gym, scene-workshop, scene-loggia, scene-veranda, scene-heating, scene-lighting, scene-weather,
  // scene-todo, scene-updates, scene-people.
  ...Object.keys(DASHBOARDS).flatMap((scene) => twins(`scene-${scene}`, scene)),
  // The TV paused, and on its home screen.
  ...twins("tv-paused", "living_dining_room", { header: { status: { text: "Paused", color: "amber" }, scene_state: { tv: "paused" } } }),
  ...twins("tv-idle", "living_dining_room", { header: { status: { text: "Home screen", color: "gray" }, scene_state: { tv: "idle" } } }),
  // The optional TV of the bedrooms.
  ...twins("french-window", "bedroom", { header: { scene_state: { window_type: "french_window", weather: "sunny", shutter: "100" } } }),
  ...twins("french-window-single", "kids_room", { header: { scene_state: { window: "open", window_type: "french_window_single", weather: "sunny", shutter: "100" } } }),
  ...twins("living-windows", "living_dining_room", { header: { status: { text: "Window open", color: "amber" }, scene_state: { shutter: "100", weather: "partlycloudy", windows: [{ entity: "off", type: "french_window" }, { entity: "open", type: "french_window", railing: false }, { entity: "off" }] } } }),
  ...twins("living-zones", "living_dining_room", { header: { scene_state: { shutter: "100", weather: "sunny", floor_lamp: "on", zones: ["kitchen", "dining", "lounge"], windows: [{ entity: "off", type: "french_window", zone: "kitchen" }, { entity: "off", type: "french_window", zone: "lounge" }, { entity: "off" }] } } }),
  ...twins("living-zones-reversed", "living_dining_room", { header: { scene_state: { shutter: "100", weather: "sunny", zones: ["lounge", "dining", "kitchen"], windows: [{ entity: "off", type: "french_window" }] } } }),
  ...twins("french-window-garden", "bedroom", { header: { scene_state: { window_type: "french_window", railing: false, weather: "partlycloudy", shutter: "100" } } }),
  ...twins("bedroom-tv", "bedroom", { header: { status: { text: "TV on", color: "blue" }, scene_state: { tv: "playing" } } }),
  ...twins("teen-tv", "teen_room", { header: { status: { text: "TV on", color: "blue" }, scene_state: { tv: "idle", pc: "off" } } }),
  // Appliances with their door open.
  ...twins("dishwasher-open", "living_dining_room", { header: { status: { text: "Dishes to put away", color: "green" }, scene_state: { dishwasher: "finished", dishwasher_door: "open" } } }),
  ...twins("bathroom-washer-open", "bathroom", { header: { status: { text: "Door open", color: "gray" }, scene_state: { washer: "off", washer_door: "open" } } }),
  ...twins("laundry-open", "laundry", { header: { status: { text: "2 doors open", color: "gray" }, scene_state: { washer: "finished", washer_door: "open", dryer: "off", dryer_door: "open" } } }),
  ...twins("kitchen-dishwasher-open", "kitchen", { header: { status: { text: "Dishes to put away", color: "green" }, scene_state: { dishwasher: "finished", dishwasher_door: "open" } } }),
  // Compact mode, desktop and phone; folded on scroll; the illustrated header on a phone.
  // The cars scene's other layouts: the driveway (the compact is away, its spot left empty) and the station.
  ...twins("cars-driveway", "voitures", {
    header: {
      status: { text: "1 away", color: "blue" },
      scene_state: {
        layout: "driveway",
        vehicles: [{ picture: "https://pictures.test/espace.webp", home: "home" }, { picture: "https://pictures.test/captur.webp", home: "not_home" }],
      },
    },
  }),
  ...twins("cars-station", "voitures", {
    header: {
      status: { text: "Refuel", color: "red" },
      scene_state: {
        layout: "station",
        prices: { Diesel: "1.629", "SP95-E10": "1.739" },
        vehicles: ["https://pictures.test/espace.webp", { picture: "https://pictures.test/captur.webp", low: true }],
      },
    },
  }),
  // Cars of the catalogue, on the road and in the garage.
  ...twins("cars-catalogue", "voitures", {
    header: { scene_state: { vehicles: [{ model: "renault-espace" }, { model: "renault-captur", paint: "#335688" }] } },
  }),
  ...twins("garage-catalogue", "garage", { header: { scene_state: { door: "closed", car: "on", light: "off", model: "renault-espace" } } }),
  // The Energy panel's layouts (scene_state.layout), one per tab.
  ...twins("energy-overview", "energie", {
    header: { status: { text: "All normal", color: "green" }, scene_state: { layout: "overview", electricity: "8.43", gas: "1.22", water: "214" } },
  }),
  ...twins("energy-electricity", "energie", {
    header: { status: { text: "Blue day", color: "blue" }, scene_state: { layout: "electricity", tempo: "Blue", period: "HC", solar: "0.8", battery: "82" } },
  }),
  // Updates: everything up to date (the tick). People: two zones, the second gathering a third one, and a "+N" bubble.
  ...twins("updates-done", "updates", { header: { subtitle: "Everything is up to date", status: { text: "Up to date", color: "green" }, scene_state: { updates: "0" } } }),
  ...twins("people-zones", "people", {
    header: {
      subtitle: "Nobody home · 5 out · 1 away",
      status: { text: "Away", color: "gray" },
      scene_state: {
        people: [
          { name: "Alex", state: "Work" },
          { name: "Sam", state: "School" },
          { name: "Lou", state: "School" },
          { name: "Max", state: "School" },
          { name: "Eli", state: "Gym" },
          { name: "Noa", state: "not_home" },
        ],
      },
    },
  }),
  ...twins("compact", "maison", { header: { mode: "compact" } }),
  ...twins("compact-phone", "maison", { width: 390, narrow: true, header: { mode: "compact" } }),
  ...twins("collapsed", "maison", { scroll: 200 }),
  ...twins("phone", "maison", { width: 390, narrow: true }),
  ...twins("phone-room", "living_dining_room", { width: 390, narrow: true, header: { scene_state: { tv: "off", lights: "off", shutter: "100", weather: "sunny" } } }),
  ...twins("phone-room-busy", "living_dining_room", { width: 390, narrow: true, header: { status: { text: "Window open", color: "amber" }, scene_state: { tv: "playing", lights: "on", shutter: "100", weather: "sunny", dishwasher: "run", window: "open", window_type: "french_window" } } }),
  ...twins("phone-tall", "living_dining_room", { width: 390, narrow: true, header: { phone_height: "tall", scene_state: { tv: "off", lights: "off", shutter: "100", weather: "sunny" } } }),
  ...twins("phone-tall-busy", "living_dining_room", { width: 390, narrow: true, header: { phone_height: "tall", status: { text: "Window open", color: "amber" }, scene_state: { tv: "playing", lights: "on", shutter: "100", weather: "sunny", dishwasher: "run", window: "open", window_type: "french_window" } } }),
  // A subview (back button, the subview's title and icon, the dashboard's title as subtitle, no tabs): illustrated on
  // a desktop, and with `mode: auto` on a phone (compact).
  ...twins("subview", "maison", { views: SUBVIEW, view: 3 }),
  ...twins("subview-phone", "maison", { views: SUBVIEW, view: 3, width: 390, narrow: true, header: { mode: "auto" } }),
];

// One looping GIF per distinct animation:
//   vacuum-cleaning   — the robot leaves its dock and sweeps, a programme runs on the dishwasher
//   alarm-triggered   — the alarm shield and an open lock flash
//   system-warning    — one LED of the server rack blinks
//   energy-power      — the meter's bolt pulses on a red Tempo day
//   tv-playing        — the picture moves and a progress bar runs on the TV
//   dishwasher-*, bathroom-laundry* — an appliance in each of its states
//   rain              — rain falls from the cloud, the terrace lamp is lit
//   energy-now        — power runs from the grid and the solar panels to the house (Energy panel, `now` layout)
//   window-rain, bedroom-snow, living-storm — the weather behind the windows
//   air-*, portasplit-cooling, christmas-tree — the optional air appliances and tree
export const gifs = [
  ...twins("vacuum-cleaning", "equipements", { header: { scene_state: { vacuum: "cleaning", appliance: "on" } } }),
  ...twins("alarm-triggered", "securite", { header: { status: { text: "Alarm!", color: "red" }, scene_state: { alarm: "triggered", lock: "open" } } }),
  ...twins("system-warning", "systeme", { header: { status: { text: "2 updates", color: "amber" }, scene_state: { alert: "warning" } } }),
  ...twins("energy-power", "energie", { header: { status: { text: "Red day", color: "red" }, scene_state: { tempo: "Rouge", power: "on" } } }),
  ...twins("rain", "exterieur", { header: { scene_state: { rain: "on", lamp: "on" } } }),
  ...twins("bathroom-steam", "bathroom", { header: { status: { text: "Humid", color: "cyan" }, scene_state: { light: "on", humidity: "82", fan: "on" } } }),
  ...twins("window-rain", "living_dining_room", { header: { status: { text: "Window open", color: "amber" }, scene_state: { window: "open", weather: "rainy", tv: "off" } } }),
  ...twins("french-window-open", "bedroom", { header: { status: { text: "Window open", color: "amber" }, scene_state: { window: "open", window_type: "french_window", weather: "rainy", shutter: "100" } } }),
  ...twins("bedroom-snow", "bedroom", { header: { status: { text: "Snow", color: "blue" }, scene_state: { weather: "snowy", sun: "above_horizon", shutter: "100" } } }),
  ...twins("living-storm", "living_room", { header: { status: { text: "Storm", color: "violet" }, scene_state: { weather: "lightning-rainy", shutter: "100" } } }),
  ...twins("air-cooling", "living_dining_room", { header: { status: { text: "Cooling", color: "blue" }, scene_state: { fan: "on", purifier: "on", aircon: "cool", tv: "off" } } }),
  ...twins("portasplit-cooling", "living_dining_room", { header: { status: { text: "Cooling", color: "blue" }, scene_state: { aircon: "cool", aircon_model: "portasplit", weather: "sunny", shutter: "100" } } }),
  ...twins("air-heating", "bedroom", { header: { status: { text: "Heating", color: "red" }, scene_state: { aircon: "heat" } } }),
  ...twins("christmas-tree", "living_room", { header: { status: { text: "Merry Christmas", color: "green" }, scene_state: { christmas_tree: "on", weather: "snowy", shutter: "100" } } }),
  ...twins("tv-playing", "living_dining_room", { header: { status: { text: "Playing", color: "blue" }, scene_state: { tv: "playing" } } }),
  ...twins("dishwasher-running", "living_dining_room", { header: { status: { text: "Washing", color: "blue" }, scene_state: { dishwasher: "run" } } }),
  ...twins("dishwasher-paused", "living_dining_room", { header: { status: { text: "Paused", color: "amber" }, scene_state: { dishwasher: "pause" } } }),
  ...twins("dishwasher-finished", "living_dining_room", { header: { status: { text: "Done", color: "green" }, scene_state: { dishwasher: "finished" } } }),
  ...twins("dishwasher-error", "living_dining_room", { header: { status: { text: "Error", color: "red" }, scene_state: { dishwasher: "error" } } }),
  ...twins("bathroom-laundry", "bathroom", { header: { status: { text: "2 running", color: "cyan" }, scene_state: { washer: "run", dryer: "run" } } }),
  ...twins("bathroom-laundry-delayed", "bathroom", { header: { status: { text: "Delayed", color: "violet" }, scene_state: { washer: "delayedstart" } } }),
  ...twins("toilet-occupied", "toilet", { header: { status: { text: "Occupied", color: "red" }, scene_state: { light: "on", occupied: "on", fan: "on" } } }),
  ...twins("bedroom-sleep", "bedroom", { header: { status: { text: "Night", color: "violet" }, scene_state: { lights: "off", shutter: "0", sleep: "on" } } }),
  ...twins("nursery-music", "nursery", { header: { status: { text: "Lullaby", color: "violet" }, scene_state: { night_light: "on", sleep: "on", music: "on" } } }),
  ...twins("kids-sleep", "kids_room", { header: { status: { text: "Asleep", color: "violet" }, scene_state: { lights: "off", sleep: "on", shutter: "0" } } }),
  ...twins("garage-opening", "garage", { header: { status: { text: "Opening", color: "amber" }, scene_state: { door: "opening", car: "on", light: "on" } } }),
  ...twins("hallway-motion", "hallway", { header: { status: { text: "Motion", color: "red" }, scene_state: { lights: "on", motion: "on", door: "on" } } }),
  ...twins("office-busy", "office", { header: { status: { text: "In a call", color: "red" }, scene_state: { pc: "on", lamp: "on", busy: "on" } } }),
  ...twins("laundry-running", "laundry", { header: { status: { text: "2 running", color: "cyan" }, scene_state: { washer: "on", dryer: "on" } } }),
  ...twins("entrance-doorbell", "entrance", { header: { status: { text: "Someone's at the door", color: "amber" }, scene_state: { light: "on", door: "off", doorbell: "on", mailbox: "off", parcel: "on" } } }),
  ...twins("entryway-unlocked", "entryway", { header: { status: { text: "Door open", color: "amber" }, scene_state: { lights: "on", lock: "unlocked", alarm: "pending", door: "on" } } }),
  ...twins("garden-watering", "garden", { header: { status: { text: "Watering", color: "cyan" }, scene_state: { watering: "on", mower: "mowing", lights: "on" } } }),
  ...twins("pool-running", "pool", { header: { status: { text: "Filtering", color: "cyan" }, scene_state: { pump: "on", light: "on", heater: "on", cleaner: "on", cover: "open" } } }),
  ...twins("game-room-playing", "game_room", { header: { status: { text: "Playing", color: "violet" }, scene_state: { lights: "on", tv: "on", arcade: "on", neon: "cyan" } } }),
  ...twins("living-room-tv", "living_room", { header: { status: { text: "Watching TV", color: "violet" }, scene_state: { lights: "off", tv: "on", shutter: "0" } } }),
  ...twins("kitchen-cooking", "kitchen", { header: { status: { text: "Cooking", color: "red" }, scene_state: { lights: "on", cooking: "on", oven: "on", hood: "on", dishwasher: "on" } } }),
  ...twins("cellar-leak", "cellar", { header: { status: { text: "Leak!", color: "red" }, scene_state: { lights: "on", humidity: "82", water_heater: "on", leak: "on" } } }),
  ...twins("guest-room-staying", "guest_room", { header: { status: { text: "Guest asleep", color: "violet" }, scene_state: { lights: "off", shutter: "0", occupied: "on", sleep: "on" } } }),
  ...twins("home-cinema-playing", "home_cinema", { header: { status: { text: "Playing", color: "violet" }, scene_state: { projector: "on", lights: "off", sound: "on" } } }),
  ...twins("gym-running", "gym", { header: { status: { text: "Workout", color: "green" }, scene_state: { treadmill: "on", fan: "on", lights: "on" } } }),
  ...twins("workshop-busy", "workshop", { header: { status: { text: "Printing", color: "amber" }, scene_state: { lights: "on", printer: "printing", saw: "on" } } }),
  ...twins("veranda-fan", "veranda", { header: { status: { text: "Blinds closed", color: "amber" }, scene_state: { blinds: "closed", lights: "on", fan: "on" } } }),
  ...twins("heating-on", "heating", { header: { status: { text: "Heating", color: "red" }, scene_state: { heating: "heating", temperature: "19", mode: "comfort", boiler: "on" } } }),
  ...twins("weather-storm", "weather", { header: { status: { text: "Storm", color: "red" }, scene_state: { condition: "lightning-rainy", temperature: "16", wind: "45" } } }),
  ...twins("weather-snow", "weather", { header: { status: { text: "Snow", color: "blue" }, scene_state: { condition: "snowy", temperature: "-2", wind: "5" } } }),
  ...twins("updates-installing", "updates", { header: { subtitle: "Installing Core 2026.12 · 2 waiting", status: { text: "Installing", color: "blue" }, scene_state: { updates: "3", installing: "on" } } }),
  ...twins("todo-overdue", "todo", { header: { status: { text: "1 overdue", color: "red" }, scene_state: { tasks: "5", overdue: "on" } } }),
  ...twins("energy-now", "energie", { header: { status: { text: "1.24 kW", color: "amber" }, scene_state: { layout: "now", grid: "0.44", solar: "0.8" } } }),
];
