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
const VENUES = {
  "Старый город": [
    ["Аукцион", false],
    ["Завод", false],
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

function playerView(user, location, spot, power) {
  return {
    telegramId: user.id,
    displayName: user.name,
    location: location,
    spot: spot || "",
    energy: power.energy,
    energyMax: ENERGY_MAX,
    energyAt: power.energyAt,
    regenMinutes: ENERGY_REGEN_MINUTES
  };
}

async function ensurePlayer(env, user, now) {
  await env.DB.prepare(
    "INSERT INTO players (telegram_id, display_name, location, spot, energy, energy_at, updated_at) VALUES (?, ?, ?, '', ?, ?, ?) ON CONFLICT(telegram_id) DO NOTHING"
  ).bind(user.id, user.name, HOME_PLACE, ENERGY_MAX, now, now).run();
}

async function readRow(env, user) {
  return env.DB.prepare(
    "SELECT display_name, location, spot, energy, energy_at FROM players WHERE telegram_id = ?"
  ).bind(user.id).first();
}

async function writePlayer(env, user, location, spot, power, now) {
  await env.DB.prepare(
    "UPDATE players SET display_name = ?, location = ?, spot = ?, energy = ?, energy_at = ?, updated_at = ? WHERE telegram_id = ?"
  ).bind(user.name, location, spot || "", power.energy, power.energyAt, now, user.id).run();
}

async function loadPlayer(env, user) {
  var now = Date.now();
  await ensurePlayer(env, user, now);
  var row = await readRow(env, user);
  var location = row && PLACES.indexOf(row.location) >= 0 ? row.location : HOME_PLACE;
  var spot = row && venueInfo(location, row.spot) ? row.spot : "";
  var power = settleEnergy(row && row.energy, row && row.energy_at, now);
  var same = row && row.display_name === user.name && row.location === location && (row.spot || "") === spot && Number(row.energy) === power.energy && Number(row.energy_at) === power.energyAt;
  if (!same) await writePlayer(env, user, location, spot, power, now);
  return playerView(user, location, spot, power);
}

async function saveLocation(env, user, location) {
  if (PLACES.indexOf(location) < 0) return null;
  var now = Date.now();
  await ensurePlayer(env, user, now);
  var row = await readRow(env, user);
  var power = settleEnergy(row && row.energy, row && row.energy_at, now);
  await writePlayer(env, user, location, "", power, now);
  return playerView(user, location, "", power);
}

async function saveSpot(env, user, spot) {
  var now = Date.now();
  await ensurePlayer(env, user, now);
  var row = await readRow(env, user);
  var location = row && PLACES.indexOf(row.location) >= 0 ? row.location : HOME_PLACE;
  var info = venueInfo(location, spot);
  if (!info || (row && row.spot === spot)) return { error: "location" };
  if (!info[1]) return { error: "closed" };
  var power = settleEnergy(row && row.energy, row && row.energy_at, now);
  if (power.energy < MOVE_COST) return { error: "energy" };
  power = { energy: power.energy - MOVE_COST, energyAt: power.energyAt };
  await writePlayer(env, user, location, spot, power, now);
  return playerView(user, location, spot, power);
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
      if (body && body.spot) {
        var moved = await saveSpot(env, user, body.spot);
        if (!moved || moved.error) return json({ error: (moved && moved.error) || "location" }, 400);
        return json(moved);
      }
      var saved = await saveLocation(env, user, body && body.location);
      if (!saved) return json({ error: "location" }, 400);
      return json(saved);
    }
    return json({ error: "not-found" }, 404);
  }
};
