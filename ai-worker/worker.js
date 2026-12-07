// Passes the food app's AI requests to the Gemini API so the API key never
// appears in the public page. The key is the Worker secret GEMINI_API_KEY.
// The request body is forwarded unread to keep CPU time low.

const ORIGINS = ["https://carlygaejepsen.github.io", "http://127.0.0.1:8765", "http://localhost:8765"];
const MODELS = { quick: "gemini-3.5-flash-lite", default: "gemini-3.8-flash" };

function cors(origin) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
  };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (!ORIGINS.includes(origin)) return new Response("Not allowed", { status: 403 });
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });
    if (request.method !== "POST") return new Response("Use POST", { status: 405, headers: cors(origin) });
    if (!env.GEMINI_API_KEY) return new Response("The Gemini key is not set", { status: 500, headers: cors(origin) });

    const tier = new URL(request.url).searchParams.get("tier");
    const model = MODELS[tier] || MODELS.default;
    const body = await request.arrayBuffer();
    const call = m => fetch("https://generativelanguage.googleapis.com/v1beta/models/" + m +
      ":generateContent?key=" + encodeURIComponent(env.GEMINI_API_KEY),
      { method: "POST", headers: { "Content-Type": "application/json" }, body });

    // When the stronger model is busy or over its limit, answer with the quick one.
    let r = await call(model);
    if ((r.status === 503 || r.status === 429) && model !== MODELS.quick) r = await call(MODELS.quick);
    return new Response(r.body, {
      status: r.status,
      headers: { ...cors(origin), "Content-Type": r.headers.get("Content-Type") || "application/json" },
    });
  },
};
