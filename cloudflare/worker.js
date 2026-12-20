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
const MOVE_COST = 3;
const FACTORY_PAY = 250;
const FACTORY_ENERGY = 10;
const HOUR_MS = 60 * MINUTE_MS;
const VENUES = {
  "Старый город": [
    ["Аукцион", false],
    ["Завод", true],
    ["Бар", false],
    ["Алкогольный магазин", false],
    ["Продуктовый магазин", false],
    ["Магазин одежды", false]
  ],
  "Западные кварталы": [
    ["Переулок кулаков", false],
    ["Продуктовый магазин", false]
  ],
  "Южный район": [
    ["Бар", false],
    ["Продуктовый магазин", false],
    ["Казино", false],
    ["Магазин одежды", false]
  ],
  "Княжий остров": [["Бар", false]],
  "Центральный район": [
    ["Больница", false],
    ["Алкогольный магазин", false],
    ["Продуктовый магазин", false],
    ["Магазин одежды", false],
    ["Автосалон", false],
    ["Бар", false],
    ["Зал", false]
  ]
};
const encoder = new TextEncoder();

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

function venueInfo(district, name) {
  var list = VENUES[district] || [];
  for (var i = 0; i < list.length; i++) {
    if (list[i][0] === name) return list[i];
  }
  return null;
}

function settleEnergy(energy, energyAt, now) {
  var stored = Number(energy);
  var at = Number(energyAt);
  if (!Number.isFinite(stored)) stored = ENERGY_MAX;
  stored = Math.max(0, Math.min(ENERGY_MAX, stored));
  if (!Number.isFinite(at) || at <= 0 || at > now) at = now;
  var step = MINUTE_MS * ENERGY_REGEN_MINUTES;
  var gained = Math.floor((now - at) / step);
  if (gained < 0) gained = 0;
  var next = Math.min(ENERGY_MAX, stored + gained);
  return {
    energy: next,
    energyAt: next >= ENERGY_MAX ? now : at + gained * step
  };
}

function workState(row, now) {
  var hours = Number(row && row.work_hours) || 0;
  var started = Number(row && row.work_started) || 0;
  if (hours < 1 || hours > 8 || started <= 0) return null;
  var endAt = started + hours * HOUR_MS;
  var until = Math.min(now, endAt);
  var workedMin = Math.floor(Math.max(0, until - started) / MINUTE_MS);
  if (workedMin > hours * 60) workedMin = hours * 60;
  return {
    hours: hours,
    started: started,
    endAt: endAt,
    workedMin: workedMin,
    spent: Math.min(hours * FACTORY_ENERGY, Math.floor(workedMin / ENERGY_REGEN_MINUTES)),
    earned: Math.floor(workedMin / 60) * FACTORY_PAY,
    done: now >= endAt
  };
}

/* Пока смена идёт, энергия только тратится. Когда время вышло, смена закрывается сама и оплата начисляется. */
function settlePlayer(row, now) {
  var money = Number(row && row.money);
  if (!Number.isFinite(money) || money < 0) money = 0;
  var startEnergy = Number(row && row.energy);
  if (!Number.isFinite(startEnergy)) startEnergy = ENERGY_MAX;
  startEnergy = Math.max(0, Math.min(ENERGY_MAX, startEnergy));
  var work = workState(row, now);
  if (!work) {
    return { power: settleEnergy(startEnergy, row && row.energy_at, now), work: null, money: money, workEnergy: 0, finished: false };
  }
  var energy = Math.max(0, startEnergy - work.spent);
  if (!work.done) {
    return { power: { energy: energy, energyAt: work.started }, work: work, money: money, workEnergy: startEnergy, finished: false };
  }
  return { power: settleEnergy(energy, work.endAt, now), work: null, money: money + work.earned, workEnergy: 0, finished: true };
}

function playerView(user, location, spot, settled) {
  var work = settled.work;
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
    workEnergy: work ? settled.workEnergy : 0
  };
}

async function ensurePlayer(env, user, now) {
  await env.DB.prepare(
    "INSERT INTO players (telegram_id, display_name, location, spot, energy, energy_at, updated_at) VALUES (?, ?, ?, '', ?, ?, ?) ON CONFLICT(telegram_id) DO NOTHING"
  ).bind(user.id, user.name, HOME_PLACE, ENERGY_MAX, now, now).run();
}

async function readRow(env, user) {
  return env.DB.prepare(
    "SELECT display_name, location, spot, energy, energy_at, money, work_hours, work_started FROM players WHERE telegram_id = ?"
  ).bind(user.id).first();
}

async function writePlayer(env, user, location, spot, settled, now, workHours, workStarted, storedEnergy) {
  var energy = storedEnergy == null ? settled.power.energy : storedEnergy;
  var energyAt = storedEnergy == null ? settled.power.energyAt : (workStarted || now);
  await env.DB.prepare(
    "UPDATE players SET display_name = ?, location = ?, spot = ?, energy = ?, energy_at = ?, money = ?, work_hours = ?, work_started = ?, updated_at = ? WHERE telegram_id = ?"
  ).bind(user.name, location, spot || "", energy, energyAt, settled.money, workHours || 0, workStarted || 0, now, user.id).run();
}

async function loadPlayer(env, user) {
  var now = Date.now();
  await ensurePlayer(env, user, now);
  var row = await readRow(env, user);
  var location = row && PLACES.indexOf(row.location) >= 0 ? row.location : HOME_PLACE;
  var spot = row && venueInfo(location, row.spot) ? row.spot : "";
  var settled = settlePlayer(row, now);
  var working = !!(settled.work);
  var same = row && row.display_name === user.name && row.location === location && (row.spot || "") === spot && Number(row.money) === settled.money && (working || (Number(row.energy) === settled.power.energy && Number(row.energy_at) === settled.power.energyAt));
  if (!same) {
    if (working) await writePlayer(env, user, location, spot, settled, now, settled.work.hours, settled.work.started, Number(row.energy));
    else await writePlayer(env, user, location, spot, settled, now, 0, 0);
  }
  return playerView(user, location, spot, settled);
}

async function settleOpenShift(env, user, row, location, spot, now) {
  var settled = settlePlayer(row, now);
  if (settled.finished) await writePlayer(env, user, location, spot, settled, now, 0, 0);
  return settled;
}

async function saveLocation(env, user, location) {
  if (PLACES.indexOf(location) < 0) return null;
  var now = Date.now();
  await ensurePlayer(env, user, now);
  var row = await readRow(env, user);
  var settled = await settleOpenShift(env, user, row, row && PLACES.indexOf(row.location) >= 0 ? row.location : HOME_PLACE, row && row.spot ? row.spot : "", now);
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
  if (settled.work) return { error: "work" };
  if (settled.power.energy < hours * FACTORY_ENERGY) return { error: "energy" };
  settled.power = { energy: settled.power.energy, energyAt: now };
  await writePlayer(env, user, location, spot, settled, now, hours, now, settled.power.energy);
  settled.work = workState({ work_hours: hours, work_started: now }, now);
  settled.workEnergy = settled.power.energy;
  return playerView(user, location, spot, settled);
}

async function transferMoney(env, user, nick, amountCents) {
  nick = String(nick || "").trim();
  amountCents = Number(amountCents);
  if (!nick || nick.length > 64) return { error: "nick" };
  if (!Number.isInteger(amountCents) || amountCents <= 0) return { error: "amount" };
  await loadPlayer(env, user);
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
  if (settled.finished) return playerView(user, location, spot, settled);
  if (!settled.work) return { error: "work" };
  settled.money += settled.work.earned;
  settled.power = { energy: settled.power.energy, energyAt: now };
  await writePlayer(env, user, location, spot, settled, now, 0, 0);
  settled.work = null;
  settled.workEnergy = 0;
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
      if (body && body.transfer) {
        var transferred = await transferMoney(env, user, body.transfer, body.amountCents);
        if (!transferred || transferred.error) return json({ error: (transferred && transferred.error) || "transfer" }, 400);
        return json(transferred);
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
