function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store"
    }
  });
}

function httpError(message, status = 500, details) {
  return Object.assign(new Error(message), { status, details });
}

function configHeader(request, name, fallback = "") {
  const raw = request.headers.get(name);
  if (raw === null) return fallback;
  if (request.headers.get("x-config-encoding") !== "uri") return raw;
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

function assertHeaderValue(value, label) {
  const text = String(value || "");
  const invalid = Array.from(text).find((character) => {
    const code = character.codePointAt(0);
    return code < 32 || code === 127 || code > 255;
  });
  if (invalid) {
    throw httpError(`${label} contains characters that cannot be sent in an HTTP header.`, 400);
  }
  return text;
}

function authHeaders(request) {
  const apiKey = assertHeaderValue(configHeader(request, "x-api-key"), "API Key");
  if (!apiKey) throw httpError("Please bind an API key first.", 401);

  const headers = { authorization: `Bearer ${apiKey}` };
  const organization = configHeader(request, "x-openai-organization");
  if (organization) headers["openai-organization"] = assertHeaderValue(organization, "Organization");
  const project = configHeader(request, "x-openai-project");
  if (project) headers["openai-project"] = assertHeaderValue(project, "Project");
  return headers;
}

function providerBaseUrl(request) {
  const value = configHeader(request, "x-api-base-url", "https://api.openai.com/v1").trim();
  let url;
  try {
    url = new URL(value);
  } catch {
    throw httpError("API Base URL is invalid.", 400);
  }
  if (!["http:", "https:"].includes(url.protocol)) {
    throw httpError("API Base URL must start with http:// or https://.", 400);
  }
  url.pathname = url.pathname.replace(/\/+$/, "");
  url.search = "";
  url.hash = "";
  return url;
}

function providerEndpoint(request, route) {
  const url = providerBaseUrl(request);
  url.pathname = `${url.pathname}/${route}`.replace(/\/{2,}/g, "/");
  return url.toString();
}

function imageEndpoint(request, route) {
  const url = providerBaseUrl(request);
  const pathname = url.pathname || "";
  if (pathname.endsWith("/images/generations") || pathname.endsWith("/images/edits")) {
    url.pathname = pathname.replace(/\/images\/(generations|edits)$/, `/images/${route}`);
  } else {
    url.pathname = `${pathname}/images/${route}`.replace(/\/{2,}/g, "/");
  }
  return url.toString();
}

function readableProviderError(text) {
  const clean = String(text || "").trim();
  if (!clean) return "The provider returned an empty response.";
  const title = clean.match(/<title[^>]*>(.*?)<\/title>/is)?.[1]
    ?.replace(/\s+/g, " ")
    .trim();
  if (title) return `Provider returned HTML error: ${title}`;
  if (/^\s*</.test(clean)) return "Provider returned an HTML error page instead of JSON.";
  return clean.slice(0, 800);
}

async function fetchProvider(endpoint, options, label) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 180000);
  try {
    return await fetch(endpoint, { ...options, signal: controller.signal });
  } catch (error) {
    const message = error?.name === "AbortError"
      ? `${label} timed out. The image provider did not respond in time.`
      : `${label} failed: the server could not reach the configured API endpoint.`;
    throw httpError(message, 502, { endpoint, cause: error?.message || String(error || "") });
  } finally {
    clearTimeout(timeout);
  }
}

async function readErrorResponse(response) {
  const text = await response.text();
  try {
    const data = JSON.parse(text);
    return {
      message: data?.error?.message || `Provider API request failed: ${response.status}`,
      details: data
    };
  } catch {
    return {
      message: readableProviderError(text),
      details: { body: text.slice(0, 800) }
    };
  }
}

async function handleTest(request) {
  const endpoint = providerEndpoint(request, "models");
  const response = await fetchProvider(endpoint, {
    method: "GET",
    headers: authHeaders(request)
  }, "Provider test");

  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = { error: { message: readableProviderError(text) } };
  }
  if (!response.ok) {
    return jsonResponse({
      error: data?.error?.message || `Provider test failed: ${response.status}`,
      details: data
    }, response.status);
  }

  return jsonResponse({
    ok: true,
    models: Array.isArray(data.data)
      ? data.data.slice(0, 12).map((item) => item.id || item.name).filter(Boolean)
      : []
  });
}

async function handleImages(request) {
  const requestedRoute = request.headers.get("x-image-route") === "edits" ? "edits" : "generations";
  const endpoint = imageEndpoint(request, requestedRoute);
  const headers = authHeaders(request);
  const contentType = request.headers.get("content-type");
  if (contentType) headers["content-type"] = contentType;

  const response = await fetchProvider(endpoint, {
    method: "POST",
    headers,
    body: request.body
  }, "Image generation");

  if (!response.ok) {
    const error = await readErrorResponse(response);
    return jsonResponse({ error: error.message, details: error.details }, response.status);
  }

  const responseHeaders = new Headers();
  responseHeaders.set("content-type", response.headers.get("content-type") || "application/json; charset=utf-8");
  responseHeaders.set("cache-control", "no-store");
  return new Response(response.body, {
    status: response.status,
    headers: responseHeaders
  });
}

export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204 });
  }

  try {
    if (request.method === "GET" && url.pathname === "/api/health") {
      return jsonResponse({ ok: true, runtime: "cloudflare-pages" });
    }
    if (request.method === "POST" && url.pathname === "/api/test") {
      return await handleTest(request);
    }
    if (request.method === "POST" && url.pathname === "/api/images") {
      return await handleImages(request);
    }
    return jsonResponse({ error: "Not found" }, 404);
  } catch (error) {
    return jsonResponse({
      error: error?.message || "Server error",
      details: error?.details
    }, error?.status || 500);
  }
}
