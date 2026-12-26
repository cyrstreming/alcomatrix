(function () {
  /* Общие часы: точка отсчёта лежит в D1, клиент только показывает её.
     Одна игровая минута = 10 реальных секунд, пока сервер не скажет иначе. */
  var TIME_URL = "https://alcomatrix.schedulebsmc.workers.dev/time";
  var PLAYER_URL = "https://alcomatrix.schedulebsmc.workers.dev/player";
  var HOME_PLACE = "Центральный район";
  var TEST_PLACE_KEY = "alcomatrix-tester-location";
  var TEST_STATE_KEY = "alcomatrix-tester-state";
  var MAP_W = 756;
  var MAP_H = 1344;
  var MAP_WIDE_W = 1344;
  var MAP_WIDE_H = 756;
  var MINUTE_MS = 10 * 1000;
  var MOVE_COST = 3;
  var REGEN_MINUTES = 6;
  var FACTORY_REGEN_MINUTES = 90;
  var FACTORY_ENERGY = 5;
  var FACTORY_ENERGY_MINUTES = 12;
  var FACTORY_DRUNK_BLOCK = 3;
  var ENERGY_BLOCK_TENTHS = 250;
  var HP_REGEN_BLOCK_TENTHS = 750;
  var RESPAWN_WITHDRAWAL = 25;
  var HP_REGEN_MINUTES = 10;
  var HP_DRAIN_ONLINE_MINUTES = 1;
  var HP_DRAIN_OFFLINE_MINUTES = 30;
  var WITHDRAWAL_HOURS = 54;
  var CRAVING_REAL_HOURS = 36;
  var CRAVING_DRAIN_MINUTES = 12;
  var CRAVING_RESET_TENTHS = 750;
  var DEATH_FEE = 10;
  var DEATH_FEE_BALANCE = 100;
  var HEAL_PRICE = 5;
  var ONLINE_GRACE_MS = 90 * 1000;
  var PRESENCE_MS = 60 * 1000;
  var ALCO_SPOT = "Алкогольный магазин";
  var FOOD_SPOT = "Продуктовый магазин";
  var MOOD_DRIFT_MINUTES = 6;
  var FACTORY_MOOD = 20;
  var PURE_WITHDRAWAL_ML = 200;
  var HP_DRAIN_CAP_MS = 1000;
  var DRINK_HOUR_ML = 4000;
  var SMOKE_HOUR_LIMIT = 2;
  var DRUNK_DECAY_MINUTES = 3;
  var SHOPS = {
    "Южный район": { alco: "Декантер", food: "На берегу" },
    "Старый город": { alco: "Закуток", food: "У Дома" },
    "Западные кварталы": { food: "Квартал" },
    "Центральный район": { alco: "Штопор", food: "Матрица" }
  };
  var RARITY_META = {
    "легендарный": { label: "Легендарный предмет", color: "#ffe14a", rank: 0 },
    "великолепный": { label: "Великолепный предмет", color: "#ff4d5c", rank: 1 },
    "очень хороший": { label: "Очень хороший предмет", color: "#ff7ad9", rank: 2 },
    "хороший": { label: "Хороший предмет", color: "#b388ff", rank: 3 },
    "средний": { label: "Средний предмет", color: "#3ddc84", rank: 4 },
    "обычный": { label: "Обычный предмет", color: "#f4f7fb", rank: 5 }
  };
  var ITEMS = {
    "svoja-1l": { name: "Своя водка 1л", file: "Своя водка 1л.png", type: "Водка", rarity: "обычный", ml: 1000, abv: 40, mood: -7, moodMl: 50, energy: -5, energyMl: 50, prices: { "Декантер": 40, "Закуток": 28, "Штопор": 30 } },
    "svoja-05l": { name: "Своя водка 0.5л", file: "Своя водка 0.5л.png", type: "Водка", rarity: "обычный", ml: 500, abv: 40, mood: -7, moodMl: 50, energy: -5, energyMl: 50, prices: { "Декантер": 27, "Закуток": 16, "Штопор": 17 } },
    "bill-energy": { name: "Bill Energy 250мл", file: "Bill Energy 250мл.png", type: "Энергетик", rarity: "средний", ml: 250, abv: 0, mood: -8, moodMl: 250, energy: 35, energyMl: 250, whole: true, prices: { "У Дома": 8, "Квартал": 7, "На берегу": 9, "Матрица": 8 } },
    "finlime-1l": { name: "Finlime 1л", file: "Finlime 1л.png", type: "Водка", rarity: "средний", ml: 1000, abv: 37.5, mood: -5, moodMl: 50, energy: -5, energyMl: 50, prices: { "Декантер": 48, "Штопор": 38 } },
    "bug-1l": { name: "Буг-Литовск 1л", file: "Буг-Литовск 1л.png", type: "Водка", rarity: "обычный", ml: 1000, abv: 40, mood: -7, moodMl: 50, energy: -3, energyMl: 50, prices: { "Закуток": 35 } },
    "popa-1l": { name: "Popa 1л", file: "Popa 1л.png", type: "Водка", rarity: "обычный", ml: 1000, abv: 40, mood: -9, moodMl: 50, energy: -7, energyMl: 50, prices: { "Закуток": 13, "Штопор": 13 } },
    "popa-05l": { name: "Popa 0.5л", file: "Popa 0.5л.png", type: "Водка", rarity: "обычный", ml: 500, abv: 40, mood: -9, moodMl: 50, energy: -7, energyMl: 50, prices: { "Закуток": 8, "Штопор": 8 } },
    "barnett-05l": { name: "Barnett’s 0.5л", file: "Barnett’s 0.5л.png", type: "Водка", rarity: "обычный", ml: 500, abv: 40, mood: -8, moodMl: 50, energy: -7, energyMl: 50, prices: { "Закуток": 7, "Штопор": 8 } },
    "swan-025l": { name: "Silver Swan 0.25л", file: "Silver Swan 0.25л.png", type: "Водка", rarity: "очень хороший", ml: 250, abv: 40, mood: 1, moodMl: 50, energy: 0, energyMl: 50, prices: { "Декантер": 64 } },
    "swan-05l": { name: "Silver Swan 0.5л", file: "Silver Swan 0.5л.png", type: "Водка", rarity: "очень хороший", ml: 500, abv: 40, mood: 1, moodMl: 50, energy: 0, energyMl: 50, prices: { "Декантер": 115 } },
    "swan-1l": { name: "Silver Swan 1л", file: "Silver Swan 1л.png", type: "Водка", rarity: "очень хороший", ml: 1000, abv: 40, mood: 1, moodMl: 50, energy: 0, energyMl: 50, prices: { "Декантер": 210 } },
    "swan-2l": { name: "Silver Swan 2л", file: "Silver Swan 2л.png", type: "Водка", rarity: "очень хороший", ml: 2000, abv: 40, mood: 1, moodMl: 50, energy: 0, energyMl: 50, prices: { "Декантер": 400 } },
    "forst-1l": { name: "Forstmeister 1л", file: "Forstmeister 1л.png", type: "Ликёр", rarity: "хороший", ml: 1000, abv: 35, mood: 1, moodMl: 50, energy: -1, energyMl: 50, prices: { "Декантер": 229, "Штопор": 199 } },
    "forst-05l": { name: "Forstmeister 0.5л", file: "Forstmeister 0.5л.png", type: "Ликёр", rarity: "хороший", ml: 500, abv: 35, mood: 1, moodMl: 50, energy: -1, energyMl: 50, prices: { "Декантер": 125, "Штопор": 96 } },
    "troitskoe-wheat": { name: "Троицкое Пшеничное 0.9л", file: "Троицкое Пшеничное 0.9л.png", type: "Пиво", rarity: "обычный", ml: 900, abv: 4.8, mood: -2, moodMl: 100, energy: -1, energyMl: 100, prices: { "Декантер": 10, "Закуток": 5, "Штопор": 6 } },
    "troitskoe-gold": { name: "Троицкое золотое 0.9л", file: "Троицкое золотое 0.9л.png", type: "Пиво", rarity: "обычный", ml: 900, abv: 4.8, mood: -1, moodMl: 100, energy: -2, energyMl: 100, prices: { "Декантер": 10, "Закуток": 5, "Штопор": 6 } },
    "troitskoe-porter": { name: "Троицкое Портер 0.9л", file: "Троицкое Портер 0.9л.png", type: "Пиво", rarity: "обычный", ml: 900, abv: 6.5, mood: -1, moodMl: 100, energy: -2, energyMl: 100, prices: { "Декантер": 11, "Закуток": 7, "Штопор": 7 } },
    "enterosorb": { name: "Энтеросорб", file: "Энтеросорб.png", type: "Лекарство", rarity: "очень хороший", size: "225г", whole: true, medicine: true, drunkReduce: 25, prices: { "Больница": 119 } },
    "stolichnye": { name: "Столичные", file: "Столичные.png", type: "Сигареты", rarity: "обычный", ml: 20, smoke: true, mood: 1, prices: { "У Дома": 15, "Квартал": 12, "На берегу": 14, "Матрица": 14 } },
    "captain": { name: "Captain", file: "Captain.png", type: "Сигареты", rarity: "средний", ml: 20, smoke: true, mood: 2, prices: { "У Дома": 27, "Квартал": 25, "На берегу": 26, "Матрица": 27 } },
    "mallard": { name: "Mallard", file: "Mallard.png", type: "Сигареты", rarity: "хороший", ml: 20, smoke: true, mood: 3, prices: { "У Дома": 45, "Квартал": 40, "На берегу": 46, "Матрица": 47 } },
    "keen": { name: "Keen", file: "Keen.png", type: "Сигареты", rarity: "очень хороший", ml: 20, smoke: true, mood: 5, prices: { "У Дома": 67, "Квартал": 64, "На берегу": 70, "Матрица": 71 } }
  };
  var epochMs = null;
  var skewMs = 0;

  var state = {
    money: 0,
    hp: 100,
    hpMax: 100,
    hpAt: Date.now(),
    energy: 100,
    energyMax: 100,
    energyAt: Date.now(),
    regenMinutes: REGEN_MINUTES,
    withdrawal: 0,
    withdrawalAt: Date.now(),
    cravingTenths: 0,
    cravingAt: Date.now(),
    moodTenths: 0,
    drunkTenths: 0,
    drunkAt: Date.now(),
    inventory: {},
    opened: {},
    openId: "",
    openMl: 0,
    openPrice: 0,
    workMood: 0,
    drinkLog: [],
    smokeLog: [],
    location: HOME_PLACE,
    spot: "",
    workHours: 0,
    workStarted: 0,
    workEnergy: 0,
    dead: false,
    deathFee: 0,
    seenAt: Date.now(),
    inApp: true
  };

  var balanceEl = document.querySelector("#balance");
  var fullBalanceEl = document.querySelector("#fullBalance");
  var hpEl = document.querySelector("#hp");
  var hpTrend = document.querySelector("#hpTrend");
  var energyEl = document.querySelector("#energy");
  var energyTrend = document.querySelector("#energyTrend");
  var nickEl = document.querySelector("#nick");
  var workStatus = document.querySelector("#workStatus");
  var placeEl = document.querySelector("#place");
  var hereVenue = document.querySelector("#hereVenue");
  var venueRail = document.querySelector("#venueRail");
  var venueOverlay = document.querySelector("#venueModal");
  var venueTitle = document.querySelector("#venueTitle");
  var venueIcon = document.querySelector("#venueIcon");
  var venueDesc = document.querySelector("#venueDesc");
  var venueEnergyEl = document.querySelector("#venueEnergy");
  var venueStatus = document.querySelector("#venueStatus");
  var closeVenue = document.querySelector("#closeVenue");
  var venueGo = document.querySelector("#venueGo");
  var gameTimeEl = document.querySelector("#gameTime");
  var withdrawalEl = document.querySelector("#withdrawal");
  var withdrawalFill = document.querySelector("#withdrawalFill");
  var withdrawalPct = document.querySelector("#withdrawalPct");
  var cravingFill = document.querySelector("#cravingFill");
  var cravingPct = document.querySelector("#cravingPct");
  var cravingBar = document.querySelector("#cravingBar");
  var cravingButton = document.querySelector("#craving");
  var cravingOverlay = document.querySelector("#cravingModal");
  var closeCraving = document.querySelector("#closeCraving");
  var balanceButton = document.querySelector("#balanceButton");
  var overlay = document.querySelector("#balanceModal");
  var closeBalance = document.querySelector("#closeBalance");
  var transferToggle = document.querySelector("#transferToggle");
  var transferForm = document.querySelector("#transferForm");
  var transferStatus = document.querySelector("#transferStatus");
  var app = document.querySelector(".app");
  var stage = document.querySelector(".stage");
  var homeScreen = document.querySelector("#homeScreen");
  var mapScreen = document.querySelector("#mapScreen");
  var mapPlane = document.querySelector(".map-plane");
  var mapImages = mapPlane.querySelectorAll(".city-map");
  var mapMarkers = document.querySelector("#mapMarkers");
  var placeOverlay = document.querySelector("#placeModal");
  var placeTitle = document.querySelector("#placeTitle");
  var placeList = document.querySelector("#placeList");
  var placeTimeEl = document.querySelector("#placeTime");
  var placeBalanceEl = document.querySelector("#placeBalance");
  var placeEnergyEl = document.querySelector("#placeEnergy");
  var placeStatus = document.querySelector("#placeStatus");
  var closePlace = document.querySelector("#closePlace");
  var goButton = document.querySelector("#goButton");
  var taxiButton = document.querySelector("#taxiButton");
  var factoryOverlay = document.querySelector("#factoryModal");
  var factoryIdle = document.querySelector("#factoryIdle");
  var factoryWork = document.querySelector("#factoryWork");
  var hourValue = document.querySelector("#hourValue");
  var hourMinus = document.querySelector("#hourMinus");
  var hourPlus = document.querySelector("#hourPlus");
  var factoryTotal = document.querySelector("#factoryTotal");
  var factoryEnergyCost = document.querySelector("#factoryEnergyCost");
  var factoryStart = document.querySelector("#factoryStart");
  var factoryStop = document.querySelector("#factoryStop");
  var factoryProgressText = document.querySelector("#factoryProgressText");
  var factoryBar = document.querySelector("#factoryBar");
  var factoryEarned = document.querySelector("#factoryEarned");
  var factoryStatus = document.querySelector("#factoryStatus");
  var closeFactory = document.querySelector("#closeFactory");
  var energyOverlay = document.querySelector("#energyModal");
  var closeEnergy = document.querySelector("#closeEnergy");
  var workDrunkOverlay = document.querySelector("#workDrunkModal");
  var closeWorkDrunk = document.querySelector("#closeWorkDrunk");
  var themeDevOverlay = document.querySelector("#themeDevModal");
  var closeThemeDev = document.querySelector("#closeThemeDev");
  var hospitalOverlay = document.querySelector("#hospitalModal");
  var closeHospital = document.querySelector("#closeHospital");
  var hospitalHeal = document.querySelector("#hospitalHeal");
  var hospitalHealthy = document.querySelector("#hospitalHealthy");
  var hospitalSum = document.querySelector("#hospitalSum");
  var healRange = document.querySelector("#healRange");
  var healMaxEl = document.querySelector("#healMax");
  var healValue = document.querySelector("#healValue");
  var healMinus = document.querySelector("#healMinus");
  var healPlus = document.querySelector("#healPlus");
  var hospitalHpGain = document.querySelector("#hospitalHpGain");
  var hospitalCost = document.querySelector("#hospitalCost");
  var hospitalHealBtn = document.querySelector("#hospitalHealBtn");
  var hospitalStatus = document.querySelector("#hospitalStatus");
  var hospitalGrid = document.querySelector("#hospitalGrid");
  var deathOverlay = document.querySelector("#deathModal");
  var respawnCost = document.querySelector("#respawnCost");
  var respawnButton = document.querySelector("#respawnButton");
  var hospitalToken = 0;
  var healAmount = 1;
  var deathSyncing = false;
  var presenceTimer = 0;
  var factoryHours = 1;
  var factoryToken = 0;
  var shiftClosing = false;
  var gateModal = document.querySelector("#gateModal");
  var chosenPlace = null;
  var chosenVenue = null;
  var placeToken = 0;
  var venueToken = 0;
  var mapX = 0;
  var mapY = 0;
  var mapW = 0;
  var mapH = 0;
  var mapDrag = null;
  var mapMoved = false;
  var settingsScreen = document.querySelector("#settingsScreen");
  var inventoryScreen = document.querySelector("#inventoryScreen");
  var invGrid = document.querySelector("#invGrid");
  var invEmpty = document.querySelector("#invEmpty");
  var invRaritySort = document.querySelector("#invRaritySort");
  var shopOverlay = document.querySelector("#shopModal");
  var shopTitleEl = document.querySelector("#shopTitle");
  var shopGrid = document.querySelector("#shopGrid");
  var shopRaritySort = document.querySelector("#shopRaritySort");
  var closeShop = document.querySelector("#closeShop");
  var itemOverlay = document.querySelector("#itemModal");
  var itemTitle = document.querySelector("#itemTitle");
  var itemPrize = document.querySelector("#itemPrize");
  var itemImage = document.querySelector("#itemImage");
  var itemRarity = document.querySelector("#itemRarity");
  var itemType = document.querySelector("#itemType");
  var itemAbv = document.querySelector("#itemAbv");
  var itemLeft = document.querySelector("#itemLeft");
  var itemPrice = document.querySelector("#itemPrice");
  var itemDrink = document.querySelector("#itemDrink");
  var drinkRange = document.querySelector("#drinkRange");
  var drinkMin = document.querySelector("#drinkMin");
  var drinkMax = document.querySelector("#drinkMax");
  var drinkValue = document.querySelector("#drinkValue");
  var drinkMinus = document.querySelector("#drinkMinus");
  var drinkPlus = document.querySelector("#drinkPlus");
  var itemEffects = document.querySelector("#itemEffects");
  var itemStatus = document.querySelector("#itemStatus");
  var itemAction = document.querySelector("#itemAction");
  var closeItem = document.querySelector("#closeItem");
  var statusOverlay = document.querySelector("#statusModal");
  var statusWithdrawal = document.querySelector("#statusWithdrawal");
  var moodBar = document.querySelector("#moodBar");
  var moodFill = document.querySelector("#moodFill");
  var statusCraving = document.querySelector("#statusCraving");
  var statusDrunk = document.querySelector("#statusDrunk");
  var closeStatus = document.querySelector("#closeStatus");
  var characterButton = document.querySelector("#characterButton");
  var shopToken = 0;
  var itemToken = 0;
  var statusToken = 0;
  var itemView = null;
  var drinkMl = 50;
  var dock = document.querySelector(".dock");
  var themeChoices = document.querySelector("#themeChoices");
  var neonBg = document.querySelector("#neonBg");
  var THEME_KEY = "alcomatrix-theme";
  var themeChoice = readTheme();
  var drunkFxDegree = 0;
  var neonFrame = 0;
  var scrambleTimer = 0;
  var scrambledNodes = [];
  var reduceMotion = false;
  try { reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (error) { reduceMotion = false; }
  var RU_LOW = "абвгдежзийклмнопрстуфхцчшщыьэюя";
  var RU_UP = "АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЫЬЭЮЯ";
  var EN_LOW = "abcdefghijklmnopqrstuvwxyz";
  var EN_UP = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

  function centsOf(value) {
    return Math.round(Number(value) * 100);
  }

  /* До тысячи — две цифры после точки. Дальше одна цифра и суффикс, дробь отсекается:
     1199 → 1.1к, потому что 1.2к начинается с 1200. */
  function formatCompact(value) {
    var cents = centsOf(value);
    var sign = cents < 0 ? "-" : "";
    var abs = Math.abs(cents);
    if (abs < 1000 * 100) return sign + (abs / 100).toFixed(2);
    var units = [
      [1e12, "Т"],
      [1e9, "B"],
      [1e6, "М"],
      [1e3, "к"]
    ];
    var amount = abs / 100;
    for (var i = 0; i < units.length; i++) {
      if (amount >= units[i][0]) {
        var scaled = Math.floor((amount / units[i][0]) * 10) / 10;
        return sign + scaled.toFixed(1) + units[i][1];
      }
    }
    return sign + (abs / 100).toFixed(2);
  }

  function formatFull(value) {
    var cents = centsOf(value);
    var sign = cents < 0 ? "-" : "";
    var abs = Math.abs(cents);
    var whole = String(Math.floor(abs / 100));
    var frac = String(abs % 100).padStart(2, "0");
    var grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    return sign + grouped + "." + frac;
  }

  function pad(value) {
    return String(value).padStart(2, "0");
  }

  function renderClock() {
    renderEnergy();
    renderVitals();
    renderWork();
    if (epochMs == null) {
      gameTimeEl.textContent = "--:--";
      gameTimeEl.dateTime = "";
      placeTimeEl.textContent = "--:--";
      return;
    }
    var gameMinutes = Math.floor((Date.now() + skewMs - epochMs) / MINUTE_MS);
    if (gameMinutes < 0) gameMinutes = 0;
    var hours = Math.floor(gameMinutes / 60) % 24;
    var minutes = gameMinutes % 60;
    var text = pad(hours) + ":" + pad(minutes);
    gameTimeEl.textContent = text;
    gameTimeEl.dateTime = text;
    placeTimeEl.textContent = text;
  }

  function nowMs() {
    return Date.now() + skewMs;
  }

  /* Энергия копится от отметки energyAt: 10 единиц за игровой час. На заводе тратится 5 за час и восстанавливается по 1 за 90 игровых минут. */
  function localWorkEnergyAt(at) {
    var workedMin = Math.floor(Math.max(0, at - state.workStarted) / MINUTE_MS);
    if (workedMin > state.workHours * 60) workedMin = state.workHours * 60;
    var spent = Math.min(state.workHours * FACTORY_ENERGY, Math.floor(workedMin / FACTORY_ENERGY_MINUTES));
    return regenEnergyAt(state.workEnergy - spent, state.workStarted, at, FACTORY_REGEN_MINUTES);
  }

  function workStopAt(now) {
    if (!state.workHours || !state.workStarted) return 0;
    var planned = state.workStarted + state.workHours * 60 * MINUTE_MS;
    var limit = Math.min(now, planned);
    var clock = drunkClockAt(now);
    if (drunkDegree(drunkLevelAt(state.drunkTenths, clock, state.workStarted)) >= FACTORY_DRUNK_BLOCK) return state.workStarted;
    var t = state.workStarted;
    var guard = 0;
    while (t < limit && guard < 2000) {
      guard += 1;
      var next = Math.min(limit, t + MINUTE_MS);
      if (drunkDegree(drunkLevelAt(state.drunkTenths, clock, next)) >= FACTORY_DRUNK_BLOCK) return next;
      if (localWorkEnergyAt(next) <= 0) return next;
      t = next;
    }
    return planned;
  }

  function workProgress(now) {
    if (!state.workHours || !state.workStarted) return null;
    var planned = state.workHours * 60 * MINUTE_MS;
    var plannedEnd = state.workStarted + planned;
    var endAt = Math.min(plannedEnd, workStopAt(now) || plannedEnd);
    var until = Math.min(now, endAt);
    var workedMin = Math.floor(Math.max(0, until - state.workStarted) / MINUTE_MS);
    if (workedMin > state.workHours * 60) workedMin = state.workHours * 60;
    return {
      hours: state.workHours,
      workedMin: workedMin,
      ratio: planned ? Math.min(1, Math.max(0, until - state.workStarted) / planned) : 0,
      spent: Math.min(state.workHours * FACTORY_ENERGY, Math.floor(workedMin / FACTORY_ENERGY_MINUTES)),
      earnedCents: Math.floor(workedMin / 60) * 250,
      done: now >= endAt,
      endAt: endAt,
      drunkStop: endAt < plannedEnd && drunkDegree(drunkLevelAt(state.drunkTenths, drunkClockAt(now), endAt)) >= FACTORY_DRUNK_BLOCK
    };
  }

  function regenPower(base, energyAt, now, regenMinutes) {
    var step = MINUTE_MS * (regenMinutes || state.regenMinutes || REGEN_MINUTES);
    var at = energyAt;
    var drunkNow = settledDrunk(now);
    if (drunkDegree(drunkNow.drunkTenths) >= 2) return { energy: base, energyAt: now };
    var drunkThen = drunkLevelAt(state.drunkTenths, drunkClockAt(now), at);
    if (drunkDegree(drunkThen) >= 2) at = Math.max(at, drunkBelowAt(state.drunkTenths, drunkClockAt(now), ENERGY_BLOCK_TENTHS));
    var gained = Math.floor((now - at) / step);
    if (!Number.isFinite(gained) || gained < 0) gained = 0;
    var energy = Math.min(state.energyMax, base + gained);
    var nextAt = energy >= state.energyMax ? now : at + gained * step;
    return { energy: energy, energyAt: nextAt };
  }

  function settleWorkPower(spent, until) {
    var drained = state.workEnergy - spent;
    return regenPower(drained, state.workStarted, until, FACTORY_REGEN_MINUTES);
  }

  function settledPower() {
    var now = nowMs();
    var work = workProgress(now);
    if (work && !work.done) {
      var live = settleWorkPower(work.spent, now);
      if (live.energy < 0) live.energy = 0;
      return live;
    }
    var base = state.energy;
    var at = state.energyAt;
    if (work && work.done) {
      var endPower = settleWorkPower(work.spent, work.endAt);
      base = Math.max(0, endPower.energy);
      at = work.endAt;
    }
    return regenPower(base, at, now);
  }

  function regenEnergyAt(base, energyAt, at, regenMinutes) {
    var stored = Number(base);
    if (!Number.isFinite(stored)) stored = state.energyMax;
    if (stored > state.energyMax) stored = state.energyMax;
    var clock = drunkClockAt(at);
    if (drunkDegree(drunkLevelAt(state.drunkTenths, clock, at)) >= 2) return stored;
    var from = stampOf(energyAt, at);
    if (drunkDegree(drunkLevelAt(state.drunkTenths, clock, from)) >= 2) {
      from = Math.max(from, drunkBelowAt(state.drunkTenths, clock, ENERGY_BLOCK_TENTHS));
    }
    var step = MINUTE_MS * (regenMinutes || state.regenMinutes || REGEN_MINUTES);
    var gained = Math.floor((at - from) / step);
    if (!Number.isFinite(gained) || gained < 0) gained = 0;
    return Math.min(state.energyMax, stored + gained);
  }

  function energyLevelAt(at) {
    var now = nowMs();
    if (!Number.isFinite(at) || at > now) at = now;
    if (state.workHours && state.workStarted) {
      var endAt = workStopAt(now);
      if (at < endAt) {
        var workedMin = Math.floor(Math.max(0, at - state.workStarted) / MINUTE_MS);
        if (workedMin > state.workHours * 60) workedMin = state.workHours * 60;
        var spent = Math.min(state.workHours * FACTORY_ENERGY, Math.floor(workedMin / FACTORY_ENERGY_MINUTES));
        return Math.max(0, regenEnergyAt(state.workEnergy - spent, state.workStarted, at, FACTORY_REGEN_MINUTES));
      }
      var endSpent = Math.min(state.workHours * FACTORY_ENERGY, Math.floor(Math.max(0, endAt - state.workStarted) / MINUTE_MS / FACTORY_ENERGY_MINUTES));
      var endEnergy = Math.max(0, regenEnergyAt(state.workEnergy - endSpent, state.workStarted, endAt, FACTORY_REGEN_MINUTES));
      return regenEnergyAt(endEnergy, endAt, at);
    }
    return regenEnergyAt(state.energy, state.energyAt, at);
  }

  function nextEnergyChangeAt(t, now) {
    var regenMin = state.regenMinutes || REGEN_MINUTES;
    var step = regenMin * MINUTE_MS;
    if (state.workHours && state.workStarted) {
      var endAt = workStopAt(now);
      if (t < endAt) {
        var drainStep = FACTORY_ENERGY_MINUTES * MINUTE_MS;
        var workedMin = Math.floor(Math.max(0, t - state.workStarted) / MINUTE_MS);
        if (workedMin > state.workHours * 60) workedMin = state.workHours * 60;
        var spent = Math.min(state.workHours * FACTORY_ENERGY, Math.floor(workedMin / FACTORY_ENERGY_MINUTES));
        var nextSpend = spent >= state.workHours * FACTORY_ENERGY ? endAt : state.workStarted + (spent + 1) * drainStep;
        if (nextSpend <= t) nextSpend = t + MINUTE_MS;
        var next = Math.min(now, nextSpend, endAt);
        var clockWork = drunkClockAt(now);
        var drunkWork = drunkLevelAt(state.drunkTenths, clockWork, t);
        if (energyLevelAt(t) < state.energyMax && drunkDegree(drunkWork) < 2) {
          var fromWork = state.workStarted;
          if (drunkDegree(drunkLevelAt(state.drunkTenths, clockWork, fromWork)) >= 2) {
            fromWork = Math.max(fromWork, drunkBelowAt(state.drunkTenths, clockWork, ENERGY_BLOCK_TENTHS));
          }
          var regenStep = FACTORY_REGEN_MINUTES * MINUTE_MS;
          var gainedWork = Math.floor(Math.max(0, t - fromWork) / regenStep);
          var nextRegen = fromWork + (gainedWork + 1) * regenStep;
          if (nextRegen <= t) nextRegen = t + regenStep;
          if (nextRegen < next) next = nextRegen;
        } else if (drunkDegree(drunkWork) >= 2) {
          var belowWork = drunkBelowAt(state.drunkTenths, clockWork, ENERGY_BLOCK_TENTHS);
          if (belowWork > t && belowWork < next) next = belowWork;
        }
        return next;
      }
    }
    if (energyLevelAt(t) >= state.energyMax) return now;
    var clock = drunkClockAt(now);
    var drunk = drunkLevelAt(state.drunkTenths, clock, t);
    if (drunkDegree(drunk) >= 2) {
      var below = drunkBelowAt(state.drunkTenths, clock, ENERGY_BLOCK_TENTHS);
      return below > t ? Math.min(now, below) : now;
    }
    var from = state.workHours && state.workStarted
      ? workStopAt(now)
      : stampOf(state.energyAt, t);
    if (drunkDegree(drunkLevelAt(state.drunkTenths, clock, from)) >= 2) {
      from = Math.max(from, drunkBelowAt(state.drunkTenths, clock, ENERGY_BLOCK_TENTHS));
    }
    var gained = Math.floor(Math.max(0, t - from) / step);
    var next = from + (gained + 1) * step;
    if (next <= t) next = t + step;
    return Math.min(now, next);
  }

  function paintTrend(el, dir) {
    if (!el) return;
    el.hidden = !dir;
    el.classList.toggle("trend-up", dir === "up");
    el.classList.toggle("trend-down", dir === "down");
  }

  function renderEnergy() {
    var power = settledPower();
    var text = power.energy + "/" + state.energyMax;
    energyEl.textContent = text;
    placeEnergyEl.textContent = text;
    venueEnergyEl.textContent = text;
    energyEl.parentElement.classList.toggle("is-low", power.energy < 0);
    var work = workProgress(nowMs());
    if (work && !work.done) paintTrend(energyTrend, "down");
    else if (!(work && !work.done) && drunkDegree(settledDrunk(nowMs()).drunkTenths) < 2 && power.energy < state.energyMax) paintTrend(energyTrend, "up");
    else paintTrend(energyTrend, "");
  }

  function stampOf(value, now) {
    var at = Number(value);
    if (!Number.isFinite(at) || at <= 0 || at > now) return now;
    return at;
  }

  function withdrawalFullMs() {
    return WITHDRAWAL_HOURS * 60 * MINUTE_MS;
  }

  function withdrawalTenths(withdrawalAt, now) {
    var full = withdrawalFullMs();
    var elapsed = Math.max(0, now - withdrawalAt);
    if (elapsed >= full) return 1000;
    return Math.min(1000, Math.floor(elapsed / full * 1000));
  }

  function cravingGameMinutes() {
    return CRAVING_REAL_HOURS * 3600 / (MINUTE_MS / 1000);
  }

  function cravingTone(pct) {
    if (pct >= 75) return "is-hot";
    if (pct >= 50) return "is-high";
    if (pct >= 25) return "is-mid";
    return "is-low";
  }

  function paintCraving(tenths) {
    var fill = Math.max(0, Math.min(100, (Number(tenths) || 0) / 10));
    var shown = Math.round(fill);
    if (cravingFill) {
      cravingFill.style.width = fill + "%";
      cravingFill.className = "craving-fill " + cravingTone(fill);
    }
    if (cravingPct) cravingPct.textContent = shown + "%";
    if (cravingBar) {
      cravingBar.setAttribute("aria-valuenow", String(shown));
      cravingBar.setAttribute("aria-valuetext", shown + "%");
    }
  }

  function stepVital(value, at, until, stepMs, dir) {
    if (until <= at) return { value: value, at: at };
    if ((dir > 0 && value >= state.hpMax) || (dir < 0 && value <= 0)) return { value: value, at: until };
    var gained = Math.floor((until - at) / stepMs);
    if (gained < 0) gained = 0;
    var next = dir > 0 ? Math.min(state.hpMax, value + gained) : Math.max(0, value - gained);
    var nextAt = (dir > 0 && next >= state.hpMax) || (dir < 0 && next <= 0) ? until : at + gained * stepMs;
    return { value: next, at: nextAt };
  }

  function clampMood(value) {
    var mood = Number(value);
    if (!Number.isFinite(mood)) mood = 0;
    return Math.max(-1000, Math.min(1000, Math.round(mood)));
  }

  function drunkDegree(drunkTenths) {
    var pct = drunkTenths / 10;
    if (pct < 15) return 0;
    if (pct < 25) return 1;
    if (pct < 50) return 2;
    if (pct < 75) return 3;
    if (pct < 125) return 4;
    return 5;
  }

  function drunkStepMs() {
    return MINUTE_MS * DRUNK_DECAY_MINUTES / 10;
  }

  function drunkClockAt(now) {
    var at = Number(state.drunkAt);
    if (!Number.isFinite(at) || at <= 0) at = Number(state.withdrawalAt);
    return stampOf(at, now);
  }

  function drunkLevelAt(drunkTenths, at, now) {
    var drunk = Math.max(0, Math.round(Number(drunkTenths) || 0));
    if (drunk <= 0) return 0;
    var lost = Math.floor(Math.max(0, now - at) / drunkStepMs());
    if (!Number.isFinite(lost) || lost < 0) lost = 0;
    return Math.max(0, drunk - lost);
  }

  function drunkBelowAt(drunkTenths, at, threshold) {
    var drunk = Math.max(0, Math.round(Number(drunkTenths) || 0));
    if (drunk < threshold) return at;
    return at + (drunk - (threshold - 1)) * drunkStepMs();
  }

  function settledDrunk(now) {
    var at = drunkClockAt(now);
    var drunk = drunkLevelAt(state.drunkTenths, at, now);
    if (drunk <= 0) return { drunkTenths: 0, drunkAt: now };
    var lost = Math.max(0, Math.round(Number(state.drunkTenths) || 0) - drunk);
    return { drunkTenths: drunk, drunkAt: at + lost * drunkStepMs() };
  }

  function drunkLabel(degree) {
    if (degree <= 0) return "Не пьян";
    return degree + " степень опьянения";
  }

  function driftMood(mood, minutes) {
    if (!minutes) return mood;
    var step = minutes / MOOD_DRIFT_MINUTES * 10;
    if (mood > 0) return Math.max(0, mood - step);
    if (mood < 0) return Math.min(0, mood + step);
    return 0;
  }

  function settleMind(now) {
    var at = stampOf(state.withdrawalAt, now);
    var cravingAt = stampOf(state.cravingAt, now);
    var withdrawal = Math.max(0, Math.min(1000, Math.round(Number(state.withdrawal) * 10) || 0));
    var craving = Math.max(0, Math.min(1000, Math.round(Number(state.cravingTenths) || 0)));
    var mood = clampMood(state.moodTenths);
    var drunkStart = Math.max(0, Math.round(Number(state.drunkTenths) || 0));
    var drunkAt = drunkClockAt(now);
    var t = at;
    var guard = 0;
    var fullAt = withdrawal >= 1000 ? at : 0;
    var cravingFullAt = craving >= 1000 ? cravingAt : 0;
    if (cravingAt < at) {
      var catchT = cravingAt;
      while (catchT < at && guard < 20000) {
        guard += 1;
        var catchLevel = drunkLevelAt(drunkStart, drunkAt, catchT);
        var catchEnd = at;
        if (catchLevel >= CRAVING_RESET_TENTHS) catchEnd = Math.min(at, drunkBelowAt(drunkStart, drunkAt, CRAVING_RESET_TENTHS));
        if (catchEnd <= catchT) catchEnd = at;
        var catchMinutes = (catchEnd - catchT) / MINUTE_MS;
        if (catchMinutes > 0) {
          if (catchLevel >= CRAVING_RESET_TENTHS) {
            craving = 0;
            cravingFullAt = 0;
          } else if (craving < 1000) {
            var catchMult = 1 - (mood / 10) / 200;
            var catchPerMinute = (1000 / cravingGameMinutes()) * catchMult;
            if (!cravingFullAt && catchPerMinute > 0) {
              var catchNeed = (1000 - craving) / catchPerMinute;
              if (catchNeed <= catchMinutes) cravingFullAt = catchT + catchNeed * MINUTE_MS;
            }
            craving = Math.min(1000, craving + catchMinutes * catchPerMinute);
          }
        }
        catchT = catchEnd;
      }
    }
    while (t < now && guard < 20000) {
      guard += 1;
      var moodPct = mood / 10;
      var nextMoodAt = now;
      if (mood !== 0) {
        var toNeutral = Math.abs(mood) / 10 * MOOD_DRIFT_MINUTES * MINUTE_MS;
        nextMoodAt = Math.min(now, t + Math.max(1, toNeutral));
      }
      var level = drunkLevelAt(drunkStart, drunkAt, t);
      var nextDrunkAt = now;
      if (level >= 250) nextDrunkAt = Math.min(now, drunkBelowAt(drunkStart, drunkAt, 250));
      if (level >= CRAVING_RESET_TENTHS) nextDrunkAt = Math.min(nextDrunkAt, drunkBelowAt(drunkStart, drunkAt, CRAVING_RESET_TENTHS));
      var sliceEnd = Math.min(nextMoodAt, nextDrunkAt > t ? nextDrunkAt : now);
      var slice = sliceEnd - t;
      var minutes = slice / MINUTE_MS;
      var mult = 1 - moodPct / 200;
      if (t >= at && level < 250 && withdrawal < 1000 && minutes > 0) {
        var perMinute = (1000 / (WITHDRAWAL_HOURS * 60)) * mult;
        if (!fullAt && perMinute > 0) {
          var minutesNeed = (1000 - withdrawal) / perMinute;
          if (minutesNeed <= minutes) fullAt = t + minutesNeed * MINUTE_MS;
        }
        withdrawal = Math.min(1000, withdrawal + minutes * perMinute);
      }
      if (t >= cravingAt && minutes > 0) {
        if (level >= CRAVING_RESET_TENTHS) {
          craving = 0;
          cravingFullAt = 0;
        } else if (craving < 1000) {
          var cravingPerMinute = (1000 / cravingGameMinutes()) * mult;
          if (!cravingFullAt && cravingPerMinute > 0) {
            var cravingNeed = (1000 - craving) / cravingPerMinute;
            if (cravingNeed <= minutes) cravingFullAt = t + cravingNeed * MINUTE_MS;
          }
          craving = Math.min(1000, craving + minutes * cravingPerMinute);
        }
      }
      mood = driftMood(mood, minutes);
      t = sliceEnd;
      if (slice <= 0) break;
    }
    withdrawal = Math.max(0, Math.min(1000, Math.round(withdrawal)));
    craving = Math.max(0, Math.min(1000, Math.round(craving)));
    if (withdrawal >= 1000 && !fullAt) fullAt = now;
    if (craving >= 1000 && !cravingFullAt) cravingFullAt = now;
    var drunkSettled = settledDrunk(now);
    if (drunkDegree(drunkSettled.drunkTenths) >= 4) {
      craving = 0;
      cravingFullAt = 0;
    }
    var work = workProgress(now);
    var paid = Number(state.workMood) || 0;
    var hours = 0;
    if (work) hours = Math.floor(work.workedMin / 60);
    if (hours > paid) mood = clampMood(mood - (hours - paid) * FACTORY_MOOD);
    return {
      withdrawalTenths: Math.max(0, Math.min(1000, Math.round(withdrawal))),
      cravingTenths: craving,
      cravingAt: now,
      cravingFullAt: cravingFullAt,
      moodTenths: clampMood(mood),
      drunkTenths: drunkSettled.drunkTenths,
      drunkAt: drunkSettled.drunkAt,
      withdrawalAt: now,
      workMood: work ? Math.max(paid, hours) : 0,
      fullAt: fullAt
    };
  }

  function extraDrainRate(energy, drunkTenths) {
    var rate = 0;
    if (energy < 0) rate = Math.max(rate, Math.min(10, Math.max(1, -energy)));
    if (drunkTenths >= 1250) rate = Math.max(rate, Math.min(10, Math.max(1, 1 + Math.floor(drunkTenths / 10 - 125))));
    return rate;
  }

  function settledVitals() {
    var now = nowMs();
    if (state.dead) {
      return { hp: 0, hpAt: state.hpAt, withdrawalAt: state.withdrawalAt, withdrawalTenths: Math.max(0, Math.min(1000, Math.round((Number(state.withdrawal) || 0) * 10))), cravingTenths: state.cravingTenths, cravingAt: state.cravingAt, moodTenths: state.moodTenths, drunkTenths: state.drunkTenths, drunkAt: state.drunkAt, dead: true };
    }
    var mind = settleMind(now);
    var hp = Math.max(0, Math.min(state.hpMax, Math.floor(Number(state.hp) || 0)));
    var hpAt = stampOf(state.hpAt, now);
    var drunkStart = Math.max(0, Math.round(Number(state.drunkTenths) || 0));
    var drunkClock = drunkClockAt(now);
    var fullAt = Number(mind.fullAt) || 0;
    var cravingFullAt = Number(mind.cravingFullAt) || 0;
    var onlineUntil = (!document.hidden && state.inApp) ? now + ONLINE_GRACE_MS : (state.inApp ? (Number(state.seenAt) || 0) + ONLINE_GRACE_MS : 0);
    var onlineEnd = Math.min(now, Math.max(hpAt, onlineUntil));
    var t = hpAt;
    var clock = hpAt;
    var prevStep = -1;
    var prevDir = 0;
    var guard = 0;
    while (hp > 0 && t < now && guard < 20000) {
      guard += 1;
      var full = fullAt > 0 && t >= fullAt;
      var cravingFull = cravingFullAt > 0 && t >= cravingFullAt;
      var energyNow = energyLevelAt(t);
      var drunk = drunkLevelAt(drunkStart, drunkClock, t);
      var extra = extraDrainRate(energyNow, drunk);
      var next = now;
      var energyNext = nextEnergyChangeAt(t, now);
      if (energyNext > t && energyNext < next) next = energyNext;
      if (drunk >= 1250) {
        var safeAt = drunkBelowAt(drunkStart, drunkClock, 1250);
        if (safeAt > t && safeAt < next) next = safeAt;
      }
      if (drunk >= ENERGY_BLOCK_TENTHS) {
        var regenAt = drunkBelowAt(drunkStart, drunkClock, ENERGY_BLOCK_TENTHS);
        if (regenAt > t && regenAt < next) next = regenAt;
      }
      if (drunk >= HP_REGEN_BLOCK_TENTHS) {
        var hpRegenAt = drunkBelowAt(drunkStart, drunkClock, HP_REGEN_BLOCK_TENTHS);
        if (hpRegenAt > t && hpRegenAt < next) next = hpRegenAt;
      }
      if (drunk >= CRAVING_RESET_TENTHS) {
        var cravingResetAt = drunkBelowAt(drunkStart, drunkClock, CRAVING_RESET_TENTHS);
        if (cravingResetAt > t && cravingResetAt < next) next = cravingResetAt;
      }
      if (fullAt > t && fullAt < next) next = fullAt;
      if (cravingFullAt > t && cravingFullAt < next) next = cravingFullAt;
      if (full && t < onlineEnd && onlineEnd < next) next = onlineEnd;
      if (next <= t) next = now;
      var step = 0;
      var dir = 0;
      if (full || extra > 0 || cravingFull) {
        var rate = 0;
        if (full) {
          rate = 1 / (t < onlineEnd ? HP_DRAIN_ONLINE_MINUTES : HP_DRAIN_OFFLINE_MINUTES);
          if (extra > 0) {
            var extraStep = Math.max(HP_DRAIN_CAP_MS, MINUTE_MS / extra);
            rate = Math.max(rate, MINUTE_MS / extraStep);
          }
        } else if (extra > 0) {
          rate = MINUTE_MS / Math.max(HP_DRAIN_CAP_MS, MINUTE_MS / extra);
        }
        if (cravingFull) rate += 1 / CRAVING_DRAIN_MINUTES;
        step = rate > 0 ? Math.max(HP_DRAIN_CAP_MS, MINUTE_MS / rate) : 0;
        dir = -1;
      } else if (hp < state.hpMax && drunk < HP_REGEN_BLOCK_TENTHS) {
        step = HP_REGEN_MINUTES * MINUTE_MS;
        dir = 1;
      }
      if (step !== prevStep || dir !== prevDir) clock = t;
      if (step > 0) {
        var moved = stepVital(hp, clock, next, step, dir);
        hp = moved.value;
        clock = moved.at;
      } else clock = next;
      prevStep = step;
      prevDir = dir;
      t = next;
    }
    hpAt = clock;
    return {
      hp: hp,
      hpAt: hpAt,
      withdrawalAt: mind.withdrawalAt,
      withdrawalTenths: mind.withdrawalTenths,
      cravingTenths: mind.cravingTenths,
      cravingAt: mind.cravingAt,
      moodTenths: mind.moodTenths,
      drunkTenths: mind.drunkTenths,
      drunkAt: mind.drunkAt,
      workMood: mind.workMood,
      dead: false
    };
  }

  function commitVitals() {
    var vitals = settledVitals();
    state.hp = vitals.hp;
    state.hpAt = vitals.hpAt;
    state.withdrawalAt = vitals.withdrawalAt;
    state.withdrawal = vitals.withdrawalTenths / 10;
    state.cravingTenths = vitals.cravingTenths;
    state.cravingAt = vitals.cravingAt;
    state.moodTenths = vitals.moodTenths;
    state.drunkTenths = vitals.drunkTenths;
    if (Number.isFinite(Number(vitals.drunkAt))) state.drunkAt = Number(vitals.drunkAt);
    if (vitals.workMood != null) state.workMood = vitals.workMood;
    return vitals;
  }

  function resetWithdrawalBar() {
    state.withdrawal = 0;
    state.withdrawalAt = nowMs();
    withdrawalFill.style.height = "0%";
    withdrawalEl.classList.remove("is-hot");
    withdrawalEl.setAttribute("aria-valuenow", "0.0");
    withdrawalEl.setAttribute("aria-valuetext", "0.0");
    if (withdrawalPct) withdrawalPct.textContent = "0.0%";
  }

  function renderVitals() {
    var vitals = settledVitals();
    hpEl.textContent = vitals.hp + "/" + state.hpMax;
    var fill = Math.max(0, Math.min(100, vitals.withdrawalTenths / 10));
    if (vitals.withdrawalTenths >= 1000) fill = 100;
    if (!vitals.dead && vitals.withdrawalTenths <= 0) fill = 0;
    withdrawalFill.style.height = fill + "%";
    withdrawalEl.setAttribute("aria-valuenow", (vitals.withdrawalTenths / 10).toFixed(1));
    withdrawalEl.setAttribute("aria-valuetext", (vitals.withdrawalTenths / 10).toFixed(1));
    if (withdrawalPct) withdrawalPct.textContent = (vitals.withdrawalTenths / 10).toFixed(1) + "%";
    withdrawalEl.classList.toggle("is-hot", vitals.withdrawalTenths > 950);
    paintCraving(vitals.cravingTenths);
    var energy = settledPower().energy;
    var extra = extraDrainRate(energy, vitals.drunkTenths || 0);
    if (!vitals.dead && vitals.hp > 0 && (vitals.withdrawalTenths >= 1000 || extra > 0 || (vitals.cravingTenths || 0) >= 1000)) paintTrend(hpTrend, "down");
    else if (!vitals.dead && vitals.withdrawalTenths < 1000 && extra <= 0 && (vitals.cravingTenths || 0) < 1000 && vitals.hp < state.hpMax && (vitals.drunkTenths || 0) < HP_REGEN_BLOCK_TENTHS) paintTrend(hpTrend, "up");
    else paintTrend(hpTrend, "");
    if (vitals.hp <= 0) noteDeath();
    if (!hospitalOverlay.hidden) paintHospital(false);
    if (statusOverlay && !statusOverlay.hidden) paintStatus();
    setDrunkFx(drunkDegree(vitals.drunkTenths || 0));
  }

  function neonSpec(degree) {
    if (degree <= 1) return { rx: 56, ry: 40, speed: 1.15, spin: 2.6 };
    if (degree === 2) return { rx: 78, ry: 58, speed: 1.5, spin: 4.2 };
    if (degree === 3) return { rx: 102, ry: 78, speed: 1.95, spin: 6.2 };
    if (degree === 4) return { rx: 124, ry: 100, speed: 2.55, spin: 8.4 };
    return { rx: 148, ry: 148, speed: 3.6, spin: 12 };
  }

  function neonBackground(x, y) {
    return "radial-gradient(92vw 72vh at calc(30% + " + x.toFixed(2) + "px) calc(26% + " + y.toFixed(2) + "px), var(--neon-a), transparent 82%)," +
      "radial-gradient(88vw 68vh at calc(74% - " + (x * 0.9).toFixed(2) + "px) calc(46% + " + (y * 0.75).toFixed(2) + "px), var(--neon-b), transparent 84%)," +
      "radial-gradient(72vw 56vh at calc(52% + " + (x * 0.55).toFixed(2) + "px) calc(70% - " + y.toFixed(2) + "px), var(--neon-c), transparent 86%)";
  }

  function resetNeon() {
    if (!neonBg) return;
    neonBg.style.transform = "translate3d(0,0,0)";
    neonBg.style.background = "";
  }

  function paintNeon() {
    neonFrame = 0;
    if (!neonBg) return;
    if (drunkFxDegree <= 0 || reduceMotion) {
      resetNeon();
      return;
    }
    var spec = neonSpec(drunkFxDegree);
    var t = Date.now() / 1000;
    var x = Math.cos(t * spec.speed) * spec.rx;
    var y = Math.sin(t * spec.speed) * spec.ry;
    var r = Math.sin(t * spec.speed * 0.65) * spec.spin;
    neonBg.style.transform = "translate3d(" + (x * 0.35).toFixed(2) + "px," + (y * 0.35).toFixed(2) + "px,0) rotate(" + r.toFixed(2) + "deg)";
    neonBg.style.background = neonBackground(x, y);
    neonFrame = window.requestAnimationFrame(paintNeon);
  }

  function startNeon() {
    if (neonFrame || drunkFxDegree <= 0 || reduceMotion) return;
    neonFrame = window.requestAnimationFrame(paintNeon);
  }

  function isLetter(ch) {
    return /[A-Za-zА-Яа-яЁё]/.test(ch);
  }

  function randomLetter(ch) {
    var pool = RU_LOW;
    if (RU_UP.indexOf(ch) !== -1 || ch === "Ё") pool = RU_UP;
    else if (EN_UP.indexOf(ch) !== -1) pool = EN_UP;
    else if (EN_LOW.indexOf(ch) !== -1) pool = EN_LOW;
    var next = pool.charAt(Math.floor(Math.random() * pool.length));
    if (next === ch) next = pool.charAt((pool.indexOf(ch) + 1) % pool.length);
    return next;
  }

  function restoreScramble() {
    for (var i = 0; i < scrambledNodes.length; i++) {
      var item = scrambledNodes[i];
      if (item.node && item.node.nodeValue === item.shown) item.node.nodeValue = item.text;
    }
    scrambledNodes = [];
  }

  function scrambleRatio(degree) {
    if (degree >= 5) return 0.36;
    if (degree === 4) return 0.2;
    return 0.08;
  }

  function scrambleDelay(degree) {
    if (degree >= 5) return 180;
    if (degree === 4) return 320;
    return 500;
  }

  function collectTextNodes(root, list) {
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        var parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        if (parent.closest("script, style, textarea, input, #boot")) return NodeFilter.FILTER_REJECT;
        if (!/[A-Za-zА-Яа-яЁё]/.test(node.nodeValue || "")) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    while (walker.nextNode()) list.push(walker.currentNode);
  }

  function scrambleLetters() {
    restoreScramble();
    if (drunkFxDegree < 3) return;
    var nodes = [];
    collectTextNodes(document.querySelector(".app"), nodes);
    collectTextNodes(document.querySelector("#shopModal"), nodes);
    collectTextNodes(document.querySelector("#itemModal"), nodes);
    collectTextNodes(document.querySelector("#statusModal"), nodes);
    collectTextNodes(document.querySelector("#hospitalModal"), nodes);
    collectTextNodes(document.querySelector("#factoryModal"), nodes);
    collectTextNodes(document.querySelector("#placeModal"), nodes);
    collectTextNodes(document.querySelector("#venueModal"), nodes);
    collectTextNodes(document.querySelector("#balanceModal"), nodes);
    collectTextNodes(document.querySelector("#cravingModal"), nodes);
    collectTextNodes(document.querySelector("#deathModal"), nodes);
    collectTextNodes(document.querySelector("#workDrunkModal"), nodes);
    var slots = [];
    for (var n = 0; n < nodes.length; n++) {
      var text = nodes[n].nodeValue || "";
      for (var c = 0; c < text.length; c++) {
        if (isLetter(text.charAt(c))) slots.push({ node: nodes[n], index: c });
      }
    }
    if (!slots.length) return;
    var count = Math.max(1, Math.round(slots.length * scrambleRatio(drunkFxDegree)));
    if (count > slots.length) count = slots.length;
    for (var s = slots.length - 1; s > 0; s--) {
      var j = Math.floor(Math.random() * (s + 1));
      var tmp = slots[s];
      slots[s] = slots[j];
      slots[j] = tmp;
    }
    var changed = {};
    for (var k = 0; k < count; k++) {
      var slot = slots[k];
      var key = nodes.indexOf(slot.node);
      if (!changed[key]) changed[key] = slot.node.nodeValue;
      var chars = changed[key].split("");
      chars[slot.index] = randomLetter(chars[slot.index]);
      changed[key] = chars.join("");
    }
    for (var id in changed) {
      var node = nodes[id];
      scrambledNodes.push({ node: node, text: node.nodeValue, shown: changed[id] });
      node.nodeValue = changed[id];
    }
  }

  function scheduleScramble() {
    if (scrambleTimer) window.clearTimeout(scrambleTimer);
    scrambleTimer = 0;
    if (drunkFxDegree < 3) {
      restoreScramble();
      return;
    }
    scrambleLetters();
    scrambleTimer = window.setTimeout(scheduleScramble, scrambleDelay(drunkFxDegree));
  }

  function setDrunkFx(degree) {
    degree = Math.max(0, Math.min(5, Math.floor(Number(degree) || 0)));
    if (degree === drunkFxDegree) {
      if (degree > 0) startNeon();
      return;
    }
    drunkFxDegree = degree;
    if (degree <= 0 || reduceMotion) {
      if (neonFrame) window.cancelAnimationFrame(neonFrame);
      neonFrame = 0;
      resetNeon();
    } else startNeon();
    scheduleScramble();
  }

  function syncClock() {
    return new Promise(function (resolve) {
      var done = false;
      function attempt() {
        fetch(TIME_URL, { cache: "no-store" }).then(function (response) {
          if (!response.ok) throw new Error("time");
          return response.json();
        }).then(function (data) {
          var epoch = Number(data.epochMs);
          if (!Number.isFinite(epoch)) throw new Error("epoch");
          epochMs = epoch;
          if (Number.isFinite(Number(data.minuteMs)) && Number(data.minuteMs) > 0) {
            MINUTE_MS = Number(data.minuteMs);
          }
          if (Number.isFinite(Number(data.nowMs))) skewMs = Number(data.nowMs) - Date.now();
          renderClock();
          if (!done) {
            done = true;
            resolve();
          }
        }).catch(function () {
          window.setTimeout(attempt, 5000);
        });
      }
      attempt();
    });
  }

  function render() {
    balanceEl.textContent = formatCompact(state.money);
    fullBalanceEl.textContent = formatFull(state.money);
    renderEnergy();
    renderVitals();
    placeEl.textContent = state.location;
    placeBalanceEl.textContent = formatCompact(state.money);
  }

  function telegramUser() {
    var tg = window.Telegram && window.Telegram.WebApp;
    var user = tg && tg.initDataUnsafe && tg.initDataUnsafe.user;
    if (!tg || !tg.initData || !user || !user.id) return null;
    return user;
  }

  function localTester() {
    if (telegramUser()) return false;
    var host = location.hostname;
    return host === "127.0.0.1" || host === "localhost" || host === "::1";
  }

  function playerName() {
    if (localTester()) return "Смотритель";
    var user = telegramUser();
    if (!user) return "Игрок";
    if (user.username) return user.username;
    var named = [user.first_name, user.last_name].filter(Boolean).join(" ");
    return named || "Игрок";
  }

  function readTheme() {
    try { localStorage.setItem(THEME_KEY, "dark"); } catch (error) { /* хранилище недоступно */ }
    return "dark";
  }

  function systemDark() {
    var tg = window.Telegram && window.Telegram.WebApp;
    if (tg && tg.colorScheme) return tg.colorScheme === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  function themeIsDark() {
    if (themeChoice === "dark") return true;
    if (themeChoice === "light") return false;
    return systemDark();
  }

  function paintThemeButtons() {
    var buttons = themeChoices.querySelectorAll("[data-theme]");
    for (var i = 0; i < buttons.length; i++) {
      var on = buttons[i].dataset.theme === themeChoice;
      buttons[i].classList.toggle("is-on", on);
      buttons[i].setAttribute("aria-pressed", on ? "true" : "false");
    }
  }

  function setThemeChoice(next) {
    if (next === "light") {
      openThemeDevModal();
      return;
    }
    if (next !== "dark" && next !== "light" && next !== "system") return;
    themeChoice = "dark";
    try { localStorage.setItem(THEME_KEY, "dark"); } catch (error) { /* хранилище недоступно */ }
    applyTheme();
    paintThemeButtons();
  }

  function showPage(page) {
    if (page !== "home" && page !== "settings" && page !== "map" && page !== "inventory") return;
    if (page !== "home" && !overlay.hidden) {
      overlay.classList.remove("is-shown");
      overlay.hidden = true;
      document.body.classList.remove("modal-open");
      resetTransfer();
    }
    homeScreen.hidden = page !== "home";
    mapScreen.hidden = page !== "map";
    settingsScreen.hidden = page !== "settings";
    inventoryScreen.hidden = page !== "inventory";
    if (cravingButton) cravingButton.hidden = page !== "home";
    stage.classList.toggle("show-settings", page === "settings");
    stage.classList.toggle("show-inventory", page === "inventory");
    stage.classList.toggle("show-map", page === "map");
    if (page === "inventory") paintInventory();
    app.classList.toggle("is-map", page === "map");
    if (!placeOverlay.hidden) closePlaceModal(true);
    if (!venueOverlay.hidden) closeVenueModal(true);
    if (!factoryOverlay.hidden) closeFactoryModal(true);
    if (!shopOverlay.hidden) closeShopModal(true);
    if (!itemOverlay.hidden) closeItemModal(true);
    if (!statusOverlay.hidden) closeStatusModal(true);
    if (!energyOverlay.hidden) closeEnergyModal();
    if (!themeDevOverlay.hidden) closeThemeDevModal();
    if (!cravingOverlay.hidden) closeCravingModal();
    if (workDrunkOverlay && !workDrunkOverlay.hidden) closeWorkDrunkModal();
    if (page === "map") {
      holdTelegram();
      window.requestAnimationFrame(function () { layoutMap(true); });
    }
    var buttons = dock.querySelectorAll("[data-page]");
    for (var i = 0; i < buttons.length; i++) {
      if (buttons[i].dataset.page === page) buttons[i].setAttribute("aria-current", "page");
      else buttons[i].removeAttribute("aria-current");
    }
  }

  /* Карта больше окна над меню: её двигают, а не ужимают в рамку. */
  function mapIsWide() {
    return document.documentElement.classList.contains("theme-dark") &&
      window.matchMedia("(min-width: 700px) and (orientation: landscape)").matches;
  }

  function mapSpace() {
    return mapIsWide() ? { w: MAP_WIDE_W, h: MAP_WIDE_H } : { w: MAP_W, h: MAP_H };
  }

  function mapSample() {
    var wide = mapIsWide();
    for (var i = 0; i < mapImages.length; i++) {
      var img = mapImages[i];
      if (!img.naturalWidth) continue;
      if (wide && img.classList.contains("city-map-wide")) return img;
      if (!wide && img.classList.contains("city-map-dark") && document.documentElement.classList.contains("theme-dark")) return img;
      if (!wide && img.classList.contains("city-map-light") && !document.documentElement.classList.contains("theme-dark")) return img;
    }
    for (var j = 0; j < mapImages.length; j++) {
      if (mapImages[j].naturalWidth) return mapImages[j];
    }
    return null;
  }

  function mapViewBox() {
    return { w: mapScreen.clientWidth, h: mapScreen.clientHeight };
  }

  function clampMap() {
    var view = mapViewBox();
    if (mapW <= view.w) mapX = (view.w - mapW) / 2;
    else mapX = Math.min(0, Math.max(view.w - mapW, mapX));
    if (mapH <= view.h) mapY = (view.h - mapH) / 2;
    else mapY = Math.min(0, Math.max(view.h - mapH, mapY));
  }

  function paintMap() {
    mapPlane.style.transform = "translate3d(" + mapX + "px," + mapY + "px,0)";
  }

  function layoutMap(reset) {
    if (mapScreen.hidden) return;
    syncMapMode();
    var sample = mapSample();
    var view = mapViewBox();
    if (!sample || !view.w || !view.h) return;
    var scale = Math.max(view.w / sample.naturalWidth, view.h / sample.naturalHeight, mapIsWide() ? 0 : 1);
    mapW = sample.naturalWidth * scale;
    mapH = sample.naturalHeight * scale;
    mapPlane.style.setProperty("--map-unit", (mapW / mapSpace().w) + "px");
    mapPlane.classList.toggle("is-wide", mapIsWide());
    for (var i = 0; i < mapImages.length; i++) {
      mapImages[i].style.width = mapW + "px";
      mapImages[i].style.height = mapH + "px";
    }
    if (reset) {
      mapX = (view.w - mapW) / 2;
      mapY = mapIsWide() ? (view.h - mapH) / 2 : 0;
    }
    clampMap();
    paintMap();
  }

  function endMapDrag(event) {
    if (!mapDrag || (event && mapDrag.id !== event.pointerId)) return;
    var moved = mapDrag.moved;
    mapDrag = null;
    mapScreen.classList.remove("is-panning");
    if (!moved) return;
    mapMoved = true;
    window.setTimeout(function () { mapMoved = false; }, 0);
  }

  mapScreen.addEventListener("pointerdown", function (event) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    mapDrag = { id: event.pointerId, x: event.clientX, y: event.clientY, ox: mapX, oy: mapY, moved: false };
  });

  mapScreen.addEventListener("pointermove", function (event) {
    if (!mapDrag || mapDrag.id !== event.pointerId) return;
    var dx = event.clientX - mapDrag.x;
    var dy = event.clientY - mapDrag.y;
    if (!mapDrag.moved) {
      if (dx * dx + dy * dy < 64) return;
      mapDrag.moved = true;
      mapScreen.classList.add("is-panning");
      try { mapScreen.setPointerCapture(event.pointerId); } catch (error) { /* жест без захвата */ }
    }
    mapX = mapDrag.ox + dx;
    mapY = mapDrag.oy + dy;
    clampMap();
    paintMap();
  });

  mapScreen.addEventListener("pointerup", endMapDrag);
  mapScreen.addEventListener("pointercancel", endMapDrag);
  mapScreen.addEventListener("contextmenu", function (event) { event.preventDefault(); });
  mapScreen.addEventListener("touchmove", function (event) {
    if (event.cancelable) event.preventDefault();
  }, { passive: false });

  for (var mapIndex = 0; mapIndex < mapImages.length; mapIndex++) {
    mapImages[mapIndex].addEventListener("load", function () {
      if (!mapScreen.hidden) layoutMap(mapW === 0);
    });
  }

  if (typeof ResizeObserver === "function") {
    new ResizeObserver(function () {
      if (!mapScreen.hidden) layoutMap(false);
    }).observe(mapScreen);
  }

  window.addEventListener("resize", function () {
    syncMapMode();
  });

  function applyTheme() {
    var dark = themeIsDark();
    document.documentElement.classList.toggle("theme-dark", dark);
    document.documentElement.classList.toggle("theme-light", !dark);
    document.body.classList.toggle("theme-dark", dark);
    document.body.classList.toggle("theme-light", !dark);
    var background = dark ? "#05060a" : "#f4f6fb";
    var themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.content = background;
    paintIcons();
    var tg = window.Telegram && window.Telegram.WebApp;
    if (!tg) return;
    try { tg.setHeaderColor(background); } catch (error) { /* старые клиенты */ }
    try { tg.setBackgroundColor(background); } catch (error) { /* старые клиенты */ }
    try { tg.setBottomBarColor(background); } catch (error) { /* старые клиенты */ }
  }

  var closeToken = 0;

  function resetTransfer() {
    transferToggle.hidden = false;
    transferForm.hidden = true;
    transferForm.reset();
    transferStatus.textContent = "";
  }

  function openBalance() {
    closeToken += 1;
    resetTransfer();
    overlay.hidden = false;
    document.body.classList.add("modal-open");
    window.requestAnimationFrame(function () {
      overlay.classList.add("is-shown");
    });
    closeBalance.focus();
  }

  function closeBalanceModal() {
    var token = closeToken + 1;
    closeToken = token;
    overlay.classList.remove("is-shown");
    window.setTimeout(function () {
      if (token !== closeToken) return;
      overlay.hidden = true;
      if (placeOverlay.hidden && factoryOverlay.hidden && energyOverlay.hidden) document.body.classList.remove("modal-open");
      resetTransfer();
      balanceButton.focus();
    }, 280);
  }

  balanceButton.addEventListener("click", openBalance);
  closeBalance.addEventListener("click", closeBalanceModal);
  overlay.addEventListener("click", function (event) {
    if (event.target === overlay) closeBalanceModal();
  });
  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    if (!itemOverlay.hidden) closeItemModal(false);
    else if (!statusOverlay.hidden) closeStatusModal(false);
    else if (!shopOverlay.hidden) closeShopModal(false);
    else if (!placeOverlay.hidden) closePlaceModal(false);
    else if (!themeDevOverlay.hidden) closeThemeDevModal();
    else if (!cravingOverlay.hidden) closeCravingModal();
    else if (workDrunkOverlay && !workDrunkOverlay.hidden) closeWorkDrunkModal();
    else if (!overlay.hidden) closeBalanceModal();
  });

  transferToggle.addEventListener("click", function () {
    transferToggle.hidden = true;
    transferForm.hidden = false;
    transferForm.elements.to.focus();
  });

  transferForm.addEventListener("submit", function (event) {
    event.preventDefault();
    var who = transferForm.elements.to.value.trim();
    var amount = transferForm.elements.amount.value.trim().replace(",", ".");
    if (!who) {
      transferStatus.textContent = "Введите ник.";
      return;
    }
    if (!/^\d+(\.\d{1,2})?$/.test(amount) || Number(amount) <= 0) {
      transferStatus.textContent = "Введите сумму.";
      return;
    }
    var button = transferForm.querySelector("button[type='submit']");
    button.disabled = true;
    transferStatus.textContent = "";
    postPlayer({ transfer: who, amountCents: Math.round(Number(amount) * 100) }).then(function (result) {
      button.disabled = false;
      if (!result.ok) {
        var message = "Не удалось перевести.";
        if (result.error === "missing") message = "Игрок не найден.";
        else if (result.error === "ambiguous") message = "Этот ник носят несколько игроков.";
        else if (result.error === "self") message = "Нельзя перевести себе.";
        else if (result.error === "funds") message = "Не хватает денег.";
        transferStatus.textContent = message;
        return;
      }
      applyPlayer(result.data);
      transferForm.reset();
      transferStatus.textContent = "Переведено.";
    });
  });

  dock.addEventListener("click", function (event) {
    var button = event.target.closest("[data-page]");
    if (!button) return;
    showPage(button.dataset.page);
  });

  themeChoices.addEventListener("click", function (event) {
    var button = event.target.closest("[data-theme]");
    if (button) setThemeChoice(button.dataset.theme);
  });

  var ICONS = {
    coin: "монетка.png",
    factory: "промышленность.png",
    bottle: "водка.png",
    bread: "хлеб.png",
    shirt: "майка.png",
    fist: "кулак.png",
    chip: "покерная фишка.png",
    ambulance: "скорая.png",
    car: "машина.png",
    dumbbell: "гантеля.png",
    person: "вы здесь.png",
    glass: "вино.png"
  };

  var ICONS_LIGHT = {
    coin: "монетка бел.png",
    factory: "промышленность бел.png",
    bottle: "водка бел.png",
    bread: "хлеб бел.png",
    shirt: "майка бел.png",
    fist: "кулак бел.png",
    chip: "покерная фишка бел.png",
    ambulance: "скорая бел.png",
    car: "машина бел.png",
    dumbbell: "гантеля бел.png",
    glass: "вино бел.png"
  };

  function iconFile(kind) {
    if (!themeIsDark() && ICONS_LIGHT[kind]) return ICONS_LIGHT[kind];
    return ICONS[kind];
  }

  function paintIcons() {
    var nodes = document.querySelectorAll("img.spot-ico[data-icon]");
    for (var i = 0; i < nodes.length; i++) {
      var file = iconFile(nodes[i].getAttribute("data-icon"));
      if (!file) continue;
      var next = encodeURI("img/" + file);
      if (nodes[i].src.indexOf(encodeURI(file)) === -1) nodes[i].src = next;
    }
  }

  var DISTRICTS = [
    {
      name: "Старый город",
      x: 94, y: 616, w: 69, h: 40,
      wide: { x: 430, y: 349, w: 52, h: 29 },
      places: [
        ["coin", "Аукцион"],
        ["factory", "Завод", true],
        ["glass", "Бар"],
        ["bottle", "Алкогольный магазин", true],
        ["bread", "Продуктовый магазин", true],
        ["shirt", "Магазин одежды"]
      ]
    },
    {
      name: "Западные кварталы",
      x: 58, y: 875, w: 95, h: 35,
      wide: { x: 405, y: 494, w: 72, h: 25 },
      places: [
        ["fist", "Переулок кулаков"],
        ["bread", "Продуктовый магазин", true]
      ]
    },
    {
      name: "Южный район",
      x: 204, y: 1167, w: 68, h: 34,
      wide: { x: 522, y: 656, w: 53, h: 25 },
      places: [
        ["glass", "Бар"],
        ["bottle", "Алкогольный магазин", true],
        ["bread", "Продуктовый магазин", true],
        ["chip", "Казино"],
        ["shirt", "Магазин одежды"]
      ]
    },
    {
      name: "Княжий остров",
      x: 399, y: 749, w: 73, h: 34,
      wide: { x: 680, y: 423, w: 55, h: 25 },
      places: [["glass", "Бар"]]
    },
    {
      name: "Центральный район",
      x: 415, y: 552, w: 128, h: 38,
      wide: { x: 694, y: 313, w: 97, h: 27 },
      places: [
        ["ambulance", "Больница", true],
        ["bottle", "Алкогольный магазин", true],
        ["bread", "Продуктовый магазин", true],
        ["shirt", "Магазин одежды"],
        ["car", "Автосалон"],
        ["glass", "Бар"],
        ["dumbbell", "Зал"]
      ]
    },
    { name: "Северные холмы", x: 467, y: 214, w: 90, h: 34, places: [], wide: { x: 733, y: 124, w: 68, h: 25 } },
    { name: "Светломорская бухта", x: 69, y: 417, w: 179, h: 42, places: [], closed: true, wide: { x: 271, y: 248, w: 146, h: 33 } },
    { name: "Порт и судоверфи", x: 602, y: 747, w: 102, h: 37, places: [], wide: { x: 847, y: 422, w: 78, h: 27 } },
    { name: "Ботанический сад", x: 209, y: 953, w: 136, h: 41, places: [], wide: { x: 526, y: 537, w: 103, h: 30 } },
    { name: "Мыс Светлый", x: 566, y: 1057, w: 80, h: 34, places: [], wide: { x: 818, y: 595, w: 61, h: 25 } }
  ];

  function badge(kind) {
    var icon = iconFile(kind);
    if (!icon) return "";
    if (icon.charAt(0) === "<") return '<span class="spot-ico">' + icon + "</span>";
    return '<img class="spot-ico" src="' + encodeURI("img/" + icon) + '" alt="" draggable="false" data-icon="' + kind + '">';
  }

  function districtByName(name) {
    for (var i = 0; i < DISTRICTS.length; i++) {
      if (DISTRICTS[i].name === name) return DISTRICTS[i];
    }
    return null;
  }

  function placeAllowed(name) {
    return !!districtByName(name);
  }

  function districtBox(spot) {
    if (mapIsWide() && spot.wide) return spot.wide;
    return spot;
  }

  function buildMarkers() {
    var space = mapSpace();
    mapMarkers.textContent = "";
    for (var i = 0; i < DISTRICTS.length; i++) {
      var spot = DISTRICTS[i];
      var box = districtBox(spot);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "spot";
      btn.dataset.place = spot.name;
      btn.setAttribute("aria-label", spot.name);
      btn.style.left = (box.x / space.w * 100) + "%";
      btn.style.top = (box.y / space.h * 100) + "%";
      btn.style.width = (box.w / space.w * 100) + "%";
      btn.style.height = (box.h / space.h * 100) + "%";
      var icons = "";
      for (var j = 0; j < spot.places.length; j++) icons += badge(spot.places[j][0]);
      btn.innerHTML = '<span class="spot-here">' + badge("person") + "</span>" +
        (icons ? '<span class="spot-icons">' + icons + "</span>" : "");
      if (spot.closed) {
        btn.disabled = true;
        btn.classList.add("is-closed");
      } else {
        btn.addEventListener("click", function (event) {
          if (mapMoved) {
            event.preventDefault();
            return;
          }
          openPlace(districtByName(this.dataset.place));
        });
      }
      mapMarkers.appendChild(btn);
    }
  }

  var mapWideOn = null;

  function syncMapMode() {
    var wide = mapIsWide();
    if (mapWideOn === wide) return;
    mapWideOn = wide;
    buildMarkers();
    paintIcons();
    markHere();
    if (!mapScreen.hidden) layoutMap(true);
  }

  function markHere() {
    var buttons = mapMarkers.querySelectorAll(".spot");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].classList.toggle("is-here", buttons[i].dataset.place === state.location);
    }
  }

  function openPlace(spot) {
    if (!spot || spot.closed || document.documentElement.classList.contains("needs-telegram")) return;
    chosenPlace = spot;
    placeToken += 1;
    placeTitle.textContent = spot.name;
    placeStatus.textContent = "";
    goButton.disabled = false;
    var here = spot.name === state.location;
    goButton.classList.toggle("is-idle", here);
    taxiButton.classList.toggle("is-idle", here);
    placeList.textContent = "";
    for (var i = 0; i < spot.places.length; i++) {
      var item = document.createElement("li");
      item.innerHTML = badge(spot.places[i][0]);
      var label = document.createElement("span");
      label.textContent = venueTravelName(spot.name, spot.places[i][1]);
      item.appendChild(label);
      placeList.appendChild(item);
    }
    render();
    renderClock();
    placeOverlay.hidden = false;
    document.body.classList.add("modal-open");
    window.requestAnimationFrame(function () { placeOverlay.classList.add("is-shown"); });
    closePlace.focus();
  }

  function closePlaceModal(immediate) {
    var token = placeToken + 1;
    placeToken = token;
    placeOverlay.classList.remove("is-shown");
    if (immediate) {
      placeOverlay.hidden = true;
      if (overlay.hidden && venueOverlay.hidden && factoryOverlay.hidden && energyOverlay.hidden) document.body.classList.remove("modal-open");
      return;
    }
    window.setTimeout(function () {
      if (token !== placeToken) return;
      placeOverlay.hidden = true;
      if (overlay.hidden && venueOverlay.hidden && factoryOverlay.hidden && energyOverlay.hidden) document.body.classList.remove("modal-open");
    }, 280);
  }

  function shopTitle(districtName, venueName) {
    var shop = SHOPS[districtName];
    if (!shop) return "";
    if (venueName === ALCO_SPOT) return shop.alco || "";
    if (venueName === FOOD_SPOT) return shop.food || "";
    return "";
  }

  function saleTitle(districtName, venueName) {
    if (venueName === "Больница") return "Больница";
    return shopTitle(districtName, venueName);
  }

  function venueTravelName(districtName, venueName) {
    var named = shopTitle(districtName, venueName);
    if (!named) return venueName;
    if (venueName === ALCO_SPOT) return "Алкогольный магазин «" + named + "»";
    return "Продуктовый магазин «" + named + "»";
  }

  function venueHereName(districtName, venueName) {
    return shopTitle(districtName, venueName) || venueName;
  }

  function venueEntry(districtName, venueName) {
    var district = districtByName(districtName);
    if (!district) return null;
    for (var i = 0; i < district.places.length; i++) {
      if (district.places[i][1] === venueName) return district.places[i];
    }
    return null;
  }

  function knownSpot(districtName, venueName) {
    return !!venueEntry(districtName, venueName);
  }

  function readTestState() {
    var now = Date.now();
    var saved = {
      location: HOME_PLACE, spot: "", energy: 100, energyAt: now, money: 0, workHours: 0, workStarted: 0, workEnergy: 0,
      hp: 100, hpAt: now, withdrawalAt: now, withdrawal: 0, cravingTenths: 0, cravingAt: now, moodTenths: 0, drunkTenths: 0, drunkAt: now,
      inventory: {}, opened: {}, openId: "", openMl: 0, openPrice: 0, workMood: 0, drinkLog: [], smokeLog: [],
      dead: false, deathFee: 0, seenAt: now, inApp: false
    };
    try {
      var oldPlace = localStorage.getItem(TEST_PLACE_KEY);
      if (placeAllowed(oldPlace)) saved.location = oldPlace;
      var raw = localStorage.getItem(TEST_STATE_KEY);
      if (raw) {
        var data = JSON.parse(raw);
        if (placeAllowed(data.location)) saved.location = data.location;
        if (knownSpot(saved.location, data.spot)) saved.spot = data.spot;
        if (Number.isFinite(Number(data.energy))) saved.energy = Number(data.energy);
        if (Number.isFinite(Number(data.energyAt))) saved.energyAt = Number(data.energyAt);
        if (Number.isFinite(Number(data.money))) saved.money = Number(data.money);
        if (Number.isInteger(Number(data.workHours)) && Number(data.workHours) >= 1 && Number(data.workHours) <= 8) saved.workHours = Number(data.workHours);
        if (Number.isFinite(Number(data.workStarted))) saved.workStarted = Number(data.workStarted);
        if (Number.isFinite(Number(data.workEnergy))) saved.workEnergy = Number(data.workEnergy);
        if (Number.isFinite(Number(data.hp))) saved.hp = Number(data.hp);
        if (Number.isFinite(Number(data.hpAt))) saved.hpAt = Number(data.hpAt);
        if (Number.isFinite(Number(data.withdrawalAt))) saved.withdrawalAt = Number(data.withdrawalAt);
        if (Number.isFinite(Number(data.withdrawal))) saved.withdrawal = Number(data.withdrawal);
        else saved.withdrawal = withdrawalTenths(saved.withdrawalAt, now) / 10;
        if (Number.isFinite(Number(data.cravingTenths))) saved.cravingTenths = Number(data.cravingTenths);
        if (Number.isFinite(Number(data.cravingAt))) saved.cravingAt = Number(data.cravingAt);
        else saved.cravingAt = now;
        if (Number.isFinite(Number(data.moodTenths))) saved.moodTenths = Number(data.moodTenths);
        if (Number.isFinite(Number(data.drunkTenths))) saved.drunkTenths = Number(data.drunkTenths);
        if (Number.isFinite(Number(data.drunkAt))) saved.drunkAt = Number(data.drunkAt);
        else saved.drunkAt = saved.withdrawalAt;
        if (data.inventory && typeof data.inventory === "object") saved.inventory = data.inventory;
        saved.opened = readOpened(data);
        if (Number.isFinite(Number(data.workMood))) saved.workMood = Number(data.workMood);
        if (Array.isArray(data.drinkLog)) saved.drinkLog = data.drinkLog;
        if (Array.isArray(data.smokeLog)) saved.smokeLog = data.smokeLog;
        if (data.dead) saved.dead = true;
        if (Number.isFinite(Number(data.deathFee))) saved.deathFee = Number(data.deathFee);
        if (Number.isFinite(Number(data.seenAt))) saved.seenAt = Number(data.seenAt);
        saved.inApp = !!data.inApp;
      }
    } catch (error) { /* хранилище недоступно */ }
    return saved;
  }

  function saveTestState() {
    var power = settledPower();
    var vitals = commitVitals();
    if (!state.workHours) {
      state.energy = power.energy;
      state.energyAt = power.energyAt;
    }
    state.seenAt = Date.now();
    try {
      localStorage.setItem(TEST_PLACE_KEY, state.location);
      localStorage.setItem(TEST_STATE_KEY, JSON.stringify({
        location: state.location,
        spot: state.spot,
        energy: state.workHours ? state.workEnergy : state.energy,
        energyAt: state.workHours ? state.workStarted : state.energyAt,
        money: state.money,
        workHours: state.workHours,
        workStarted: state.workStarted,
        workEnergy: state.workEnergy,
        hp: vitals.hp,
        hpAt: vitals.hpAt,
        withdrawalAt: vitals.withdrawalAt,
        withdrawal: vitals.withdrawalTenths / 10,
        cravingTenths: vitals.cravingTenths,
        cravingAt: vitals.cravingAt,
        moodTenths: vitals.moodTenths,
        drunkTenths: vitals.drunkTenths,
        drunkAt: vitals.drunkAt,
        inventory: state.inventory,
        opened: state.opened,
        workMood: state.workMood,
        drinkLog: pruneDrinkLog(nowMs()),
        smokeLog: pruneSmokeLog(nowMs()),
        dead: state.dead,
        deathFee: state.deathFee,
        seenAt: state.seenAt,
        inApp: state.inApp && !document.hidden
      }));
    } catch (error) { /* хранилище недоступно */ }
  }

  function applyPlayer(data) {
    if (!data || !placeAllowed(data.location)) return;
    state.location = data.location;
    state.spot = knownSpot(data.location, data.spot) ? data.spot : "";
    if (Number.isFinite(Number(data.energy))) state.energy = Number(data.energy);
    if (Number.isFinite(Number(data.energyMax)) && Number(data.energyMax) > 0) state.energyMax = Number(data.energyMax);
    if (Number.isFinite(Number(data.energyAt))) state.energyAt = Number(data.energyAt);
    if (Number.isFinite(Number(data.regenMinutes)) && Number(data.regenMinutes) > 0) {
      state.regenMinutes = Number(data.regenMinutes);
    }
    if (Number.isFinite(Number(data.moneyCents))) state.money = Number(data.moneyCents) / 100;
    state.workHours = Number(data.workHours) >= 1 && Number(data.workHours) <= 8 ? Number(data.workHours) : 0;
    state.workStarted = state.workHours ? Number(data.workStarted) || 0 : 0;
    state.workEnergy = state.workHours ? Number(data.workEnergy) || 0 : 0;
    if (state.workHours) state.energy = state.workEnergy;
    if (Number.isFinite(Number(data.hp))) state.hp = Number(data.hp);
    if (Number.isFinite(Number(data.hpMax)) && Number(data.hpMax) > 0) state.hpMax = Number(data.hpMax);
    if (Number.isFinite(Number(data.hpAt))) state.hpAt = Number(data.hpAt);
    if (Number.isFinite(Number(data.withdrawalAt))) state.withdrawalAt = Number(data.withdrawalAt);
    if (Number.isFinite(Number(data.withdrawalTenths))) state.withdrawal = Number(data.withdrawalTenths) / 10;
    if (Number.isFinite(Number(data.cravingTenths))) state.cravingTenths = Number(data.cravingTenths);
    if (Number.isFinite(Number(data.cravingAt))) state.cravingAt = Number(data.cravingAt);
    else state.cravingAt = nowMs();
    if (Number.isFinite(Number(data.moodTenths))) state.moodTenths = Number(data.moodTenths);
    if (Number.isFinite(Number(data.drunkTenths))) state.drunkTenths = Number(data.drunkTenths);
    if (Number.isFinite(Number(data.drunkAt))) state.drunkAt = Number(data.drunkAt);
    else state.drunkAt = state.withdrawalAt;
    state.inventory = data.inventory && typeof data.inventory === "object" ? data.inventory : {};
    state.opened = readOpened(data);
    state.drinkLog = Array.isArray(data.drinkLog) ? data.drinkLog : [];
    state.smokeLog = Array.isArray(data.smokeLog) ? data.smokeLog : [];
    state.dead = !!data.dead;
    state.deathFee = Number(data.deathFee) || 0;
    state.seenAt = nowMs();
    state.inApp = true;
    if (!state.dead && Number(data.withdrawalTenths) <= 0) resetWithdrawalBar();
    render();
    renderWork();
    renderVenues();
    markHere();
    if (!inventoryScreen.hidden) paintInventory();
    if (!shopOverlay.hidden) paintShop();
    if (state.dead) openDeath();
    else closeDeath();
    if (data.workDrunk) openWorkDrunkModal();
  }

  function postPlayer(body) {
    var tg = window.Telegram && window.Telegram.WebApp;
    if (!telegramUser() || !tg) return Promise.resolve({ ok: false, error: "auth" });
    return fetch(PLAYER_URL, {
      method: "POST",
      cache: "no-store",
      headers: {
        "content-type": "application/json",
        "x-telegram-init-data": tg.initData
      },
      body: JSON.stringify(body)
    }).then(function (response) {
      return response.json().catch(function () { return {}; }).then(function (data) {
        return { ok: response.ok, data: data, error: data && data.error };
      });
    }).catch(function () {
      return { ok: false, error: "network" };
    });
  }

  function loadPlayer() {
    return new Promise(function (resolve) {
      var tg = window.Telegram && window.Telegram.WebApp;
      if (!tg || !telegramUser()) {
        resolve();
        return;
      }
      var done = false;
      function attempt() {
        fetch(PLAYER_URL, {
          cache: "no-store",
          headers: { "x-telegram-init-data": tg.initData }
        }).then(function (response) {
          if (!response.ok) throw new Error("player");
          return response.json();
        }).then(function (data) {
          applyPlayer(data);
          if (!done) {
            done = true;
            resolve();
          }
        }).catch(function () {
          window.setTimeout(attempt, 5000);
        });
      }
      attempt();
    });
  }

  function renderVenues() {
    var district = districtByName(state.location);
    var places = district && district.places ? district.places : [];
    if (!knownSpot(state.location, state.spot)) state.spot = "";
    venueRail.textContent = "";
    for (var i = 0; i < places.length; i++) {
      var entry = places[i];
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "venue-btn";
      btn.dataset.venue = entry[1];
      btn.setAttribute("aria-label", venueTravelName(state.location, entry[1]));
      if (entry[1] === state.spot) btn.classList.add("is-here");
      btn.innerHTML = badge(entry[0]);
      btn.addEventListener("click", function () {
        if (this.dataset.venue === "Завод" && state.spot === "Завод") openFactory();
        else if (this.dataset.venue === "Больница" && state.spot === "Больница") openHospital();
        else if ((this.dataset.venue === ALCO_SPOT || this.dataset.venue === FOOD_SPOT) && state.spot === this.dataset.venue) openShop();
        else openVenue(this.dataset.venue);
      });
      venueRail.appendChild(btn);
    }
    hereVenue.hidden = !state.spot;
    hereVenue.textContent = state.spot ? venueHereName(state.location, state.spot) : "";
  }

  function openVenue(name) {
    var entry = venueEntry(state.location, name);
    if (!entry || document.documentElement.classList.contains("needs-telegram")) return;
    chosenVenue = entry;
    venueToken += 1;
    venueTitle.textContent = venueTravelName(state.location, entry[1]);
    venueIcon.innerHTML = badge(entry[0]);
    venueDesc.textContent = "";
    venueStatus.textContent = "";
    renderEnergy();
    var here = entry[1] === state.spot;
    var ready = entry[2] === true;
    venueGo.classList.toggle("is-idle", !ready || here);
    venueGo.classList.toggle("show-cost", !here);
    venueGo.disabled = false;
    venueOverlay.hidden = false;
    document.body.classList.add("modal-open");
    window.requestAnimationFrame(function () { venueOverlay.classList.add("is-shown"); });
    closeVenue.focus();
  }

  function closeVenueModal(immediate) {
    var token = venueToken + 1;
    venueToken = token;
    venueOverlay.classList.remove("is-shown");
    if (immediate) {
      venueOverlay.hidden = true;
      if (overlay.hidden && placeOverlay.hidden && factoryOverlay.hidden && energyOverlay.hidden) document.body.classList.remove("modal-open");
      return;
    }
    window.setTimeout(function () {
      if (token !== venueToken) return;
      venueOverlay.hidden = true;
      if (overlay.hidden && placeOverlay.hidden && factoryOverlay.hidden && energyOverlay.hidden) document.body.classList.remove("modal-open");
    }, 280);
  }

  function travel() {
    if (!chosenPlace || chosenPlace.name === state.location || goButton.disabled) return;
    if (state.dead) return;
    if (state.workHours) {
      placeStatus.textContent = "Сейчас вы на работе.";
      return;
    }
    var name = chosenPlace.name;
    var token = placeToken;
    goButton.disabled = true;
    placeStatus.textContent = "";
    var finish = function (ok, resultError) {
      if (token !== placeToken) return;
      goButton.disabled = false;
      if (!ok) {
        placeStatus.textContent = resultError === "work" ? "Сейчас вы на работе." : "Не удалось отправиться.";
        return;
      }
      state.location = name;
      state.spot = "";
      render();
      renderVenues();
      markHere();
      closePlaceModal(true);
      showPage("home");
    };
    if (localTester()) {
      state.location = name;
      state.spot = "";
      saveTestState();
      finish(true);
      return;
    }
    postPlayer({ location: name }).then(function (result) {
      if (result.ok) applyPlayer(result.data);
      finish(result.ok, result.error);
    });
  }

  function moveToVenue() {
    if (!chosenVenue || venueGo.classList.contains("is-idle") || venueGo.disabled) return;
    if (state.dead) return;
    if (state.workHours) {
      venueStatus.textContent = "Сейчас вы на работе.";
      return;
    }
    var power = settledPower();
    if (power.energy < MOVE_COST) {
      venueStatus.textContent = "Не хватает энергии.";
      return;
    }
    var name = chosenVenue[1];
    var token = venueToken;
    venueGo.disabled = true;
    venueStatus.textContent = "";
    var finish = function (ok, error) {
      if (token !== venueToken) return;
      venueGo.disabled = false;
      if (!ok) {
        venueStatus.textContent = error === "energy" ? "Не хватает энергии." : error === "work" ? "Сейчас вы на работе." : "Не удалось отправиться.";
        return;
      }
      closeVenueModal(true);
    };
    if (localTester()) {
      state.energy = power.energy - MOVE_COST;
      state.energyAt = power.energyAt;
      state.spot = name;
      saveTestState();
      render();
      renderVenues();
      finish(true);
      return;
    }
    postPlayer({ spot: name }).then(function (result) {
      if (result.ok) applyPlayer(result.data);
      finish(result.ok, result.error);
    });
  }

  function ruCount(n, one, few, many) {
    var n10 = n % 10;
    var n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return one;
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return few;
    return many;
  }

  function workSpan(workedMin, hours) {
    var doneHours = Math.floor(workedMin / 60);
    var minutes = workedMin % 60;
    var ofHours = hours % 10 === 1 && hours % 100 !== 11 ? "часа" : "часов";
    var done = doneHours > 0 ? doneHours + " " + ruCount(doneHours, "час", "часа", "часов") + " " : "";
    return done + minutes + " " + ruCount(minutes, "минута", "минуты", "минут") + " из " + hours + " " + ofHours;
  }

  function formatPay(cents) {
    var abs = Math.abs(cents);
    var whole = Math.floor(abs / 100);
    var frac = abs % 100;
    if (frac === 0) return whole + "$";
    if (frac % 10 === 0) return whole + "." + (frac / 10) + "$";
    return whole + "." + String(frac).padStart(2, "0") + "$";
  }

  function openWorkDrunkModal() {
    if (!workDrunkOverlay || state.dead) return;
    workDrunkOverlay.hidden = false;
    document.body.classList.add("modal-open");
    window.requestAnimationFrame(function () { workDrunkOverlay.classList.add("is-shown"); });
    if (closeWorkDrunk) closeWorkDrunk.focus();
  }

  function closeWorkDrunkModal() {
    if (!workDrunkOverlay || workDrunkOverlay.hidden) return;
    workDrunkOverlay.classList.remove("is-shown");
    workDrunkOverlay.hidden = true;
    if (!modalBusy()) document.body.classList.remove("modal-open");
  }

  function completeShift() {
    if (shiftClosing || !state.workHours) return;
    shiftClosing = true;
    var ending = workProgress(nowMs());
    var drunkStop = !!(ending && ending.drunkStop);
    if (localTester()) {
      applyLocalWorkFinish();
      shiftClosing = false;
      if (!factoryOverlay.hidden) showFactoryView();
      if (drunkStop) openWorkDrunkModal();
      return;
    }
    var tg = window.Telegram && window.Telegram.WebApp;
    if (!tg || !telegramUser()) {
      shiftClosing = false;
      return;
    }
    fetch(PLAYER_URL, {
      cache: "no-store",
      headers: { "x-telegram-init-data": tg.initData }
    }).then(function (response) {
      if (!response.ok) throw new Error("player");
      return response.json();
    }).then(function (data) {
      applyPlayer(data);
      shiftClosing = false;
      if (!factoryOverlay.hidden) showFactoryView();
      if (data && data.workDrunk) openWorkDrunkModal();
    }).catch(function () {
      shiftClosing = false;
    });
  }

  function renderWork() {
    var work = workProgress(nowMs());
    if (work && work.done) {
      completeShift();
      return;
    }
    workStatus.hidden = !work;
    if (!work) return;
    workStatus.textContent = "На работе: " + workSpan(work.workedMin, work.hours);
    if (factoryOverlay.hidden || factoryWork.hidden) return;
    factoryProgressText.textContent = workSpan(work.workedMin, work.hours);
    factoryBar.style.width = (work.ratio * 100).toFixed(2) + "%";
    factoryEarned.textContent = "Можно забрать: " + formatPay(work.earnedCents);
  }

  function paintHours() {
    hourValue.textContent = factoryHours + " " + ruCount(factoryHours, "час", "часа", "часов");
    hourMinus.disabled = factoryHours <= 1;
    hourPlus.disabled = factoryHours >= 8;
  }

  function shiftHours(delta) {
    var next = factoryHours + delta;
    if (next < 1 || next > 8) return;
    factoryHours = next;
    paintHours();
    paintFactoryIdle();
  }

  function paintFactoryIdle() {
    factoryTotal.textContent = "+" + formatPay(factoryHours * 250);
    factoryEnergyCost.textContent = "-" + (factoryHours * FACTORY_ENERGY);
  }

  function showFactoryView() {
    var working = !!state.workHours;
    factoryIdle.hidden = working;
    factoryWork.hidden = !working;
    if (!working) {
      paintHours();
      paintFactoryIdle();
    }
    renderWork();
  }

  function modalBusy() {
    return !overlay.hidden || !placeOverlay.hidden || !venueOverlay.hidden || !factoryOverlay.hidden || !energyOverlay.hidden || !themeDevOverlay.hidden || !cravingOverlay.hidden || !hospitalOverlay.hidden || !deathOverlay.hidden || !shopOverlay.hidden || !itemOverlay.hidden || !statusOverlay.hidden || !!(workDrunkOverlay && !workDrunkOverlay.hidden);
  }

  function paintHospitalShop() {
    if (!hospitalGrid) return;
    hospitalGrid.textContent = "";
    var item = ITEMS.enterosorb;
    if (!item) return;
    hospitalGrid.appendChild(paintTile(item, {
      shop: true,
      price: item.prices["Больница"],
      onClick: function () { openItem({ id: "enterosorb", open: false, shop: true }); }
    }));
  }

  function paintHospital(resetAmount) {
    var vitals = settledVitals();
    var missing = Math.max(0, state.hpMax - vitals.hp);
    var healthy = missing <= 0;
    hospitalHeal.hidden = healthy;
    hospitalHealthy.hidden = !healthy;
    hospitalSum.hidden = healthy;
    hospitalHealBtn.classList.toggle("is-idle", healthy);
    hospitalHealBtn.disabled = healthy;
    paintHospitalShop();
    if (healthy) return;
    if (resetAmount || healAmount < 1 || healAmount > missing) healAmount = 1;
    healRange.min = "1";
    healRange.max = String(missing);
    healRange.value = String(healAmount);
    healMaxEl.textContent = String(missing);
    healValue.textContent = String(healAmount);
    healMinus.disabled = healAmount <= 1;
    healPlus.disabled = healAmount >= missing;
    hospitalHpGain.textContent = "+" + healAmount + " хп";
    hospitalCost.textContent = "-" + (healAmount * HEAL_PRICE) + "$";
  }

  function setHealAmount(next) {
    var missing = Math.max(0, state.hpMax - settledVitals().hp);
    if (missing <= 0) return;
    healAmount = Math.max(1, Math.min(missing, next));
    paintHospital(false);
  }

  function openHospital() {
    if (state.dead || state.spot !== "Больница" || document.documentElement.classList.contains("needs-telegram")) return;
    hospitalToken += 1;
    hospitalStatus.textContent = "";
    hospitalHealBtn.disabled = false;
    paintHospital(true);
    hospitalOverlay.hidden = false;
    document.body.classList.add("modal-open");
    window.requestAnimationFrame(function () { hospitalOverlay.classList.add("is-shown"); });
    closeHospital.focus();
  }

  function closeHospitalModal(immediate) {
    var token = hospitalToken + 1;
    hospitalToken = token;
    hospitalOverlay.classList.remove("is-shown");
    if (immediate) {
      hospitalOverlay.hidden = true;
      if (!modalBusy()) document.body.classList.remove("modal-open");
      return;
    }
    window.setTimeout(function () {
      if (token !== hospitalToken) return;
      hospitalOverlay.hidden = true;
      if (!modalBusy()) document.body.classList.remove("modal-open");
    }, 280);
  }

  function applyLocalDeath() {
    if (state.dead) return;
    var vitals = commitVitals();
    if (vitals.hp > 0) return;
    var work = workProgress(nowMs());
    if (work) {
      state.money += work.earnedCents / 100;
      state.workHours = 0;
      state.workStarted = 0;
      state.workEnergy = 0;
      state.workMood = 0;
    }
    var power = settledPower();
    if (power.energy < 0) {
      state.energy = 0;
      state.energyAt = nowMs();
    }
    state.hp = 0;
    state.dead = true;
    if (state.cravingTenths >= 1000) state.cravingTenths = 900;
    state.cravingAt = nowMs();
    state.drunkTenths = 0;
    state.drunkAt = nowMs();
    if (state.money > DEATH_FEE_BALANCE) {
      state.money -= DEATH_FEE;
      state.deathFee = DEATH_FEE * 100;
    } else {
      state.deathFee = 0;
    }
    saveTestState();
    render();
    renderWork();
    openDeath();
  }

  function noteDeath() {
    if (state.dead) {
      openDeath();
      return;
    }
    if (localTester()) {
      applyLocalDeath();
      return;
    }
    if (deathSyncing || !telegramUser()) return;
    deathSyncing = true;
    postPlayer({ presence: true }).then(function (result) {
      deathSyncing = false;
      if (result.ok) applyPlayer(result.data);
    });
  }

  function openDeath() {
    if (!deathOverlay || !state.dead) return;
    respawnCost.hidden = !(state.deathFee > 0);
    respawnCost.textContent = "-10$";
    deathOverlay.hidden = false;
    document.body.classList.add("modal-open");
    window.requestAnimationFrame(function () { deathOverlay.classList.add("is-shown"); });
    respawnButton.focus();
  }

  function closeDeath() {
    if (!deathOverlay || deathOverlay.hidden) return;
    deathOverlay.classList.remove("is-shown");
    deathOverlay.hidden = true;
    if (!modalBusy()) document.body.classList.remove("modal-open");
  }

  function respawnNow() {
    if (!state.dead || respawnButton.disabled) return;
    respawnButton.disabled = true;
    var finish = function (ok) {
      respawnButton.disabled = false;
      if (!ok) return;
      closeDeath();
      showPage("home");
      renderVenues();
      markHere();
    };
    if (localTester()) {
      state.dead = false;
      state.deathFee = 0;
      state.hp = 1;
      state.hpAt = nowMs();
      state.withdrawalAt = nowMs();
      state.withdrawal = RESPAWN_WITHDRAWAL;
      state.cravingAt = nowMs();
      state.drunkTenths = 0;
      state.drunkAt = nowMs();
      if (settledPower().energy < 0) {
        state.energy = 0;
        state.energyAt = nowMs();
      }
      state.location = HOME_PLACE;
      state.spot = "Больница";
      state.workHours = 0;
      state.workStarted = 0;
      state.workEnergy = 0;
      state.workMood = 0;
      saveTestState();
      render();
      finish(true);
      return;
    }
    postPlayer({ respawn: true }).then(function (result) {
      if (result.ok) {
        applyPlayer(result.data);
      }
      finish(result.ok);
    });
  }

  function healNow() {
    if (state.dead || hospitalHealBtn.disabled || hospitalHealBtn.classList.contains("is-idle")) return;
    var amount = healAmount;
    var cost = amount * HEAL_PRICE;
    hospitalHealBtn.disabled = true;
    hospitalStatus.textContent = "";
    var finish = function (ok, error) {
      hospitalHealBtn.disabled = false;
      if (!ok) {
        hospitalStatus.textContent = error === "funds" ? "Не хватает денег." : "Не удалось вылечиться.";
        paintHospital(false);
        return;
      }
      paintHospital(true);
    };
    if (localTester()) {
      commitVitals();
      if (state.money < cost) {
        finish(false, "funds");
        return;
      }
      state.money -= cost;
      state.hp = Math.min(state.hpMax, state.hp + amount);
      if (state.hp >= state.hpMax) state.hpAt = nowMs();
      saveTestState();
      render();
      finish(true);
      return;
    }
    postPlayer({ heal: amount }).then(function (result) {
      if (result.ok) applyPlayer(result.data);
      finish(result.ok, result.error);
    });
  }

  function sendPresence(away) {
    if (localTester() || !telegramUser()) return;
    var tg = window.Telegram && window.Telegram.WebApp;
    if (!tg) return;
    fetch(PLAYER_URL, {
      method: "POST",
      cache: "no-store",
      keepalive: true,
      headers: {
        "content-type": "application/json",
        "x-telegram-init-data": tg.initData
      },
      body: JSON.stringify(away ? { away: true } : { presence: true })
    }).then(function (response) {
      if (!response.ok || away) return null;
      return response.json();
    }).then(function (data) {
      if (data) applyPlayer(data);
    }).catch(function () {});
  }

  function startPresence() {
    if (presenceTimer) window.clearInterval(presenceTimer);
    presenceTimer = window.setInterval(function () {
      if (document.hidden || state.dead) return;
      state.seenAt = nowMs();
      state.inApp = true;
      sendPresence(false);
    }, PRESENCE_MS);
  }

  function openFactory() {
    if (state.dead || state.spot !== "Завод" || document.documentElement.classList.contains("needs-telegram")) return;
    factoryToken += 1;
    factoryStatus.textContent = "";
    factoryStart.disabled = false;
    factoryStop.disabled = false;
    showFactoryView();
    factoryOverlay.hidden = false;
    document.body.classList.add("modal-open");
    window.requestAnimationFrame(function () { factoryOverlay.classList.add("is-shown"); });
    closeFactory.focus();
  }

  function closeFactoryModal(immediate) {
    var token = factoryToken + 1;
    factoryToken = token;
    factoryOverlay.classList.remove("is-shown");
    if (immediate) {
      factoryOverlay.hidden = true;
      if (overlay.hidden && placeOverlay.hidden && venueOverlay.hidden && energyOverlay.hidden) document.body.classList.remove("modal-open");
      return;
    }
    window.setTimeout(function () {
      if (token !== factoryToken) return;
      factoryOverlay.hidden = true;
      if (overlay.hidden && placeOverlay.hidden && venueOverlay.hidden && energyOverlay.hidden) document.body.classList.remove("modal-open");
    }, 280);
  }

  function openEnergyModal() {
    energyOverlay.hidden = false;
    document.body.classList.add("modal-open");
    window.requestAnimationFrame(function () { energyOverlay.classList.add("is-shown"); });
    closeEnergy.focus();
  }

  function closeEnergyModal() {
    energyOverlay.classList.remove("is-shown");
    energyOverlay.hidden = true;
    if (overlay.hidden && placeOverlay.hidden && venueOverlay.hidden && factoryOverlay.hidden) document.body.classList.remove("modal-open");
  }

  function openCravingModal() {
    if (state.dead) return;
    cravingOverlay.hidden = false;
    document.body.classList.add("modal-open");
    window.requestAnimationFrame(function () { cravingOverlay.classList.add("is-shown"); });
    closeCraving.focus();
  }

  function closeCravingModal() {
    cravingOverlay.classList.remove("is-shown");
    cravingOverlay.hidden = true;
    if (!modalBusy()) document.body.classList.remove("modal-open");
    if (cravingButton) cravingButton.focus();
  }

  function openThemeDevModal() {
    themeDevOverlay.hidden = false;
    document.body.classList.add("modal-open");
    window.requestAnimationFrame(function () { themeDevOverlay.classList.add("is-shown"); });
    closeThemeDev.focus();
  }

  function closeThemeDevModal() {
    themeDevOverlay.classList.remove("is-shown");
    themeDevOverlay.hidden = true;
    if (!modalBusy()) document.body.classList.remove("modal-open");
  }

  function applyLocalWorkStart(hours) {
    var power = settledPower();
    commitVitals();
    state.workEnergy = power.energy;
    state.energy = power.energy;
    state.energyAt = nowMs();
    state.workHours = hours;
    state.workStarted = nowMs();
    state.workMood = 0;
    saveTestState();
    render();
    renderWork();
  }

  function applyLocalWorkFinish() {
    var work = workProgress(nowMs());
    var power = settledPower();
    commitVitals();
    if (work) state.money += work.earnedCents / 100;
    state.energy = Math.max(0, power.energy);
    state.energyAt = work && work.done ? power.energyAt : nowMs();
    state.workHours = 0;
    state.workStarted = 0;
    state.workEnergy = 0;
    state.workMood = 0;
    saveTestState();
    render();
    renderWork();
  }

  function startFactory() {
    if (state.workHours || factoryStart.disabled) return;
    if (state.spot !== "Завод") return;
    if (drunkDegree(settledDrunk(nowMs()).drunkTenths) >= FACTORY_DRUNK_BLOCK) {
      factoryStatus.textContent = "Вы слишком пьяны для работы";
      return;
    }
    if (settledPower().energy < factoryHours * FACTORY_ENERGY) {
      openEnergyModal();
      return;
    }
    var hours = factoryHours;
    factoryStart.disabled = true;
    factoryStatus.textContent = "";
    if (localTester()) {
      applyLocalWorkStart(hours);
      factoryStart.disabled = false;
      showFactoryView();
      return;
    }
    postPlayer({ work: "start", hours: hours }).then(function (result) {
      factoryStart.disabled = false;
      if (!result.ok) {
        if (result.error === "energy") openEnergyModal();
        else if (result.error === "drunk") factoryStatus.textContent = "Вы слишком пьяны для работы";
        else factoryStatus.textContent = "Не удалось начать работу.";
        return;
      }
      applyPlayer(result.data);
      showFactoryView();
    });
  }

  function stopFactory() {
    if (!state.workHours || factoryStop.disabled) return;
    factoryStop.disabled = true;
    factoryStatus.textContent = "";
    var done = function (ok) {
      factoryStop.disabled = false;
      if (!ok) {
        factoryStatus.textContent = "Не удалось закончить работу.";
        return;
      }
      closeFactoryModal(true);
    };
    if (localTester()) {
      applyLocalWorkFinish();
      done(true);
      return;
    }
    postPlayer({ work: "finish" }).then(function (result) {
      if (result.ok) applyPlayer(result.data);
      done(result.ok);
    });
  }

  closeFactory.addEventListener("click", function () { closeFactoryModal(false); });
  factoryOverlay.addEventListener("click", function (event) {
    if (event.target === factoryOverlay) closeFactoryModal(false);
  });
  hourMinus.addEventListener("click", function () { shiftHours(-1); });
  hourPlus.addEventListener("click", function () { shiftHours(1); });
  factoryStart.addEventListener("click", startFactory);
  factoryStop.addEventListener("click", stopFactory);
  closeEnergy.addEventListener("click", closeEnergyModal);
  energyOverlay.addEventListener("click", function (event) {
    if (event.target === energyOverlay) closeEnergyModal();
  });
  closeThemeDev.addEventListener("click", closeThemeDevModal);
  themeDevOverlay.addEventListener("click", function (event) {
    if (event.target === themeDevOverlay) closeThemeDevModal();
  });
  closeHospital.addEventListener("click", function () { closeHospitalModal(false); });
  hospitalOverlay.addEventListener("click", function (event) {
    if (event.target === hospitalOverlay) closeHospitalModal(false);
  });
  healRange.addEventListener("input", function () { setHealAmount(Number(healRange.value)); });
  healMinus.addEventListener("click", function () { setHealAmount(healAmount - 1); });
  healPlus.addEventListener("click", function () { setHealAmount(healAmount + 1); });
  hospitalHealBtn.addEventListener("click", healNow);
  respawnButton.addEventListener("click", respawnNow);

  closePlace.addEventListener("click", function () { closePlaceModal(false); });
  placeOverlay.addEventListener("click", function (event) {
    if (event.target === placeOverlay) closePlaceModal(false);
  });
  goButton.addEventListener("click", travel);
  closeVenue.addEventListener("click", function () { closeVenueModal(false); });
  venueOverlay.addEventListener("click", function (event) {
    if (event.target === venueOverlay) closeVenueModal(false);
  });
  venueGo.addEventListener("click", moveToVenue);
  hereVenue.addEventListener("click", function () {
    if (state.spot === "Завод") openFactory();
    else if (state.spot === "Больница") openHospital();
    else if (state.spot === ALCO_SPOT || state.spot === FOOD_SPOT) openShop();
    else openVenue(state.spot);
  });

  function rarityOf(item) {
    return RARITY_META[item.rarity] || RARITY_META["обычный"];
  }

  function volumeText(item) {
    if (item && item.smoke) return item.ml + " шт";
    var ml = item && item.ml != null ? item.ml : item;
    if (ml > 1000) return (ml / 1000).toFixed(2) + "л";
    if (ml === 1000) return "1л";
    if (ml === 500) return "0.5л";
    if (ml === 250) return "0.25л";
    if (ml === 900) return "0.9л";
    if (ml === 2000) return "2л";
    return ml + "мл";
  }

  function leftText(item, ml) {
    if (item && item.smoke) return ml + " шт";
    if (ml > 1000) return (ml / 1000).toFixed(2) + "л";
    return ml + "мл";
  }

  function fillSort(select, values) {
    var current = select.value;
    select.textContent = "";
    var all = document.createElement("option");
    all.value = "";
    all.textContent = "Все";
    select.appendChild(all);
    for (var i = 0; i < values.length; i++) {
      var option = document.createElement("option");
      option.value = values[i];
      option.textContent = values[i];
      select.appendChild(option);
    }
    select.value = current;
    if (select.value !== current) select.value = "";
  }

  function itemTypes() {
    var seen = {};
    var list = [];
    for (var id in ITEMS) {
      if (!seen[ITEMS[id].type]) {
        seen[ITEMS[id].type] = true;
        list.push(ITEMS[id].type);
      }
    }
    return list;
  }

  function itemRarities() {
    return ["легендарный", "великолепный", "очень хороший", "хороший", "средний", "обычный"];
  }

  function matchesSort(item, typeValue, rarityValue) {
    if (typeValue && item.type !== typeValue) return false;
    if (rarityValue && item.rarity !== rarityValue) return false;
    return true;
  }

  function paintTile(item, extra) {
    var rarity = rarityOf(item);
    var button = document.createElement("button");
    button.type = "button";
    button.style.background = "color-mix(in srgb, " + rarity.color + " 28%, transparent)";
    button.style.borderColor = "color-mix(in srgb, " + rarity.color + " 48%, transparent)";
    var img = document.createElement("img");
    img.src = encodeURI("img/" + item.file);
    img.alt = item.name;
    img.draggable = false;
    button.appendChild(img);
    var vol = document.createElement("span");
    vol.className = "inv-vol";
    vol.textContent = extra.open ? leftText(item, extra.ml) : (item.size || volumeText(item));
    button.appendChild(vol);
    if (extra.shop || extra.inv) {
      button.classList.add("is-shop");
      if (extra.inv && extra.open) {
        button.classList.add("is-open");
        var open = document.createElement("span");
        open.className = "inv-open";
        open.textContent = "Открыто";
        button.appendChild(open);
      }
      if (extra.shop) {
        var shopPrice = document.createElement("span");
        shopPrice.className = "inv-price";
        shopPrice.textContent = extra.price + "$";
        button.appendChild(shopPrice);
      }
      var shopNameEl = document.createElement("span");
      shopNameEl.className = "inv-name";
      shopNameEl.textContent = item.name;
      button.appendChild(shopNameEl);
      if (extra.inv && extra.count) {
        var qty = document.createElement("span");
        qty.className = "inv-qty";
        qty.textContent = String(extra.count);
        button.appendChild(qty);
      }
    }
    button.addEventListener("click", extra.onClick);
    return button;
  }

  function readOpened(data) {
    var out = {};
    var raw = data && data.opened && typeof data.opened === "object" ? data.opened : null;
    if (raw) {
      for (var id in ITEMS) {
        var row = raw[id];
        var ml = row && Math.floor(Number(row.ml) || 0);
        var price = row && Math.floor(Number(row.price) || 0);
        if (ml > 0) out[id] = { ml: ml, price: Math.max(0, price) };
      }
    }
    if (!Object.keys(out).length && data && ITEMS[data.openId] && Math.floor(Number(data.openMl) || 0) > 0) {
      out[data.openId] = { ml: Math.floor(Number(data.openMl)), price: Math.max(0, Math.floor(Number(data.openPrice) || 0)) };
    }
    return out;
  }

  function openMlOf(id) {
    var bottle = state.opened && state.opened[id];
    return bottle ? Math.max(0, Math.floor(Number(bottle.ml) || 0)) : 0;
  }

  function ownedIds() {
    var ids = [];
    for (var openId in state.opened) {
      if (ITEMS[openId] && openMlOf(openId) > 0) ids.push(openId);
    }
    for (var id in ITEMS) {
      if (state.inventory[id] && state.inventory[id].n) ids.push(id);
    }
    return ids;
  }

  function ownedRarities() {
    var seen = {};
    var ids = ownedIds();
    for (var i = 0; i < ids.length; i++) seen[ITEMS[ids[i]].rarity] = true;
    return itemRarities().filter(function (rarity) { return seen[rarity]; });
  }

  function pruneDrinkLog(now) {
    var list = Array.isArray(state.drinkLog) ? state.drinkLog : [];
    var out = [];
    var hourMs = 60 * 60 * MINUTE_MS;
    for (var i = 0; i < list.length; i++) {
      var at = Number(list[i] && list[i].t);
      var ml = Number(list[i] && list[i].ml);
      if (!Number.isFinite(at) || !Number.isFinite(ml) || ml <= 0) continue;
      if (now - at >= hourMs) continue;
      out.push({ t: at, ml: Math.floor(ml) });
    }
    state.drinkLog = out;
    return out;
  }

  function drinkLogMl() {
    var log = pruneDrinkLog(nowMs());
    var sum = 0;
    for (var i = 0; i < log.length; i++) sum += log[i].ml;
    return sum;
  }

  function pruneSmokeLog(now) {
    var list = Array.isArray(state.smokeLog) ? state.smokeLog : [];
    var out = [];
    var hourMs = 60 * 60 * MINUTE_MS;
    for (var i = 0; i < list.length; i++) {
      var at = Number(list[i] && list[i].t);
      if (!Number.isFinite(at) || now - at >= hourMs) continue;
      out.push({ t: at });
    }
    state.smokeLog = out;
    return out;
  }

  function smokeLogCount() {
    return pruneSmokeLog(nowMs()).length;
  }

  function inventoryPrice(id, open) {
    if (open) return Math.max(0, Number(state.opened[id] && state.opened[id].price) || 0);
    var pack = state.inventory[id];
    return Math.max(0, Number(pack && pack.price) || 0);
  }

  function paintInventory() {
    fillSort(invRaritySort, ownedRarities());
    var groups = {};
    var shown = 0;
    for (var openId in state.opened) {
      if (!ITEMS[openId] || openMlOf(openId) <= 0) continue;
      if (!matchesSort(ITEMS[openId], "", invRaritySort.value)) continue;
      if (!groups[ITEMS[openId].type]) groups[ITEMS[openId].type] = [];
      groups[ITEMS[openId].type].push({ id: openId, open: true, price: inventoryPrice(openId, true) });
      shown += 1;
    }
    for (var id in ITEMS) {
      var pack = state.inventory[id];
      if (!pack || !pack.n) continue;
      if (!matchesSort(ITEMS[id], "", invRaritySort.value)) continue;
      if (!groups[ITEMS[id].type]) groups[ITEMS[id].type] = [];
      groups[ITEMS[id].type].push({ id: id, open: false, count: pack.n, price: inventoryPrice(id, false) });
      shown += 1;
    }
    invGrid.textContent = "";
    var order = itemTypes();
    for (var t = 0; t < order.length; t++) {
      var type = order[t];
      var tiles = groups[type];
      if (!tiles || !tiles.length) continue;
      tiles.sort(function (a, b) {
        var rank = rarityOf(ITEMS[a.id]).rank - rarityOf(ITEMS[b.id]).rank;
        if (rank) return rank;
        if (b.price !== a.price) return b.price - a.price;
        if (a.open !== b.open) return a.open ? -1 : 1;
        return a.id < b.id ? -1 : 1;
      });
      var section = document.createElement("section");
      section.className = "inv-section";
      var heading = document.createElement("h2");
      heading.textContent = type;
      var grid = document.createElement("div");
      grid.className = "inv-grid";
      for (var i = 0; i < tiles.length; i++) {
        var tile = tiles[i];
        grid.appendChild(paintTile(ITEMS[tile.id], {
          inv: true,
          open: tile.open,
          ml: tile.open ? openMlOf(tile.id) : ITEMS[tile.id].ml,
          count: tile.open ? 0 : tile.count,
          onClick: (function (itemId, opened) {
            return function () { openItem({ id: itemId, open: opened, shop: false }); };
          })(tile.id, tile.open)
        }));
      }
      section.appendChild(heading);
      section.appendChild(grid);
      invGrid.appendChild(section);
    }
    invEmpty.hidden = shown > 0;
  }

  function shopStock() {
    var name = shopTitle(state.location, state.spot);
    var list = [];
    if (!name) return list;
    for (var id in ITEMS) {
      if (ITEMS[id].prices[name] != null) list.push(id);
    }
    return list;
  }

  function shopRarities(stock) {
    var seen = {};
    for (var i = 0; i < stock.length; i++) seen[ITEMS[stock[i]].rarity] = true;
    return itemRarities().filter(function (rarity) { return seen[rarity]; });
  }

  function paintShop() {
    var stock = shopStock();
    var name = shopTitle(state.location, state.spot);
    var groups = {};
    fillSort(shopRaritySort, shopRarities(stock));
    for (var i = 0; i < stock.length; i++) {
      var id = stock[i];
      var item = ITEMS[id];
      if (!matchesSort(item, "", shopRaritySort.value)) continue;
      if (!groups[item.type]) groups[item.type] = [];
      groups[item.type].push(id);
    }
    shopGrid.textContent = "";
    var order = itemTypes();
    for (var t = 0; t < order.length; t++) {
      var type = order[t];
      var ids = groups[type];
      if (!ids || !ids.length) continue;
      ids.sort(function (a, b) {
        var rank = rarityOf(ITEMS[a]).rank - rarityOf(ITEMS[b]).rank;
        if (rank) return rank;
        return ITEMS[b].prices[name] - ITEMS[a].prices[name];
      });
      var section = document.createElement("section");
      section.className = "shop-section";
      var heading = document.createElement("h3");
      heading.textContent = type;
      var grid = document.createElement("div");
      grid.className = "inv-grid";
      for (var j = 0; j < ids.length; j++) {
        grid.appendChild(paintTile(ITEMS[ids[j]], {
          shop: true,
          price: ITEMS[ids[j]].prices[name],
          onClick: (function (itemId) {
            return function () { openItem({ id: itemId, open: false, shop: true }); };
          })(ids[j])
        }));
      }
      section.appendChild(heading);
      section.appendChild(grid);
      shopGrid.appendChild(section);
    }
  }

  function drinkEffects(item, ml) {
    var pure = ml * (item.abv || 0) / 100;
    return {
      mood: item.mood * (ml / item.moodMl),
      energy: (function (value) {
        var sign = value < 0 ? -1 : 1;
        return sign * Math.round(Math.abs(value));
      })(item.energy * (ml / item.energyMl)),
      withdrawal: pure / PURE_WITHDRAWAL_ML * 100,
      drunk: pure / 3
    };
  }

  function effectValueText(value, digits, suffix) {
    var amount = Number(value) || 0;
    var text = digits == null ? String(Math.abs(amount)) : Math.abs(amount).toFixed(digits);
    if (digits != null) text = text.replace(/\.0$/, "");
    if (amount > 0) return "+" + text + suffix;
    if (amount < 0) return "-" + text + suffix;
    return "0" + suffix;
  }

  function effectTone(kind, value) {
    var amount = Number(value) || 0;
    if (!amount) return "zero";
    if (kind === "withdrawal" || kind === "drunk") return amount < 0 ? "good" : "bad";
    return amount > 0 ? "good" : "bad";
  }

  function effectLines(item, ml) {
    if (item.medicine) return [{ label: "Опьянение", value: -item.drunkReduce, digits: 0, suffix: "%", kind: "drunk" }];
    if (item.smoke) return [{ label: "Настроение", value: item.mood, digits: 0, suffix: "%", kind: "mood" }];
    var effect = drinkEffects(item, ml);
    var lines = [];
    if (item.abv) lines.push({ label: "Ломка", value: -effect.withdrawal, digits: 1, suffix: "%", kind: "withdrawal" });
    lines.push({ label: "Настроение", value: effect.mood, digits: 1, suffix: "%", kind: "mood" });
    lines.push({ label: "Энергия", value: effect.energy, digits: null, suffix: "", kind: "energy" });
    if (item.abv) lines.push({ label: "Опьянение", value: effect.drunk, digits: 1, suffix: "%", kind: "drunk" });
    return lines;
  }

  function paintItem() {
    if (!itemView) return;
    var item = ITEMS[itemView.id];
    if (!item) return;
    var rarity = rarityOf(item);
    var left = itemView.shop ? item.ml : (itemView.open ? openMlOf(itemView.id) : item.ml);
    itemTitle.textContent = item.name;
    itemImage.src = encodeURI("img/" + item.file);
    itemImage.alt = item.name;
    itemPrize.style.setProperty("--glow", rarity.color);
    itemRarity.textContent = rarity.label;
    itemRarity.style.color = rarity.color;
    itemType.textContent = "Тип: " + item.type;
    var showAbv = Number(item.abv) > 0;
    itemAbv.hidden = !showAbv;
    if (showAbv) itemAbv.textContent = "Градус: " + String(item.abv).replace(/\.0$/, "") + "%";
    itemLeft.hidden = itemView.shop && !item.smoke;
    if (!itemLeft.hidden) {
      if (item.smoke) itemLeft.textContent = itemView.shop || !itemView.open ? "Сигарет в пачке: " + item.ml : "Осталось: " + left;
      else itemLeft.textContent = item.size || leftText(item, left);
    }
    itemPrice.hidden = !itemView.shop;
    if (itemView.shop) itemPrice.textContent = "Цена: " + item.prices[saleTitle(state.location, state.spot)] + "$";
    var whole = !!item.whole || itemView.shop || !!item.medicine || !!item.smoke;
    itemDrink.hidden = whole || itemView.shop;
    if (!whole && !itemView.shop) {
      var max = Math.max(50, Math.floor(left / 50) * 50);
      if (left < 50) max = left;
      if (drinkMl < 50 && left >= 50) drinkMl = 50;
      if (drinkMl > max) drinkMl = max;
      drinkRange.min = String(left < 50 ? left : 50);
      drinkRange.max = String(max);
      drinkRange.step = left < 50 ? "1" : "50";
      drinkRange.value = String(drinkMl);
      drinkMin.textContent = drinkRange.min + " мл";
      drinkMax.textContent = max + " мл";
      drinkValue.textContent = drinkMl + " мл";
      drinkMinus.disabled = drinkMl <= Number(drinkRange.min);
      drinkPlus.disabled = drinkMl >= max;
    } else {
      drinkMl = left;
    }
    var lines = effectLines(item, itemView.shop || item.whole ? item.ml : drinkMl);
    itemEffects.textContent = "";
    for (var i = 0; i < lines.length; i++) {
      var li = document.createElement("li");
      var value = document.createElement("span");
      li.appendChild(document.createTextNode(lines[i].label + ": "));
      value.className = "item-effect-" + effectTone(lines[i].kind, lines[i].value);
      value.textContent = effectValueText(lines[i].value, lines[i].digits, lines[i].suffix);
      li.appendChild(value);
      itemEffects.appendChild(li);
    }
    itemAction.textContent = itemView.shop ? "Купить" : (item.medicine ? "Принять" : (item.smoke ? "Скурить" : "Выпить"));
    var medicineBlocked = !itemView.shop && !!item.medicine && drunkDegree(settledVitals().drunkTenths) < 2;
    itemAction.classList.toggle("is-idle", medicineBlocked);
    itemAction.disabled = medicineBlocked;
    if (medicineBlocked) itemStatus.textContent = "Принять можно только при 2 степени опьянения и выше.";
  }

  function openItem(view) {
    itemView = view;
    itemToken += 1;
    itemStatus.textContent = "";
    drinkMl = 50;
    paintItem();
    itemOverlay.hidden = false;
    document.body.classList.add("modal-open");
    window.requestAnimationFrame(function () { itemOverlay.classList.add("is-shown"); });
    closeItem.focus();
  }

  function closeItemModal(immediate) {
    var token = itemToken + 1;
    itemToken = token;
    itemOverlay.classList.remove("is-shown");
    if (immediate) {
      itemOverlay.hidden = true;
      if (!modalBusy()) document.body.classList.remove("modal-open");
      return;
    }
    window.setTimeout(function () {
      if (token !== itemToken) return;
      itemOverlay.hidden = true;
      if (!modalBusy()) document.body.classList.remove("modal-open");
    }, 280);
  }

  function applyLocalDrink(itemId, ml, fromOpen) {
    var item = ITEMS[itemId];
    commitVitals();
    var power = settledPower();
    state.energy = power.energy;
    state.energyAt = power.energyAt;
    var effect = drinkEffects(item, ml);
    state.moodTenths = clampMood(state.moodTenths + Math.round(effect.mood * 10));
    state.drunkTenths = Math.max(0, Math.round(state.drunkTenths + effect.drunk * 10));
    state.drunkAt = nowMs();
    state.withdrawal = Math.max(0, state.withdrawal - effect.withdrawal);
    state.withdrawalAt = nowMs();
    if (drunkDegree(state.drunkTenths) >= 4) {
      state.cravingTenths = 0;
      state.cravingAt = nowMs();
    }
    var energy = power.energy + effect.energy;
    if (energy > state.energyMax) energy = state.energyMax;
    if (state.workHours) {
      state.workEnergy += energy - power.energy;
      state.energy = energy;
    } else {
      state.energy = energy;
      if (energy < 0 || energy >= state.energyMax) state.energyAt = nowMs();
    }
    if (energy < 0 || state.drunkTenths >= HP_REGEN_BLOCK_TENTHS) state.hpAt = nowMs();
    if (state.workHours && (energy <= 0 || drunkDegree(state.drunkTenths) >= FACTORY_DRUNK_BLOCK)) {
      var drunkStop = drunkDegree(state.drunkTenths) >= FACTORY_DRUNK_BLOCK;
      applyLocalWorkFinish();
      if (drunkStop) openWorkDrunkModal();
    }
    if (fromOpen) {
      var bottle = state.opened[itemId];
      if (bottle) {
        bottle.ml -= ml;
        if (bottle.ml <= 0) delete state.opened[itemId];
      }
    } else {
      var pack = state.inventory[itemId];
      pack.n -= 1;
      var price = pack.price || 0;
      if (pack.n <= 0) delete state.inventory[itemId];
      var left = item.ml - ml;
      if (left > 0) state.opened[itemId] = { ml: left, price: price };
    }
    state.drinkLog = pruneDrinkLog(nowMs());
    state.drinkLog.push({ t: nowMs(), ml: ml });
    saveTestState();
    render();
    paintInventory();
  }

  function applyLocalSmoke(itemId, fromOpen) {
    var item = ITEMS[itemId];
    if (!item || !item.smoke) return false;
    if (smokeLogCount() >= SMOKE_HOUR_LIMIT) return false;
    commitVitals();
    state.moodTenths = clampMood(state.moodTenths + Math.round(item.mood * 10));
    if (fromOpen) {
      var packOpen = state.opened[itemId];
      if (!packOpen || packOpen.ml < 1) return false;
      packOpen.ml -= 1;
      if (packOpen.ml <= 0) delete state.opened[itemId];
    } else {
      if (openMlOf(itemId) > 0) return false;
      var pack = state.inventory[itemId];
      if (!pack || pack.n < 1) return false;
      pack.n -= 1;
      var price = pack.price || 0;
      if (pack.n <= 0) delete state.inventory[itemId];
      if (item.ml > 1) state.opened[itemId] = { ml: item.ml - 1, price: price };
    }
    state.smokeLog = pruneSmokeLog(nowMs());
    state.smokeLog.push({ t: nowMs() });
    saveTestState();
    render();
    paintInventory();
    return true;
  }

  function applyLocalMedicine(itemId) {
    var item = ITEMS[itemId];
    var pack = state.inventory[itemId];
    if (!item || !item.medicine || !pack || pack.n < 1) return false;
    commitVitals();
    if (drunkDegree(state.drunkTenths) < 2) return false;
    pack.n -= 1;
    if (pack.n <= 0) delete state.inventory[itemId];
    state.drunkTenths = Math.max(0, Math.round(state.drunkTenths - item.drunkReduce * 10));
    state.drunkAt = nowMs();
    saveTestState();
    render();
    paintInventory();
    return true;
  }

  function useItem() {
    if (!itemView || state.dead) return;
    var item = ITEMS[itemView.id];
    if (!item) return;
    itemStatus.textContent = "";
    if (itemView.shop) {
      var price = item.prices[saleTitle(state.location, state.spot)];
      if (price == null) return;
      var finishBuy = function (ok, error) {
        if (!ok) {
          itemStatus.textContent = error === "funds" ? "Не хватает денег." : "Не удалось купить.";
          return;
        }
        closeItemModal(true);
        if (!hospitalOverlay.hidden) paintHospital(false);
        else paintShop();
      };
      if (localTester()) {
        if (state.money < price) {
          finishBuy(false, "funds");
          return;
        }
        state.money -= price;
        var pack = state.inventory[itemView.id] || { n: 0, price: Math.round(price * 100) };
        pack.n += 1;
        pack.price = Math.round(price * 100);
        state.inventory[itemView.id] = pack;
        saveTestState();
        render();
        finishBuy(true);
        return;
      }
      postPlayer({ buy: itemView.id }).then(function (result) {
        if (result.ok) applyPlayer(result.data);
        finishBuy(result.ok, result.error);
      });
      return;
    }
    if (item.smoke) {
      var finishSmoke = function (ok, error) {
        if (!ok) {
          itemStatus.textContent = error === "opened" ? "У вас уже есть открытая пачка." : error === "limit" ? "За игровой час можно скурить не больше 2 сигарет." : "Не удалось скурить.";
          return;
        }
        closeItemModal(true);
        paintInventory();
      };
      if (!itemView.open && openMlOf(itemView.id) > 0) {
        finishSmoke(false, "opened");
        return;
      }
      if (localTester()) {
        if (smokeLogCount() >= SMOKE_HOUR_LIMIT) {
          finishSmoke(false, "limit");
          return;
        }
        finishSmoke(applyLocalSmoke(itemView.id, itemView.open), "item");
        return;
      }
      postPlayer({ smoke: itemView.id, open: itemView.open }).then(function (result) {
        if (result.ok) applyPlayer(result.data);
        finishSmoke(result.ok, result.error);
      });
      return;
    }
    if (item.medicine) {
      var finishUse = function (ok, error) {
        if (!ok) {
          itemStatus.textContent = error === "drunk" ? "Принять можно только при 2 степени опьянения и выше." : "Не удалось принять.";
          paintItem();
          return;
        }
        closeItemModal(true);
        paintInventory();
      };
      if (drunkDegree(settledVitals().drunkTenths) < 2) {
        finishUse(false, "drunk");
        return;
      }
      if (localTester()) {
        finishUse(applyLocalMedicine(itemView.id), "drunk");
        return;
      }
      postPlayer({ use: itemView.id }).then(function (result) {
        if (result.ok) applyPlayer(result.data);
        finishUse(result.ok, result.error);
      });
      return;
    }
    if (!itemView.open && openMlOf(itemView.id) > 0) {
      itemStatus.textContent = "У вас уже есть открытая бутылка.";
      return;
    }
    var ml = item.whole ? (itemView.open ? openMlOf(itemView.id) : item.ml) : drinkMl;
    var finishDrink = function (ok, error) {
      if (!ok) {
        itemStatus.textContent = error === "opened" ? "У вас уже есть открытая бутылка." : error === "limit" ? "За игровой час можно выпить не больше 4 литров." : "Не удалось выпить.";
        return;
      }
      closeItemModal(true);
      paintInventory();
    };
    if (localTester()) {
      if (drinkLogMl() + ml > DRINK_HOUR_ML) {
        finishDrink(false, "limit");
        return;
      }
      applyLocalDrink(itemView.id, ml, itemView.open);
      finishDrink(true);
      return;
    }
    postPlayer({ drink: itemView.id, ml: ml, open: itemView.open }).then(function (result) {
      if (result.ok) applyPlayer(result.data);
      finishDrink(result.ok, result.error);
    });
  }

  function openShop() {
    if (state.dead || (state.spot !== ALCO_SPOT && state.spot !== FOOD_SPOT)) return;
    shopToken += 1;
    shopTitleEl.textContent = "Магазин «" + shopTitle(state.location, state.spot) + "»";
    shopRaritySort.value = "";
    paintShop();
    shopOverlay.hidden = false;
    document.body.classList.add("modal-open");
    window.requestAnimationFrame(function () { shopOverlay.classList.add("is-shown"); });
    closeShop.focus();
  }

  function closeShopModal(immediate) {
    var token = shopToken + 1;
    shopToken = token;
    shopOverlay.classList.remove("is-shown");
    if (immediate) {
      shopOverlay.hidden = true;
      if (!modalBusy()) document.body.classList.remove("modal-open");
      return;
    }
    window.setTimeout(function () {
      if (token !== shopToken) return;
      shopOverlay.hidden = true;
      if (!modalBusy()) document.body.classList.remove("modal-open");
    }, 280);
  }

  function paintStatus() {
    var vitals = settledVitals();
    statusWithdrawal.textContent = "Ломка: " + (vitals.withdrawalTenths / 10).toFixed(1) + "%";
    if (statusCraving) statusCraving.textContent = "Желание нажраться: " + Math.round((vitals.cravingTenths || 0) / 10) + "%";
    var mood = vitals.moodTenths / 10;
    moodBar.setAttribute("aria-valuenow", String(Math.round(mood)));
    if (mood >= 0) {
      moodFill.style.left = "50%";
      moodFill.style.width = (mood / 2) + "%";
      moodFill.style.background = "#48d484";
    } else {
      moodFill.style.left = (50 + mood / 2) + "%";
      moodFill.style.width = (-mood / 2) + "%";
      moodFill.style.background = "#ff7b7b";
    }
    var degree = drunkDegree(vitals.drunkTenths);
    statusDrunk.textContent = "Опьянение: " + (vitals.drunkTenths / 10).toFixed(1) + "% (" + drunkLabel(degree) + ")";
    statusDrunk.classList.toggle("status-drunk-hot", degree >= 5);
  }

  function openStatus() {
    if (state.dead) return;
    statusToken += 1;
    paintStatus();
    statusOverlay.hidden = false;
    document.body.classList.add("modal-open");
    window.requestAnimationFrame(function () { statusOverlay.classList.add("is-shown"); });
    closeStatus.focus();
  }

  function closeStatusModal(immediate) {
    var token = statusToken + 1;
    statusToken = token;
    statusOverlay.classList.remove("is-shown");
    if (immediate) {
      statusOverlay.hidden = true;
      if (!modalBusy()) document.body.classList.remove("modal-open");
      return;
    }
    window.setTimeout(function () {
      if (token !== statusToken) return;
      statusOverlay.hidden = true;
      if (!modalBusy()) document.body.classList.remove("modal-open");
    }, 280);
  }

  function setDrinkMl(next) {
    var min = Number(drinkRange.min) || 50;
    var max = Number(drinkRange.max) || min;
    var step = Number(drinkRange.step) || 50;
    drinkMl = Math.max(min, Math.min(max, Math.round(next / step) * step));
    paintItem();
  }

  closeShop.addEventListener("click", function () { closeShopModal(false); });
  shopOverlay.addEventListener("click", function (event) {
    if (event.target === shopOverlay) closeShopModal(false);
  });
  closeItem.addEventListener("click", function () { closeItemModal(false); });
  itemOverlay.addEventListener("click", function (event) {
    if (event.target === itemOverlay) closeItemModal(false);
  });
  closeStatus.addEventListener("click", function () { closeStatusModal(false); });
  statusOverlay.addEventListener("click", function (event) {
    if (event.target === statusOverlay) closeStatusModal(false);
  });
  itemAction.addEventListener("click", useItem);
  drinkRange.addEventListener("input", function () { setDrinkMl(Number(drinkRange.value)); });
  drinkMinus.addEventListener("click", function () { setDrinkMl(drinkMl - (Number(drinkRange.step) || 50)); });
  drinkPlus.addEventListener("click", function () { setDrinkMl(drinkMl + (Number(drinkRange.step) || 50)); });
  invRaritySort.addEventListener("change", paintInventory);
  shopRaritySort.addEventListener("change", paintShop);
  characterButton.addEventListener("click", openStatus);
  if (cravingButton) cravingButton.addEventListener("click", openCravingModal);
  if (closeWorkDrunk) closeWorkDrunk.addEventListener("click", closeWorkDrunkModal);
  if (workDrunkOverlay) workDrunkOverlay.addEventListener("click", function (event) {
    if (event.target === workDrunkOverlay) closeWorkDrunkModal();
  });
  if (closeCraving) closeCraving.addEventListener("click", closeCravingModal);
  if (cravingOverlay) cravingOverlay.addEventListener("click", function (event) {
    if (event.target === cravingOverlay) closeCravingModal();
  });

  buildMarkers();
  if (localTester()) {
    var tester = readTestState();
    state.location = tester.location;
    state.spot = tester.spot;
    state.energy = tester.energy;
    state.energyAt = tester.energyAt;
    state.money = tester.money;
    state.workHours = tester.workHours;
    state.workStarted = tester.workStarted;
    state.workEnergy = tester.workEnergy;
    if (state.workHours) state.energy = state.workEnergy;
    state.hp = tester.hp;
    state.hpAt = tester.hpAt;
    state.withdrawalAt = tester.withdrawalAt;
    state.withdrawal = tester.withdrawal;
    state.cravingTenths = tester.cravingTenths;
    state.cravingAt = tester.cravingAt;
    state.moodTenths = tester.moodTenths;
    state.drunkTenths = tester.drunkTenths;
    state.drunkAt = tester.drunkAt;
    state.inventory = tester.inventory || {};
    state.opened = readOpened(tester);
    state.workMood = tester.workMood || 0;
    state.drinkLog = Array.isArray(tester.drinkLog) ? tester.drinkLog : [];
    state.smokeLog = Array.isArray(tester.smokeLog) ? tester.smokeLog : [];
    state.dead = tester.dead;
    state.deathFee = tester.deathFee;
    state.seenAt = tester.seenAt;
    state.inApp = tester.inApp && Date.now() - tester.seenAt <= ONLINE_GRACE_MS;
    if (!state.dead) {
      var loaded = settledVitals();
      state.hp = loaded.hp;
      state.hpAt = loaded.hpAt;
      state.withdrawalAt = loaded.withdrawalAt;
      state.withdrawal = loaded.withdrawalTenths / 10;
      state.cravingTenths = loaded.cravingTenths;
      state.cravingAt = loaded.cravingAt;
      state.moodTenths = loaded.moodTenths;
      state.drunkTenths = loaded.drunkTenths;
      state.drunkAt = loaded.drunkAt;
      if (loaded.workMood != null) state.workMood = loaded.workMood;
      if (loaded.hp <= 0) applyLocalDeath();
    }
    state.inApp = true;
    state.seenAt = Date.now();
    saveTestState();
  }
  markHere();
  renderVenues();
  if (document.documentElement.classList.contains("needs-telegram")) {
    gateModal.hidden = false;
    gateModal.classList.add("is-shown");
  }

  nickEl.textContent = playerName();
  render();
  renderClock();
  boot();
  window.setInterval(renderClock, 1000);
  startPresence();
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      state.inApp = false;
      if (localTester()) saveTestState();
      else sendPresence(true);
      return;
    }
    state.inApp = true;
    state.seenAt = nowMs();
    if (localTester()) saveTestState();
    else sendPresence(false);
  });
  window.addEventListener("pagehide", function () {
    state.inApp = false;
    if (localTester()) saveTestState();
    else sendPresence(true);
  });
  paintThemeButtons();
  applyTheme();
  syncMapMode();

  function preloadImages() {
    var urls = ["img/гг.PNG", "img/1ЛИЦО.png", "img/картасветл.jpeg", "img/карта темн.jpeg", "img/карта темн широк.jpeg"];
    for (var key in ICONS) urls.push("img/" + ICONS[key]);
    for (var lightKey in ICONS_LIGHT) urls.push("img/" + ICONS_LIGHT[lightKey]);
    for (var itemId in ITEMS) urls.push("img/" + ITEMS[itemId].file);
    return Promise.all(urls.map(function (url) {
      return new Promise(function (resolve) {
        var img = new Image();
        function finish() { resolve(); }
        img.onload = function () {
          if (typeof img.decode === "function") img.decode().then(finish, finish);
          else finish();
        };
        img.onerror = finish;
        img.src = encodeURI(url);
      });
    }));
  }

  function settleLayout() {
    return new Promise(function (resolve) {
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(resolve);
      });
    });
  }

  function waitViewport() {
    return new Promise(function (resolve) {
      var viewTg = window.Telegram && window.Telegram.WebApp;
      if (!viewTg || !document.documentElement.classList.contains("in-telegram") || typeof viewTg.onEvent !== "function") {
        resolve();
        return;
      }
      var done = false;
      function finish() {
        if (done) return;
        done = true;
        resolve();
      }
      viewTg.onEvent("viewportChanged", finish);
      window.setTimeout(finish, 400);
    });
  }

  function waitForPage() {
    return new Promise(function (resolve) {
      if (document.readyState === "complete") {
        resolve();
        return;
      }
      window.addEventListener("load", function () { resolve(); }, { once: true });
    });
  }

  function boot() {
    var started = Date.now();
    var bootEl = document.querySelector("#boot");
    var skipBtn = document.querySelector("#bootSkip");
    var finished = false;
    var skipTimer = 0;

    function finishBoot() {
      if (finished) return;
      finished = true;
      if (skipTimer) window.clearTimeout(skipTimer);
      render();
      renderClock();
      renderVenues();
      markHere();
      document.documentElement.classList.remove("is-booting");
      if (state.dead) openDeath();
      if (!bootEl) return;
      bootEl.classList.add("is-done");
      window.setTimeout(function () { bootEl.hidden = true; }, 280);
    }

    function showSkip() {
      if (finished || !skipBtn) return;
      skipBtn.classList.add("is-shown");
    }

    if (skipBtn) skipBtn.addEventListener("click", finishBoot);
    skipTimer = window.setTimeout(showSkip, 10000);

    var pageReady = waitForPage();
    var jobs = [pageReady, preloadImages(), syncClock()];
    if (telegramUser()) jobs.push(loadPlayer());
    if (document.fonts && document.fonts.ready) jobs.push(document.fonts.ready.catch(function () {}));
    Promise.all(jobs).then(function () {
      if (finished) return;
      render();
      renderClock();
      renderVenues();
      markHere();
      return settleLayout();
    }).then(function () {
      if (finished) return;
      return waitViewport();
    }).then(function () {
      if (finished) return;
      return settleLayout();
    }).then(function () {
      if (finished) return;
      var rest = 400 - (Date.now() - started);
      if (rest > 0) return new Promise(function (resolve) { window.setTimeout(resolve, rest); });
    }).then(finishBoot);
  }

  function holdTelegram() {
    var swipeTg = window.Telegram && window.Telegram.WebApp;
    if (!swipeTg || typeof swipeTg.disableVerticalSwipes !== "function") return;
    try { swipeTg.disableVerticalSwipes(); } catch (error) { /* старый клиент */ }
  }

  holdTelegram();

  var tg = window.Telegram && window.Telegram.WebApp;
  if (tg && typeof tg.onEvent === "function") {
    tg.onEvent("themeChanged", function () {
      if (themeChoice === "system") applyTheme();
    });
  }
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function () {
    if (themeChoice === "system" && (!tg || !tg.colorScheme)) applyTheme();
  });
})();
