import assert from "node:assert/strict";
import { createHmac, randomUUID } from "node:crypto";
import { test } from "node:test";
import { createStagingWebsiteQaHandler } from "../api/staging-website-qa.js";

const origin = "https://teviq-in-git-staging-teviq-ai.vercel.app";
const now = Date.now();
const env = { VERCEL: "1", VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_REF: "staging",
  VERCEL_GIT_REPO_OWNER: "codexshivansh", VERCEL_GIT_REPO_SLUG: "Teviq.in",
  QA_WEBSITE_RELAY_PREVIEW_ENABLED: "true", QA_WEBSITE_RELAY_BRAND: "teviq-billing-qa-aaaaaaaaaaaa",
  QA_WEBSITE_RELAY_INSTALLATION_ID: randomUUID(), QA_WEBSITE_RELAY_REVISION: "1",
  QA_WEBSITE_RELAY_KEY_ID: "relay-test", QA_WEBSITE_RELAY_SECRET: "ab".repeat(32) };
const attempt = { conversationId: randomUUID(), requestId: randomUUID(), issuedAt: now,
  message: "What is the returns policy?" };
const req = { method: "POST", headers: { host: new URL(origin).host, origin, "sec-fetch-site": "same-origin",
  "content-type": "application/json", "content-length": String(Buffer.byteLength(JSON.stringify(attempt))) }, body: attempt };

async function invoke(handler, request = req) {
  const reply = { headers: {} };
  await handler(request, { setHeader(k, v) { reply.headers[k] = v; }, status(value) { reply.status = value; return this; },
    end() {}, send(value) { reply.body = value; }, json(value) { reply.body = value; } });
  return reply;
}

test("default and non-staging deployments cannot sign or expose QA", async () => {
  for (const changed of [{ QA_WEBSITE_RELAY_PREVIEW_ENABLED: "false" },
    { VERCEL_ENV: "production" }, { VERCEL_GIT_COMMIT_REF: "other" }, { VERCEL_GIT_REPO_SLUG: "another-site" }]) {
    const handle = createStagingWebsiteQaHandler({ env: { ...env, ...changed }, now: () => now,
      send: () => { assert.fail("Unexpected relay traffic"); } });
    assert.equal((await invoke(handle)).status, 404);
  }
  const handle = createStagingWebsiteQaHandler({ env, now: () => now, send: () => { assert.fail("Unexpected relay traffic"); } });
  assert.equal((await invoke(handle, { ...req, headers: { ...req.headers, host: "elsewhere.example" } })).status, 404);
  assert.equal((await invoke(handle, { ...req, headers: { ...req.headers, origin: "https://elsewhere.example" } })).status, 403);
  assert.equal((await invoke(handle, { ...req, body: { ...attempt, brandId: "different" } })).status, 400);
  assert.equal((await invoke(handle, { ...req, body: { ...attempt, issuedAt: now - 500000 } })).status, 400);
});

test("exact payload is signed server-to-server and only verified reply is exposed", async () => {
  const transmitted = [];
  const handle = createStagingWebsiteQaHandler({ env, now: () => now, send: async (url, options) => {
    assert.equal(url, "https://teviq-support-ai-staging.onrender.com/api/staging-website-qa/reply");
    assert.equal(options.redirect, "error");
    const expected = createHmac("sha256", Buffer.from(env.QA_WEBSITE_RELAY_SECRET, "hex"))
      .update("teviq-website-qa-relay-v1\n").update(options.body).digest("hex");
    assert.equal(options.headers["X-Teviq-Website-Signature"], expected);
    const payload = JSON.parse(options.body);
    assert.equal(payload.brandId, env.QA_WEBSITE_RELAY_BRAND);
    assert.equal(payload.installationId, env.QA_WEBSITE_RELAY_INSTALLATION_ID);
    assert.equal(payload.origin, origin);
    assert.equal(payload.message, attempt.message);
    transmitted.push(options.body);
    return Response.json({ reply: "Verified.", source: "groq", requestId: attempt.requestId, privateCost: 45 });
  } });
  const page = await invoke(handle, { ...req, method: "GET" });
  assert.equal(page.status, 200);
  assert.doesNotMatch(page.body, new RegExp(env.QA_WEBSITE_RELAY_SECRET));
  assert.match(page.headers["Content-Security-Policy"], /frame-ancestors 'none'/);
  const first = await invoke(handle);
  assert.deepEqual(first.body, { reply: "Verified.", source: "groq", requestId: attempt.requestId });
  assert.deepEqual(await invoke(handle), first);
  assert.equal(transmitted[0], transmitted[1]);
});
