const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const http = require("node:http");
const path = require("node:path");
const test = require("node:test");

const projectRoot = path.resolve(__dirname, "..");
const animatedGif = Buffer.from(
  "R0lGODlhAQABAIAAAAAAAP///yH5BAAKAAAALAAAAAABAAEAAAIBTAAh+QQACgAAACwAAAAAAQABAAACAUwAOw==",
  "base64"
);

function listen(server) {
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      server.off("error", reject);
      resolve(server.address().port);
    });
  });
}

function close(server) {
  return new Promise((resolve) => server.close(resolve));
}

async function getFreePort() {
  const server = http.createServer();
  const port = await listen(server);
  await close(server);
  return port;
}

async function waitForHealth(url, timeoutMs = 8000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // The server is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 80));
  }
  throw new Error("Image2 Studio did not start in time.");
}

test("GIF requests omit incompatible quality fields and detect animation", async (t) => {
  let upstreamPayload;
  const provider = http.createServer(async (req, res) => {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    upstreamPayload = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ data: [{ b64_json: animatedGif.toString("base64") }] }));
  });
  const providerPort = await listen(provider);
  t.after(() => close(provider));

  const sitePort = await getFreePort();
  const child = spawn(process.execPath, ["server.js"], {
    cwd: projectRoot,
    env: { ...process.env, HOST: "127.0.0.1", PORT: String(sitePort) },
    stdio: ["ignore", "pipe", "pipe"]
  });
  t.after(() => {
    if (!child.killed) child.kill();
  });

  await waitForHealth(`http://127.0.0.1:${sitePort}/api/health`);
  const response = await fetch(`http://127.0.0.1:${sitePort}/api/images`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": "test-key",
      "x-api-base-url": `http://127.0.0.1:${providerPort}/v1`
    },
    body: JSON.stringify({
      model: "gpt-image-2.6-flare",
      prompt: "A continuous night street camera move",
      n: 1,
      size: "1024x1024",
      quality: "high",
      complexity: "high",
      output_compression: 90,
      output_format: "gif",
      frame_count: 16,
      frame_duration_ms: 50
    })
  });
  const result = await response.json();

  assert.equal(response.status, 200);
  assert.equal(upstreamPayload.output_format, "gif");
  assert.equal(upstreamPayload.frame_count, 16);
  assert.equal(upstreamPayload.frame_duration_ms, 50);
  assert.equal("quality" in upstreamPayload, false);
  assert.equal("complexity" in upstreamPayload, false);
  assert.equal("output_compression" in upstreamPayload, false);
  assert.equal(result.data[0].format, "gif");
  assert.equal(result.data[0].animated, true);
  assert.equal(result.data[0].frameCount, 2);
  assert.match(result.data[0].dataUrl, /^data:image\/gif;base64,/);
});
