const MINUTE_MS = 10 * 1000;
const HOME_PLACE = "Центральный район";
const PLACES = [
  "Старый город",
  "Западные кварталы",
  "Южный район",
  "Княжий остров",
  "Центральный район",
  "Северные холмы",
  "Светломорская бухта",
  "Порт и судоверфи",
  "Ботанический сад",
  "Мыс Светлый"
];
const AUTH_MAX_AGE = 7 * 24 * 60 * 60;
const ENERGY_MAX = 100;
const ENERGY_REGEN_MINUTES = 6;
const FACTORY_REGEN_MINUTES = 90;
const MOVE_COST = 3;
const FACTORY_PAY = 250;
const FACTORY_ENERGY = 5;
const FACTORY_ENERGY_MINUTES = 12;
const FACTORY_DRUNK_BLOCK = 3;
const ENERGY_BLOCK_TENTHS = 250;
const HP_REGEN_BLOCK_TENTHS = 750;
const RESPAWN_WITHDRAWAL = 250;
const HOUR_MS = 60 * MINUTE_MS;
const HP_MAX = 100;
const HP_REGEN_MINUTES = 10;
const HP_DRAIN_ONLINE_MINUTES = 1;
const HP_DRAIN_OFFLINE_MINUTES = 30;
const WITHDRAWAL_HOURS = 54;
const WITHDRAWAL_FULL_MS = WITHDRAWAL_HOURS * HOUR_MS;
const CRAVING_REAL_HOURS = 36;
const CRAVING_DRAIN_MINUTES = 12;
const CRAVING_RESET_TENTHS = 750;
const DEATH_FEE = 1000;
const DEATH_FEE_BALANCE = 10000;
const HEAL_PRICE = 500;
const ONLINE_GRACE_MS = 90 * 1000;
const HOSPITAL_PLACE = "Центральный район";
const HOSPITAL_SPOT = "Больница";
const ALCO_SPOT = "Алкогольный магазин";
const FOOD_SPOT = "Продуктовый магазин";
const MOOD_DRIFT_MINUTES = 6;
const FACTORY_MOOD = 20;
const PURE_WITHDRAWAL_ML = 200;
const HP_DRAIN_CAP_MS = 1000;
const DRINK_HOUR_ML = 4000;
const SMOKE_HOUR_LIMIT = 2;
const DRUNK_DECAY_MINUTES = 3;
const VENUES = {
  "Старый город": [
    ["Аукцион", false],
    ["Завод", true],
    ["Бар", false],
    [ALCO_SPOT, true],
    [FOOD_SPOT, true],
    ["Магазин одежды", false]
  ],
  "Западные кварталы": [
    ["Переулок кулаков", false],
    [FOOD_SPOT, true]
  ],
  "Южный район": [
    ["Бар", false],
    [ALCO_SPOT, true],
    [FOOD_SPOT, true],
    ["Казино", false],
    ["Магазин одежды", false]
  ],
  "Княжий остров": [["Бар", false]],
  "Центральный район": [
    ["Больница", true],
    [ALCO_SPOT, true],
    [FOOD_SPOT, true],
    ["Магазин одежды", false],
    ["Автосалон", false],
    ["Бар", false],
    ["Зал", false]
  ]
};
const SHOPS = {
  "Южный район": { alco: "Декантер", food: "На берегу" },
  "Старый город": { alco: "Закуток", food: "У Дома" },
  "Западные кварталы": { food: "Квартал" },
  "Центральный район": { alco: "Штопор", food: "Матрица" }
};
const ITEMS = {
  "svoja-1l": { name: "Своя водка 1л", type: "Водка", rarity: "обычный", ml: 1000, abv: 40, mood: -7, moodMl: 50, energy: -5, energyMl: 50, prices: { "Декантер": 4000, "Закуток": 2800, "Штопор": 3000 } },
  "svoja-05l": { name: "Своя водка 0.5л", type: "Водка", rarity: "обычный", ml: 500, abv: 40, mood: -7, moodMl: 50, energy: -5, energyMl: 50, prices: { "Декантер": 2700, "Закуток": 1600, "Штопор": 1700 } },
  "bill-energy": { name: "Bill Energy 250мл", type: "Энергетик", rarity: "средний", ml: 250, abv: 0, mood: -8, moodMl: 250, energy: 35, energyMl: 250, whole: true, prices: { "У Дома": 800, "Квартал": 700, "На берегу": 900, "Матрица": 800 } },
  "finlime-1l": { name: "Finlime 1л", type: "Водка", rarity: "средний", ml: 1000, abv: 37.5, mood: -5, moodMl: 50, energy: -5, energyMl: 50, prices: { "Декантер": 4800, "Штопор": 3800 } },
  "bug-1l": { name: "Буг-Литовск 1л", type: "Водка", rarity: "обычный", ml: 1000, abv: 40, mood: -7, moodMl: 50, energy: -3, energyMl: 50, prices: { "Закуток": 3500 } },
  "popa-1l": { name: "Popa 1л", type: "Водка", rarity: "обычный", ml: 1000, abv: 40, mood: -9, moodMl: 50, energy: -7, energyMl: 50, prices: { "Закуток": 1300, "Штопор": 1300 } },
  "popa-05l": { name: "Popa 0.5л", type: "Водка", rarity: "обычный", ml: 500, abv: 40, mood: -9, moodMl: 50, energy: -7, energyMl: 50, prices: { "Закуток": 800, "Штопор": 800 } },
  "barnett-05l": { name: "Barnett’s 0.5л", type: "Водка", rarity: "обычный", ml: 500, abv: 40, mood: -8, moodMl: 50, energy: -7, energyMl: 50, prices: { "Закуток": 700, "Штопор": 800 } },
  "swan-025l": { name: "Silver Swan 0.25л", type: "Водка", rarity: "очень хороший", ml: 250, abv: 40, mood: 1, moodMl: 50, energy: 0, energyMl: 50, prices: { "Декантер": 6400 } },
  "swan-05l": { name: "Silver Swan 0.5л", type: "Водка", rarity: "очень хороший", ml: 500, abv: 40, mood: 1, moodMl: 50, energy: 0, energyMl: 50, prices: { "Декантер": 11500 } },
  "swan-1l": { name: "Silver Swan 1л", type: "Водка", rarity: "очень хороший", ml: 1000, abv: 40, mood: 1, moodMl: 50, energy: 0, energyMl: 50, prices: { "Декантер": 21000 } },
  "swan-2l": { name: "Silver Swan 2л", type: "Водка", rarity: "очень хороший", ml: 2000, abv: 40, mood: 1, moodMl: 50, energy: 0, energyMl: 50, prices: { "Декантер": 40000 } },
  "forst-1l": { name: "Forstmeister 1л", type: "Ликёр", rarity: "хороший", ml: 1000, abv: 35, mood: 1, moodMl: 50, energy: -1, energyMl: 50, prices: { "Декантер": 22900, "Штопор": 19900 } },
  "forst-05l": { name: "Forstmeister 0.5л", type: "Ликёр", rarity: "хороший", ml: 500, abv: 35, mood: 1, moodMl: 50, energy: -1, energyMl: 50, prices: { "Декантер": 12500, "Штопор": 9600 } },
  "troitskoe-wheat": { name: "Троицкое Пшеничное 0.9л", type: "Пиво", rarity: "обычный", ml: 900, abv: 4.8, mood: -2, moodMl: 100, energy: -1, energyMl: 100, prices: { "Декантер": 1000, "Закуток": 500, "Штопор": 600 } },
  "troitskoe-gold": { name: "Троицкое золотое 0.9л", type: "Пиво", rarity: "обычный", ml: 900, abv: 4.8, mood: -1, moodMl: 100, energy: -2, energyMl: 100, prices: { "Декантер": 1000, "Закуток": 500, "Штопор": 600 } },
  "troitskoe-porter": { name: "Троицкое Портер 0.9л", type: "Пиво", rarity: "обычный", ml: 900, abv: 6.5, mood: -1, moodMl: 100, energy: -2, energyMl: 100, prices: { "Декантер": 1100, "Закуток": 700, "Штопор": 700 } },
  "enterosorb": { name: "Энтеросорб", type: "Лекарство", rarity: "очень хороший", whole: true, medicine: true, drunkReduce: 250, prices: { "Больница": 11900 } },
  "stolichnye": { name: "Столичные", type: "Сигареты", rarity: "обычный", ml: 20, smoke: true, mood: 1, prices: { "У Дома": 1500, "Квартал": 1200, "На берегу": 1400, "Матрица": 1400 } },
  "captain": { name: "Captain", type: "Сигареты", rarity: "средний", ml: 20, smoke: true, mood: 2, prices: { "У Дома": 2700, "Квартал": 2500, "На берегу": 2600, "Матрица": 2700 } },
  "mallard": { name: "Mallard", type: "Сигареты", rarity: "хороший", ml: 20, smoke: true, mood: 3, prices: { "У Дома": 4500, "Квартал": 4000, "На берегу": 4600, "Матрица": 4700 } },
  "keen": { name: "Keen", type: "Сигареты", rarity: "очень хороший", ml: 20, smoke: true, mood: 5, prices: { "У Дома": 6700, "Квартал": 6400, "На берегу": 7000, "Матрица": 7100 } }
};
const encoder = new TextEncoder();
var migrated = false;

function corsHeaders() {
  return {
    "access-control-allow-origin": "*",
    "access-control-allow-headers": "content-type, x-telegram-init-data",
    "access-control-allow-methods": "GET, POST, OPTIONS",
    "cache-control": "no-store"
  };
}

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status: status || 200,
    headers: { "content-type": "application/json; charset=utf-8", ...corsHeaders() }
  });
}

function pad(value) {
  return String(value).padStart(2, "0");
}

function clockText(epochMs, nowMs) {
  var gameMinutes = Math.floor((nowMs - epochMs) / MINUTE_MS);
  if (gameMinutes < 0) gameMinutes = 0;
  var hours = Math.floor(gameMinutes / 60) % 24;
  var minutes = gameMinutes % 60;
  return pad(hours) + ":" + pad(minutes);
}

async function epochOf(env) {
  var row = await env.DB.prepare("SELECT epoch_ms FROM world WHERE id = 1").first();
  if (row && row.epoch_ms != null) return Number(row.epoch_ms);
  var created = Date.now();
  await env.DB.prepare(
    "INSERT INTO world (id, epoch_ms) VALUES (1, ?) ON CONFLICT(id) DO NOTHING"
  ).bind(created).run();
  row = await env.DB.prepare("SELECT epoch_ms FROM world WHERE id = 1").first();
  return Number(row && row.epoch_ms) || created;
}

function hexOf(bytes) {
  var out = "";
  for (var i = 0; i < bytes.length; i++) out += bytes[i].toString(16).padStart(2, "0");
  return out;
}

async function hmac(keyBytes, message) {
  var key = await crypto.subtle.importKey(
    "raw",
    keyBytes,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  var payload = typeof message === "string" ? encoder.encode(message) : message;
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, payload));
}

function displayName(user) {
  if (user.username) return String(user.username).slice(0, 64);
  var named = [user.first_name, user.last_name].filter(Boolean).join(" ").trim();
  return (named || "Игрок").slice(0, 64);
}

/* Профиль держится на id аккаунта Telegram. Ник только подпись: его смена не создаёт новую строку. */
async function telegramUser(request, env) {
  var initData = request.headers.get("x-telegram-init-data");
  var botToken = env.BOT_TOKEN;
  if (!initData || !botToken) return null;
  var params = new URLSearchParams(initData);
  var hash = (params.get("hash") || "").toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(hash)) return null;
  var pairs = [];
  params.forEach(function (value, key) {
    if (key !== "hash") pairs.push(key + "=" + value);
  });
  pairs.sort();
  var secret = await hmac(encoder.encode("WebAppData"), botToken);
  var signature = hexOf(await hmac(secret, pairs.join("\n")));
  if (signature !== hash) return null;
  var authDate = Number(params.get("auth_date"));
  var now = Math.floor(Date.now() / 1000);
  if (!Number.isFinite(authDate) || authDate > now + 300 || now - authDate > AUTH_MAX_AGE) return null;
  var user;
  try { user = JSON.parse(params.get("user") || ""); } catch (error) { return null; }
  var id = Number(user && user.id);
  if (!Number.isSafeInteger(id) || id <= 0) return null;
  return { id: id, name: displayName(user) };
}

async function migrate(env) {
  if (migrated) return;
  var info = await env.DB.prepare("PRAGMA table_info(players)").all();
  var have = {};
  var rows = info && info.results ? info.results : [];
  for (var i = 0; i < rows.length; i++) have[rows[i].name] = true;
  var adds = [
    ["withdrawal", "INTEGER NOT NULL DEFAULT -1"],
    ["craving", "INTEGER NOT NULL DEFAULT 0"],
    ["craving_at", "INTEGER NOT NULL DEFAULT 0"],
    ["mood", "INTEGER NOT NULL DEFAULT 0"],
    ["drunk", "INTEGER NOT NULL DEFAULT 0"],
    ["inventory", "TEXT NOT NULL DEFAULT '{}'"],
    ["open_id", "TEXT NOT NULL DEFAULT ''"],
    ["open_ml", "INTEGER NOT NULL DEFAULT 0"],
    ["open_price", "INTEGER NOT NULL DEFAULT 0"],
    ["work_mood", "INTEGER NOT NULL DEFAULT 0"],
    ["drink_log", "TEXT NOT NULL DEFAULT '[]'"],
    ["smoke_log", "TEXT NOT NULL DEFAULT '[]'"],
    ["drunk_at", "INTEGER NOT NULL DEFAULT 0"],
    ["opened", "TEXT NOT NULL DEFAULT '{}'"]
  ];
  for (var j = 0; j < adds.length; j++) {
    if (!have[adds[j][0]]) {
      await env.DB.prepare("ALTER TABLE players ADD COLUMN " + adds[j][0] + " " + adds[j][1]).run();
    }
  }
  migrated = true;
}

function venueInfo(district, name) {
  var list = VENUES[district] || [];
  for (var i = 0; i < list.length; i++) {
    if (list[i][0] === name) return list[i];
  }
  return null;
}

function shopName(district, spot) {
  var shop = SHOPS[district];
  if (!shop) return "";
  if (spot === ALCO_SPOT) return shop.alco || "";
  if (spot === FOOD_SPOT) return shop.food || "";
  return "";
}

function itemOf(id) {
  return ITEMS[id] || null;
}

function pruneDrinkLog(raw, now) {
  var list = [];
  try { list = JSON.parse(raw || "[]") || []; } catch (error) { list = []; }
  if (!Array.isArray(list)) list = [];
  var out = [];
  for (var i = 0; i < list.length; i++) {
    var at = Number(list[i] && list[i].t);
    var ml = Number(list[i] && list[i].ml);
    if (!Number.isFinite(at) || !Number.isFinite(ml) || ml <= 0) continue;
    if (now - at >= HOUR_MS) continue;
    out.push({ t: at, ml: Math.floor(ml) });
  }
  return out;
}

function drinkLogMl(log) {
  var sum = 0;
  for (var i = 0; i < log.length; i++) sum += log[i].ml;
  return sum;
}

function pruneSmokeLog(raw, now) {
  var list = [];
  try { list = JSON.parse(raw || "[]") || []; } catch (error) { list = []; }
  if (!Array.isArray(list)) list = [];
  var out = [];
  for (var i = 0; i < list.length; i++) {
    var at = Number(list[i] && list[i].t);
    if (!Number.isFinite(at) || now - at >= HOUR_MS) continue;
    out.push({ t: at });
  }
  return out;
}

function parseOpened(raw, row) {
  var data = {};
  try { data = JSON.parse(raw || "{}") || {}; } catch (error) { data = {}; }
  var out = {};
  for (var id in ITEMS) {
    var item = data[id];
    var ml = item && Math.floor(Number(item.ml) || 0);
    var price = item && Math.floor(Number(item.price) || 0);
    if (ml > 0) out[id] = { ml: ml, price: Math.max(0, price) };
  }
  if (!Object.keys(out).length && row && ITEMS[row.open_id]) {
    var legacyMl = Math.max(0, Math.floor(Number(row.open_ml) || 0));
    if (legacyMl > 0) out[row.open_id] = { ml: legacyMl, price: Math.max(0, Math.floor(Number(row.open_price) || 0)) };
  }
  return out;
}

function parseInv(raw) {
  var data = {};
  try { data = JSON.parse(raw || "{}") || {}; } catch (error) { data = {}; }
  var out = {};
  for (var id in ITEMS) {
    var row = data[id];
    var count = row && Number(row.n);
    var price = row && Number(row.price);
    if (!Number.isInteger(count) || count < 1) continue;
    if (!Number.isFinite(price) || price < 0) price = 0;
    out[id] = { n: count, price: Math.floor(price) };
  }
  return out;
}

function settleEnergyAfterDrunk(energy, energyAt, now, drunkStart, drunkClock, drunkNow, regenMinutes) {
  if (drunkDegree(drunkNow) >= 2) return settleEnergy(energy, energyAt, now, true, regenMinutes);
  var from = Number(energyAt);
  if (!Number.isFinite(from) || from <= 0 || from > now) from = now;
  if (drunkDegree(drunkLevelAt(drunkStart, drunkClock, from)) >= 2) {
    from = Math.max(from, drunkBelowAt(drunkStart, drunkClock, ENERGY_BLOCK_TENTHS));
  }
  return settleEnergy(energy, from, now, false, regenMinutes);
}

function settleEnergy(energy, energyAt, now, blockRegen, regenMinutes) {
  var stored = Number(energy);
  var at = Number(energyAt);
  if (!Number.isFinite(stored)) stored = ENERGY_MAX;
  if (stored > ENERGY_MAX) stored = ENERGY_MAX;
  if (!Number.isFinite(at) || at <= 0 || at > now) at = now;
  if (blockRegen) return { energy: stored, energyAt: now };
  var step = MINUTE_MS * (regenMinutes || ENERGY_REGEN_MINUTES);
  var gained = Math.floor((now - at) / step);
  if (gained < 0) gained = 0;
  var next = Math.min(ENERGY_MAX, stored + gained);
  return {
    energy: next,
    energyAt: next >= ENERGY_MAX ? now : at + gained * step
  };
}

function settleWorkPower(startEnergy, started, until, spent, drunkStart, drunkClock, drunkNow) {
  var drained = startEnergy - spent;
  return settleEnergyAfterDrunk(drained, started, until, drunkStart, drunkClock, drunkNow, FACTORY_REGEN_MINUTES);
}

function energyLevelAt(row, at) {
  if (!row || !Number.isFinite(Number(row.energy))) return null;
  var startEnergy = Number(row.energy);
  if (startEnergy > ENERGY_MAX) startEnergy = ENERGY_MAX;
  var work = workState(row, at);
  var drunkStart = clampDrunk(row.drunk);
  var drunkClock = drunkClockAt(row, at);
  var drunkNow = drunkLevelAt(drunkStart, drunkClock, at);
  if (!work) return settleEnergyAfterDrunk(startEnergy, row.energy_at, at, drunkStart, drunkClock, drunkNow).energy;
  var workUntil = Math.min(at, work.endAt);
  var workPower = settleWorkPower(startEnergy, work.started, workUntil, work.spent, drunkStart, drunkClock, drunkLevelAt(drunkStart, drunkClock, workUntil));
  if (!work.done) return Math.max(0, workPower.energy);
  return settleEnergyAfterDrunk(Math.max(0, workPower.energy), work.endAt, at, drunkStart, drunkClock, drunkNow).energy;
}

function nextEnergyChangeAt(row, t, now) {
  var work = workState(row, t);
  var step = MINUTE_MS * ENERGY_REGEN_MINUTES;
  if (work && !work.done) {
    var drainStep = MINUTE_MS * FACTORY_ENERGY_MINUTES;
    var nextSpend = work.spent >= work.hours * FACTORY_ENERGY ? work.endAt : work.started + (work.spent + 1) * drainStep;
    if (nextSpend <= t) nextSpend = t + MINUTE_MS;
    var next = Math.min(now, nextSpend, work.endAt);
    var drunkStart = clampDrunk(row && row.drunk);
    var drunkClock = drunkClockAt(row, t);
    var drunk = drunkLevelAt(drunkStart, drunkClock, t);
    var energy = energyLevelAt(row, t);
    if (energy != null && energy < ENERGY_MAX && drunkDegree(drunk) < 2) {
      var from = work.started;
      if (drunkDegree(drunkLevelAt(drunkStart, drunkClock, from)) >= 2) {
        from = Math.max(from, drunkBelowAt(drunkStart, drunkClock, ENERGY_BLOCK_TENTHS));
      }
      var regenStep = MINUTE_MS * FACTORY_REGEN_MINUTES;
      var gained = Math.floor(Math.max(0, t - from) / regenStep);
      var nextRegen = from + (gained + 1) * regenStep;
      if (nextRegen <= t) nextRegen = t + regenStep;
      if (nextRegen < next) next = nextRegen;
    } else if (drunkDegree(drunk) >= 2) {
      var below = drunkBelowAt(drunkStart, drunkClock, ENERGY_BLOCK_TENTHS);
      if (below > t && below < next) next = below;
    }
    return next;
  }
  var energy = energyLevelAt(row, t);
  if (energy == null || energy >= ENERGY_MAX) return now;
  var drunkStart = clampDrunk(row && row.drunk);
  var drunkClock = drunkClockAt(row, t);
  var drunk = drunkLevelAt(drunkStart, drunkClock, t);
  if (drunkDegree(drunk) >= 2) {
    var below = drunkBelowAt(drunkStart, drunkClock, ENERGY_BLOCK_TENTHS);
    return below > t ? Math.min(now, below) : now;
  }
  var from = work && work.done ? work.endAt : Number(row && row.energy_at);
  if (!Number.isFinite(from) || from <= 0 || from > t) from = t;
  if (drunkDegree(drunkLevelAt(drunkStart, drunkClock, from)) >= 2) {
    from = Math.max(from, drunkBelowAt(drunkStart, drunkClock, ENERGY_BLOCK_TENTHS));
  }
  var gained = Math.floor(Math.max(0, t - from) / step);
  var next = from + (gained + 1) * step;
  if (next <= t) next = t + step;
  return Math.min(now, next);
}

function workEnergyAt(row, at) {
  var hours = Number(row && row.work_hours) || 0;
  var started = Number(row && row.work_started) || 0;
  var startEnergy = Number(row && row.energy);
  if (!Number.isFinite(startEnergy)) startEnergy = ENERGY_MAX;
  var workedMin = Math.floor(Math.max(0, at - started) / MINUTE_MS);
  if (workedMin > hours * 60) workedMin = hours * 60;
  var spent = Math.min(hours * FACTORY_ENERGY, Math.floor(workedMin / FACTORY_ENERGY_MINUTES));
  var drunkStart = clampDrunk(row && row.drunk);
  var drunkClock = drunkClockAt(row, at);
  return settleWorkPower(startEnergy, started, at, spent, drunkStart, drunkClock, drunkLevelAt(drunkStart, drunkClock, at)).energy;
}

function workStopAt(row, now) {
  var hours = Number(row && row.work_hours) || 0;
  var started = Number(row && row.work_started) || 0;
  if (hours < 1 || hours > 8 || started <= 0) return 0;
  var planned = started + hours * HOUR_MS;
  var limit = Math.min(now, planned);
  var drunkStart = clampDrunk(row && row.drunk);
  var drunkClock = drunkClockAt(row, now);
  if (drunkDegree(drunkLevelAt(drunkStart, drunkClock, started)) >= FACTORY_DRUNK_BLOCK) return started;
  var t = started;
  var guard = 0;
  while (t < limit && guard < 2000) {
    guard += 1;
    var next = Math.min(limit, t + MINUTE_MS);
    if (drunkDegree(drunkLevelAt(drunkStart, drunkClock, next)) >= FACTORY_DRUNK_BLOCK) return next;
    if (workEnergyAt(row, next) <= 0) return next;
    t = next;
  }
  return planned;
}

function workState(row, now) {
  var hours = Number(row && row.work_hours) || 0;
  var started = Number(row && row.work_started) || 0;
  if (hours < 1 || hours > 8 || started <= 0) return null;
  var plannedEnd = started + hours * HOUR_MS;
  var endAt = Math.min(plannedEnd, workStopAt(row, now) || plannedEnd);
  var until = Math.min(now, endAt);
  var workedMin = Math.floor(Math.max(0, until - started) / MINUTE_MS);
  if (workedMin > hours * 60) workedMin = hours * 60;
  var drunkStart = clampDrunk(row && row.drunk);
  var drunkClock = drunkClockAt(row, now);
  return {
    hours: hours,
    started: started,
    endAt: endAt,
    workedMin: workedMin,
    spent: Math.min(hours * FACTORY_ENERGY, Math.floor(workedMin / FACTORY_ENERGY_MINUTES)),
    earned: Math.floor(workedMin / 60) * FACTORY_PAY,
    done: now >= endAt,
    drunkStop: endAt < plannedEnd && drunkDegree(drunkLevelAt(drunkStart, drunkClock, endAt)) >= FACTORY_DRUNK_BLOCK
  };
}

function stampOf(value, now) {
  var at = Number(value);
  if (!Number.isFinite(at) || at <= 0 || at > now) return now;
  return at;
}

function withdrawalTenths(withdrawalAt, now) {
  var elapsed = Math.max(0, now - withdrawalAt);
  if (elapsed >= WITHDRAWAL_FULL_MS) return 1000;
  return Math.min(1000, Math.floor(elapsed / WITHDRAWAL_FULL_MS * 1000));
}

function cravingGameMinutes() {
  return CRAVING_REAL_HOURS * 3600 / (MINUTE_MS / 1000);
}

function clampCraving(value) {
  var craving = Number(value);
  if (!Number.isFinite(craving) || craving < 0) craving = 0;
  return Math.max(0, Math.min(1000, Math.round(craving)));
}

function clampMood(value) {
  var mood = Number(value);
  if (!Number.isFinite(mood)) mood = 0;
  return Math.max(-1000, Math.min(1000, Math.round(mood)));
}

function clampDrunk(value) {
  var drunk = Number(value);
  if (!Number.isFinite(drunk) || drunk < 0) drunk = 0;
  return Math.round(drunk);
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

function drunkClockAt(row, now) {
  var at = Number(row && row.drunk_at);
  if (!Number.isFinite(at) || at <= 0) at = Number(row && row.withdrawal_at);
  return stampOf(at, now);
}

function drunkLevelAt(drunkTenths, at, now) {
  var drunk = clampDrunk(drunkTenths);
  if (drunk <= 0) return 0;
  var lost = Math.floor(Math.max(0, now - at) / drunkStepMs());
  if (!Number.isFinite(lost) || lost < 0) lost = 0;
  return Math.max(0, drunk - lost);
}

function drunkBelowAt(drunkTenths, at, threshold) {
  var drunk = clampDrunk(drunkTenths);
  if (drunk < threshold) return at;
  return at + (drunk - (threshold - 1)) * drunkStepMs();
}

function settledDrunk(row, now) {
  var at = drunkClockAt(row, now);
  var start = clampDrunk(row && row.drunk);
  var drunk = drunkLevelAt(start, at, now);
  if (drunk <= 0) return { drunk: 0, drunkAt: now };
  return { drunk: drunk, drunkAt: at + (start - drunk) * drunkStepMs() };
}

function driftMood(mood, minutes) {
  if (!minutes) return mood;
  var step = minutes / MOOD_DRIFT_MINUTES * 10;
  if (mood > 0) return Math.max(0, mood - step);
  if (mood < 0) return Math.min(0, mood + step);
  return 0;
}

function settleMind(row, now) {
  var at = stampOf(row && row.withdrawal_at, now);
  var cravingAt = stampOf(row && row.craving_at, now);
  var stored = Number(row && row.withdrawal);
  var withdrawal = Number.isFinite(stored) && stored >= 0 ? Math.max(0, Math.min(1000, stored)) : withdrawalTenths(at, at);
  if (!Number.isFinite(stored) || stored < 0) withdrawal = withdrawalTenths(stampOf(row && row.withdrawal_at, now), now);
  var craving = clampCraving(row && row.craving);
  var mood = clampMood(row && row.mood);
  var drunkSettled = settledDrunk(row, now);
  var drunkStart = clampDrunk(row && row.drunk);
  var drunkAt = drunkClockAt(row, now);
  var cravingFullAt = craving >= 1000 ? cravingAt : 0;
  if (!Number.isFinite(stored) || stored < 0) {
    var fresh = settleCraving(craving, cravingAt, now, mood, drunkStart, drunkAt, drunkSettled.drunk);
    return { withdrawal: withdrawal, craving: fresh.craving, cravingAt: now, cravingFullAt: fresh.cravingFullAt, mood: mood, drunk: drunkSettled.drunk, drunkAt: drunkSettled.drunkAt, at: now, fullAt: withdrawal >= 1000 ? at : 0 };
  }
  var t = at;
  var guard = 0;
  var fullAt = withdrawal >= 1000 ? at : 0;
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
    if (level < 250 && withdrawal < 1000 && minutes > 0) {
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
  craving = clampCraving(craving);
  if (withdrawal >= 1000 && !fullAt) fullAt = now;
  if (craving >= 1000 && !cravingFullAt) cravingFullAt = now;
  if (drunkDegree(drunkSettled.drunk) >= 4) {
    craving = 0;
    cravingFullAt = 0;
  }
  return {
    withdrawal: withdrawal,
    craving: craving,
    cravingAt: now,
    cravingFullAt: cravingFullAt,
    mood: clampMood(mood),
    drunk: drunkSettled.drunk,
    drunkAt: drunkSettled.drunkAt,
    at: now,
    fullAt: fullAt
  };
}

function settleCraving(craving, cravingAt, now, mood, drunkStart, drunkAt, drunkNow) {
  var value = clampCraving(craving);
  var fullAt = value >= 1000 ? cravingAt : 0;
  var t = cravingAt;
  var guard = 0;
  while (t < now && guard < 20000) {
    guard += 1;
    var level = drunkLevelAt(drunkStart, drunkAt, t);
    var next = now;
    if (level >= CRAVING_RESET_TENTHS) next = Math.min(now, drunkBelowAt(drunkStart, drunkAt, CRAVING_RESET_TENTHS));
    if (next <= t) next = now;
    var minutes = (next - t) / MINUTE_MS;
    if (minutes > 0) {
      if (level >= CRAVING_RESET_TENTHS) {
        value = 0;
        fullAt = 0;
      } else if (value < 1000) {
        var perMinute = (1000 / cravingGameMinutes()) * (1 - (mood / 10) / 200);
        if (!fullAt && perMinute > 0) {
          var need = (1000 - value) / perMinute;
          if (need <= minutes) fullAt = t + need * MINUTE_MS;
        }
        value = Math.min(1000, value + minutes * perMinute);
      }
    }
    t = next;
  }
  value = clampCraving(value);
  if (drunkDegree(drunkNow) >= 4) {
    value = 0;
    fullAt = 0;
  }
  if (value >= 1000 && !fullAt) fullAt = now;
  return { craving: value, cravingFullAt: fullAt };
}

function stepVital(value, at, until, stepMs, dir) {
  if (until <= at) return { value: value, at: at };
  if ((dir > 0 && value >= HP_MAX) || (dir < 0 && value <= 0)) return { value: value, at: until };
  var gained = Math.floor((until - at) / stepMs);
  if (gained < 0) gained = 0;
  var next = dir > 0 ? Math.min(HP_MAX, value + gained) : Math.max(0, value - gained);
  var nextAt = (dir > 0 && next >= HP_MAX) || (dir < 0 && next <= 0) ? until : at + gained * stepMs;
  return { value: next, at: nextAt };
}

function onlineUntilOf(row) {
  if (Number(row && row.in_app) !== 1) return 0;
  var seen = Number(row && row.seen_at);
  if (!Number.isFinite(seen) || seen <= 0) return 0;
  return seen + ONLINE_GRACE_MS;
}

function extraDrainRate(energy, drunkTenths) {
  var rate = 0;
  if (energy < 0) rate = Math.max(rate, Math.min(10, Math.max(1, -energy)));
  if (drunkTenths >= 1250) rate = Math.max(rate, Math.min(10, Math.max(1, 1 + Math.floor(drunkTenths / 10 - 125))));
  return rate;
}

/* Ломка хранится числом и растёт с учётом настроения. Опьянение 2–5 степени останавливает рост ломки.
   Желание нажраться растёт так же от настроения, но алкоголь его не снижает. С 4 степени оно сбрасывается.
   Хп падает от полной ломки, полного желания, отрицательной энергии и пятой степени опьянения.
   С 4 степени опьянения хп само не восстанавливается. */
function settleVitals(row, now, energy) {
  var dead = Number(row && row.dead) === 1;
  var fee = Number(row && row.death_fee);
  if (!Number.isFinite(fee) || fee < 0) fee = 0;
  var mind = settleMind(row, now);
  var hp = Number(row && row.hp);
  if (!Number.isFinite(hp)) hp = HP_MAX;
  hp = Math.max(0, Math.min(HP_MAX, Math.floor(hp)));
  var hpAt = stampOf(row && row.hp_at, now);
  if (dead) {
    var deadWithdrawal = Number(row && row.withdrawal);
    if (!Number.isFinite(deadWithdrawal) || deadWithdrawal < 0) deadWithdrawal = 0;
    return {
      hp: 0,
      hpAt: hpAt,
      withdrawalAt: stampOf(row && row.withdrawal_at, now),
      withdrawalTenths: Math.max(0, Math.min(1000, Math.round(deadWithdrawal))),
      craving: clampCraving(row && row.craving),
      cravingAt: stampOf(row && row.craving_at, now),
      mood: clampMood(row && row.mood),
      drunk: clampDrunk(row && row.drunk),
      drunkAt: drunkClockAt(row, now),
      dead: true,
      deathFee: fee,
      seenAt: Number(row && row.seen_at) || now,
      inApp: Number(row && row.in_app) === 1 ? 1 : 0
    };
  }
  var drunkStart = clampDrunk(row && row.drunk);
  var drunkClock = drunkClockAt(row, now);
  var fullAt = Number(mind.fullAt) || 0;
  var cravingFullAt = Number(mind.cravingFullAt) || 0;
  var onlineUntil = onlineUntilOf(row);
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
    var level = energyLevelAt(row, t);
    var energyNow = level == null ? energy : level;
    var drunk = drunkLevelAt(drunkStart, drunkClock, t);
    var extra = extraDrainRate(energyNow, drunk);
    var next = now;
    var energyNext = nextEnergyChangeAt(row, t, now);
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
    } else if (hp < HP_MAX && drunk < HP_REGEN_BLOCK_TENTHS) {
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
    withdrawalAt: mind.at,
    withdrawalTenths: mind.withdrawal,
    craving: mind.craving,
    cravingAt: mind.cravingAt,
    mood: mind.mood,
    drunk: mind.drunk,
    drunkAt: mind.drunkAt,
    dead: false,
    deathFee: 0,
    seenAt: Number(row && row.seen_at) || now,
    inApp: Number(row && row.in_app) === 1 ? 1 : 0
  };
}

function applyDeath(settled, now) {
  if (settled.vitals.dead || settled.vitals.hp > 0) return settled;
  if (settled.work) {
    settled.money += settled.work.earned;
    settled.work = null;
    settled.workEnergy = 0;
    settled.finished = true;
  }
  settled.vitals.hp = 0;
  settled.vitals.dead = true;
  if (settled.vitals.craving >= 1000) settled.vitals.craving = 900;
  settled.vitals.cravingAt = now;
  settled.vitals.drunk = 0;
  settled.vitals.drunkAt = now;
  if (settled.power.energy < 0) {
    settled.power = { energy: 0, energyAt: now };
  }
  if (settled.money > DEATH_FEE_BALANCE) {
    settled.money -= DEATH_FEE;
    settled.vitals.deathFee = DEATH_FEE;
  } else {
    settled.vitals.deathFee = 0;
  }
  settled.vitals.hpAt = now;
  return settled;
}

function applyFactoryMood(settled, row) {
  var paid = Number(row && row.work_mood) || 0;
  if (paid < 0) paid = 0;
  var hours = 0;
  if (settled.work) hours = Math.floor(settled.work.workedMin / 60);
  else if (settled.finished && row) hours = Number(row.work_hours) || 0;
  if (hours > paid) {
    settled.vitals.mood = clampMood(settled.vitals.mood - (hours - paid) * FACTORY_MOOD);
    paid = hours;
  }
  settled.workMood = settled.work ? paid : 0;
}

/* Пока смена идёт, энергия тратится по 5 за игровой час и восстанавливается в 3 раза медленнее прежнего заводского темпа. Когда время вышло, смена закрывается сама и оплата начисляется. */
function settlePlayer(row, now) {
  var money = Number(row && row.money);
  if (!Number.isFinite(money) || money < 0) money = 0;
  var startEnergy = Number(row && row.energy);
  if (!Number.isFinite(startEnergy)) startEnergy = ENERGY_MAX;
  if (startEnergy > ENERGY_MAX) startEnergy = ENERGY_MAX;
  var work = workState(row, now);
  var drunkNow = settledDrunk(row, now);
  var drunkStart = clampDrunk(row && row.drunk);
  var drunkClock = drunkClockAt(row, now);
  var settled;
  if (!work) {
    settled = { power: settleEnergyAfterDrunk(startEnergy, row && row.energy_at, now, drunkStart, drunkClock, drunkNow.drunk), work: null, money: money, workEnergy: 0, finished: false };
  } else {
    var workPower = settleWorkPower(startEnergy, work.started, Math.min(now, work.endAt), work.spent, drunkStart, drunkClock, drunkLevelAt(drunkStart, drunkClock, Math.min(now, work.endAt)));
    if (workPower.energy < 0) workPower.energy = 0;
    if (!work.done) {
      settled = { power: workPower, work: work, money: money, workEnergy: startEnergy, finished: false };
    } else {
      settled = { power: settleEnergyAfterDrunk(workPower.energy, work.endAt, now, drunkStart, drunkClock, drunkNow.drunk), work: null, money: money + work.earned, workEnergy: 0, finished: true, workDrunk: !!work.drunkStop };
    }
  }
  settled.vitals = settleVitals(row, now, settled.power.energy);
  applyFactoryMood(settled, row);
  settled.inv = parseInv(row && row.inventory);
  settled.opened = parseOpened(row && row.opened, row);
  settled.drinkLog = pruneDrinkLog(row && row.drink_log, now);
  settled.smokeLog = pruneSmokeLog(row && row.smoke_log, now);
  return applyDeath(settled, now);
}

function playerView(user, location, spot, settled) {
  var work = settled.work;
  var vitals = settled.vitals;
  return {
    telegramId: user.id,
    displayName: user.name,
    location: location,
    spot: spot || "",
    energy: settled.power.energy,
    energyMax: ENERGY_MAX,
    energyAt: settled.power.energyAt,
    regenMinutes: ENERGY_REGEN_MINUTES,
    moneyCents: settled.money,
    workHours: work ? work.hours : 0,
    workStarted: work ? work.started : 0,
    workEnergy: work ? settled.workEnergy : 0,
    hp: vitals.hp,
    hpMax: HP_MAX,
    hpAt: vitals.hpAt,
    withdrawalTenths: vitals.withdrawalTenths,
    withdrawalAt: vitals.withdrawalAt,
    cravingTenths: vitals.craving,
    cravingAt: vitals.cravingAt,
    moodTenths: vitals.mood,
    drunkTenths: vitals.drunk,
    drunkAt: vitals.drunkAt,
    inventory: settled.inv,
    opened: settled.opened || {},
    drinkLog: settled.drinkLog || [],
    smokeLog: settled.smokeLog || [],
    dead: !!vitals.dead,
    deathFee: vitals.deathFee || 0,
    workDrunk: !!settled.workDrunk
  };
}

async function ensurePlayer(env, user, now) {
  await migrate(env);
  await env.DB.prepare(
    "INSERT INTO players (telegram_id, display_name, location, spot, energy, energy_at, hp, hp_at, withdrawal_at, seen_at, withdrawal, updated_at) VALUES (?, ?, ?, '', ?, ?, ?, ?, ?, ?, 0, ?) ON CONFLICT(telegram_id) DO NOTHING"
  ).bind(user.id, user.name, HOME_PLACE, ENERGY_MAX, now, HP_MAX, now, now, now, now).run();
}

async function readRow(env, user) {
  return env.DB.prepare(
    "SELECT display_name, location, spot, energy, energy_at, money, work_hours, work_started, hp, hp_at, withdrawal_at, seen_at, in_app, dead, death_fee, withdrawal, craving, craving_at, mood, drunk, drunk_at, inventory, open_id, open_ml, open_price, opened, work_mood, drink_log, smoke_log FROM players WHERE telegram_id = ?"
  ).bind(user.id).first();
}

async function writePlayer(env, user, location, spot, settled, now, workHours, workStarted, storedEnergy) {
  var energy = storedEnergy == null ? settled.power.energy : storedEnergy;
  var energyAt = storedEnergy == null ? settled.power.energyAt : (workStarted || now);
  var vitals = settled.vitals;
  await env.DB.prepare(
    "UPDATE players SET display_name = ?, location = ?, spot = ?, energy = ?, energy_at = ?, money = ?, work_hours = ?, work_started = ?, hp = ?, hp_at = ?, withdrawal_at = ?, seen_at = ?, in_app = ?, dead = ?, death_fee = ?, withdrawal = ?, craving = ?, craving_at = ?, mood = ?, drunk = ?, drunk_at = ?, inventory = ?, open_id = ?, open_ml = ?, open_price = ?, opened = ?, work_mood = ?, drink_log = ?, smoke_log = ?, updated_at = ? WHERE telegram_id = ?"
  ).bind(
    user.name, location, spot || "", energy, energyAt, settled.money, workHours || 0, workStarted || 0,
    vitals.hp, vitals.hpAt, vitals.withdrawalAt, vitals.seenAt || now, vitals.inApp ? 1 : 0, vitals.dead ? 1 : 0, vitals.deathFee || 0,
    vitals.withdrawalTenths, vitals.craving || 0, vitals.cravingAt || now, vitals.mood, vitals.drunk, vitals.drunkAt || now, JSON.stringify(settled.inv || {}), "", 0, 0, JSON.stringify(settled.opened || {}),
    settled.workMood || 0, JSON.stringify(settled.drinkLog || []), JSON.stringify(settled.smokeLog || []), now, user.id
  ).run();
}

function markPresence(settled, now, inApp) {
  settled.vitals.seenAt = now;
  settled.vitals.inApp = inApp ? 1 : 0;
}

async function loadPlayer(env, user, presence) {
  var now = Date.now();
  await ensurePlayer(env, user, now);
  var row = await readRow(env, user);
  var location = row && PLACES.indexOf(row.location) >= 0 ? row.location : HOME_PLACE;
  var spot = row && venueInfo(location, row.spot) ? row.spot : "";
  var settled = settlePlayer(row, now);
  if (presence !== false) markPresence(settled, now, true);
  var working = !!(settled.work);
  if (working) await writePlayer(env, user, location, spot, settled, now, settled.work.hours, settled.work.started, Number(row && row.energy));
  else await writePlayer(env, user, location, spot, settled, now, 0, 0);
  return playerView(user, location, spot, settled);
}

async function leavePlayer(env, user) {
  var now = Date.now();
  await ensurePlayer(env, user, now);
  var row = await readRow(env, user);
  var location = row && PLACES.indexOf(row.location) >= 0 ? row.location : HOME_PLACE;
  var spot = row && venueInfo(location, row.spot) ? row.spot : "";
  var settled = settlePlayer(row, now);
  markPresence(settled, now, false);
  var working = !!(settled.work);
  if (working) await writePlayer(env, user, location, spot, settled, now, settled.work.hours, settled.work.started, Number(row && row.energy));
  else await writePlayer(env, user, location, spot, settled, now, 0, 0);
  return playerView(user, location, spot, settled);
}

function blockedByDeath(settled) {
  return !!(settled && settled.vitals && settled.vitals.dead);
}

async function settleOpenShift(env, user, row, location, spot, now) {
  var settled = settlePlayer(row, now);
  markPresence(settled, now, true);
  if (settled.finished || settled.vitals.dead) await writePlayer(env, user, location, spot, settled, now, 0, 0);
  return settled;
}

async function saveLocation(env, user, location) {
  if (PLACES.indexOf(location) < 0) return null;
  var now = Date.now();
  await ensurePlayer(env, user, now);
  var row = await readRow(env, user);
  var settled = await settleOpenShift(env, user, row, row && PLACES.indexOf(row.location) >= 0 ? row.location : HOME_PLACE, row && row.spot ? row.spot : "", now);
  if (blockedByDeath(settled)) return { error: "dead" };
  if (settled.work) return { error: "work" };
  await writePlayer(env, user, location, "", settled, now, 0, 0);
  return playerView(user, location, "", settled);
}

async function saveSpot(env, user, spot) {
  var now = Date.now();
  await ensurePlayer(env, user, now);
  var row = await readRow(env, user);
  var location = row && PLACES.indexOf(row.location) >= 0 ? row.location : HOME_PLACE;
  var info = venueInfo(location, spot);
  if (!info || (row && row.spot === spot)) return { error: "location" };
  if (!info[1]) return { error: "closed" };
  var settled = await settleOpenShift(env, user, row, location, row && row.spot ? row.spot : "", now);
  if (blockedByDeath(settled)) return { error: "dead" };
  if (settled.work) return { error: "work" };
  if (settled.power.energy < MOVE_COST) return { error: "energy" };
  settled.power = { energy: settled.power.energy - MOVE_COST, energyAt: settled.power.energyAt };
  await writePlayer(env, user, location, spot, settled, now, 0, 0);
  return playerView(user, location, spot, settled);
}

async function startWork(env, user, hours) {
  hours = Number(hours);
  if (!Number.isInteger(hours) || hours < 1 || hours > 8) return { error: "hours" };
  var now = Date.now();
  await ensurePlayer(env, user, now);
  var row = await readRow(env, user);
  var location = row && PLACES.indexOf(row.location) >= 0 ? row.location : HOME_PLACE;
  var spot = row && venueInfo(location, row.spot) ? row.spot : "";
  if (location !== "Старый город" || spot !== "Завод") return { error: "location" };
  var settled = await settleOpenShift(env, user, row, location, spot, now);
  if (blockedByDeath(settled)) return { error: "dead" };
  if (settled.work) return { error: "work" };
  if (drunkDegree(settled.vitals.drunk) >= FACTORY_DRUNK_BLOCK) return { error: "drunk" };
  if (settled.power.energy < hours * FACTORY_ENERGY) return { error: "energy" };
  settled.power = { energy: settled.power.energy, energyAt: now };
  settled.workMood = 0;
  await writePlayer(env, user, location, spot, settled, now, hours, now, settled.power.energy);
  settled.work = workState({ work_hours: hours, work_started: now }, now);
  settled.workEnergy = settled.power.energy;
  return playerView(user, location, spot, settled);
}

async function healPlayer(env, user, amount) {
  amount = Number(amount);
  if (!Number.isInteger(amount) || amount < 1) return { error: "heal" };
  var now = Date.now();
  await ensurePlayer(env, user, now);
  var row = await readRow(env, user);
  var location = row && PLACES.indexOf(row.location) >= 0 ? row.location : HOME_PLACE;
  var spot = row && venueInfo(location, row.spot) ? row.spot : "";
  var settled = await settleOpenShift(env, user, row, location, spot, now);
  if (blockedByDeath(settled)) return { error: "dead" };
  if (location !== HOSPITAL_PLACE || spot !== HOSPITAL_SPOT) return { error: "location" };
  var missing = HP_MAX - settled.vitals.hp;
  if (missing <= 0 || amount > missing) return { error: "heal" };
  var cost = amount * HEAL_PRICE;
  if (settled.money < cost) return { error: "funds" };
  settled.money -= cost;
  settled.vitals.hp += amount;
  if (settled.vitals.hp >= HP_MAX) {
    settled.vitals.hp = HP_MAX;
    settled.vitals.hpAt = now;
  }
  await writePlayer(env, user, location, spot, settled, now, settled.work ? settled.work.hours : 0, settled.work ? settled.work.started : 0, settled.work ? settled.workEnergy : null);
  return playerView(user, location, spot, settled);
}

async function respawnPlayer(env, user) {
  var now = Date.now();
  await ensurePlayer(env, user, now);
  var row = await readRow(env, user);
  var location = row && PLACES.indexOf(row.location) >= 0 ? row.location : HOME_PLACE;
  var spot = row && venueInfo(location, row.spot) ? row.spot : "";
  var settled = settlePlayer(row, now);
  markPresence(settled, now, true);
  if (!settled.vitals.dead) return playerView(user, location, spot, settled);
  settled.vitals.dead = false;
  settled.vitals.deathFee = 0;
  settled.vitals.hp = 1;
  settled.vitals.hpAt = now;
  settled.vitals.withdrawalAt = now;
  settled.vitals.withdrawalTenths = RESPAWN_WITHDRAWAL;
  settled.vitals.cravingAt = now;
  settled.vitals.drunk = 0;
  settled.vitals.drunkAt = now;
  if (settled.power.energy < 0) settled.power = { energy: 0, energyAt: now };
  settled.work = null;
  settled.workEnergy = 0;
  settled.workMood = 0;
  await writePlayer(env, user, HOSPITAL_PLACE, HOSPITAL_SPOT, settled, now, 0, 0);
  return playerView(user, HOSPITAL_PLACE, HOSPITAL_SPOT, settled);
}

async function transferMoney(env, user, nick, amountCents) {
  nick = String(nick || "").trim();
  amountCents = Number(amountCents);
  if (!nick || nick.length > 64) return { error: "nick" };
  if (!Number.isInteger(amountCents) || amountCents <= 0) return { error: "amount" };
  var current = await loadPlayer(env, user);
  if (current && current.dead) return { error: "dead" };
  var found = await env.DB.prepare(
    "SELECT telegram_id FROM players WHERE display_name = ? COLLATE NOCASE"
  ).bind(nick).all();
  var rows = found && found.results ? found.results : [];
  if (!rows.length) return { error: "missing" };
  if (rows.length > 1) return { error: "ambiguous" };
  var targetId = Number(rows[0].telegram_id);
  if (targetId === user.id) return { error: "self" };
  var now = Date.now();
  var debit = await env.DB.prepare(
    "UPDATE players SET money = money - ?, updated_at = ? WHERE telegram_id = ? AND money >= ?"
  ).bind(amountCents, now, user.id, amountCents).run();
  if (!debit || !debit.meta || debit.meta.changes !== 1) return { error: "funds" };
  var credit = await env.DB.prepare(
    "UPDATE players SET money = money + ?, updated_at = ? WHERE telegram_id = ?"
  ).bind(amountCents, now, targetId).run();
  if (!credit || !credit.meta || credit.meta.changes !== 1) {
    await env.DB.prepare(
      "UPDATE players SET money = money + ?, updated_at = ? WHERE telegram_id = ?"
    ).bind(amountCents, now, user.id).run();
    return { error: "missing" };
  }
  return loadPlayer(env, user);
}

async function finishWork(env, user) {
  var now = Date.now();
  await ensurePlayer(env, user, now);
  var row = await readRow(env, user);
  var location = row && PLACES.indexOf(row.location) >= 0 ? row.location : HOME_PLACE;
  var spot = row && venueInfo(location, row.spot) ? row.spot : "";
  var settled = await settleOpenShift(env, user, row, location, spot, now);
  if (blockedByDeath(settled)) return { error: "dead" };
  if (settled.finished) return playerView(user, location, spot, settled);
  if (!settled.work) return { error: "work" };
  settled.money += settled.work.earned;
  settled.power = { energy: settled.power.energy, energyAt: now };
  settled.workMood = 0;
  await writePlayer(env, user, location, spot, settled, now, 0, 0);
  settled.work = null;
  settled.workEnergy = 0;
  return playerView(user, location, spot, settled);
}

function drinkEffects(item, ml) {
  var mood = item.mood * (ml / item.moodMl);
  var energy = item.energy * (ml / item.energyMl);
  var pure = ml * (item.abv || 0) / 100;
  return {
    mood: Math.round(mood * 10),
    energy: (energy < 0 ? -1 : 1) * Math.round(Math.abs(energy)),
    withdrawal: Math.round(pure / PURE_WITHDRAWAL_ML * 1000),
    drunk: Math.round(pure / 3 * 10)
  };
}

async function buyItem(env, user, itemId) {
  var item = itemOf(itemId);
  if (!item) return { error: "item" };
  var now = Date.now();
  await ensurePlayer(env, user, now);
  var row = await readRow(env, user);
  var location = row && PLACES.indexOf(row.location) >= 0 ? row.location : HOME_PLACE;
  var spot = row && venueInfo(location, row.spot) ? row.spot : "";
  var shop = shopName(location, spot);
  if (!shop && spot === "Больница") shop = "Больница";
  var price = shop && item.prices[shop];
  if (!price) return { error: "shop" };
  var settled = await settleOpenShift(env, user, row, location, spot, now);
  if (blockedByDeath(settled)) return { error: "dead" };
  if (settled.money < price) return { error: "funds" };
  settled.money -= price;
  var pack = settled.inv[itemId] || { n: 0, price: price };
  pack.n += 1;
  pack.price = price;
  settled.inv[itemId] = pack;
  await writePlayer(env, user, location, spot, settled, now, settled.work ? settled.work.hours : 0, settled.work ? settled.work.started : 0, settled.work ? settled.workEnergy : null);
  return playerView(user, location, spot, settled);
}

async function useMedicine(env, user, itemId) {
  var item = itemOf(itemId);
  if (!item || !item.medicine) return { error: "item" };
  var now = Date.now();
  await ensurePlayer(env, user, now);
  var row = await readRow(env, user);
  var location = row && PLACES.indexOf(row.location) >= 0 ? row.location : HOME_PLACE;
  var spot = row && venueInfo(location, row.spot) ? row.spot : "";
  var settled = await settleOpenShift(env, user, row, location, spot, now);
  if (blockedByDeath(settled)) return { error: "dead" };
  if (!settled.inv[itemId] || settled.inv[itemId].n < 1) return { error: "item" };
  if (drunkDegree(settled.vitals.drunk) < 2) return { error: "drunk" };
  settled.inv[itemId].n -= 1;
  if (settled.inv[itemId].n <= 0) delete settled.inv[itemId];
  settled.vitals.drunk = Math.max(0, settled.vitals.drunk - item.drunkReduce);
  settled.vitals.drunkAt = now;
  settled.vitals = settleVitals({
    hp: settled.vitals.hp,
    hp_at: settled.vitals.hpAt,
    withdrawal: settled.vitals.withdrawalTenths,
    withdrawal_at: settled.vitals.withdrawalAt,
    craving: settled.vitals.craving,
    craving_at: settled.vitals.cravingAt,
    mood: settled.vitals.mood,
    drunk: settled.vitals.drunk,
    drunk_at: now,
    dead: 0,
    death_fee: 0,
    seen_at: settled.vitals.seenAt,
    in_app: settled.vitals.inApp
  }, now, settled.power.energy);
  settled = applyDeath(settled, now);
  await writePlayer(env, user, location, spot, settled, now, settled.work ? settled.work.hours : 0, settled.work ? settled.work.started : 0, settled.work ? settled.workEnergy : null);
  return playerView(user, location, spot, settled);
}

async function smokeItem(env, user, itemId, fromOpen) {
  var item = itemOf(itemId);
  if (!item || !item.smoke) return { error: "item" };
  var now = Date.now();
  await ensurePlayer(env, user, now);
  var row = await readRow(env, user);
  var location = row && PLACES.indexOf(row.location) >= 0 ? row.location : HOME_PLACE;
  var spot = row && venueInfo(location, row.spot) ? row.spot : "";
  var settled = await settleOpenShift(env, user, row, location, spot, now);
  if (blockedByDeath(settled)) return { error: "dead" };
  settled.smokeLog = pruneSmokeLog(JSON.stringify(settled.smokeLog || []), now);
  if (settled.smokeLog.length >= SMOKE_HOUR_LIMIT) return { error: "limit" };
  if (fromOpen) {
    if (!settled.opened[itemId] || settled.opened[itemId].ml <= 0) return { error: "item" };
    settled.opened[itemId].ml -= 1;
    if (settled.opened[itemId].ml <= 0) delete settled.opened[itemId];
  } else {
    if (settled.opened[itemId] && settled.opened[itemId].ml > 0) return { error: "opened" };
    if (!settled.inv[itemId] || settled.inv[itemId].n < 1) return { error: "item" };
    var pack = settled.inv[itemId];
    pack.n -= 1;
    if (pack.n <= 0) delete settled.inv[itemId];
    if (item.ml > 1) settled.opened[itemId] = { ml: item.ml - 1, price: pack.price };
  }
  settled.smokeLog.push({ t: now });
  settled.vitals.mood = clampMood(settled.vitals.mood + item.mood * 10);
  await writePlayer(env, user, location, spot, settled, now, settled.work ? settled.work.hours : 0, settled.work ? settled.work.started : 0, settled.work ? settled.workEnergy : null);
  return playerView(user, location, spot, settled);
}

async function drinkItem(env, user, itemId, ml, fromOpen) {
  var item = itemOf(itemId);
  if (!item || item.medicine || item.smoke) return { error: "item" };
  ml = Number(ml);
  var now = Date.now();
  await ensurePlayer(env, user, now);
  var row = await readRow(env, user);
  var location = row && PLACES.indexOf(row.location) >= 0 ? row.location : HOME_PLACE;
  var spot = row && venueInfo(location, row.spot) ? row.spot : "";
  var settled = await settleOpenShift(env, user, row, location, spot, now);
  if (blockedByDeath(settled)) return { error: "dead" };
  var available = 0;
  if (fromOpen) {
    if (!settled.opened[itemId] || settled.opened[itemId].ml <= 0) return { error: "item" };
    available = settled.opened[itemId].ml;
  } else {
    if (settled.opened[itemId] && settled.opened[itemId].ml > 0) return { error: "opened" };
    if (!settled.inv[itemId] || settled.inv[itemId].n < 1) return { error: "item" };
    available = item.ml;
  }
  if (item.whole) ml = available;
  if (!Number.isInteger(ml) || ml < 1 || ml > available) return { error: "ml" };
  if (!item.whole && ml !== available && (ml < 50 || ml % 50 !== 0)) return { error: "ml" };
  settled.drinkLog = pruneDrinkLog(JSON.stringify(settled.drinkLog || []), now);
  if (drinkLogMl(settled.drinkLog) + ml > DRINK_HOUR_ML) return { error: "limit" };
  settled.drinkLog.push({ t: now, ml: ml });
  var effect = drinkEffects(item, ml);
  settled.vitals.mood = clampMood(settled.vitals.mood + effect.mood);
  settled.vitals.drunk = clampDrunk(settled.vitals.drunk + effect.drunk);
  settled.vitals.drunkAt = now;
  settled.vitals.withdrawalTenths = Math.max(0, settled.vitals.withdrawalTenths - effect.withdrawal);
  settled.vitals.withdrawalAt = now;
  if (drunkDegree(settled.vitals.drunk) >= 4) {
    settled.vitals.craving = 0;
    settled.vitals.cravingAt = now;
  }
  var energy = settled.power.energy + effect.energy;
  if (energy > ENERGY_MAX) energy = ENERGY_MAX;
  if (settled.work) {
    settled.workEnergy = Number(row && row.energy) + (energy - settled.power.energy);
    settled.power = { energy: energy, energyAt: settled.power.energyAt };
  } else {
    settled.power = { energy: energy, energyAt: energy < 0 || energy >= ENERGY_MAX ? now : settled.power.energyAt };
  }
  if (energy < 0 || settled.vitals.drunk >= HP_REGEN_BLOCK_TENTHS) settled.vitals.hpAt = now;
  if (settled.work && (energy <= 0 || drunkDegree(settled.vitals.drunk) >= FACTORY_DRUNK_BLOCK)) {
    settled.money += settled.work.earned;
    settled.power = { energy: Math.max(0, energy), energyAt: now };
    settled.workDrunk = drunkDegree(settled.vitals.drunk) >= FACTORY_DRUNK_BLOCK;
    settled.work = null;
    settled.workEnergy = 0;
    settled.workMood = 0;
    settled.finished = true;
  }
  if (fromOpen) {
    settled.opened[itemId].ml -= ml;
    if (settled.opened[itemId].ml <= 0) delete settled.opened[itemId];
  } else {
    var pack = settled.inv[itemId];
    pack.n -= 1;
    if (pack.n <= 0) delete settled.inv[itemId];
    var left = item.ml - ml;
    if (left > 0) settled.opened[itemId] = { ml: left, price: pack.price };
  }
  settled.vitals = settleVitals({
    hp: settled.vitals.hp,
    hp_at: settled.vitals.hpAt,
    withdrawal: settled.vitals.withdrawalTenths,
    withdrawal_at: now,
    craving: settled.vitals.craving,
    craving_at: settled.vitals.cravingAt || now,
    mood: settled.vitals.mood,
    drunk: settled.vitals.drunk,
    drunk_at: now,
    dead: 0,
    death_fee: 0,
    seen_at: settled.vitals.seenAt,
    in_app: settled.vitals.inApp
  }, now, settled.power.energy);
  settled = applyDeath(settled, now);
  await writePlayer(env, user, location, spot, settled, now, settled.work ? settled.work.hours : 0, settled.work ? settled.work.started : 0, settled.work ? settled.workEnergy : null);
  return playerView(user, location, spot, settled);
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { headers: corsHeaders() });
    var url = new URL(request.url);
    if (url.pathname === "/time" && request.method === "GET") {
      var nowMs = Date.now();
      var epochMs = await epochOf(env);
      return json({
        epochMs: epochMs,
        nowMs: nowMs,
        minuteMs: MINUTE_MS,
        time: clockText(epochMs, nowMs)
      });
    }
    if (url.pathname === "/player" && (request.method === "GET" || request.method === "POST")) {
      var user = await telegramUser(request, env);
      if (!user) return json({ error: "auth" }, 401);
      if (request.method === "GET") return json(await loadPlayer(env, user));
      var body;
      try { body = await request.json(); } catch (error) { body = {}; }
      if (body && body.away) return json(await leavePlayer(env, user));
      if (body && body.presence) return json(await loadPlayer(env, user));
      if (body && body.respawn) return json(await respawnPlayer(env, user));
      if (body && body.heal) {
        var healed = await healPlayer(env, user, body.heal);
        if (!healed || healed.error) return json({ error: (healed && healed.error) || "heal" }, 400);
        return json(healed);
      }
      if (body && body.transfer) {
        var transferred = await transferMoney(env, user, body.transfer, body.amountCents);
        if (!transferred || transferred.error) return json({ error: (transferred && transferred.error) || "transfer" }, 400);
        return json(transferred);
      }
      if (body && body.buy) {
        var bought = await buyItem(env, user, body.buy);
        if (!bought || bought.error) return json({ error: (bought && bought.error) || "buy" }, 400);
        return json(bought);
      }
      if (body && body.smoke) {
        var smoked = await smokeItem(env, user, body.smoke, !!body.open);
        if (!smoked || smoked.error) return json({ error: (smoked && smoked.error) || "smoke" }, 400);
        return json(smoked);
      }
      if (body && body.drink) {
        var drank = await drinkItem(env, user, body.drink, body.ml, !!body.open);
        if (!drank || drank.error) return json({ error: (drank && drank.error) || "drink" }, 400);
        return json(drank);
      }
      if (body && body.use) {
        var used = await useMedicine(env, user, body.use);
        if (!used || used.error) return json({ error: (used && used.error) || "use" }, 400);
        return json(used);
      }
      if (body && body.work === "start") {
        var started = await startWork(env, user, body.hours);
        if (!started || started.error) return json({ error: (started && started.error) || "work" }, 400);
        return json(started);
      }
      if (body && body.work === "finish") {
        var finished = await finishWork(env, user);
        if (!finished || finished.error) return json({ error: (finished && finished.error) || "work" }, 400);
        return json(finished);
      }
      if (body && body.spot) {
        var moved = await saveSpot(env, user, body.spot);
        if (!moved || moved.error) return json({ error: (moved && moved.error) || "location" }, 400);
        return json(moved);
      }
      var saved = await saveLocation(env, user, body && body.location);
      if (!saved || saved.error) return json({ error: (saved && saved.error) || "location" }, 400);
      return json(saved);
    }
    return json({ error: "not-found" }, 404);
  }
};
