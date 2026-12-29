const http = require("http");
const fs = require("fs");
const path = require("path");

const root = __dirname;
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || "127.0.0.1";

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8"
};

function loadEnvFile() {
  const envPath = path.join(root, ".env");
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const match = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/);
    if (match && process.env[match[1]] === undefined) {
      process.env[match[1]] = match[2].replace(/^"(.*)"$/, "$1").replace(/^'(.*)'$/, "$1");
    }
  }
}

loadEnvFile();

const rateBuckets = new Map();
function isRateLimited(ip) {
  const now = Date.now();
  const bucket = rateBuckets.get(ip) || [];
  const recent = bucket.filter((time) => now - time < 60_000);
  if (recent.length >= 20) {
    rateBuckets.set(ip, recent);
    return true;
  }
  recent.push(now);
  rateBuckets.set(ip, recent);
  return false;
}

function detectLanguage(text) {
  return /\b(the|and|what|where|when|how|quote|request|residence|business|event)\b/i.test(text) ? "en" : "fr";
}

function demoReply(message, language) {
  const text = message.toLowerCase();
  if (/(bonjour|bonsoir|salut|hello|hi|good)/.test(text)) {
    return language === "en"
      ? "Hello. I am the Kelev Security assistant. Which service can I help you assess: business guarding, residential security or event security?"
      : "Bonjour. Je suis l’assistant Kelev Security. Quel besoin souhaitez-vous étudier : gardiennage d’entreprise, résidence ou sécurité événementielle ?";
  }
  if (/(devis|quote|prix|tarif|price|cost)/.test(text)) {
    return language === "en"
      ? "Please provide the city, service, desired dates and estimated number of officers. You can then complete the quote form under Contact."
      : "Indiquez la ville, le type de service, les dates souhaitées et le nombre d’agents estimé. Vous pourrez ensuite compléter le formulaire dans la section Contact.";
  }
  if (/(entreprise|business|societ|shop|chantier|company)/.test(text)) {
    return language === "en"
      ? "Business protection may include access control, patrols, reception and monitoring. To prepare a quote, tell me the location, opening hours and number of sites."
      : "Pour une entreprise, nous pouvons étudier le contrôle d’accès, les rondes, l’accueil et la surveillance. Pour préparer un devis, indiquez la ville, les horaires et le nombre de sites.";
  }
  if (/(résidence|residence|particulier|home|building|immeuble)/.test(text)) {
    return language === "en"
      ? "Residential services can include access monitoring, reception and patrols. Tell me the city and whether you need a day, night or 24/7 service."
      : "Pour une résidence, le dispositif peut inclure les accès, l’accueil et les rondes. Indiquez la ville ainsi que les besoins de jour, de nuit ou 24/7.";
  }
  if (/(événement|evenement|event|manifestation|concert)/.test(text)) {
    return language === "en"
      ? "Event security can cover screening, access management and crowd flows. Please share the date, location and expected number of participants."
      : "Pour un événement, nous pouvons étudier le filtrage, les accès et la gestion des flux. Indiquez la date, le lieu et le nombre de participants estimé.";
  }
  if (/(urgent|urgence|emergency)/.test(text)) {
    return language === "en"
      ? "Urgent availability depends on the schedule and local resources. Please call +237 655 07 07 07 directly, or share your city and timing."
      : "La disponibilité urgente dépend du calendrier et des moyens disponibles. Appelez directement le +237 655 07 07 07 ou indiquez la ville et les horaires recherchés.";
  }
  if (/(candid|recrut|emploi|job|application|agent)/.test(text)) {
    return language === "en"
      ? "Applications require a CV, availability and relevant professional authorisations where applicable. Recruitment conditions are to be confirmed."
      : "Une candidature nécessite généralement un CV, vos disponibilités et les autorisations professionnelles utiles selon le poste. Les conditions exactes restent à confirmer.";
  }
  if (/(couverture|zone|ville|where|location|cameroon|cameroun)/.test(text)) {
    return language === "en"
      ? "Kelev Security announces coverage in all cities across Cameroon. Tell me your city so we can assess the feasibility."
      : "Kelev Security annonce une intervention dans toutes les villes du Cameroun. Indiquez votre ville pour que nous puissions évaluer la faisabilité.";
  }
  return language === "en"
    ? "I can help with guarding, residences, event security, quotes and applications. Please describe your need in a few words."
    : "Je peux vous aider pour le gardiennage, les résidences, les événements, les devis et les candidatures. Décrivez brièvement votre besoin.";
}

async function openAiReply(message, language, history) {
  const apiUrl = process.env.AI_API_URL;
  const apiKey = process.env.AI_API_KEY;
  if (!apiUrl || !apiKey) return null;

  const system = language === "en"
    ? "You are the Kelev Security assistant. Help in English. Services: business guarding, residential security and event security across Cameroon. Ask only useful questions, never invent authorisations or prices, and direct urgent requests to +237 655 07 07 07."
    : "Tu es l’assistant Kelev Security. Réponds en français. Services : gardiennage d’entreprises, résidences et sécurité événementielle au Cameroun. Pose uniquement les questions utiles, n’invente ni agrément ni prix, et oriente les urgences vers le +237 655 07 07 07.";

  const response = await fetch(apiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`
    },
    signal: AbortSignal.timeout(15_000),
    body: JSON.stringify({
      model: process.env.AI_MODEL || "gpt-4o-mini",
      messages: [
        { role: "system", content: system },
        ...history,
        { role: "user", content: message }
      ],
      temperature: 0.3,
      max_tokens: 300
    })
  });
  if (!response.ok) throw new Error(`AI provider returned ${response.status}`);
  const data = await response.json();
  return data.choices?.[0]?.message?.content?.trim() || null;
}

function sendJson(response, status, value) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  response.end(JSON.stringify(value));
}

async function handleApi(request, response) {
  if (request.method !== "POST") {
    sendJson(response, 405, { error: "Method not allowed" });
    return;
  }
  const ip = request.headers["x-forwarded-for"]?.split(",")[0].trim() || request.socket.remoteAddress;
  if (isRateLimited(ip)) {
    sendJson(response, 429, { error: "Too many requests" });
    return;
  }
  let body = "";
  for await (const chunk of request) {
    body += chunk;
    if (body.length > 8_000) {
      sendJson(response, 413, { error: "Message too large" });
      request.destroy();
      return;
    }
  }

  let payload;
  try {
    payload = JSON.parse(body);
  } catch {
    sendJson(response, 400, { error: "Invalid JSON" });
    return;
  }
  const message = typeof payload.message === "string" ? payload.message.trim().slice(0, 1_500) : "";
  if (!message) {
    sendJson(response, 400, { error: "Message required" });
    return;
  }

  const history = Array.isArray(payload.history)
    ? payload.history.slice(-8).filter((turn) =>
      turn &&
      (turn.role === "user" || turn.role === "assistant") &&
      typeof turn.content === "string" &&
      turn.content.trim().length > 0 &&
      turn.content.length <= 1_500
    ).map((turn) => ({ role: turn.role, content: turn.content.trim() }))
    : [];
  const language = payload.language === "en" ? "en" : payload.language === "fr" ? "fr" : detectLanguage(message);
  try {
    const externalReply = await openAiReply(message, language, history);
    sendJson(response, 200, { reply: externalReply || demoReply(message, language), mode: externalReply ? "provider" : "demo" });
  } catch (error) {
    console.error("Kelev AI provider request failed:", error.message);
    sendJson(response, 200, { reply: demoReply(message, language), mode: "demo", fallback: true });
  }
}

const server = http.createServer(async (request, response) => {
  const requestUrl = new URL(request.url, `http://${request.headers.host || "localhost"}`);

  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("X-Frame-Options", "SAMEORIGIN");
  response.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");

  if (requestUrl.pathname === "/api/chat") {
    await handleApi(request, response);
    return;
  }

  let relativePath = decodeURIComponent(requestUrl.pathname === "/" ? "/index.html" : requestUrl.pathname);
  relativePath = relativePath.replace(/^\/+/, "");
  const filePath = path.resolve(root, relativePath);
  if (!filePath.startsWith(root + path.sep)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      response.writeHead(error.code === "ENOENT" ? 404 : 500, { "Content-Type": "text/plain; charset=utf-8" });
      response.end(error.code === "ENOENT" ? "Not found" : "Server error");
      return;
    }
    response.writeHead(200, {
      "Content-Type": mimeTypes[path.extname(filePath).toLowerCase()] || "application/octet-stream",
      "Cache-Control": [".html", ".css", ".js"].includes(path.extname(filePath).toLowerCase())
        ? "no-cache"
        : "public, max-age=3600"
    });
    response.end(data);
  });
});

server.listen(port, host, () => {
  console.log(`Kelev Security running at http://${host}:${port}`);
});
