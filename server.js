const http = require("node:http");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { URL } = require("node:url");

const root = __dirname;
const publicDir = path.join(root, "public");
const port = Number(process.env.PORT || 4173);
const host = process.env.HOST || (process.env.RENDER === "true" ? "0.0.0.0" : "127.0.0.1");
const maxBodyBytes = 48 * 1024 * 1024;

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml; charset=utf-8"
};

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "GET,POST,OPTIONS",
    "access-control-allow-headers": "content-type,x-config-encoding,x-api-key,x-api-base-url,x-openai-organization,x-openai-project"
  });
  res.end(body);
}

function sendOptions(res) {
  res.writeHead(204, {
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "GET,POST,OPTIONS",
    "access-control-allow-headers": "content-type,x-config-encoding,x-api-key,x-api-base-url,x-openai-organization,x-openai-project",
    "access-control-max-age": "86400"
  });
  res.end();
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > maxBodyBytes) {
        reject(Object.assign(new Error("Request body is too large."), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function cleanObject(input) {
  return Object.fromEntries(
    Object.entries(input).filter(([, value]) => value !== undefined && value !== null && value !== "")
  );
}

function configHeader(req, name, fallback = "") {
  const raw = req.headers[name.toLowerCase()];
  if (raw === undefined) return fallback;
  const value = String(raw);
  if (req.headers["x-config-encoding"] !== "uri") return value;
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function assertHeaderValue(value, label) {
  const text = String(value || "");
  const invalid = Array.from(text).find((character) => {
    const code = character.codePointAt(0);
    return code < 32 || code === 127 || code > 255;
  });
  if (invalid) {
    const error = new Error(
      `${label} 包含不允许出现在 HTTP 请求头中的字符“${invalid}”。请检查是否误粘贴了中文、全角标点、换行或不可见字符。`
    );
    error.status = 400;
    throw error;
  }
  return text;
}

function authHeaders(req) {
  const apiKey = assertHeaderValue(configHeader(req, "x-api-key"), "API Key");
  if (!apiKey) {
    const error = new Error("Please bind an API key first.");
    error.status = 401;
    throw error;
  }

  const headers = {
    authorization: `Bearer ${apiKey}`
  };
  const organization = configHeader(req, "x-openai-organization");
  if (organization) {
    headers["openai-organization"] = assertHeaderValue(organization, "Organization");
  }
  const project = configHeader(req, "x-openai-project");
  if (project) {
    headers["openai-project"] = assertHeaderValue(project, "Project");
  }
  return headers;
}

function localAddresses() {
  return Object.values(os.networkInterfaces())
    .flat()
    .filter((item) => item && item.family === "IPv4" && !item.internal)
    .map((item) => `http://${item.address}:${port}`);
}

function providerBaseUrl(req) {
  const value = configHeader(req, "x-api-base-url", "https://api.openai.com/v1").trim();
  let url;
  try {
    url = new URL(value);
  } catch {
    const error = new Error("API Base URL is invalid.");
    error.status = 400;
    throw error;
  }
  if (!["http:", "https:"].includes(url.protocol)) {
    const error = new Error("API Base URL must start with http:// or https://.");
    error.status = 400;
    throw error;
  }
  url.pathname = url.pathname.replace(/\/+$/, "");
  url.search = "";
  url.hash = "";
  return url;
}

function imageEndpoint(req, route) {
  const base = providerBaseUrl(req);
  const pathname = base.pathname || "";
  if (pathname.endsWith("/images/generations") || pathname.endsWith("/images/edits")) {
    base.pathname = pathname.replace(/\/images\/(generations|edits)$/, `/images/${route}`);
  } else {
    base.pathname = `${pathname}/images/${route}`.replace(/\/{2,}/g, "/");
  }
  return base.toString();
}

function providerEndpoint(req, route) {
  const base = providerBaseUrl(req);
  const pathname = base.pathname || "";
  base.pathname = `${pathname}/${route}`.replace(/\/{2,}/g, "/");
  return base.toString();
}

function readableProviderError(text) {
  const cleanText = String(text || "").trim();
  if (!cleanText) return "The provider returned an empty response.";
  const title = cleanText.match(/<title[^>]*>(.*?)<\/title>/is)?.[1]
    ?.replace(/\s+/g, " ")
    .trim();
  if (title) return `Provider returned HTML error: ${title}`;
  if (/^\s*</.test(cleanText)) return "Provider returned an HTML error page instead of JSON.";
  return cleanText.slice(0, 800);
}

function safeEndpoint(endpoint) {
  try {
    const url = new URL(endpoint);
    return `${url.origin}${url.pathname}`;
  } catch {
    return "unknown endpoint";
  }
}

function providerNetworkError(error, endpoint, label) {
  const cause = error?.cause || {};
  const code = cause.code || cause.name || error?.code || error?.name || "NETWORK_ERROR";
  const target = safeEndpoint(endpoint);
  let message;

  if (error?.name === "AbortError" || code === "ABORT_ERR") {
    message = `${label}超时：上游 API 长时间没有响应。请稍后重试，或把数量/尺寸调低后再试。`;
  } else if (code === "ENOTFOUND") {
    message = `${label}失败：无法解析 API 域名。请检查 Base URL 是否填错，尤其是域名和 /v1。`;
  } else if (code === "ECONNREFUSED") {
    message = `${label}失败：API 服务拒绝连接。请确认 Base URL 端口/协议正确，服务商接口正在运行。`;
  } else if (code === "ECONNRESET" || code === "UND_ERR_SOCKET") {
    message = `${label}失败：上游连接被重置。通常是服务商网络不稳定、代理断开或请求被中途关闭。`;
  } else if (code === "ETIMEDOUT" || code === "UND_ERR_CONNECT_TIMEOUT") {
    message = `${label}失败：连接上游 API 超时。请检查网络、代理或稍后重试。`;
  } else if (
    code === "SELF_SIGNED_CERT_IN_CHAIN" ||
    code === "DEPTH_ZERO_SELF_SIGNED_CERT" ||
    code === "UNABLE_TO_VERIFY_LEAF_SIGNATURE" ||
    code === "CERT_HAS_EXPIRED"
  ) {
    message = `${label}失败：HTTPS 证书校验失败。请更换有效 HTTPS Base URL，或联系服务商修复证书。`;
  } else {
    message = `${label}失败：本地服务无法连接上游 API。请点“测试接口”确认 Base URL、Key、网络和服务商兼容性。`;
  }

  const wrapped = new Error(message);
  wrapped.status = 502;
  wrapped.details = {
    endpoint: target,
    code,
    cause: error?.message || String(error || "")
  };
  return wrapped;
}

async function fetchProvider(endpoint, options, label, timeoutMs = 180000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(endpoint, {
      ...options,
      signal: controller.signal
    });
  } catch (error) {
    throw providerNetworkError(error, endpoint, label);
  } finally {
    clearTimeout(timeout);
  }
}

function dataUrlToBlob(file) {
  if (!file || typeof file.dataUrl !== "string") {
    throw Object.assign(new Error("上传图片格式无效。"), { status: 400 });
  }
  const match = file.dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) {
    throw Object.assign(new Error("上传图片必须是 base64 data URL。"), { status: 400 });
  }
  const bytes = Buffer.from(match[2], "base64");
  return {
    blob: new Blob([bytes], { type: match[1] }),
    name: file.name || `image.${match[1].split("/")[1] || "png"}`
  };
}

function fallbackImageSize(size) {
  const value = String(size || "");
  if (value === "3840x2160") return "2048x1152";
  if (value === "2160x3840") return "1152x2048";
  if (value === "2048x2048") return "1024x1024";
  if (value === "2048x1152") return "1536x1024";
  if (value === "1152x2048") return "1024x1536";
  if (value === "1536x1024") return "1024x1024";
  if (value === "1024x1536") return "1024x1024";

  const match = value.match(/^(\d+)x(\d+)$/);
  if (!match) return "";
  const width = Number(match[1]);
  const height = Number(match[2]);
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return "";
  const aspect = width / height;
  const area = width * height;
  const candidates = [
    [1024, 1024],
    [1536, 1024],
    [1024, 1536],
    [2048, 2048],
    [2048, 1152],
    [1152, 2048]
  ]
    .map(([candidateWidth, candidateHeight]) => ({
      width: candidateWidth,
      height: candidateHeight,
      value: `${candidateWidth}x${candidateHeight}`,
      aspect: candidateWidth / candidateHeight,
      area: candidateWidth * candidateHeight
    }))
    .filter((candidate) => candidate.value !== value);

  candidates.sort((a, b) => {
    const aAspect = Math.abs(Math.log(a.aspect / aspect));
    const bAspect = Math.abs(Math.log(b.aspect / aspect));
    const aArea = Math.abs(Math.log(a.area / area));
    const bArea = Math.abs(Math.log(b.area / area));
    return (aAspect * 4 + aArea) - (bAspect * 4 + bArea);
  });

  return candidates[0]?.value || "";
}

function isSizeProviderError(status, data) {
  if (![400, 422].includes(Number(status))) return false;
  const message = JSON.stringify(data?.error || data || "").toLowerCase();
  return /size|dimension|resolution|unsupported|invalid|尺寸|分辨率|不支持/.test(message);
}

async function readProviderJson(response) {
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    return { error: { message: readableProviderError(text) } };
  }
}

function validateImagePayload(payload) {
  const model = String(payload.model || "");
  const format = String(payload.output_format || "png").toLowerCase();
  const hasEditInputs = Array.isArray(payload.images) && payload.images.length > 0;
  const isKnownGptImage = /^gpt-image-/i.test(model);
  const isImage26 = /^gpt-image-2\.6(?:-|$)/i.test(model);
  const isMarkupModel = /^gpt-image-2\.5(?:-|$)/i.test(model);
  if (payload.markup && isKnownGptImage && !isMarkupModel) {
    throw Object.assign(new Error("Markup 只支持 GPT Image 2.5 系列，请移除 Markup 或切换模型。"), { status: 400 });
  }
  if ((["gif", "svg"].includes(format) || payload.complexity) && isKnownGptImage && !isImage26) {
    throw Object.assign(new Error("复杂度、GIF 和 SVG 参数需要 GPT Image 2.6 模型。"), { status: 400 });
  }
  if (hasEditInputs && format === "svg") {
    throw Object.assign(new Error("SVG 目前只支持文生图，图生图请改用 PNG、JPEG、WebP 或 GIF。"), { status: 400 });
  }
  if (payload.mask && payload.markup) {
    throw Object.assign(new Error("Mask 与 Markup 不能同时使用，请移除其中一个。"), { status: 400 });
  }
  if (format === "gif" && payload.mask) {
    throw Object.assign(new Error("GIF 输出不支持 Mask。"), { status: 400 });
  }
  if (format === "svg" && Number(payload.n || 1) !== 1) {
    throw Object.assign(new Error("SVG 输出每次只能生成 1 张。"), { status: 400 });
  }
  if (payload.background === "transparent" && !["png", "webp"].includes(format)) {
    throw Object.assign(new Error("透明背景需要 PNG 或 WebP 输出。"), { status: 400 });
  }
  if (format === "svg" && payload.svg != null && typeof payload.svg !== "object") {
    throw Object.assign(new Error("SVG 参数格式无效。"), { status: 400 });
  }
  if (payload.frame_count != null) {
    const frameCount = Number(payload.frame_count);
    if (!Number.isInteger(frameCount) || frameCount < 2 || frameCount > 16) {
      throw Object.assign(new Error("GIF 帧数必须是 2 到 16 之间的整数。"), { status: 400 });
    }
  }
  if (payload.frame_duration_ms != null) {
    const frameDuration = Number(payload.frame_duration_ms);
    if (!Number.isFinite(frameDuration) || frameDuration < 20 || frameDuration > 655350) {
      throw Object.assign(new Error("GIF 帧间隔必须是 20 到 655350 毫秒之间的数值。"), { status: 400 });
    }
  }
}

function imageProviderFields(requestPayload) {
  const isGif = String(requestPayload.output_format || "").toLowerCase() === "gif";
  const fields = {
    model: requestPayload.model,
    prompt: requestPayload.prompt,
    n: requestPayload.n,
    size: requestPayload.size,
    background: requestPayload.background,
    output_format: requestPayload.output_format,
    input_fidelity: requestPayload.input_fidelity,
    moderation: requestPayload.moderation
  };

  if (isGif) {
    // Some OpenAI-compatible providers silently return a static image when
    // quality/complexity are present, even if their value is "auto".
    fields.frame_count = requestPayload.frame_count;
    fields.frame_duration_ms = requestPayload.frame_duration_ms;
  } else {
    fields.quality = requestPayload.quality;
    fields.complexity = requestPayload.complexity;
    fields.output_compression = requestPayload.output_compression;
  }

  return cleanObject(fields);
}

function imageMimeType(format) {
  const value = String(format || "png").toLowerCase();
  if (value === "jpg" || value === "jpeg") return "image/jpeg";
  if (value === "svg" || value === "svg+xml") return "image/svg+xml";
  return `image/${value}`;
}

function imageFormatFromMime(mime) {
  const value = String(mime || "").toLowerCase();
  if (value.includes("gif")) return "gif";
  if (value.includes("png")) return "png";
  if (value.includes("jpeg") || value.includes("jpg")) return "jpeg";
  if (value.includes("webp")) return "webp";
  if (value.includes("svg")) return "svg";
  return "";
}

function inspectImageBuffer(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 4) return null;
  const header = buffer.subarray(0, 16).toString("ascii");
  if (header.startsWith("GIF87a") || header.startsWith("GIF89a")) {
    let frameCount = 0;
    for (let index = 0; index + 2 < buffer.length; index += 1) {
      if (buffer[index] === 0x21 && buffer[index + 1] === 0xf9 && buffer[index + 2] === 0x04) {
        frameCount += 1;
      }
    }
    return {
      mime: "image/gif",
      format: "gif",
      animated: frameCount > 1,
      frameCount
    };
  }
  if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    const animated = buffer.includes(Buffer.from("acTL"));
    return { mime: "image/png", format: "png", animated, frameCount: animated ? 0 : 1 };
  }
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mime: "image/jpeg", format: "jpeg", animated: false, frameCount: 1 };
  }
  if (header.startsWith("RIFF") && header.slice(8, 12) === "WEBP") {
    const frameCount = buffer.toString("latin1").split("ANMF").length - 1;
    const animated = buffer.includes(Buffer.from("ANIM")) || frameCount > 1;
    return { mime: "image/webp", format: "webp", animated, frameCount: animated ? frameCount : 1 };
  }
  const textHead = buffer.subarray(0, 1024).toString("utf8").trimStart();
  if (/^(?:<\?xml[^>]*>\s*)?<svg[\s>]/i.test(textHead)) {
    return { mime: "image/svg+xml", format: "svg", animated: null, frameCount: 0 };
  }
  return null;
}

function inspectBase64Image(value) {
  try {
    return inspectImageBuffer(Buffer.from(String(value || "").replace(/\s+/g, ""), "base64"));
  } catch {
    return null;
  }
}

function inspectImageUrl(value) {
  const text = String(value || "");
  const dataMatch = text.match(/^data:image\/([^;,]+)(?:;charset=[^;,]+)?;base64,(.+)$/i);
  if (dataMatch) {
    const inspected = inspectBase64Image(dataMatch[2]);
    return inspected || { mime: `image/${dataMatch[1]}`, format: imageFormatFromMime(dataMatch[1]), animated: null, frameCount: 0 };
  }
  try {
    const ext = path.extname(new URL(text).pathname).slice(1).toLowerCase();
    const format = ext === "jpg" ? "jpeg" : ext;
    if (["gif", "png", "jpeg", "webp", "svg"].includes(format)) {
      return {
        mime: imageMimeType(format),
        format,
        animated: format === "gif" ? null : format === "svg" ? null : false,
        frameCount: format === "gif" || format === "svg" ? 0 : 1
      };
    }
  } catch {
    // The provider may return a relative URL; the requested format is the best fallback.
  }
  return null;
}

async function callOpenAI(req, payload) {
  const headers = authHeaders(req);
  const hasEditInputs = Array.isArray(payload.images) && payload.images.length > 0;
  const endpoint = imageEndpoint(req, hasEditInputs ? "edits" : "generations");
  const label = hasEditInputs ? "图生图请求" : "文生图请求";

  async function sendImageRequest(requestPayload) {
    if (hasEditInputs) {
      const form = new FormData();
      const fields = imageProviderFields(requestPayload);
      for (const [key, value] of Object.entries(fields)) {
        form.append(key, String(value));
      }
      for (const image of requestPayload.images) {
        const { blob, name } = dataUrlToBlob(image);
        form.append("image[]", blob, name);
      }
      if (requestPayload.mask?.dataUrl) {
        const { blob, name } = dataUrlToBlob(requestPayload.mask);
        form.append("mask", blob, name);
      }
      if (requestPayload.markup?.dataUrl) {
        const { blob, name } = dataUrlToBlob(requestPayload.markup);
        form.append("markup", blob, name);
      }
      return fetchProvider(endpoint, {
        method: "POST",
        headers,
        body: form
      }, label);
    }

    const body = imageProviderFields(requestPayload);
    if (requestPayload.svg != null) body.svg = requestPayload.svg;
    return fetchProvider(endpoint, {
      method: "POST",
      headers: {
        ...headers,
        "content-type": "application/json"
      },
      body: JSON.stringify(body)
    }, label);
  }

  let requestPayload = payload;
  let fallbackSize = "";
  let response = await sendImageRequest(requestPayload);
  let data = await readProviderJson(response);

  const nextSize = fallbackImageSize(payload.size);
  if (!response.ok && nextSize && isSizeProviderError(response.status, data)) {
    fallbackSize = nextSize;
    requestPayload = { ...payload, size: nextSize };
    response = await sendImageRequest(requestPayload);
    data = await readProviderJson(response);
  }

  if (!response.ok) {
    const message = data?.error?.message || `OpenAI API 请求失败：${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    error.details = {
      ...data,
      requestedSize: payload.size || "",
      apiSize: requestPayload.size || payload.size || "",
      fallbackSize
    };
    throw error;
  }

  const format = payload.output_format || "png";
  const mime = imageMimeType(format);
  data.requestedSize = payload.size || "";
  data.apiSize = requestPayload.size || payload.size || "";
  data.fallbackSize = fallbackSize;
  if (Array.isArray(data.data)) {
    data.data = data.data.map((item) => {
      const inspected = item.b64_json ? inspectBase64Image(item.b64_json) : inspectImageUrl(item.url);
      const actualMime = inspected?.mime || mime;
      const actualFormat = inspected?.format || format;
      return {
        ...item,
        apiSize: data.apiSize,
        requestedSize: data.requestedSize,
        fallbackSize: data.fallbackSize,
        requestedFormat: format,
        format: actualFormat,
        animated: inspected?.animated ?? null,
        frameCount: inspected?.frameCount || 0,
        dataUrl: item.b64_json ? `data:${actualMime};base64,${item.b64_json}` : item.url
      };
    });
  }
  return data;
}

async function testProvider(req) {
  const endpoint = providerEndpoint(req, "models");
  const response = await fetchProvider(endpoint, {
    method: "GET",
    headers: authHeaders(req)
  }, "接口测试", 30000);
  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = { error: { message: readableProviderError(text) } };
  }
  if (!response.ok) {
    const error = new Error(data?.error?.message || `接口测试失败：${response.status}`);
    error.status = response.status;
    error.details = data;
    throw error;
  }
  return {
    ok: true,
    models: Array.isArray(data.data) ? data.data.slice(0, 12).map((item) => item.id || item.name).filter(Boolean) : []
  };
}

async function serveStatic(req, res, pathname) {
  const requested = pathname === "/" ? "/index.html" : pathname;
  const decoded = decodeURIComponent(requested);
  const filePath = path.normalize(path.join(publicDir, decoded));
  if (!filePath.startsWith(publicDir)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  try {
    const file = await fs.readFile(filePath);
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      "content-type": mimeTypes[ext] || "application/octet-stream",
      "cache-control": "no-cache"
    });
    res.end(file);
  } catch {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("Not found");
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  try {
    if (req.method === "OPTIONS") {
      sendOptions(res);
      return;
    }

    if (req.method === "GET" && url.pathname === "/api/health") {
      sendJson(res, 200, {
        ok: true,
        local: `http://localhost:${port}`,
        lan: host === "0.0.0.0" ? localAddresses() : []
      });
      return;
    }

    if (req.method === "POST" && url.pathname === "/api/images") {
      const raw = await readBody(req);
      const payload = JSON.parse(raw || "{}");
      if (!payload.prompt || String(payload.prompt).trim().length < 2) {
        sendJson(res, 400, { error: "请输入提示词。" });
        return;
      }
      validateImagePayload(payload);
      const data = await callOpenAI(req, payload);
      sendJson(res, 200, data);
      return;
    }

    if (req.method === "POST" && url.pathname === "/api/test") {
      const data = await testProvider(req);
      sendJson(res, 200, data);
      return;
    }

    if (req.method === "GET" || req.method === "HEAD") {
      await serveStatic(req, res, url.pathname);
      return;
    }

    sendJson(res, 405, { error: "Method not allowed" });
  } catch (error) {
    sendJson(res, error.status || 500, {
      error: error.message || "Server error",
      details: error.details
    });
  }
});

server.listen(port, host, () => {
  console.log(`Image2 Studio running at http://localhost:${port}`);
  if (host === "0.0.0.0") {
    for (const address of localAddresses()) {
      console.log(`LAN access: ${address}`);
    }
  }
});
