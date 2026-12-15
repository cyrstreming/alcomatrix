(function () {
  /* Общие часы: точка отсчёта лежит в D1, клиент только показывает её.
     Одна игровая минута = 10 реальных секунд, пока сервер не скажет иначе. */
  var TIME_URL = "https://alcomatrix.schedulebsmc.workers.dev/time";
  var PLAYER_URL = "https://alcomatrix.schedulebsmc.workers.dev/player";
  var HOME_PLACE = "Центральный район";
  var TEST_PLACE_KEY = "alcomatrix-tester-location";
  var MAP_W = 756;
  var MAP_H = 1344;
  var MINUTE_MS = 10 * 1000;
  var epochMs = null;
  var skewMs = 0;

  var state = {
    money: 0,
    hp: 100,
    hpMax: 100,
    energy: 100,
    energyMax: 100,
    withdrawal: 0,
    location: HOME_PLACE
  };

  var balanceEl = document.querySelector("#balance");
  var fullBalanceEl = document.querySelector("#fullBalance");
  var hpEl = document.querySelector("#hp");
  var energyEl = document.querySelector("#energy");
  var nickEl = document.querySelector("#nick");
  var placeEl = document.querySelector("#place");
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
  var gateModal = document.querySelector("#gateModal");
  var chosenPlace = null;
  var placeToken = 0;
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

  function syncClock() {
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
    }).catch(function () {
      window.setTimeout(syncClock, 5000);
    });
  }

  function render() {
    balanceEl.textContent = formatCompact(state.money);
    fullBalanceEl.textContent = formatFull(state.money);
    hpEl.textContent = state.hp + "/" + state.hpMax;
    energyEl.textContent = state.energy + "/" + state.energyMax;
    placeEl.textContent = state.location;
    placeBalanceEl.textContent = formatCompact(state.money);
    placeEnergyEl.textContent = state.energy + "/" + state.energyMax;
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
    try { mapScreen.setPointerCapture(event.pointerId); } catch (error) { /* жест без захвата */ }
  });

  mapScreen.addEventListener("pointermove", function (event) {
    if (!mapDrag || mapDrag.id !== event.pointerId) return;
    var dx = event.clientX - mapDrag.x;
    var dy = event.clientY - mapDrag.y;
    if (!mapDrag.moved) {
      if (dx * dx + dy * dy < 64) return;
      mapDrag.moved = true;
      mapScreen.classList.add("is-panning");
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
      if (placeOverlay.hidden) document.body.classList.remove("modal-open");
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
    transferStatus.textContent = "Пока некому перевести.";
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

  var DISTRICTS = [
    {
      name: "Старый город",
      x: 92, y: 616, w: 72, h: 40,
      places: [
        ["coin", "Аукцион"],
        ["factory", "Завод"],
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
    var icon = ICONS[kind];
    if (icon.charAt(0) === "<") return '<span class="spot-ico">' + icon + "</span>";
    return '<img class="spot-ico" src="' + encodeURI("img/" + icon) + '" alt="" draggable="false">';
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
      if (overlay.hidden) document.body.classList.remove("modal-open");
      return;
    }
    window.setTimeout(function () {
      if (token !== placeToken) return;
      placeOverlay.hidden = true;
      if (overlay.hidden) document.body.classList.remove("modal-open");
    }, 280);
  }

  function readTestPlace() {
    try {
      var saved = localStorage.getItem(TEST_PLACE_KEY);
      if (placeAllowed(saved)) return saved;
    } catch (error) { /* хранилище недоступно */ }
    return HOME_PLACE;
  }

  function savePlace(name) {
    if (localTester()) {
      try { localStorage.setItem(TEST_PLACE_KEY, name); } catch (error) { /* хранилище недоступно */ }
      return Promise.resolve(true);
    }
    var tg = window.Telegram && window.Telegram.WebApp;
    if (!telegramUser() || !tg) return Promise.resolve(false);
    return fetch(PLAYER_URL, {
      method: "POST",
      cache: "no-store",
      headers: {
        "content-type": "application/json",
        "x-telegram-init-data": tg.initData
      },
      body: JSON.stringify({ location: name })
    }).then(function (response) {
      return response.ok;
    }).catch(function () {
      return false;
    });
  }

  function loadPlayer() {
    var tg = window.Telegram && window.Telegram.WebApp;
    if (!tg || !telegramUser()) return;
    fetch(PLAYER_URL, {
      cache: "no-store",
      headers: { "x-telegram-init-data": tg.initData }
    }).then(function (response) {
      if (!response.ok) throw new Error("player");
      return response.json();
    }).then(function (data) {
      if (!placeAllowed(data.location)) return;
      state.location = data.location;
      render();
      markHere();
    }).catch(function () {
      window.setTimeout(loadPlayer, 5000);
    });
  }

  function travel() {
    if (!chosenPlace || chosenPlace.name === state.location || goButton.disabled) return;
    var name = chosenPlace.name;
    var token = placeToken;
    goButton.disabled = true;
    placeStatus.textContent = "";
    savePlace(name).then(function (ok) {
      if (token !== placeToken) return;
      goButton.disabled = false;
      if (!ok) {
        placeStatus.textContent = "Не удалось отправиться.";
        return;
      }
      state.location = name;
      render();
      markHere();
      closePlaceModal(true);
      showPage("home");
    });
  }

  closePlace.addEventListener("click", function () { closePlaceModal(false); });
  placeOverlay.addEventListener("click", function (event) {
    if (event.target === placeOverlay) closePlaceModal(false);
  });
  goButton.addEventListener("click", travel);

  buildMarkers();
  if (localTester()) state.location = readTestPlace();
  markHere();
  if (document.documentElement.classList.contains("needs-telegram")) {
    gateModal.hidden = false;
    gateModal.classList.add("is-shown");
  } else if (telegramUser()) {
    loadPlayer();
  }

  nickEl.textContent = playerName();
  render();
  renderClock();
  syncClock();
  window.setInterval(renderClock, 1000);
  paintThemeButtons();
  applyTheme();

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
