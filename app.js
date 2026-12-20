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
  var MINUTE_MS = 10 * 1000;
  var MOVE_COST = 3;
  var REGEN_MINUTES = 6;
  var epochMs = null;
  var skewMs = 0;

  var state = {
    money: 0,
    hp: 100,
    hpMax: 100,
    energy: 100,
    energyMax: 100,
    energyAt: Date.now(),
    regenMinutes: REGEN_MINUTES,
    withdrawal: 0,
    location: HOME_PLACE,
    spot: "",
    workHours: 0,
    workStarted: 0,
    workEnergy: 0
  };

  var balanceEl = document.querySelector("#balance");
  var fullBalanceEl = document.querySelector("#fullBalance");
  var hpEl = document.querySelector("#hp");
  var energyEl = document.querySelector("#energy");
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
  var dock = document.querySelector(".dock");
  var themeChoices = document.querySelector("#themeChoices");
  var THEME_KEY = "alcomatrix-theme";
  var themeChoice = readTheme();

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

  /* Энергия копится от отметки energyAt: 1 единица за 6 игровых минут, даже если вкладка закрыта. */
  function workProgress(now) {
    if (!state.workHours || !state.workStarted) return null;
    var planned = state.workHours * 60 * MINUTE_MS;
    var endAt = state.workStarted + planned;
    var until = Math.min(now, endAt);
    var workedMin = Math.floor(Math.max(0, until - state.workStarted) / MINUTE_MS);
    if (workedMin > state.workHours * 60) workedMin = state.workHours * 60;
    return {
      hours: state.workHours,
      workedMin: workedMin,
      ratio: planned ? Math.min(1, Math.max(0, until - state.workStarted) / planned) : 0,
      spent: Math.min(state.workHours * 10, Math.floor(workedMin / (state.regenMinutes || REGEN_MINUTES))),
      earnedCents: Math.floor(workedMin / 60) * 250,
      done: now >= endAt,
      endAt: endAt
    };
  }

  function settledPower() {
    var now = nowMs();
    var work = workProgress(now);
    var step = MINUTE_MS * (state.regenMinutes || REGEN_MINUTES);
    if (work && !work.done) {
      return { energy: Math.max(0, state.workEnergy - work.spent), energyAt: state.workStarted };
    }
    var base = state.energy;
    var at = state.energyAt;
    if (work && work.done) {
      base = Math.max(0, state.workEnergy - state.workHours * 10);
      at = work.endAt;
    }
    var gained = Math.floor((now - at) / step);
    if (!Number.isFinite(gained) || gained < 0) gained = 0;
    var energy = Math.min(state.energyMax, base + gained);
    var energyAt = energy >= state.energyMax ? now : at + gained * step;
    return { energy: energy, energyAt: energyAt };
  }

  function renderEnergy() {
    var text = settledPower().energy + "/" + state.energyMax;
    energyEl.textContent = text;
    placeEnergyEl.textContent = text;
    venueEnergyEl.textContent = text;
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
    hpEl.textContent = state.hp + "/" + state.hpMax;
    renderEnergy();
    placeEl.textContent = state.location;
    placeBalanceEl.textContent = formatCompact(state.money);
    var level = Math.max(0, Math.min(100, state.withdrawal));
    withdrawalFill.style.height = level + "%";
    withdrawalEl.setAttribute("aria-valuenow", String(Math.round(level)));
    withdrawalEl.setAttribute("aria-valuetext", String(Math.round(level)));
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
    try {
      var saved = localStorage.getItem(THEME_KEY);
      if (saved === "light" || saved === "dark" || saved === "system") return saved;
    } catch (error) { /* хранилище недоступно */ }
    return "system";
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
    if (next !== "light" && next !== "dark" && next !== "system") return;
    themeChoice = next;
    try { localStorage.setItem(THEME_KEY, next); } catch (error) { /* хранилище недоступно */ }
    applyTheme();
    paintThemeButtons();
  }

  function showPage(page) {
    if (page !== "home" && page !== "settings" && page !== "map") return;
    if (page !== "home" && !overlay.hidden) {
      overlay.classList.remove("is-shown");
      overlay.hidden = true;
      document.body.classList.remove("modal-open");
      resetTransfer();
    }
    homeScreen.hidden = page !== "home";
    mapScreen.hidden = page !== "map";
    settingsScreen.hidden = page !== "settings";
    stage.classList.toggle("show-settings", page === "settings");
    stage.classList.toggle("show-map", page === "map");
    app.classList.toggle("is-map", page === "map");
    if (!placeOverlay.hidden) closePlaceModal(true);
    if (!venueOverlay.hidden) closeVenueModal(true);
    if (!factoryOverlay.hidden) closeFactoryModal(true);
    if (!energyOverlay.hidden) closeEnergyModal();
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
  function mapSample() {
    for (var i = 0; i < mapImages.length; i++) {
      if (mapImages[i].naturalWidth) return mapImages[i];
    }
    return null;
  }

  function clampMap() {
    var viewW = mapScreen.clientWidth;
    var viewH = mapScreen.clientHeight;
    if (mapW <= viewW) mapX = (viewW - mapW) / 2;
    else mapX = Math.min(0, Math.max(viewW - mapW, mapX));
    if (mapH <= viewH) mapY = (viewH - mapH) / 2;
    else mapY = Math.min(0, Math.max(viewH - mapH, mapY));
  }

  function paintMap() {
    mapPlane.style.transform = "translate3d(" + mapX + "px," + mapY + "px,0)";
  }

  function layoutMap(reset) {
    if (mapScreen.hidden) return;
    var sample = mapSample();
    var viewW = mapScreen.clientWidth;
    var viewH = mapScreen.clientHeight;
    if (!sample || !viewW || !viewH) return;
    var scale = Math.max(viewW / sample.naturalWidth, viewH / sample.naturalHeight, 1);
    mapW = sample.naturalWidth * scale;
    mapH = sample.naturalHeight * scale;
    mapPlane.style.setProperty("--map-unit", (mapW / MAP_W) + "px");
    for (var i = 0; i < mapImages.length; i++) {
      mapImages[i].style.width = mapW + "px";
      mapImages[i].style.height = mapH + "px";
    }
    if (reset) {
      mapX = (viewW - mapW) / 2;
      mapY = 0;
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
    if (!placeOverlay.hidden) closePlaceModal(false);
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
      x: 92, y: 616, w: 72, h: 40,
      places: [
        ["coin", "Аукцион"],
        ["factory", "Завод", true],
        ["glass", "Бар"],
        ["bottle", "Алкогольный магазин"],
        ["bread", "Продуктовый магазин"],
        ["shirt", "Магазин одежды"]
      ]
    },
    {
      name: "Западные кварталы",
      x: 56, y: 872, w: 96, h: 40,
      places: [
        ["fist", "Переулок кулаков"],
        ["bread", "Продуктовый магазин"]
      ]
    },
    {
      name: "Южный район",
      x: 204, y: 1164, w: 72, h: 40,
      places: [
        ["glass", "Бар"],
        ["bread", "Продуктовый магазин"],
        ["chip", "Казино"],
        ["shirt", "Магазин одежды"]
      ]
    },
    {
      name: "Княжий остров",
      x: 396, y: 744, w: 76, h: 40,
      places: [["glass", "Бар"]]
    },
    {
      name: "Центральный район",
      x: 416, y: 552, w: 128, h: 40,
      places: [
        ["ambulance", "Больница"],
        ["bottle", "Алкогольный магазин"],
        ["bread", "Продуктовый магазин"],
        ["shirt", "Магазин одежды"],
        ["car", "Автосалон"],
        ["glass", "Бар"],
        ["dumbbell", "Зал"]
      ]
    },
    { name: "Северные холмы", x: 468, y: 212, w: 88, h: 40, places: [] },
    { name: "Светломорская бухта", x: 69, y: 417, w: 178, h: 41, places: [], closed: true },
    { name: "Порт и судоверфи", x: 600, y: 744, w: 108, h: 40, places: [] },
    { name: "Ботанический сад", x: 208, y: 948, w: 140, h: 48, places: [] },
    { name: "Мыс Светлый", x: 564, y: 1056, w: 84, h: 40, places: [] }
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

  function buildMarkers() {
    var gutter = 34;
    var pad = 4;
    for (var i = 0; i < DISTRICTS.length; i++) {
      var spot = DISTRICTS[i];
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "spot";
      btn.dataset.place = spot.name;
      btn.setAttribute("aria-label", spot.name);
      btn.style.left = ((spot.x - gutter - pad) / MAP_W * 100) + "%";
      btn.style.top = ((spot.y - pad) / MAP_H * 100) + "%";
      btn.style.width = ((spot.w + gutter + pad * 2) / MAP_W * 100) + "%";
      btn.style.height = ((spot.h + pad * 2) / MAP_H * 100) + "%";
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
      label.textContent = spot.places[i][1];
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
    var saved = { location: HOME_PLACE, spot: "", energy: 100, energyAt: Date.now(), money: 0, workHours: 0, workStarted: 0, workEnergy: 0 };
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
      }
    } catch (error) { /* хранилище недоступно */ }
    return saved;
  }

  function saveTestState() {
    var power = settledPower();
    if (!state.workHours) {
      state.energy = power.energy;
      state.energyAt = power.energyAt;
    }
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
        workEnergy: state.workEnergy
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
    render();
    renderWork();
    renderVenues();
    markHere();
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
      btn.setAttribute("aria-label", entry[1]);
      if (entry[1] === state.spot) btn.classList.add("is-here");
      btn.innerHTML = badge(entry[0]);
      btn.addEventListener("click", function () {
        if (this.dataset.venue === "Завод" && state.spot === "Завод") openFactory();
        else openVenue(this.dataset.venue);
      });
      venueRail.appendChild(btn);
    }
    hereVenue.hidden = !state.spot;
    hereVenue.textContent = state.spot || "";
  }

  function openVenue(name) {
    var entry = venueEntry(state.location, name);
    if (!entry || document.documentElement.classList.contains("needs-telegram")) return;
    chosenVenue = entry;
    venueToken += 1;
    venueTitle.textContent = entry[1];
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

  function completeShift() {
    if (shiftClosing || !state.workHours) return;
    shiftClosing = true;
    if (localTester()) {
      applyLocalWorkFinish();
      shiftClosing = false;
      if (!factoryOverlay.hidden) showFactoryView();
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
    factoryEnergyCost.textContent = "-" + (factoryHours * 10);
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

  function openFactory() {
    if (state.spot !== "Завод" || document.documentElement.classList.contains("needs-telegram")) return;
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

  function applyLocalWorkStart(hours) {
    var power = settledPower();
    state.workEnergy = power.energy;
    state.energy = power.energy;
    state.energyAt = nowMs();
    state.workHours = hours;
    state.workStarted = nowMs();
    saveTestState();
    render();
    renderWork();
  }

  function applyLocalWorkFinish() {
    var work = workProgress(nowMs());
    var power = settledPower();
    if (work) state.money += work.earnedCents / 100;
    state.energy = power.energy;
    state.energyAt = work && work.done ? power.energyAt : nowMs();
    state.workHours = 0;
    state.workStarted = 0;
    state.workEnergy = 0;
    saveTestState();
    render();
    renderWork();
  }

  function startFactory() {
    if (state.workHours || factoryStart.disabled) return;
    if (state.spot !== "Завод") return;
    if (settledPower().energy < factoryHours * 10) {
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
    else openVenue(state.spot);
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
  paintThemeButtons();
  applyTheme();

  function preloadImages() {
    var urls = ["img/гг.PNG", "img/1ЛИЦО.png", "img/картасветл.jpeg", "img/карта темн.jpeg"];
    for (var key in ICONS) urls.push("img/" + ICONS[key]);
    for (var lightKey in ICONS_LIGHT) urls.push("img/" + ICONS_LIGHT[lightKey]);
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

  function boot() {
    var started = Date.now();
    var bootEl = document.querySelector("#boot");
    var jobs = [preloadImages(), syncClock()];
    if (telegramUser()) jobs.push(loadPlayer());
    if (document.fonts && document.fonts.ready) jobs.push(document.fonts.ready.catch(function () {}));
    var ready = Promise.all(jobs);
    var limit = new Promise(function (resolve) { window.setTimeout(resolve, 10000); });
    Promise.race([ready, limit]).then(function () {
      render();
      renderClock();
      renderVenues();
      markHere();
      return settleLayout();
    }).then(waitViewport).then(settleLayout).then(function () {
      var rest = 400 - (Date.now() - started);
      if (rest > 0) return new Promise(function (resolve) { window.setTimeout(resolve, rest); });
    }).then(function () {
      document.documentElement.classList.remove("is-booting");
      if (!bootEl) return;
      bootEl.classList.add("is-done");
      window.setTimeout(function () { bootEl.hidden = true; }, 280);
    });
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
