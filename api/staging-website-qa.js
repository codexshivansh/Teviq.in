import { createHmac, randomBytes } from "node:crypto";

const origin = "https://teviq-in-git-staging-teviq-ai.vercel.app";
const backend = "https://teviq-support-ai-staging.onrender.com/api/staging-website-qa/reply";
const issuerId = "teviq-website-qa-issuer";
const domain = "teviq-website-qa-relay-v1\n";
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

function relayScope(env) {
  if (env.VERCEL !== "1" || env.VERCEL_ENV !== "preview" ||
      env.VERCEL_GIT_COMMIT_REF !== "staging" ||
      env.VERCEL_GIT_REPO_OWNER?.toLowerCase() !== "codexshivansh" ||
      env.VERCEL_GIT_REPO_SLUG?.toLowerCase() !== "teviq.in" ||
      env.QA_WEBSITE_RELAY_PREVIEW_ENABLED !== "true" ||
      !/^teviq-billing-qa-[a-z0-9]{12}$/.test(env.QA_WEBSITE_RELAY_BRAND ?? "") ||
      !uuid.test(env.QA_WEBSITE_RELAY_INSTALLATION_ID ?? "") ||
      !/^[1-9][0-9]{0,8}$/.test(env.QA_WEBSITE_RELAY_REVISION ?? "") ||
      !/^[A-Za-z0-9._-]{1,60}$/.test(env.QA_WEBSITE_RELAY_KEY_ID ?? "") ||
      !/^[a-f0-9]{64}$/.test(env.QA_WEBSITE_RELAY_SECRET ?? "")) return null;
  return { brandId: env.QA_WEBSITE_RELAY_BRAND, installationId: env.QA_WEBSITE_RELAY_INSTALLATION_ID,
    revision: Number(env.QA_WEBSITE_RELAY_REVISION), keyId: env.QA_WEBSITE_RELAY_KEY_ID,
    secret: env.QA_WEBSITE_RELAY_SECRET };
}

function readAttempt(requestBody, now) {
  if (!requestBody || typeof requestBody !== "object" || Object.keys(requestBody).length !== 4) return null;
  const { conversationId, requestId, issuedAt, message } = requestBody;
  if (!uuid.test(conversationId ?? "") || !uuid.test(requestId ?? "") || !Number.isSafeInteger(issuedAt) ||
      issuedAt > now || issuedAt <= now - 90000 ||
      typeof message !== "string" || !message.trim() || Buffer.byteLength(message.trim(), "utf8") > 800) return null;
  return { conversationId, requestId, issuedAt, message: message.trim() };
}

function renderQaPage(nonce, serverNow) {
  return `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Staging Website reply · Teviq</title>
<style nonce="${nonce}">
:root{color-scheme:light;font:100%/1.6 system-ui;color:#171e2a;background:#f6f7fb}main{max-width:36rem;margin:clamp(1rem,7vw,5rem) auto;padding:1.35rem;border:1px solid #dce0ea;border-radius:1.25rem;background:#fff}h1{font-size:1.4rem}label,textarea{display:block}textarea{box-sizing:border-box;width:100%;padding:.65rem;font:inherit;border:1px solid #a4adbf;border-radius:.45rem;margin:.3rem 0 .75rem}button{border:0;border-radius:.45rem;padding:.55rem .9rem;background:#222b43;color:#fff;font:inherit;cursor:pointer}button:disabled{opacity:.55}#result{white-space:pre-wrap;overflow-wrap:anywhere}
</style>
<main>
<h1>Staging Website reply</h1>
<form id="prompt">
<label for="question">Ask the synthetic workspace</label>
<textarea id="question" required maxlength="650" rows="3"></textarea>
<button type="submit">Send test question</button>
</form>
<p id="status" role="status"></p>
<p id="result"></p>
</main>
<script nonce="${nonce}">
const form = document.getElementById("prompt");
const question = document.getElementById("question");
const status = document.getElementById("status");
const result = document.getElementById("result");
const button = form.querySelector("button");
const conversationId = crypto.randomUUID();
const start = performance.now();
let pending;
form.addEventListener("submit", async event => {
  event.preventDefault();
  if (button.disabled) return;
  if (!pending) {
    pending = { conversationId, requestId: crypto.randomUUID(), issuedAt: Math.floor(${serverNow} + performance.now() - start - 2500),
      message: question.value.trim() };
  }
  button.disabled = true;
  question.readOnly = true;
  status.textContent = "Checking the staged reply…";
  try {
    const response = await fetch(location.pathname, { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pending) });
    if (response.ok) {
      const data = await response.json();
      result.textContent = data.reply;
      status.textContent = "Verified reply · request " + data.requestId;
      question.value = "";
      pending = undefined;
    } else if (response.status === 409 || response.status === 503) {
      status.textContent = "Reply unavailable. A retry checks this same request.";
    } else {
      status.textContent = "This staging request is unavailable.";
      pending = undefined;
    }
  } catch {
    status.textContent = "Reply unavailable. A retry checks this same request.";
  } finally {
    question.readOnly = Boolean(pending);
    button.textContent = pending ? "Check same request" : "Send test question";
    button.disabled = false;
  }
});
</script>
</html>`;
}

export function createStagingWebsiteQaHandler({ env = process.env, send = fetch, now = Date.now } = {}) {
  return async (req, res) => {
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    const scope = relayScope(env);
    if (!scope || req.headers.host !== new URL(origin).host) return res.status(404).end();
    if (req.method === "GET") {
      const nonce = randomBytes(16).toString("base64url");
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.setHeader("Content-Security-Policy", `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'`);
      return res.status(200).send(renderQaPage(nonce, now()));
    }
    if (req.method !== "POST") return res.status(405).end();
    if (req.headers.origin !== origin || req.headers["sec-fetch-site"] !== "same-origin" ||
        !/^application\/json(?:\s*;|$)/i.test(req.headers["content-type"] ?? "") ||
        !/^\d{1,4}$/.test(req.headers["content-length"] ?? "") || Number(req.headers["content-length"]) > 4096) {
      return res.status(403).end();
    }
    const attempt = readAttempt(req.body, now());
    if (!attempt) return res.status(400).end();
    const payload = JSON.stringify({ version: 1, issuerId, origin, keyId: scope.keyId, brandId: scope.brandId,
      installationId: scope.installationId, revision: scope.revision, ...attempt });
    const signature = createHmac("sha256", Buffer.from(scope.secret, "hex")).update(domain).update(payload).digest("hex");
    try {
      const response = await send(backend, {
        method: "POST", redirect: "error", signal: AbortSignal.timeout(23000),
        headers: { "Content-Type": "application/json", "X-Teviq-Website-Signature": signature }, body: payload
      });
      if (!response.ok) return res.status([403, 404, 409, 429].includes(response.status) ? response.status : 503).end();
      const value = await response.json();
      if (typeof value?.reply !== "string" || value.source !== "groq" || value.requestId !== attempt.requestId) {
        return res.status(503).end();
      }
      return res.status(200).json({ reply: value.reply, source: "groq", requestId: value.requestId });
    } catch {
      return res.status(503).end();
    }
  };
}

export default createStagingWebsiteQaHandler();
