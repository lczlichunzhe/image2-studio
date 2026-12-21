import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const testDir = path.dirname(fileURLToPath(import.meta.url));
const workerPath = path.resolve(testDir, "../functions/api/[[path]].js");
const workerSource = await readFile(workerPath, "utf8");
const worker = await import(`data:text/javascript;base64,${Buffer.from(workerSource).toString("base64")}`);

test("Cloudflare Pages proxy forwards image requests and streams provider responses", async (t) => {
  const calls = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (endpoint, options) => {
    calls.push({
      endpoint,
      method: options.method,
      authorization: options.headers.authorization,
      contentType: options.headers["content-type"],
      body: await new Response(options.body).text()
    });
    return new Response(JSON.stringify({ data: [{ b64_json: "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" }] }), {
      status: 200,
      headers: { "content-type": "application/json" }
    });
  };
  t.after(() => {
    globalThis.fetch = originalFetch;
  });

  const generationsRequest = new Request("https://studio.example/api/images", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": "test-key",
      "x-api-base-url": "https://provider.example/v1",
      "x-image-route": "generations"
    },
    body: JSON.stringify({ model: "gpt-image-2.6-flare", prompt: "test" })
  });
  const generationsResponse = await worker.onRequest({ request: generationsRequest });
  assert.equal(generationsResponse.status, 200);
  assert.equal(generationsResponse.headers.get("content-type"), "application/json");
  assert.equal((await generationsResponse.json()).data.length, 1);
  assert.equal(calls[0].endpoint, "https://provider.example/v1/images/generations");
  assert.equal(calls[0].authorization, "Bearer test-key");

  const editRequest = new Request("https://studio.example/api/images", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": "test-key",
      "x-api-base-url": "https://provider.example/v1",
      "x-image-route": "edits"
    },
    body: JSON.stringify({ model: "gpt-image-2.6-flare", prompt: "edit", images: [] })
  });
  const editResponse = await worker.onRequest({ request: editRequest });
  assert.equal(editResponse.status, 200);
  assert.equal(calls[1].endpoint, "https://provider.example/v1/images/edits");
});

test("Cloudflare Pages provider test returns the expected model summary", async (t) => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({ data: [{ id: "model-a" }, { id: "model-b" }] }), {
    status: 200,
    headers: { "content-type": "application/json" }
  });
  t.after(() => {
    globalThis.fetch = originalFetch;
  });

  const request = new Request("https://studio.example/api/test", {
    method: "POST",
    headers: {
      "x-api-key": "test-key",
      "x-api-base-url": "https://provider.example/v1"
    }
  });
  const response = await worker.onRequest({ request });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true, models: ["model-a", "model-b"] });
});
