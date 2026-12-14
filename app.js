(function () {
  /* Общие часы: точка отсчёта лежит в D1, клиент только показывает её.
     Одна игровая минута = 10 реальных секунд, пока сервер не скажет иначе. */
  var TIME_URL = "https://alcomatrix.schedulebsmc.workers.dev/time";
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
    location: "Город"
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
  var stage = document.querySelector(".stage");
  var homeScreen = document.querySelector("#homeScreen");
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
      return;
    }
    var gameMinutes = Math.floor((Date.now() + skewMs - epochMs) / MINUTE_MS);
    if (gameMinutes < 0) gameMinutes = 0;
    var hours = Math.floor(gameMinutes / 60) % 24;
    var minutes = gameMinutes % 60;
    var text = pad(hours) + ":" + pad(minutes);
    gameTimeEl.textContent = text;
    gameTimeEl.dateTime = text;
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
    var level = Math.max(0, Math.min(100, state.withdrawal));
    withdrawalFill.style.height = level + "%";
    withdrawalEl.setAttribute("aria-valuenow", String(Math.round(level)));
    withdrawalEl.setAttribute("aria-valuetext", String(Math.round(level)));
  }

  function playerName() {
    var tg = window.Telegram && window.Telegram.WebApp;
    var user = tg && tg.initDataUnsafe && tg.initDataUnsafe.user;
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
    if (page !== "home" && page !== "settings") return;
    if (page !== "home" && !overlay.hidden) {
      overlay.classList.remove("is-shown");
      overlay.hidden = true;
      document.body.classList.remove("modal-open");
      resetTransfer();
    }
    homeScreen.hidden = page !== "home";
    settingsScreen.hidden = page !== "settings";
    stage.classList.toggle("show-settings", page === "settings");
    var buttons = dock.querySelectorAll("[data-page]");
    for (var i = 0; i < buttons.length; i++) {
      if (buttons[i].dataset.page === page) buttons[i].setAttribute("aria-current", "page");
      else buttons[i].removeAttribute("aria-current");
    }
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
      document.body.classList.remove("modal-open");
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
    if (event.key === "Escape" && !overlay.hidden) closeBalanceModal();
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

  nickEl.textContent = playerName();
  render();
  renderClock();
  syncClock();
  window.setInterval(renderClock, 1000);
  paintThemeButtons();
  applyTheme();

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
