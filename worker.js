const MINUTE_MS = 10 * 1000;

function corsHeaders() {
  return {
    "access-control-allow-origin": "*",
    "access-control-allow-headers": "content-type",
    "access-control-allow-methods": "GET, OPTIONS",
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
    return json({ error: "not-found" }, 404);
  }
};
