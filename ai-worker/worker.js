// Passes the food app's AI requests to the Gemini API so the API key never
// appears in the public page. The key is the Worker secret GEMINI_API_KEY.
// The request body is forwarded unread to keep CPU time low.

const ORIGINS = ["https://carlygaejepsen.github.io", "http://127.0.0.1:8765", "http://localhost:8765"];
// Every request uses the quick model: the stronger one (gemini-3.8-flash) was
// timing out, and the quick one answers in seconds.
const MODEL = "gemini-3.5-flash-lite";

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

    const body = await request.arrayBuffer();
    const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + MODEL +
      ":generateContent?key=" + encodeURIComponent(env.GEMINI_API_KEY),
      { method: "POST", headers: { "Content-Type": "application/json" }, body });
    return new Response(r.body, {
      status: r.status,
      headers: { ...cors(origin), "Content-Type": r.headers.get("Content-Type") || "application/json" },
    });
  },
};
