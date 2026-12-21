const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

const state = {
  mode: "generate",
  workflow: "fast",
  references: [],
  mask: null,
  markup: null,
  history: [],
  settings: loadSettings()
};

const els = {
  connectionText: $("#connectionText"),
  openSettings: $("#openSettings"),
  settingsDialog: $("#settingsDialog"),
  providerName: $("#providerName"),
  apiBaseUrl: $("#apiBaseUrl"),
  apiKey: $("#apiKey"),
  organization: $("#organization"),
  project: $("#project"),
  rememberKey: $("#rememberKey"),
  saveKey: $("#saveKey"),
  forgetKey: $("#forgetKey"),
  testConnection: $("#testConnection"),
  testCapabilities: $("#testCapabilities"),
  capabilitySummary: $("#capabilitySummary"),
  capabilityReference: $("#capabilityReference"),
  capabilityMask: $("#capabilityMask"),
  capabilityPreservation: $("#capabilityPreservation"),
  capabilityDetail: $("#capabilityDetail"),
  capabilityPreview: $("#capabilityPreview"),
  capabilitySourcePreview: $("#capabilitySourcePreview"),
  capabilityResultPreview: $("#capabilityResultPreview"),
  openDocs: $("#openDocs"),
  themeSelect: $("#themeSelect"),
  quickSettings: $("#quickSettings"),
  modeGenerate: $("#modeGenerate"),
  modeEdit: $("#modeEdit"),
  modeBadge: $("#modeBadge"),
  prompt: $("#prompt"),
  avoid: $("#avoid"),
  preset: $("#preset"),
  polishPrompt: $("#polishPrompt"),
  model: $("#model"),
  customModel: $("#customModel"),
  count: $("#count"),
  size: $("#size"),
  sizeGroup: $("#sizeGroup"),
  resolutionTier: $("#resolutionTier"),
  quality: $("#quality"),
  promptOptimize: $("#promptOptimize"),
  width: $("#width"),
  height: $("#height"),
  background: $("#background"),
  format: $("#format"),
  compression: $("#compression"),
  complexity: $("#complexity"),
  gifMotion: $("#gifMotion"),
  frameCount: $("#frameCount"),
  frameDuration: $("#frameDuration"),
  gifTimingHint: $("#gifTimingHint"),
  svgModel: $("#svgModel"),
  svgReasoning: $("#svgReasoning"),
  moderation: $("#moderation"),
  inputFidelity: $("#inputFidelity"),
  generate: $("#generate"),
  resetForm: $("#resetForm"),
  referenceImages: $("#referenceImages"),
  referenceFolder: $("#referenceFolder"),
  maskImage: $("#maskImage"),
  markupImage: $("#markupImage"),
  refPreview: $("#refPreview"),
  maskPreview: $("#maskPreview"),
  markupPreview: $("#markupPreview"),
  clearRefs: $("#clearRefs"),
  clearMask: $("#clearMask"),
  clearMarkup: $("#clearMarkup"),
  results: $("#results"),
  history: $("#history"),
  historyCount: $("#historyCount"),
  historySearch: $("#historySearch"),
  historyFilter: $("#historyFilter"),
  historySourceImages: $("#historySourceImages"),
  exportHistory: $("#exportHistory"),
  clearResults: $("#clearResults"),
  clearHistory: $("#clearHistory"),
  statusText: $("#statusText"),
  progress: $("#progress"),
  costEstimate: $("#costEstimate"),
  diagnosisText: $("#diagnosisText")
};

const presets = {
  cinematic: "电影摄影，35mm 镜头，真实光影，细腻肤色，景深自然，色彩分级克制",
  product: "高端产品海报，干净布光，清晰边缘，材质真实，商业摄影构图",
  anime: "精致动画插画，动态姿态，干净线条，丰富表情，高质量背景",
  interior: "室内设计摄影，自然采光，空间层次清楚，材质细节准确，杂志级构图",
  isometric: "等距视角图标，清晰轮廓，柔和阴影，模块化结构，现代应用图形"
};

const tierToSize = {
  "1k-square": "1024x1024",
  "1k-wide": "1536x1024",
  "1k-tall": "1024x1536",
  "2k-square": "2048x2048",
  "2k-wide": "2048x1152",
  "4k-wide": "3840x2160",
  "4k-tall": "2160x3840",
  "xhs-avatar": "400x400",
  "xhs-profile-bg": "1000x800",
  "xhs-post-tall": "1242x1660",
  "xhs-post-square": "1080x1080",
  "xhs-post-wide": "2560x1440",
  "xhs-video-tall": "1080x1440",
  "xhs-video-wide": "1440x1080",
  "ecom-square": "1080x1080",
  "ecom-detail": "1920x1080",
  "ecom-poster": "1080x1920",
  "social-wechat": "900x383",
  "social-bilibili": "1146x717",
  "social-douyin": "1080x1920",
  "wallpaper-phone": "1080x2400",
  "wallpaper-desktop": "2560x1440"
};

const sizeGroups = {
  regular: ["auto", "1k-square", "1k-wide", "1k-tall", "2k-square", "2k-wide", "4k-wide", "4k-tall"],
  xhs: ["auto", "xhs-avatar", "xhs-profile-bg", "xhs-post-tall", "xhs-post-square", "xhs-post-wide", "xhs-video-tall", "xhs-video-wide"],
  ecommerce: ["auto", "1k-square", "ecom-square", "ecom-detail", "ecom-poster"],
  social: ["auto", "social-wechat", "social-bilibili", "social-douyin", "xhs-post-square", "xhs-video-wide"],
  wallpaper: ["auto", "wallpaper-phone", "wallpaper-desktop", "4k-wide", "4k-tall"],
  favorite: ["auto", "1k-square", "xhs-avatar", "xhs-post-tall", "ecom-square", "wallpaper-desktop"]
};

const promptTemplates = {
  product: "高端产品商业摄影，主体居中，干净背景，柔和棚拍灯光，材质真实，边缘清晰，适合电商主图",
  "xhs-cover": "小红书封面，顶部留标题空间，主体明确，明亮自然光，画面干净，高级内容封面质感",
  avatar: "高级头像，面部清晰，背景简洁，柔和光线，细节精致，适合社交媒体头像",
  "video-cover": "短视频封面，强视觉中心，动态构图，醒目留白，电影感灯光，适合手机竖屏",
  interior: "室内设计摄影，自然采光，空间层次清楚，材质细节准确，杂志级构图",
  "curry-poster": "Stephen Curry 库里，Golden State Warriors 金州勇士，#30 球衣，NBA 篮球巨星，三分投篮瞬间，球场聚光灯，电影级运动海报，真实肖像摄影，清晰面部特征，蓝金配色"
};

const historyDbName = "image2-studio";
const historyDbStore = "history";
const historyAssetStore = "assets";
const historyDbVersion = 2;
const maxReferenceImages = 24;
const capabilityStorageKey = "image2.capabilities";
let pendingHistorySourceId = "";

const extendedQualityModels = /^gpt-image-2\.(?:5|6)(?:-|$)/i;
const image26FeatureModels = /^gpt-image-2\.6(?:-|$)/i;
const markupModels = /^gpt-image-2\.5(?:-|$)/i;
const gptImage2Models = /^gpt-image-2(?:[.-]|$)/i;
const imageReferenceFormats = new Set(["png", "jpg", "jpeg", "webp"]);
const gifMotionPresets = {
  high: { frameCount: 16, frameDuration: 50 },
  smooth: { frameCount: 16, frameDuration: 70 },
  balanced: { frameCount: 12, frameDuration: 120 },
  slow: { frameCount: 12, frameDuration: 260 }
};

const promptOptimizeText = {
  balanced: "画面主体清晰，构图平衡，光线自然，细节丰富，材质可信，整体完成度高",
  precise: "严格遵循主体、数量、位置、颜色和动作描述，避免额外元素，边缘清晰，结构准确",
  cinema: "电影摄影感，真实镜头语言，层次光影，景深自然，色彩分级克制，情绪氛围明确",
  product: "商业成片质感，干净背景，专业布光，产品/主体边缘清晰，材质细节真实，适合展示",
  raw: ""
};

const continuationHints = {
  reference: "基于参考图继续创作，保留参考图中对当前目标有帮助的构图、色彩和主体关系，并根据新要求自然调整。",
  style: "只借鉴参考图的画风、色彩、光影、笔触与材质质感，生成全新的构图和内容，不复制参考图中的具体主体和布局。",
  subject: "严格保持参考图中的主体身份、外观、服装、颜色和关键特征，只按新要求修改背景、动作、构图或局部细节。"
};

const workflowPresets = {
  fast: {
    label: "自适应快出",
    sizeGroup: "regular",
    tier: "auto",
    quality: "auto",
    optimize: "balanced",
    count: "1",
    hint: "适合快速试稿和看方向，由接口自动匹配合适尺寸。"
  },
  standard: {
    label: "标准成片",
    sizeGroup: "regular",
    tier: "1k-tall",
    quality: "high",
    optimize: "precise",
    count: "1",
    hint: "适合人物、海报和完整构图，默认竖版 1K。"
  },
  cover: {
    label: "封面海报",
    sizeGroup: "xhs",
    tier: "xhs-post-tall",
    quality: "high",
    optimize: "cinema",
    count: "1",
    hint: "适合小红书、视频封面和带标题空间的画面。"
  },
  product: {
    label: "产品精修",
    sizeGroup: "ecommerce",
    tier: "ecom-square",
    quality: "high",
    optimize: "product",
    count: "1",
    hint: "适合商品主图、产品海报和干净商业光影。"
  }
};

function loadJson(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key)) ?? fallback;
    return key === "image2.history" && Array.isArray(value) ? normalizeHistory(value) : value;
  } catch {
    return fallback;
  }
}

function normalizeHistory(items) {
  return items
    .filter((item) => item && (item.dataUrl || item.url))
    .map((item) => ({
      id: item.id || `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      dataUrl: item.dataUrl || item.url,
      prompt: item.prompt || "",
      model: item.model || "unknown",
      size: item.size || "unknown",
      quality: item.quality || "auto",
      format: item.format || inferFormat(item.dataUrl || item.url),
      requestedFormat: item.requestedFormat || item.format || "",
      animated: typeof item.animated === "boolean" ? item.animated : null,
      frameCount: Number(item.frameCount) || 0,
      createdAt: item.createdAt || new Date().toISOString(),
      durationMs: Number(item.durationMs) || 0,
      apiSize: item.apiSize || "",
      requestedSize: item.requestedSize || "",
      fallbackSize: item.fallbackSize || "",
      inputAssets: Array.isArray(item.inputAssets) ? item.inputAssets : [],
      maskAsset: item.maskAsset || null,
      markupAsset: item.markupAsset || null,
      task: item.task || null,
      favorite: Boolean(item.favorite)
    }))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function openHistoryDb() {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      reject(new Error("当前浏览器不支持 IndexedDB。"));
      return;
    }
    const request = indexedDB.open(historyDbName, historyDbVersion);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(historyDbStore)) {
        const store = db.createObjectStore(historyDbStore, { keyPath: "id" });
        store.createIndex("createdAt", "createdAt");
      }
      if (!db.objectStoreNames.contains(historyAssetStore)) {
        db.createObjectStore(historyAssetStore, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("历史数据库打开失败。"));
  });
}

function readHistoryFromDb() {
  return new Promise((resolve, reject) => {
    openHistoryDb()
      .then((db) => {
        const transaction = db.transaction(historyDbStore, "readonly");
        const store = transaction.objectStore(historyDbStore);
        const request = store.getAll();
        request.onsuccess = () => resolve(normalizeHistory(request.result || []));
        request.onerror = () => reject(request.error || new Error("历史读取失败。"));
      })
      .catch(reject);
  });
}

function writeHistoryToDb(items) {
  return new Promise((resolve, reject) => {
    openHistoryDb()
      .then((db) => {
        const transaction = db.transaction(historyDbStore, "readwrite");
        const store = transaction.objectStore(historyDbStore);
        for (const item of normalizeHistory(items)) store.put(item);
        transaction.oncomplete = () => resolve(true);
        transaction.onerror = () => reject(transaction.error || new Error("历史保存失败。"));
      })
      .catch(reject);
  });
}

function historyAssetId(dataUrl) {
  const value = String(dataUrl || "");
  let hash = 2166136261;
  const step = Math.max(1, Math.floor(value.length / 4096));
  for (let index = 0; index < value.length; index += step) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  hash ^= value.length;
  return `asset-${value.length}-${hash >>> 0}`;
}

function historyAssetMeta(file) {
  return {
    id: historyAssetId(file?.dataUrl),
    name: file?.name || "reference.png",
    type: file?.type || referenceMimeType(inferFormat(file?.dataUrl))
  };
}

function writeHistoryAssetsToDb(files) {
  const assets = (files || [])
    .filter((file) => typeof file?.dataUrl === "string" && file.dataUrl)
    .map((file) => ({ ...historyAssetMeta(file), dataUrl: file.dataUrl, createdAt: new Date().toISOString() }));
  if (!assets.length) return Promise.resolve([]);
  return new Promise((resolve, reject) => {
    openHistoryDb()
      .then((db) => {
        const transaction = db.transaction(historyAssetStore, "readwrite");
        const store = transaction.objectStore(historyAssetStore);
        for (const asset of assets) store.put(asset);
        transaction.oncomplete = () => resolve(assets.map(({ dataUrl, createdAt, ...meta }) => meta));
        transaction.onerror = () => reject(transaction.error || new Error("参考图素材保存失败。"));
      })
      .catch(reject);
  });
}

function readHistoryAssetsFromDb(metadata) {
  const ids = (metadata || []).map((item) => item?.id).filter(Boolean);
  if (!ids.length) return Promise.resolve([]);
  return new Promise((resolve, reject) => {
    openHistoryDb()
      .then((db) => {
        const transaction = db.transaction(historyAssetStore, "readonly");
        const store = transaction.objectStore(historyAssetStore);
        const results = new Map();
        let pending = ids.length;
        for (const id of ids) {
          const request = store.get(id);
          request.onsuccess = () => {
            if (request.result) results.set(id, request.result);
            pending -= 1;
            if (!pending) resolve(ids.map((itemId) => results.get(itemId)).filter(Boolean));
          };
          request.onerror = () => reject(request.error || new Error("参考图素材读取失败。"));
        }
      })
      .catch(reject);
  });
}

function deleteHistoryAssetsFromDb(ids) {
  const uniqueIds = Array.from(new Set((ids || []).filter(Boolean)));
  if (!uniqueIds.length) return Promise.resolve(true);
  return new Promise((resolve, reject) => {
    openHistoryDb()
      .then((db) => {
        const transaction = db.transaction(historyAssetStore, "readwrite");
        const store = transaction.objectStore(historyAssetStore);
        for (const id of uniqueIds) store.delete(id);
        transaction.oncomplete = () => resolve(true);
        transaction.onerror = () => reject(transaction.error || new Error("参考图素材清理失败。"));
      })
      .catch(reject);
  });
}

function clearHistoryDb() {
  return new Promise((resolve, reject) => {
    openHistoryDb()
      .then((db) => {
        const transaction = db.transaction([historyDbStore, historyAssetStore], "readwrite");
        transaction.objectStore(historyDbStore).clear();
        transaction.objectStore(historyAssetStore).clear();
        transaction.oncomplete = () => resolve(true);
        transaction.onerror = () => reject(transaction.error || new Error("历史清空失败。"));
      })
      .catch(reject);
  });
}

function deleteHistoryFromDb(id) {
  return new Promise((resolve, reject) => {
    openHistoryDb()
      .then((db) => {
        const transaction = db.transaction(historyDbStore, "readwrite");
        transaction.objectStore(historyDbStore).delete(id);
        transaction.oncomplete = () => resolve(true);
        transaction.onerror = () => reject(transaction.error || new Error("历史删除失败。"));
      })
      .catch(reject);
  });
}

async function initHistory() {
  const legacy = loadJson("image2.history", []);
  try {
    const saved = await readHistoryFromDb();
    const merged = normalizeHistory([...saved, ...legacy]);
    if (legacy.length) {
      await writeHistoryToDb(legacy);
      localStorage.removeItem("image2.history");
    }
    state.history = merged;
  } catch {
    state.history = normalizeHistory(legacy);
  }
  renderHistory();
}

function cleanApiKey(rawValue) {
  const original = String(rawValue || "").trim();
  if (!original) return { value: "", changed: false, error: "" };
  const compact = original
    .replace(/[\u200b-\u200d\ufeff]/gi, "")
    .normalize("NFKC")
    .trim();
  if (/^[\x21-\x7e]+$/.test(compact)) {
    return { value: compact, changed: compact !== original, error: "" };
  }
  const preferredKey = compact.match(/(?:^|[^A-Za-z0-9])(sk-[A-Za-z0-9._~+/=-]{6,})/i)?.[1] || "";
  const candidates = compact.match(/[A-Za-z0-9][A-Za-z0-9._~+/=-]{7,}/g) || [];
  const recognized = preferredKey || candidates.find((candidate) =>
    candidate.startsWith("sk-") ||
    (candidate.length >= 16 && /[A-Za-z]/.test(candidate) && /\d/.test(candidate))
  );
  if (recognized) {
    return { value: recognized, changed: true, error: "" };
  }
  return {
    value: "",
    changed: true,
    error: "API Key 中混入了中文或不可见文字，且没有识别出可用的英文数字密钥。请清空该栏，只粘贴服务商提供的 Key。"
  };
}

function loadSettings() {
  const local = loadJson("image2.settings", null);
  const session = loadJsonFrom(sessionStorage, "image2.settings", null);
  const fallback = {
    providerName: "OpenAI",
    apiBaseUrl: "https://api.openai.com/v1",
    apiKey: "",
    organization: "",
    project: "",
    remember: true
  };
  const settings = local || session || fallback;
  const cleaned = cleanApiKey(settings.apiKey);
  if (!settings.apiKey || (cleaned.value === settings.apiKey && !cleaned.error)) return settings;
  const next = {
    ...settings,
    apiKey: cleaned.value,
    apiKeyIssue: cleaned.error || ""
  };
  const storage = next.remember === false ? sessionStorage : localStorage;
  storage.setItem("image2.settings", JSON.stringify(next));
  return next;
}

function loadJsonFrom(storage, key, fallback) {
  try {
    return JSON.parse(storage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function saveSettings() {
  const keyResult = cleanApiKey(els.apiKey.value);
  if (keyResult.error) {
    flashStatus(keyResult.error, true);
    els.apiKey.focus();
    return;
  }
  els.apiKey.value = keyResult.value;
  const settings = {
    providerName: els.providerName.value.trim() || "自定义接口",
    apiBaseUrl: normalizeBaseUrl(els.apiBaseUrl.value.trim()),
    apiKey: keyResult.value,
    organization: els.organization.value.trim(),
    project: els.project.value.trim(),
    remember: els.rememberKey.checked,
    apiKeyIssue: ""
  };
  state.settings = settings;
  localStorage.removeItem("image2.settings");
  sessionStorage.removeItem("image2.settings");
  const storage = settings.remember ? localStorage : sessionStorage;
  storage.setItem("image2.settings", JSON.stringify(settings));
  updateConnection();
  if (keyResult.changed) flashStatus("已自动清理 API Key 中的多余字符。");
}

function getSettingsFormValues() {
  const keyResult = cleanApiKey(els.apiKey.value);
  return {
    providerName: els.providerName.value.trim() || "自定义接口",
    apiBaseUrl: normalizeBaseUrl(els.apiBaseUrl.value.trim()),
    apiKey: keyResult.value,
    apiKeyIssue: keyResult.error,
    organization: els.organization.value.trim(),
    project: els.project.value.trim()
  };
}

function apiConfigHeaders(settings) {
  const encode = (value) => encodeURIComponent(String(value || ""));
  return {
    "x-config-encoding": "uri",
    "x-api-key": encode(settings.apiKey),
    "x-api-base-url": encode(settings.apiBaseUrl || "https://api.openai.com/v1"),
    "x-openai-organization": encode(settings.organization),
    "x-openai-project": encode(settings.project)
  };
}

async function testConnection() {
  const settings = getSettingsFormValues();
  if (settings.apiKeyIssue) {
    flashStatus(settings.apiKeyIssue, true);
    els.apiKey.focus();
    return;
  }
  if (!settings.apiKey) {
    flashStatus("请先填写 API Key。", true);
    return;
  }
  els.testConnection.disabled = true;
  els.testConnection.textContent = "测试中...";
  try {
    const response = await fetch(apiUrl("/api/test"), {
      method: "POST",
      headers: apiConfigHeaders(settings)
    });
    const data = await readJsonResponse(response);
    if (!response.ok) throw new Error(data.error || data.details?.error?.message || "接口测试失败。");
    const models = data.models?.length ? ` 可见模型：${data.models.slice(0, 4).join("、")}` : "";
    flashStatus(`接口正常。${models}`);
  } catch (error) {
    flashStatus(`接口测试失败：${readableLocalFetchError(error)}`, true);
  } finally {
    els.testConnection.disabled = false;
    els.testConnection.textContent = "测试接口";
  }
}

function normalizeBaseUrl(value) {
  return (value || "https://api.openai.com/v1").replace(/\/+$/, "");
}

function apiUrl(path) {
  return window.location.protocol === "file:"
    ? `http://localhost:4173${path}`
    : path;
}

function updateConnection() {
  const key = state.settings.apiKey || "";
  if (!key) {
    els.connectionText.textContent = state.settings.apiKeyIssue
      ? "API Key 格式有误，请重新填写"
      : "未绑定 API Key";
    els.connectionText.classList.add("error-text");
    return;
  }
  const tail = key.slice(-4).padStart(4, "*");
  els.connectionText.textContent = `${state.settings.providerName || "接口"}：•••• ${tail}`;
  els.connectionText.classList.remove("error-text");
}

function setMode(mode) {
  state.mode = mode;
  const isEdit = mode === "edit";
  els.modeGenerate.classList.toggle("active", !isEdit);
  els.modeEdit.classList.toggle("active", isEdit);
  els.modeBadge.textContent = isEdit ? "图生图" : "文生图";
  $$(".edit-only").forEach((el) => el.classList.toggle("hidden", !isEdit));
  syncOutputOptions();
}

function setBusy(isBusy) {
  els.generate.disabled = isBusy;
  els.progress.classList.toggle("hidden", !isBusy);
  els.generate.innerHTML = isBusy
    ? "<span>生成中...</span>"
    : '<svg><use href="#icon-wand"></use></svg>开始生成';
}

function getTargetSize() {
  if (els.size.value !== "custom") return els.size.value;
  const width = clamp(Number(els.width.value), 256, 3840);
  const height = clamp(Number(els.height.value), 256, 3840);
  return `${Math.round(width)}x${Math.round(height)}`;
}

function getApiSize() {
  const size = getTargetSize();
  if (size === "auto") return size;
  const parsed = parseSize(size);
  if (!parsed) return size;
  return `${ceil16(parsed.width)}x${ceil16(parsed.height)}`;
}

function getSize() {
  return getTargetSize();
}

function inferFormat(src) {
  const match = String(src || "").match(/^data:image\/([^;,]+)/);
  if (match) {
    const format = match[1].toLowerCase();
    if (format === "jpeg") return "jpg";
    if (format === "svg+xml") return "svg";
    return format;
  }
  const ext = String(src || "").split("?")[0].match(/\.([a-z0-9]+)$/i)?.[1];
  return ext ? (ext.toLowerCase() === "jpeg" ? "jpg" : ext.toLowerCase()) : "png";
}

function imageMimeType(format) {
  const value = String(format || "png").toLowerCase();
  if (value === "jpg" || value === "jpeg") return "image/jpeg";
  if (value === "svg" || value === "svg+xml") return "image/svg+xml";
  return `image/${value}`;
}

function inspectBase64ImageValue(value, fallbackFormat = "png") {
  const clean = String(value || "").replace(/\s+/g, "");
  const requested = String(fallbackFormat || "png").toLowerCase() === "jpg"
    ? "jpeg"
    : String(fallbackFormat || "png").toLowerCase();
  let format = requested === "jpg" ? "jpeg" : requested;
  let animated = ["gif", "png", "jpeg", "webp"].includes(format) ? false : null;
  let frameCount = ["png", "jpeg"].includes(format) ? 1 : 0;

  try {
    const prefix = atob(clean.slice(0, 192));
    if (prefix.startsWith("GIF87a") || prefix.startsWith("GIF89a")) {
      format = "gif";
      animated = true;
      frameCount = 0;
      if (clean.length <= 32 * 1024 * 1024) {
        const raw = atob(clean);
        let separators = 0;
        for (let index = 0; index < raw.length; index += 1) {
          if (raw.charCodeAt(index) === 0x2c) separators += 1;
        }
        frameCount = separators;
        animated = separators > 1;
      }
    } else if (
      prefix.charCodeAt(0) === 0x89 &&
      prefix.slice(1, 4) === "PNG" &&
      prefix.charCodeAt(4) === 0x0d
    ) {
      format = "png";
      animated = false;
      frameCount = 1;
    } else if (prefix.charCodeAt(0) === 0xff && prefix.charCodeAt(1) === 0xd8) {
      format = "jpeg";
      animated = false;
      frameCount = 1;
    } else if (prefix.startsWith("RIFF") && prefix.slice(8, 12) === "WEBP") {
      format = "webp";
      animated = prefix.includes("ANIM");
      frameCount = 1;
    } else if (/^\s*(?:<\?xml[^>]*>\s*)?<svg[\s>]/i.test(prefix)) {
      format = "svg";
      animated = null;
      frameCount = 0;
    }
  } catch {
    // Keep the requested format when the provider returns malformed base64.
  }

  return {
    mime: imageMimeType(format),
    format,
    animated,
    frameCount
  };
}

function normalizeApiImageResponse(data, context = {}) {
  const requestedFormat = String(context.format || "png").toLowerCase();
  const requestedSize = context.size || "";
  const apiSize = data?.apiSize || context.apiSize || "";
  const items = Array.isArray(data?.data)
    ? data.data.map((item) => {
      if (item?.b64_json && !item.dataUrl && !item.url) {
        const inspected = inspectBase64ImageValue(item.b64_json, requestedFormat);
        return {
          ...item,
          dataUrl: `data:${inspected.mime};base64,${item.b64_json}`,
          format: item.format || inspected.format,
          requestedFormat: item.requestedFormat || requestedFormat,
          animated: typeof item.animated === "boolean" ? item.animated : inspected.animated,
          frameCount: Number(item.frameCount) || inspected.frameCount,
          apiSize: item.apiSize || apiSize,
          requestedSize: item.requestedSize || data.requestedSize || requestedSize,
          fallbackSize: item.fallbackSize || data.fallbackSize || ""
        };
      }

      const src = item?.dataUrl || item?.url || "";
      const hasExplicitFormat = /^data:image\//i.test(src) || /\.[a-z0-9]+(?:[?#]|$)/i.test(src);
      const format = item?.format || (hasExplicitFormat ? inferFormat(src) : requestedFormat);
      const fallbackAnimated = format === "gif" ? null : format === "svg" ? null : false;
      return {
        ...item,
        format,
        requestedFormat: item.requestedFormat || requestedFormat,
        animated: typeof item.animated === "boolean" ? item.animated : fallbackAnimated,
        frameCount: Number(item.frameCount) || (["png", "jpeg", "jpg", "webp"].includes(format) ? 1 : 0),
        apiSize: item.apiSize || apiSize,
        requestedSize: item.requestedSize || data.requestedSize || requestedSize,
        fallbackSize: item.fallbackSize || data.fallbackSize || ""
      };
    })
    : data?.data;

  return {
    ...data,
    data: items,
    requestedFormat: data?.requestedFormat || requestedFormat,
    requestedSize: data?.requestedSize || requestedSize,
    apiSize,
    fallbackSize: data?.fallbackSize || ""
  };
}

function getModel() {
  return els.model.value === "custom"
    ? els.customModel.value.trim()
    : els.model.value;
}

function supportsImage26Features(model = getModel()) {
  return image26FeatureModels.test(model) || els.model.value === "custom";
}

function supportsMarkup(model = getModel()) {
  return markupModels.test(model) || els.model.value === "custom";
}

function syncModelOptions() {
  const model = getModel();
  const supportsExtendedQuality = extendedQualityModels.test(model) || els.model.value === "custom";
  const supportsNewFeatures = supportsImage26Features(model);
  const supportsMarkupModel = supportsMarkup(model);
  Array.from(els.quality.options).forEach((option) => {
    if (option.value === "xhigh" || option.value === "max") {
      option.disabled = !supportsExtendedQuality;
    }
  });
  if (!supportsExtendedQuality && ["xhigh", "max"].includes(els.quality.value)) {
    els.quality.value = "auto";
  }
  els.complexity.disabled = !supportsNewFeatures;
  if (!supportsNewFeatures) els.complexity.value = "auto";
  $$(".image26-only").forEach((el) => el.classList.toggle("hidden", !supportsNewFeatures));
  $$(".markup-only").forEach((el) => el.classList.toggle("hidden", !supportsMarkupModel));
  if (!supportsMarkupModel && state.markup) {
    state.markup = null;
    els.markupImage.value = "";
    renderFilePreview(els.markupPreview, []);
  }
  syncOutputOptions();
}

function syncGifMotionPreset() {
  if (!els.gifMotion) return;
  const frameCount = Number(els.frameCount.value);
  const frameDuration = Number(els.frameDuration.value);
  const match = Object.entries(gifMotionPresets).find(([, preset]) => (
    preset.frameCount === frameCount && preset.frameDuration === frameDuration
  ));
  els.gifMotion.value = match?.[0] || "custom";
  updateGifTimingHint();
}

function applyGifMotionPreset(name) {
  const preset = gifMotionPresets[name];
  if (!preset) return;
  els.frameCount.value = String(preset.frameCount);
  els.frameDuration.value = String(preset.frameDuration);
  updateGifTimingHint();
  updateCostEstimate();
}

function updateGifTimingHint() {
  if (!els.gifTimingHint) return;
  const frames = Math.round(clamp(Number(els.frameCount.value), 2, 16));
  const frameDuration = Math.round(clamp(Number(els.frameDuration.value), 20, 655350) / 10) * 10;
  const fps = 1000 / frameDuration;
  const loopSeconds = (frames * frameDuration) / 1000;
  els.gifTimingHint.textContent = `${fps.toFixed(1)} FPS · ${loopSeconds.toFixed(2)} 秒循环`;
}

function syncOutputOptions() {
  const supportsNewFormats = supportsImage26Features();
  const gifOption = els.format.querySelector('option[value="gif"]');
  const svgOption = els.format.querySelector('option[value="svg"]');
  if (gifOption) gifOption.disabled = !supportsNewFormats;
  if (svgOption) svgOption.disabled = state.mode === "edit" || !supportsNewFormats;
  if ((els.format.value === "gif" || els.format.value === "svg") && !supportsNewFormats) {
    els.format.value = "png";
  }

  const isEdit = state.mode === "edit";

  if (svgOption) svgOption.disabled = isEdit || !supportsNewFormats;
  if (isEdit && els.format.value === "svg") {
    els.format.value = "png";
  }

  const format = els.format.value;
  const isGif = format === "gif";

  $$(".gif-only").forEach((el) => el.classList.toggle("hidden", !isGif));
  $$(".svg-only").forEach((el) => el.classList.toggle("hidden", format !== "svg"));

  els.quality.disabled = isGif;
  els.quality.title = isGif ? "GIF 请求会省略质量，避免服务商退回静态图" : "";
  if (isGif) els.quality.value = "auto";

  els.complexity.disabled = isGif || !supportsNewFormats;
  els.complexity.title = isGif ? "GIF 请求会省略复杂度，避免服务商退回静态图" : "";
  if (isGif || !supportsNewFormats) els.complexity.value = "auto";

  updateGifTimingHint();

  const usesCompression = ["jpeg", "jpg", "webp"].includes(format);
  els.compression.disabled = !usesCompression;

  if (format === "svg") {
    els.count.value = "1";
    els.count.disabled = true;
  } else {
    els.count.disabled = false;
  }
}

function syncTierToSize() {
  if (els.resolutionTier.value === "auto") {
    els.size.value = "auto";
    toggleCustomSize();
    updateCostEstimate();
    return;
  }
  const size = tierToSize[els.resolutionTier.value];
  if (!size) return;
  els.size.value = size;
  toggleCustomSize();
  updateCostEstimate();
}

function syncSizeGroup() {
  const allowed = sizeGroups[els.sizeGroup?.value] || sizeGroups.regular;
  Array.from(els.resolutionTier.options).forEach((option) => {
    option.hidden = !allowed.includes(option.value);
  });
  if (!allowed.includes(els.resolutionTier.value)) {
    els.resolutionTier.value = allowed.includes("auto") ? "auto" : allowed[0];
    syncTierToSize();
  }
}

function createCapabilityTestAssets() {
  const size = 1024;
  const source = document.createElement("canvas");
  source.width = size;
  source.height = size;
  const context = source.getContext("2d");
  context.fillStyle = "#11376f";
  context.fillRect(0, 0, size / 2, size);
  context.fillStyle = "#f4bd28";
  context.fillRect(size / 2, 0, size / 2, size);
  context.fillStyle = "#ffffff";
  context.fillRect(96, 96, 160, 160);
  context.fillRect(768, 96, 160, 160);
  context.fillStyle = "#e5484d";
  context.beginPath();
  context.arc(176, 848, 78, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#18a874";
  context.beginPath();
  context.arc(848, 848, 78, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#101828";
  context.fillRect(320, 320, 384, 384);
  context.fillStyle = "#ffffff";
  context.font = "700 54px Segoe UI, Arial";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText("EDIT", 512, 512);

  const mask = document.createElement("canvas");
  mask.width = size;
  mask.height = size;
  const maskContext = mask.getContext("2d");
  maskContext.fillStyle = "#000000";
  maskContext.fillRect(0, 0, size, size);
  maskContext.clearRect(320, 320, 384, 384);

  return {
    source: {
      name: "image2-capability-source.png",
      type: "image/png",
      dataUrl: source.toDataURL("image/png")
    },
    mask: {
      name: "image2-capability-mask.png",
      type: "image/png",
      dataUrl: mask.toDataURL("image/png")
    }
  };
}

function setCapabilityRow(name, status, text) {
  const row = $(`[data-capability="${name}"]`);
  const target = {
    reference: els.capabilityReference,
    mask: els.capabilityMask,
    preservation: els.capabilityPreservation
  }[name];
  if (!row || !target) return;
  row.dataset.status = status;
  target.textContent = text;
}

function resetCapabilityUi() {
  els.capabilitySummary.textContent = "检测中";
  els.capabilitySummary.dataset.status = "running";
  setCapabilityRow("reference", "running", "正在请求 /images/edits");
  setCapabilityRow("mask", "idle", "等待参考图检测");
  setCapabilityRow("preservation", "idle", "等待 Mask 结果");
  els.capabilityDetail.textContent = "正在使用 1K、数量 1 进行兼容性检测，请不要关闭页面。";
  els.capabilityPreview.classList.add("hidden");
}

function capabilityErrorReason(status, message) {
  const text = String(message || "").toLowerCase();
  if (status === 401 || status === 403 || /api key|unauthorized|forbidden|鉴权|权限/.test(text)) {
    return { state: "warning", label: "鉴权失败", detail: "Key 无效或没有图像编辑权限，暂时无法判断接口能力。" };
  }
  if (status === 402 || status === 429 || /quota|balance|余额|限额|rate limit/.test(text)) {
    return { state: "warning", label: "余额或限额", detail: "端点可能存在，但余额、配额或频率限制阻止了检测。" };
  }
  if (status === 404 || status === 405 || /not found|route|method not allowed|不存在/.test(text)) {
    return { state: "unsupported", label: "不支持", detail: "服务商没有提供兼容的 /images/edits 端点。" };
  }
  if (/image\[\]|unknown field.*image|unexpected.*image|multipart/.test(text)) {
    return { state: "unsupported", label: "字段不兼容", detail: "编辑端点存在，但服务商不接受 OpenAI 兼容的 image[] 上传格式。" };
  }
  if (/mask|alpha|transparent|dimension/.test(text)) {
    return { state: "warning", label: "Mask 被拒绝", detail: "端点存在，但 Mask 的透明通道、尺寸或字段格式与服务商要求不一致。" };
  }
  if (/model|unsupported|not support|不支持/.test(text)) {
    return { state: "warning", label: "模型不支持", detail: "编辑端点可能存在，但当前模型无法执行该测试。" };
  }
  return { state: "warning", label: "检测失败", detail: readableLocalFetchError(new Error(message || `HTTP ${status}`)) };
}

async function requestCapabilityTest(settings, payload, allowQualityFallback = true) {
  const response = await fetch(apiUrl("/api/images"), {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-image-route": "edits",
      ...apiConfigHeaders(settings)
    },
    body: JSON.stringify(payload)
  });
  const data = normalizeApiImageResponse(await readJsonResponse(response), {
    format: payload.output_format || "png",
    size: payload.size || "auto",
    apiSize: payload.size || "auto"
  });
  if (!response.ok) {
    const errorMessage = data.error || data.details?.error?.message || "上游没有返回明确错误。";
    if (allowQualityFallback && payload.quality === "low" && /quality|质量/i.test(errorMessage)) {
      return requestCapabilityTest(settings, { ...payload, quality: "auto" }, false);
    }
    return {
      ok: false,
      status: response.status,
      error: errorMessage
    };
  }
  const image = (data.data || []).find((item) => item.dataUrl || item.url);
  if (!image) return { ok: false, status: 502, error: "接口成功响应，但没有返回图片。" };
  return {
    ok: true,
    imageUrl: image.dataUrl || image.url,
    apiSize: data.apiSize || payload.size
  };
}

function loadCapabilityImage(source) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("检测结果图片无法用于像素分析。"));
    image.src = source;
  });
}

async function compareCapabilityImages(sourceUrl, resultUrl) {
  const [source, result] = await Promise.all([
    loadCapabilityImage(sourceUrl),
    loadCapabilityImage(resultUrl)
  ]);
  const size = 192;
  const canvas = document.createElement("canvas");
  canvas.width = size * 2;
  canvas.height = size;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.drawImage(source, 0, 0, size, size);
  context.drawImage(result, size, 0, size, size);
  const sourcePixels = context.getImageData(0, 0, size, size).data;
  const resultPixels = context.getImageData(size, 0, size, size).data;
  let protectedDiff = 0;
  let protectedCount = 0;
  let editDiff = 0;
  let editCount = 0;
  for (let y = 0; y < size; y += 3) {
    for (let x = 0; x < size; x += 3) {
      const index = (y * size + x) * 4;
      const difference = (
        Math.abs(sourcePixels[index] - resultPixels[index]) +
        Math.abs(sourcePixels[index + 1] - resultPixels[index + 1]) +
        Math.abs(sourcePixels[index + 2] - resultPixels[index + 2])
      ) / (255 * 3);
      const isEditRegion = x >= 60 && x <= 132 && y >= 60 && y <= 132;
      if (isEditRegion) {
        editDiff += difference;
        editCount += 1;
      } else {
        protectedDiff += difference;
        protectedCount += 1;
      }
    }
  }
  return {
    protectedDifference: protectedDiff / Math.max(1, protectedCount),
    editDifference: editDiff / Math.max(1, editCount)
  };
}

function saveCapabilityResult(result) {
  localStorage.setItem(capabilityStorageKey, JSON.stringify({
    apiBaseUrl: result.apiBaseUrl,
    model: result.model,
    testedAt: result.testedAt,
    reference: result.reference,
    mask: result.mask,
    preservation: result.preservation,
    detail: result.detail
  }));
}

function clearSavedCapabilityUi() {
  els.capabilitySummary.textContent = "未检测";
  els.capabilitySummary.dataset.status = "idle";
  setCapabilityRow("reference", "idle", "等待检测");
  setCapabilityRow("mask", "idle", "等待检测");
  setCapabilityRow("preservation", "idle", "等待检测");
  els.capabilityDetail.textContent = "检测只保存能力结论，不保存 Key 和测试图片。";
  els.capabilityPreview.classList.add("hidden");
}

function renderSavedCapabilityResult() {
  const saved = loadJson(capabilityStorageKey, null);
  const currentBaseUrl = normalizeBaseUrl(els.apiBaseUrl.value.trim());
  const currentModel = getModel();
  if (!saved || saved.apiBaseUrl !== currentBaseUrl || saved.model !== currentModel) {
    clearSavedCapabilityUi();
    return;
  }
  const statuses = [saved.reference, saved.mask, saved.preservation];
  const names = ["reference", "mask", "preservation"];
  names.forEach((name, index) => {
    const item = statuses[index];
    if (item) setCapabilityRow(name, item.state, item.label);
  });
  const date = new Date(saved.testedAt);
  if (saved.preservation?.state === "supported") {
    els.capabilitySummary.textContent = "支持局部修改";
    els.capabilitySummary.dataset.status = "supported";
  } else if (saved.preservation?.state === "warning") {
    els.capabilitySummary.textContent = "支持但有漂移";
    els.capabilitySummary.dataset.status = "warning";
  } else if (saved.preservation?.state === "unsupported") {
    els.capabilitySummary.textContent = "支持参考重绘，局部保护弱";
    els.capabilitySummary.dataset.status = "warning";
  } else if (saved.reference?.state === "supported") {
    els.capabilitySummary.textContent = "仅支持参考图";
    els.capabilitySummary.dataset.status = "warning";
  } else {
    els.capabilitySummary.textContent = "已有结果";
    els.capabilitySummary.dataset.status = saved.reference?.state || "warning";
  }
  els.capabilityDetail.textContent = `${saved.detail || "已读取上次检测结果。"} 检测时间：${date.toLocaleString("zh-CN")}。`;
}

async function testEditCapabilities() {
  const settings = getSettingsFormValues();
  if (settings.apiKeyIssue) {
    flashStatus(settings.apiKeyIssue, true);
    els.apiKey.focus();
    return;
  }
  if (!settings.apiKey) {
    flashStatus("请先填写 API Key。", true);
    return;
  }
  const model = getModel() || "gpt-image-2";
  const confirmed = window.confirm(
    `将使用 ${model} 发送最多两次 1K 图片请求，可能产生实际费用。是否继续？`
  );
  if (!confirmed) return;

  const assets = createCapabilityTestAssets();
  const basePayload = {
    model,
    n: 1,
    size: "1024x1024",
    quality: "low",
    output_format: "png",
    images: [assets.source]
  };
  els.testCapabilities.disabled = true;
  els.testCapabilities.textContent = "检测中...";
  resetCapabilityUi();
  els.capabilitySourcePreview.src = assets.source.dataUrl;

  const report = {
    apiBaseUrl: settings.apiBaseUrl,
    model,
    testedAt: new Date().toISOString(),
    reference: null,
    mask: null,
    preservation: null,
    detail: ""
  };

  try {
    const referenceResult = await requestCapabilityTest(settings, {
      ...basePayload,
      prompt: "Keep the same geometric poster composition and all corner markers. Change the center black square into a vivid purple square."
    });
    if (!referenceResult.ok) {
      const reason = capabilityErrorReason(referenceResult.status, referenceResult.error);
      report.reference = { state: reason.state, label: reason.label };
      report.mask = { state: "idle", label: "未执行" };
      report.preservation = { state: "idle", label: "未执行" };
      report.detail = reason.detail;
      setCapabilityRow("reference", reason.state, reason.label);
      setCapabilityRow("mask", "idle", "因第一步失败而跳过");
      setCapabilityRow("preservation", "idle", "未执行");
      els.capabilitySummary.textContent = reason.label;
      els.capabilitySummary.dataset.status = reason.state;
      els.capabilityDetail.textContent = reason.detail;
      saveCapabilityResult(report);
      return;
    }

    report.reference = { state: "supported", label: "支持" };
    setCapabilityRow("reference", "supported", `支持 · ${referenceResult.apiSize || "1K"}`);
    setCapabilityRow("mask", "running", "正在发送透明 Mask");

    const maskResult = await requestCapabilityTest(settings, {
      ...basePayload,
      prompt: "Change only the transparent masked center square into a vivid purple square. Preserve every unmasked pixel, including all corner markers and background colors.",
      mask: assets.mask
    });
    if (!maskResult.ok) {
      const reason = capabilityErrorReason(maskResult.status, maskResult.error);
      report.mask = { state: reason.state, label: reason.label };
      report.preservation = { state: "idle", label: "无法判断" };
      report.detail = reason.detail;
      setCapabilityRow("mask", reason.state, reason.label);
      setCapabilityRow("preservation", "idle", "无法判断");
      els.capabilitySummary.textContent = "仅支持参考图";
      els.capabilitySummary.dataset.status = "warning";
      els.capabilityDetail.textContent = `参考图生成正常；${reason.detail}`;
      saveCapabilityResult(report);
      return;
    }

    report.mask = { state: "supported", label: "请求成功" };
    setCapabilityRow("mask", "supported", "请求成功");
    els.capabilityResultPreview.src = maskResult.imageUrl;
    els.capabilityPreview.classList.remove("hidden");

    try {
      const comparison = await compareCapabilityImages(assets.source.dataUrl, maskResult.imageUrl);
      const protectedPercent = Math.round(comparison.protectedDifference * 100);
      const editedPercent = Math.round(comparison.editDifference * 100);
      if (comparison.protectedDifference <= 0.1 && comparison.editDifference > comparison.protectedDifference + 0.025) {
        report.preservation = { state: "supported", label: "保护良好" };
        report.detail = `Mask 生效，保护区平均变化约 ${protectedPercent}%，编辑区变化约 ${editedPercent}%。`;
        setCapabilityRow("preservation", "supported", `保护良好 · 变化 ${protectedPercent}%`);
        els.capabilitySummary.textContent = "支持局部修改";
        els.capabilitySummary.dataset.status = "supported";
      } else if (comparison.protectedDifference <= 0.2) {
        report.preservation = { state: "warning", label: "部分保护" };
        report.detail = `Mask 被接受，但保护区仍有约 ${protectedPercent}% 的变化，适合局部重绘但不能保证像素级不变。`;
        setCapabilityRow("preservation", "warning", `部分保护 · 变化 ${protectedPercent}%`);
        els.capabilitySummary.textContent = "支持但有漂移";
        els.capabilitySummary.dataset.status = "warning";
      } else {
        report.preservation = { state: "unsupported", label: "整图变化明显" };
        report.detail = `Mask 请求成功，但保护区平均变化约 ${protectedPercent}%，服务商可能忽略 Mask 或执行整图重绘。`;
        setCapabilityRow("preservation", "unsupported", `整图变化 · ${protectedPercent}%`);
        els.capabilitySummary.textContent = "疑似整图重绘";
        els.capabilitySummary.dataset.status = "unsupported";
      }
    } catch {
      report.preservation = { state: "warning", label: "请查看预览" };
      report.detail = "Mask 请求成功，但返回图片受跨域限制，无法自动比较像素；请查看下方原图与结果。";
      setCapabilityRow("preservation", "warning", "请人工查看预览");
      els.capabilitySummary.textContent = "Mask 请求成功";
      els.capabilitySummary.dataset.status = "warning";
    }
    els.capabilityDetail.textContent = report.detail;
    saveCapabilityResult(report);
  } catch (error) {
    report.detail = readableLocalFetchError(error);
    els.capabilitySummary.textContent = "检测中断";
    els.capabilitySummary.dataset.status = "warning";
    els.capabilityDetail.textContent = `检测中断：${report.detail}`;
  } finally {
    els.testCapabilities.disabled = false;
    els.testCapabilities.textContent = "重新检测编辑能力";
  }
}

function applyWorkflowPreset(name, silent = false) {
  const preset = workflowPresets[name] || workflowPresets.fast;
  state.workflow = name in workflowPresets ? name : "fast";
  $$(".workflow-chip").forEach((button) => {
    button.classList.toggle("active", button.dataset.workflow === state.workflow);
  });
  if (els.sizeGroup) els.sizeGroup.value = preset.sizeGroup;
  syncSizeGroup();
  els.resolutionTier.value = preset.tier;
  syncTierToSize();
  els.quality.value = preset.quality;
  els.promptOptimize.value = preset.optimize;
  els.count.value = preset.count;
  const engineMode = $("#engineMode");
  if (engineMode) engineMode.textContent = preset.label;
  updateCostEstimate();
  if (!silent) flashStatus(`已切换到${preset.label}：${preset.hint}`);
}

function getProviderBillingTier(size) {
  if (size === "auto") return "auto";
  const match = String(size).match(/^(\d+)x(\d+)$/);
  if (!match) return "auto";
  const longEdge = Math.max(Number(match[1]), Number(match[2]));
  if (longEdge <= 1024) return "1K";
  if (longEdge <= 2048) return "2K";
  return "4K";
}

function updateCostEstimate() {
  const size = getSize();
  const apiSize = getApiSize();
  const count = getCount();
  const label = size === "auto" ? "自动尺寸" : size;
  const apiHint = apiSize !== size
    ? `优先按 ${apiSize} 请求，生成后适配为 ${size}，失败时才自动降级。`
    : `接口尺寸 ${apiSize}，失败时才自动降级。`;
  els.costEstimate.textContent = `尺寸说明：${label} · ${count} 张。${apiHint}`;
  const engineTier = $("#engineTier");
  if (engineTier) engineTier.textContent = `${getProviderBillingTier(apiSize)} · ${label}`;
}

function formatDuration(ms) {
  const value = Math.max(0, Number(ms) || 0);
  if (value < 1000) return `${value}ms`;
  const seconds = value / 1000;
  if (seconds < 60) return `${seconds.toFixed(seconds < 10 ? 1 : 0)}s`;
  const minutes = Math.floor(seconds / 60);
  const rest = Math.round(seconds % 60);
  return `${minutes}m ${rest}s`;
}

function clamp(value, min, max) {
  if (Number.isNaN(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function parseSize(size) {
  const match = String(size || "").match(/^(\d+)x(\d+)$/);
  if (!match) return null;
  return { width: Number(match[1]), height: Number(match[2]) };
}

function ceil16(value) {
  return clamp(Math.ceil(value / 16) * 16, 256, 3840);
}

function getCount() {
  const value = Math.floor(Number(els.count.value));
  return Number.isFinite(value) && value > 0 ? value : 1;
}

function round16(value) {
  return Math.round(value / 16) * 16;
}

function enhancePromptText(base) {
  const text = String(base || "").trim();
  if (!text) return "";
  const workflow = workflowPresets[state.workflow] || workflowPresets.fast;
  const optimize = promptOptimizeText[els.promptOptimize.value] || promptOptimizeText.balanced;
  const size = getSize();
  const isCover = state.workflow === "cover" || /封面|海报|小红书|标题|cover|poster/i.test(text);
  const isProduct = state.workflow === "product" || /产品|商品|电商|主图|product/i.test(text);
  const composition = isCover
    ? "保留清晰标题留白区，主体突出，封面构图，视觉中心明确"
    : isProduct
      ? "主体居中，边缘清晰，背景干净，商业摄影构图"
      : "主体明确，前中后景有层次，构图稳定，画面完成度高";
  const detail = [
    text,
    composition,
    "真实光影，细节丰富，材质可信，色彩干净高级",
    optimize,
    `输出比例参考 ${size}`,
    workflow.hint
  ].filter(Boolean);
  return Array.from(new Set(detail)).join("，");
}

function buildPrompt() {
  const prompt = els.prompt.value.trim();
  const avoid = els.avoid.value.trim();
  const optimize = promptOptimizeText[els.promptOptimize.value] || "";
  const curryHint = /库里|柯瑞|curry|stephen\s*curry/i.test(prompt)
    ? "Stephen Curry, Golden State Warriors, NBA basketball superstar, #30 jersey, elite point guard, basketball court lighting, accurate facial likeness, authentic sports photography"
    : "";
  const parts = [prompt, curryHint, optimize].filter((item, index, arr) => item && arr.indexOf(item) === index);
  const positive = parts.join("，");
  return avoid ? `${positive}\n\nAvoid: ${avoid}` : positive;
}
function buildPayload() {
  const outputFormat = els.format.value;
  const model = getModel();
  const payload = {
    model,
    prompt: buildPrompt(),
    n: getCount(),
    size: getApiSize(),
    background: els.background.value,
    output_format: outputFormat,
    moderation: els.moderation.value
  };
  if (outputFormat !== "gif") {
    payload.quality = els.quality.value;
  }
  if (outputFormat !== "gif" && els.complexity.value !== "auto") {
    payload.complexity = els.complexity.value;
  }
  if (outputFormat === "gif") {
    payload.frame_count = Math.round(clamp(Number(els.frameCount.value), 2, 16));
    payload.frame_duration_ms = Math.round(clamp(Number(els.frameDuration.value), 20, 655350) / 10) * 10;
  }
  if (outputFormat === "svg") {
    const svg = {};
    const svgModel = els.svgModel.value.trim();
    if (svgModel) svg.model = svgModel;
    if (els.svgReasoning.value !== "auto") {
      svg.reasoning = { effort: els.svgReasoning.value };
    }
    if (Object.keys(svg).length) payload.svg = svg;
  }
  if (["jpeg", "jpg", "webp"].includes(outputFormat)) {
    payload.output_compression = Number(els.compression.value);
  }
  if (state.mode === "edit") {
    payload.images = state.references;
    if (state.mask) payload.mask = state.mask;
    if (state.markup) payload.markup = state.markup;
    if (
      els.inputFidelity.value !== "auto" &&
      !gptImage2Models.test(model) &&
      model !== "gpt-image-1-mini"
    ) {
      payload.input_fidelity = els.inputFidelity.value;
    }
  }
  return payload;
}

function captureHistoryInput() {
  return {
    inputReferences: state.references.map((file) => ({ ...file })),
    inputMask: state.mask ? { ...state.mask } : null,
    inputMarkup: state.markup ? { ...state.markup } : null,
    task: {
      mode: state.mode,
      parameters: {
        model: getModel(),
        modelOption: els.model.value,
        customModel: els.customModel.value.trim(),
        size: getSize(),
        apiSize: getApiSize(),
        resolutionTier: els.resolutionTier.value,
        sizeGroup: els.sizeGroup?.value || "regular",
        quality: els.quality.value,
        background: els.background.value,
        format: els.format.value,
        compression: Number(els.compression.value),
        complexity: els.complexity.value,
        frameCount: Number(els.frameCount.value),
        frameDuration: Number(els.frameDuration.value),
        svgModel: els.svgModel.value.trim(),
        svgReasoning: els.svgReasoning.value,
        moderation: els.moderation.value,
        inputFidelity: els.inputFidelity.value,
        promptOptimize: els.promptOptimize.value,
        workflow: state.workflow
      }
    }
  };
}

function validateImageOptions() {
  const format = els.format.value;
  if (state.markup && !supportsMarkup()) {
    return "Markup 只支持 GPT Image 2.5 系列，请移除 Markup 或切换模型。";
  }
  if ((format === "gif" || format === "svg" || els.complexity.value !== "auto") && !supportsImage26Features()) {
    return "复杂度、GIF 和 SVG 属于 GPT Image 2.6 能力，请切换模型或改用 PNG。";
  }
  if (state.mode === "edit" && format === "svg") {
    return "SVG 目前只支持文生图，请切换到文生图或改用 PNG、JPEG、WebP、GIF。";
  }
  if (state.mask && state.markup) {
    return "Mask 与 Markup 不能同时使用，请移除其中一个。";
  }
  if (format === "gif" && state.mask) {
    return "GIF 输出不支持 Mask，请移除 Mask 或改用其他格式。";
  }
  if (format === "svg" && getCount() !== 1) {
    return "SVG 输出每次只能生成 1 张。";
  }
  if (els.background.value === "transparent" && !["png", "webp"].includes(format)) {
    return "透明背景需要 png 或 webp。";
  }
  return "";
}

async function generateImages() {
  const key = state.settings.apiKey;
  if (!key) {
    els.settingsDialog.showModal();
    return;
  }
  if (!els.prompt.value.trim()) {
    flashStatus("请输入提示词。", true);
    els.prompt.focus();
    return;
  }
  if (state.mode === "edit" && state.references.length === 0) {
    flashStatus("请上传参考图。", true);
    return;
  }
  if (els.model.value === "custom" && !els.customModel.value.trim()) {
    flashStatus("请输入自定义模型 ID。", true);
    els.customModel.focus();
    return;
  }
  const optionError = validateImageOptions();
  if (optionError) {
    flashStatus(optionError, true);
    return;
  }

  const startedAt = performance.now();
  const requestedAt = new Date().toISOString();
  const historyInput = captureHistoryInput();
  setBusy(true);
  flashStatus(`正在请求 ${state.settings.providerName || "图像接口"}...`);
  try {
    const response = await fetch(apiUrl("/api/images"), {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-image-route": state.mode === "edit" ? "edits" : "generations",
        ...apiConfigHeaders({
          apiKey: key,
          apiBaseUrl: state.settings.apiBaseUrl || "https://api.openai.com/v1",
          organization: state.settings.organization || "",
          project: state.settings.project || ""
        })
      },
      body: JSON.stringify(buildPayload())
    });
    const data = await readJsonResponse(response);
    if (!response.ok) {
      throw new Error(data.error || data.details?.error?.message || "生成失败。");
    }
    const normalizedData = normalizeApiImageResponse(data, {
      format: els.format.value,
      size: getApiSize(),
      apiSize: getApiSize()
    });
    const images = (normalizedData.data || []).filter((item) => item.dataUrl || item.url);
    if (!images.length) throw new Error("接口没有返回图片。");
    const durationMs = Math.round(performance.now() - startedAt);
    const apiSize = normalizedData.apiSize || normalizedData.fallbackSize || getApiSize();
    const inputAssets = historyInput.inputReferences.map(historyAssetMeta);
    const maskAsset = historyInput.inputMask ? historyAssetMeta(historyInput.inputMask) : null;
    const markupAsset = historyInput.inputMarkup ? historyAssetMeta(historyInput.inputMarkup) : null;
    const processedImages = (await resizeImagesToTarget(images, apiSize)).map((image) => ({
      ...image,
      createdAt: requestedAt,
      durationMs,
      apiSize: image.apiSize || apiSize,
      requestedSize: image.requestedSize || normalizedData.requestedSize || getApiSize(),
      fallbackSize: image.fallbackSize || normalizedData.fallbackSize || "",
      inputAssets,
      maskAsset,
      markupAsset,
      task: historyInput.task
    }));
    renderResults(processedImages);
    const historySaved = await addHistory(processedImages, { createdAt: requestedAt, durationMs, ...historyInput });
    const historyNote = historySaved ? "" : " 图片已生成，但浏览器历史空间不足，未保存到历史。";
    const requestedGif = historyInput.task.parameters.format === "gif";
    const returnedStaticOnly = requestedGif && processedImages.every((image) => image.animated === false);
    if (returnedStaticOnly) {
      const actualFormats = Array.from(new Set(processedImages.map((image) => image.format).filter(Boolean))).join("、").toUpperCase();
      flashStatus(`GIF 请求已自动省略质量和复杂度，但服务商仍返回静态 ${actualFormats || "图片"}。已按真实格式显示；本次没有自动重试，避免重复扣费。请确认当前模型和 API 分组开放了 GIF。${historyNote}`, true);
    } else {
      flashStatus(`完成：${images.length} 张图片，用时 ${formatDuration(durationMs)}。${els.costEstimate.textContent.replace("尺寸说明：", "")}${historyNote}`, !historySaved);
    }
  } catch (error) {
    flashStatus(readableLocalFetchError(error), true);
  } finally {
    setBusy(false);
  }
}

async function readJsonResponse(response) {
  try {
    return await response.json();
  } catch {
    throw new Error("本地服务返回了非 JSON 响应。请确认打开的是 http://localhost:4173，或重新双击“启动生图网站.vbs”。");
  }
}

function readableLocalFetchError(error) {
  const message = error?.message || "";
  if (message && message !== "Failed to fetch" && message !== "fetch failed") return message;
  return "本地服务连接失败：请双击项目文件夹里的“启动生图网站.vbs”，然后使用 http://localhost:4173。不要只打开 index.html；如果已经启动，请刷新页面重试。";
}

function renderResults(images) {
  els.results.innerHTML = "";
  for (const image of images) {
    els.results.appendChild(createImageCard(image, "result"));
  }
}

async function resizeImagesToTarget(images, apiSize = getApiSize()) {
  if (["gif", "svg"].includes(els.format.value)) return images;
  const targetSize = getTargetSize();
  if (targetSize === "auto") return images;
  const target = parseSize(targetSize);
  if (!target) return images;
  return Promise.all(images.map((image) => resizeImageToTarget(image, target, apiSize)));
}

async function resizeImageToTarget(image, target, apiSize) {
  const src = image.dataUrl || image.url;
  if (!src) return image;
  try {
    const response = await fetch(src);
    const blob = await response.blob();
    const bitmap = await createImageBitmap(blob);
    const canvas = document.createElement("canvas");
    canvas.width = target.width;
    canvas.height = target.height;
    const context = canvas.getContext("2d");
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, target.width, target.height);
    if (typeof bitmap.close === "function") bitmap.close();
    const format = els.format.value || inferFormat(src);
    const mime = format === "jpg" || format === "jpeg" ? "image/jpeg" : `image/${format}`;
    const quality = clamp(Number(els.compression.value) / 100, 0, 1);
    const dataUrl = mime === "image/png" ? canvas.toDataURL(mime) : canvas.toDataURL(mime, quality);
    return {
      ...image,
      dataUrl,
      url: undefined,
      apiSize,
      size: `${target.width}x${target.height}`,
      format: inferFormat(dataUrl)
    };
  } catch {
    return image;
  }
}

async function addHistory(images, meta = {}) {
  const now = meta.createdAt || new Date().toISOString();
  const prompt = els.prompt.value.trim();
  const model = getModel();
  const size = getSize();
  const quality = els.quality.value;
  const requestedFormat = els.format.value || inferFormat(images[0]?.dataUrl || images[0]?.url);
  let inputAssets = images[0]?.inputAssets || [];
  let maskAsset = images[0]?.maskAsset || null;
  let markupAsset = images[0]?.markupAsset || null;
  try {
    inputAssets = await writeHistoryAssetsToDb(meta.inputReferences || []);
    maskAsset = meta.inputMask ? (await writeHistoryAssetsToDb([meta.inputMask]))[0] || null : null;
    markupAsset = meta.inputMarkup ? (await writeHistoryAssetsToDb([meta.inputMarkup]))[0] || null : null;
  } catch {
    inputAssets = [];
    maskAsset = null;
    markupAsset = null;
  }
  const entries = images.map((image) => ({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    dataUrl: image.dataUrl || image.url,
    prompt,
    model,
    size,
    requestedSize: image.requestedSize || getApiSize(),
    fallbackSize: image.fallbackSize || "",
    quality: image.quality || quality,
    format: image.format || inferFormat(image.dataUrl || image.url) || requestedFormat,
    requestedFormat: image.requestedFormat || requestedFormat,
    animated: typeof image.animated === "boolean" ? image.animated : null,
    frameCount: Number(image.frameCount) || 0,
    createdAt: now,
    durationMs: image.durationMs || meta.durationMs || 0,
    apiSize: image.apiSize || getApiSize(),
    inputAssets: image.inputAssets || inputAssets,
    maskAsset: image.maskAsset || maskAsset,
    markupAsset: image.markupAsset || markupAsset,
    task: image.task || meta.task || null,
    favorite: Boolean(image.favorite || meta.favorite)
  }));
  state.history = normalizeHistory([...entries, ...state.history]);
  const saved = await persistHistory(entries);
  renderHistory();
  return saved;
}

async function persistHistory(entries) {
  try {
    await writeHistoryToDb(entries);
    localStorage.removeItem("image2.history");
    return true;
  } catch {
    return false;
  }
}

function referenceMimeType(format) {
  if (format === "jpg" || format === "jpeg") return "image/jpeg";
  if (format === "webp") return "image/webp";
  if (format === "gif") return "image/gif";
  if (format === "svg" || format === "svg+xml") return "image/svg+xml";
  return "image/png";
}

async function rasterizeImageToPng(src) {
  const response = await fetch(src);
  if (!response.ok) throw new Error("无法读取这张图片，请先下载后再上传。");
  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  try {
    const image = await new Promise((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error("这张动态图或矢量图无法转换为参考图。"));
      element.src = objectUrl;
    });
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth || image.width;
    canvas.height = image.naturalHeight || image.height;
    const context = canvas.getContext("2d");
    context.drawImage(image, 0, 0);
    return canvas.toDataURL("image/png");
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

async function imageSourceToReference(src, format) {
  const normalizedFormat = String(format || "png").toLowerCase() === "jpeg"
    ? "jpg"
    : String(format || "png").toLowerCase() === "svg+xml"
      ? "svg"
      : String(format || "png").toLowerCase();
  if (!imageReferenceFormats.has(normalizedFormat)) {
    return {
      name: `continuation-${Date.now()}.png`,
      type: "image/png",
      dataUrl: await rasterizeImageToPng(src)
    };
  }
  const mime = referenceMimeType(normalizedFormat);
  if (/^data:image\//i.test(src)) {
    return { name: `continuation-${Date.now()}.${normalizedFormat}`, type: mime, dataUrl: src };
  }
  const response = await fetch(src);
  if (!response.ok) throw new Error("无法读取这张图片，请先下载后再上传。");
  const blob = await response.blob();
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("图片转换失败，请先下载后再上传。"));
    reader.readAsDataURL(blob);
  });
  return { name: `continuation-${Date.now()}.${normalizedFormat}`, type: blob.type || mime, dataUrl };
}

async function useImageForContinuation(src, format, mode, button) {
  const hint = continuationHints[mode];
  if (!src || !hint) return;
  button.disabled = true;
  try {
    const reference = await imageSourceToReference(src, format);
    if (mode === "reference") {
      const exists = state.references.some((item) => item.dataUrl === reference.dataUrl);
      if (!exists && state.references.length >= maxReferenceImages) {
        throw new Error(`最多保留 ${maxReferenceImages} 张参考图。`);
      }
      if (!exists) state.references = [...state.references, reference];
    } else {
      state.references = [reference];
    }
    state.mask = null;
    state.markup = null;
    els.maskImage.value = "";
    els.markupImage.value = "";
    renderFilePreview(els.maskPreview, []);
    renderFilePreview(els.markupPreview, []);
    renderFilePreview(els.refPreview, state.references);
    setMode("edit");
    els.inputFidelity.value = mode === "subject" ? "high" : mode === "style" ? "low" : "auto";
    const currentPrompt = els.prompt.value.trim();
    if (!currentPrompt.includes(hint)) {
      els.prompt.value = currentPrompt ? `${currentPrompt}\n${hint}` : hint;
    }
    els.prompt.focus();
    els.prompt.scrollIntoView({ behavior: "smooth", block: "center" });
    const labels = { reference: "普通参考", style: "只借鉴风格", subject: "保持主体" };
    flashStatus(`已加入${labels[mode]}参考图，直接修改提示词即可继续生成。`);
  } catch (error) {
    flashStatus(readableLocalFetchError(error), true);
  } finally {
    button.disabled = false;
  }
}

function selectHasOption(select, value) {
  return Boolean(select && Array.from(select.options).some((option) => option.value === value));
}

function hasHistorySource(item) {
  return Boolean((item?.inputAssets || []).length || item?.maskAsset || item?.markupAsset);
}

function applyHistoryParameters(parameters) {
  if (!parameters) return;
  if (parameters.sizeGroup && selectHasOption(els.sizeGroup, parameters.sizeGroup)) {
    els.sizeGroup.value = parameters.sizeGroup;
    syncSizeGroup();
  }
  if (parameters.resolutionTier && selectHasOption(els.resolutionTier, parameters.resolutionTier)) {
    els.resolutionTier.value = parameters.resolutionTier;
  }
  if (parameters.modelOption && selectHasOption(els.model, parameters.modelOption)) {
    els.model.value = parameters.modelOption;
    els.customModel.value = parameters.customModel || "";
  } else if (parameters.model) {
    if (selectHasOption(els.model, parameters.model)) {
      els.model.value = parameters.model;
    } else {
      els.model.value = "custom";
      els.customModel.value = parameters.model;
    }
  }
  const targetSize = parameters.size || parameters.apiSize;
  if (targetSize && selectHasOption(els.size, targetSize)) {
    els.size.value = targetSize;
  } else {
    const parsed = parseSize(targetSize);
    if (parsed) {
      els.size.value = "custom";
      els.width.value = parsed.width;
      els.height.value = parsed.height;
    }
  }
  const stringFields = [
    [els.quality, parameters.quality],
    [els.background, parameters.background],
    [els.format, parameters.format],
    [els.complexity, parameters.complexity],
    [els.svgReasoning, parameters.svgReasoning],
    [els.moderation, parameters.moderation],
    [els.inputFidelity, parameters.inputFidelity],
    [els.promptOptimize, parameters.promptOptimize]
  ];
  for (const [select, value] of stringFields) {
    if (value && selectHasOption(select, value)) select.value = value;
  }
  if (Number.isFinite(Number(parameters.compression))) {
    els.compression.value = String(clamp(Number(parameters.compression), 0, 100));
  }
  if (Number.isFinite(Number(parameters.frameCount))) {
    els.frameCount.value = String(clamp(Number(parameters.frameCount), 2, 16));
  }
  if (Number.isFinite(Number(parameters.frameDuration))) {
    els.frameDuration.value = String(clamp(Number(parameters.frameDuration), 20, 655350));
  }
  if (typeof parameters.svgModel === "string") {
    els.svgModel.value = parameters.svgModel;
  }
  syncGifMotionPreset();
  if (parameters.workflow && workflowPresets[parameters.workflow]) {
    state.workflow = parameters.workflow;
    $$(".workflow-chip").forEach((button) => {
      button.classList.toggle("active", button.dataset.workflow === state.workflow);
    });
  }
  toggleCustomSize();
  toggleCustomModel();
  updateCostEstimate();
}

function historyFallbackParameters(item) {
  return {
    model: item.model,
    size: item.size,
    apiSize: item.apiSize,
    quality: item.quality,
    format: item.format,
    complexity: item.task?.parameters?.complexity,
    frameCount: item.task?.parameters?.frameCount,
    frameDuration: item.task?.parameters?.frameDuration,
    svgModel: item.task?.parameters?.svgModel,
    svgReasoning: item.task?.parameters?.svgReasoning
  };
}

function requestHistorySourceBinding(item, message = "这条旧记录没有保存原型图。请选择当时使用的原图，选中后会自动绑定并恢复。") {
  if (!item?.id || !els.historySourceImages) return;
  pendingHistorySourceId = item.id;
  els.historySourceImages.value = "";
  els.historySourceImages.click();
  flashStatus(message);
}

async function handleHistorySourceSelection(fileList) {
  const itemId = pendingHistorySourceId;
  pendingHistorySourceId = "";
  if (!itemId) return;
  const item = state.history.find((entry) => entry.id === itemId);
  if (!item) {
    flashStatus("没有找到要绑定原型的历史记录。", true);
    return;
  }
  try {
    const files = await readFiles(fileList, maxReferenceImages);
    if (!files.length) throw new Error("没有读取到 PNG、JPG 或 WebP 图片。请重新选择。");
    const assets = await writeHistoryAssetsToDb(files);
    if (!assets.length) throw new Error("原型图片写入浏览器数据库失败。");
    const parameters = item.task?.parameters || historyFallbackParameters(item);
    const updated = {
      ...item,
      inputAssets: assets,
      maskAsset: item.maskAsset || null,
      markupAsset: item.markupAsset || null,
      task: {
        mode: "edit",
        parameters: { ...parameters, inputFidelity: parameters.inputFidelity || "high" }
      }
    };
    state.history = normalizeHistory(state.history.map((entry) => entry.id === item.id ? updated : entry));
    await persistHistory([updated]);
    renderHistory();
    await restoreHistoryInput(updated);
    flashStatus(`已补回 ${assets.length} 张原型图，并保存到这条历史记录。`);
  } catch (error) {
    flashStatus(readableLocalFetchError(error), true);
  } finally {
    els.historySourceImages.value = "";
  }
}

async function openHistoryRestore(item, button) {
  if (!hasHistorySource(item)) {
    requestHistorySourceBinding(item);
    return;
  }
  await restoreHistoryInput(item, button);
}

async function restoreHistoryInput(item, button) {
  const metadata = [
    ...(item.inputAssets || []),
    ...(item.maskAsset ? [item.maskAsset] : []),
    ...(item.markupAsset ? [item.markupAsset] : [])
  ];
  const hasSource = Boolean(metadata.length);
  if (button) button.disabled = true;
  try {
    applyHistoryParameters(item.task?.parameters || historyFallbackParameters(item));
    if (item.prompt) els.prompt.value = item.prompt;

    if (hasSource) {
      const assets = await readHistoryAssetsFromDb(metadata);
      const byId = new Map(assets.map((asset) => [asset.id, asset]));
      const restoredReferences = (item.inputAssets || []).map((meta) => byId.get(meta.id)).filter(Boolean);
      const restoredMask = item.maskAsset ? byId.get(item.maskAsset.id) || null : null;
      const restoredMarkup = item.markupAsset ? byId.get(item.markupAsset.id) || null : null;
      if (!restoredReferences.length && !restoredMask && !restoredMarkup) {
        throw new Error("原始输入素材已经不存在，可能已被浏览器清理。");
      }
      state.references = restoredReferences;
      state.mask = restoredMask;
      state.markup = restoredMarkup;
      renderFilePreview(els.refPreview, state.references);
      renderFilePreview(els.maskPreview, state.mask ? [state.mask] : []);
      renderFilePreview(els.markupPreview, state.markup ? [state.markup] : []);
      setMode("edit");
    } else {
      setMode(state.references.length || state.mask || state.markup ? "edit" : "generate");
    }

    els.prompt.focus();
    els.prompt.scrollIntoView({ behavior: "smooth", block: "center" });
    if (hasSource) {
      const maskNote = state.mask ? "，并恢复 Mask" : "";
      const markupNote = state.markup ? "，并恢复 Markup" : "";
      flashStatus(`已恢复本次生成的原型：${state.references.length} 张参考图${maskNote}${markupNote}。`);
    } else {
      flashStatus("已恢复提示词、模型和生成参数；这条旧记录当时没有保存原始参考图。");
    }
  } catch (error) {
    if (hasSource && /原始输入素材已经不存在/.test(error?.message || "")) {
      requestHistorySourceBinding(item, "数据库里只剩原型记录，但原图内容已经丢失。请重新选择当时的原图补回。");
      return;
    }
    flashStatus(readableLocalFetchError(error), true);
  } finally {
    if (button) button.disabled = false;
  }
}

function createImageCard(image, kind) {
  const template = $("#imageCardTemplate").content.cloneNode(true);
  const card = template.querySelector(".image-card");
  const img = template.querySelector("img");
  const text = template.querySelector("p");
  const download = template.querySelector(".download-image");
  const reuse = template.querySelector(".reuse-prompt");
  const copy = template.querySelector(".copy-image");
  const view = template.querySelector(".view-image");
  const continuationButtons = template.querySelectorAll(".continue-chip");
  const restoreButton = template.querySelector(".restore-input");

  const src = image.dataUrl || image.url;
  const prompt = image.prompt || els.prompt.value.trim();
  const meta = imageMetaLine(image);
  const format = image.format || inferFormat(src);
  img.src = src;
  text.textContent = kind === "result"
    ? (meta || prompt || "Image2 Studio")
    : `${prompt || "Image2 Studio"}${meta ? `\n${meta}` : ""}`;
  download.href = src;
  download.download = `image2-${kind}-${Date.now()}.${format}`;
  reuse.addEventListener("click", () => {
    els.prompt.value = prompt;
    flashStatus("提示词已复用");
  });
  copy.addEventListener("click", () => copyImage(src));
  view?.addEventListener("click", () => openImageViewer({ ...image, prompt, src }));
  restoreButton.classList.toggle("hidden", !hasHistorySource(image));
  continuationButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (button.dataset.continue === "restore") {
        restoreHistoryInput(image, button);
        return;
      }
      useImageForContinuation(src, format, button.dataset.continue, button);
    });
  });
  img.addEventListener("dblclick", () => openImageViewer({ ...image, prompt, src }));
  card.dataset.kind = kind;
  return card;
}

function createHistoryThumbLegacy(item) {
  const src = item.dataUrl || item.url;
  const button = document.createElement("button");
  button.className = "history-thumb";
  button.type = "button";
  button.title = item.prompt || "历史图片";

  const img = document.createElement("img");
  img.alt = "历史图片";
  img.src = src;
  img.loading = "lazy";
  img.addEventListener("error", () => {
    button.classList.add("is-broken");
  });

  const label = document.createElement("span");
  label.textContent = item.size || "image";

  button.append(img, label);
  button.addEventListener("click", () => {
    renderResults([item]);
    if (item.prompt) els.prompt.value = item.prompt;
    flashStatus("已从历史轨道打开图片");
  });
  button.addEventListener("dblclick", () => openImageViewer(item));
  return button;
}

function createHistoryThumb(item) {
  const src = item.dataUrl || item.url;
  const button = document.createElement("article");
  button.className = "history-thumb";
  button.tabIndex = 0;
  button.setAttribute("role", "button");
  button.title = item.prompt || "历史图片";

  const img = document.createElement("img");
  img.alt = "历史图片";
  img.src = src;
  img.loading = "lazy";
  img.addEventListener("error", () => {
    button.classList.add("is-broken");
  });

  const info = document.createElement("div");
  info.className = "history-thumb-info";

  const title = document.createElement("b");
  title.textContent = shortText(item.prompt || "历史图片", 34);

  const meta = document.createElement("span");
  meta.textContent = imageMetaLine(item);

  const favorite = document.createElement("button");
  favorite.className = `thumb-favorite history-favorite${item.favorite ? " active" : ""}`;
  favorite.type = "button";
  favorite.textContent = "★";
  favorite.title = item.favorite ? "取消收藏" : "收藏这张图";
  favorite.setAttribute("aria-label", favorite.title);

  const remove = document.createElement("button");
  remove.className = "thumb-delete history-delete";
  remove.type = "button";
  remove.textContent = "×";
  remove.title = "删除这条历史";
  remove.setAttribute("aria-label", "删除这条历史");

  const restore = document.createElement("button");
  const sourceAvailable = hasHistorySource(item);
  restore.className = `thumb-source history-restore${sourceAvailable ? " is-available" : " is-missing"}`;
  restore.type = "button";
  restore.textContent = sourceAvailable ? "恢复原型" : "补回原型";
  restore.title = sourceAvailable
    ? "恢复本次生成使用的原始输入图、Mask 和参数"
    : "这条旧记录未保存原始参考图。选择本地原图后会绑定并保存到这条历史。";
  restore.setAttribute("aria-label", restore.title);

  info.append(title, meta);
  button.append(img, info, favorite, remove, restore);
  if (sourceAvailable) {
    button.classList.add("has-source");
  }
  button.addEventListener("click", () => {
    renderResults([item]);
    if (item.prompt) els.prompt.value = item.prompt;
    flashStatus(hasHistorySource(item)
      ? "已打开历史结果，可点击结果卡片上的“恢复原型”。"
      : "已打开历史图片；这条旧记录没有保存原始输入图。");
  });
  button.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    renderResults([item]);
    if (item.prompt) els.prompt.value = item.prompt;
    flashStatus("已从历史轨道打开图片");
  });
  remove.addEventListener("click", async (event) => {
    event.stopPropagation();
    await deleteHistoryItem(item.id);
  });
  favorite.addEventListener("click", async (event) => {
    event.stopPropagation();
    await toggleHistoryFavorite(item.id);
  });
  restore.addEventListener("click", async (event) => {
    event.stopPropagation();
    await openHistoryRestore(item, restore);
  });
  button.addEventListener("dblclick", () => openImageViewer(item));
  return button;
}

function shortText(value, maxLength) {
  const text = String(value || "").trim();
  return text.length > maxLength ? `${text.slice(0, maxLength)}...` : text;
}

function formatHistoryTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hour = String(date.getHours()).padStart(2, "0");
  const minute = String(date.getMinutes()).padStart(2, "0");
  return `${month}-${day} ${hour}:${minute}`;
}

function imageMetaLine(image) {
  return [
    image.size,
    (image.inputAssets || []).length ? `原型 ${image.inputAssets.length} 张` : "",
    image.maskAsset ? "含 Mask" : "",
    image.markupAsset ? "含 Markup" : "",
    image.frameCount ? `${image.animated === false ? "单帧" : "动图"} ${image.frameCount} 帧` : "",
    image.apiSize && image.apiSize !== image.size ? `接口 ${image.apiSize}` : "",
    image.fallbackSize ? "已自动降档" : "",
    image.model,
    image.quality,
    image.durationMs ? `耗时 ${formatDuration(image.durationMs)}` : "",
    image.createdAt ? formatHistoryTime(image.createdAt) : ""
  ].filter(Boolean).join(" · ");
}

function getHistorySizeTier(item) {
  const size = parseSize(item.size || item.apiSize || "");
  if (!size) return "";
  return getProviderBillingTier(`${size.width}x${size.height}`).toLowerCase();
}

async function deleteHistoryItem(id) {
  const removed = state.history.find((item) => item.id === id);
  state.history = state.history.filter((item) => item.id !== id);
  try {
    await deleteHistoryFromDb(id);
  } catch {
    localStorage.setItem("image2.history", JSON.stringify(state.history));
  }
  const stillUsed = new Set(
    state.history.flatMap((item) => [
      ...(item.inputAssets || []).map((asset) => asset.id),
      item.maskAsset?.id,
      item.markupAsset?.id
    ].filter(Boolean))
  );
  const candidates = [
    ...(removed?.inputAssets || []).map((asset) => asset.id),
    removed?.maskAsset?.id,
    removed?.markupAsset?.id
  ].filter((assetId) => assetId && !stillUsed.has(assetId));
  if (candidates.length) {
    try {
      await deleteHistoryAssetsFromDb(candidates);
    } catch {
      // The history entry is already removed; orphaned assets can be cleaned later.
    }
  }
  renderHistory();
  flashStatus("已删除这条历史");
}

async function toggleHistoryFavorite(id) {
  const item = state.history.find((entry) => entry.id === id);
  if (!item) return;
  item.favorite = !item.favorite;
  try {
    await writeHistoryToDb([item]);
  } catch {
    localStorage.setItem("image2.history", JSON.stringify(state.history));
  }
  renderHistory();
  flashStatus(item.favorite ? "已收藏这张图" : "已取消收藏");
}

function getFilteredHistoryItems() {
  const query = (els.historySearch?.value || "").trim().toLowerCase();
  const filter = els.historyFilter?.value || "all";
  const today = new Date().toISOString().slice(0, 10);
  return state.history.filter((item) => {
    const tier = getHistorySizeTier(item);
    const haystack = [item.prompt, item.size, item.apiSize, item.model, item.quality, tier].filter(Boolean).join(" ").toLowerCase();
    const matchesQuery = !query || haystack.includes(query);
    const matchesFilter =
      filter === "all" ||
      (filter === "favorite" && item.favorite) ||
      (filter === "1k" && tier === "1k") ||
      (filter === "2k" && tier === "2k") ||
      (filter === "4k" && tier === "4k") ||
      (filter === "today" && String(item.createdAt || "").startsWith(today));
    return matchesQuery && matchesFilter;
  });
}

function exportFilteredHistory() {
  const items = getFilteredHistoryItems();
  if (!items.length) {
    flashStatus("当前筛选下没有可导出的历史。", true);
    return;
  }
  const payload = {
    exportedAt: new Date().toISOString(),
    total: items.length,
    items
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `image2-history-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
  flashStatus(`已导出 ${items.length} 条历史记录。`);
}

function openImageViewer(image) {
  const src = image.src || image.dataUrl || image.url;
  if (!src) {
    flashStatus("这条记录没有可查看的图片地址", true);
    return;
  }

  let dialog = $("#imageViewerDialog");
  if (!dialog) {
    dialog = document.createElement("dialog");
    dialog.id = "imageViewerDialog";
    dialog.className = "image-viewer";
    document.body.appendChild(dialog);
  }

  const prompt = image.prompt || "Image2 Studio";
  const meta = [image.model, image.size, image.quality, image.format].filter(Boolean).join(" · ");
  dialog.innerHTML = `
    <div class="viewer-shell">
      <div class="viewer-head">
        <div>
          <h2>查看大图</h2>
          <p>${escapeHtml(meta || prompt)}</p>
        </div>
        <div class="viewer-actions">
          <button class="ghost-button viewer-fit" type="button">适应窗口</button>
          <button class="ghost-button viewer-actual" type="button">原始尺寸</button>
          <a class="ghost-button viewer-download" download="image2-full.${image.format || inferFormat(src)}">下载</a>
          <button class="icon-button viewer-close" type="button" aria-label="关闭">×</button>
        </div>
      </div>
      <div class="viewer-canvas">
        <img alt="查看大图" />
      </div>
    </div>
  `;

  const canvas = dialog.querySelector(".viewer-canvas");
  const img = dialog.querySelector("img");
  const download = dialog.querySelector(".viewer-download");
  img.src = src;
  download.href = src;
  dialog.querySelector(".viewer-fit").addEventListener("click", () => canvas.classList.remove("actual-size"));
  dialog.querySelector(".viewer-actual").addEventListener("click", () => canvas.classList.add("actual-size"));
  dialog.querySelector(".viewer-close").addEventListener("click", () => dialog.close());
  if (!dialog.open) dialog.showModal();
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

async function copyImage(src) {
  try {
    if (!navigator.clipboard || !window.ClipboardItem) {
      await navigator.clipboard.writeText(src);
      flashStatus("已复制图片地址");
      return;
    }
    const blob = await (await fetch(src)).blob();
    await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]);
    flashStatus("图片已复制");
  } catch {
    await navigator.clipboard.writeText(src);
    flashStatus("已复制图片地址");
  }
}

function renderHistory() {
  els.history.innerHTML = "";
  const filtered = getFilteredHistoryItems();
  els.historyCount.textContent = renderHistoryCountText(state.history.length, filtered.length);
  for (const item of filtered) {
    els.history.appendChild(createHistoryThumb(item));
  }
}

function formatHistoryCount(total, shown) {
  return `${total} 条记录${shown !== total ? ` / 显示 ${shown}` : ""}`;
}

function renderHistoryCountText(total, shown) {
  return `${total} 条记录${shown !== total ? ` / 显示 ${shown}` : ""}`;
}

function diagnoseMessage(message) {
  const text = String(message || "");
  const lower = text.toLowerCase();
  if (/401|403|unauthorized|forbidden|api key|invalid key|鉴权|权限|认证/.test(lower)) {
    return "可能是 API Key、组织/项目或 Base URL 鉴权不匹配。建议重新打开接口配置，确认 Key 属于当前服务商，并先点“测试连接”。";
  }
  if (/quota|billing|balance|insufficient|余额|额度|账单/.test(lower)) {
    return "可能是余额、额度或账单限制。建议先去服务商后台检查余额与模型权限，再降低数量或切到省钱快出。";
  }
  if (/image generation is not enabled|generation.*not enabled|生图.*未启用|图像生成.*未启用/.test(lower)) {
    return "当前 API 分组没有开启图像生成能力。这不是模型、尺寸或网站参数问题；需要服务商在分组配置中启用 Images / 图像生成，或换一个已开通该权限的分组和 Key。";
  }
  if (/not supported by any configured account|model.*not supported|configured account/.test(lower)) {
    return "当前 API 服务商分组没有给这个模型开通权限。建议切换为 gpt-image-2，或者联系服务商确认该分组已启用 gpt-image-2.6、gpt-image-2.6-flare / gpt-image-2.6-sunburst。";
  }
  if (/complexity|frame_count|frame_duration|output_format|gif|svg/.test(lower)) {
    return "服务商可能尚未开通新的复杂度、GIF 或 SVG 参数。请确认接口已兼容 GPT Image 2.6；也可以先切回 PNG 并清空复杂度后重试。";
  }
  if (/size|dimension|resolution|unsupported|invalid|尺寸|分辨率/.test(lower)) {
    return "可能是当前服务商不支持这个尺寸。建议改用 1K 方图或自动尺寸，再逐步尝试更大的规格。";
  }
  if (/model|not found|does not exist|模型/.test(lower)) {
    return "可能是模型 ID 不存在或当前 Key 没有权限。建议切回 gpt-image-2，或确认自定义模型名称完全正确。";
  }
  if (/failed to fetch|fetch failed|network|timeout|proxy|连接|网络|超时/.test(lower)) {
    return "可能是本地服务、代理或网络连接问题。建议确认网站是从 http://localhost:4173 打开的，并检查代理/梯子是否影响接口域名。";
  }
  if (/json|html|非 json|unexpected token/.test(lower)) {
    return "接口返回的不是标准 JSON，常见原因是 Base URL 填到了网页地址、代理网关报错页，或服务商兼容格式不同。";
  }
  return "暂未匹配到明确类型。建议复制完整报错，先测试连接，再尝试 1K 方图、数量 1、quality auto 的最小请求。";
}

function updateDiagnosis(message, isError = false) {
  if (!els.diagnosisText) return;
  if (isError) {
    els.diagnosisText.textContent = `原因判断：${diagnoseMessage(message)} 原始信息：${message}`;
    return;
  }
  if (/完成|正常|已切换|已导出|已收藏|已取消|已重置|已清空/.test(String(message || ""))) {
    els.diagnosisText.textContent = "最近状态正常。生成失败时这里会自动显示原因判断、网络建议和可重试参数。";
  }
}

function flashStatus(message, isError = false) {
  els.statusText.textContent = message;
  els.statusText.classList.toggle("error-text", isError);
  updateDiagnosis(message, isError);
}

function renderFilePreview(container, files) {
  container.innerHTML = "";
  files.forEach((file, index) => {
    const wrap = document.createElement("div");
    wrap.className = "ref-thumb";
    const img = document.createElement("img");
    img.src = file.dataUrl;
    img.alt = file.name || "reference";
    const label = document.createElement("span");
    label.textContent = shortText(file.name || "reference", 18);
    wrap.append(img, label);
    if (container === els.refPreview) {
      const remove = document.createElement("button");
      remove.className = "thumb-delete";
      remove.type = "button";
      remove.textContent = "×";
      remove.title = "移除这张参考图";
      remove.setAttribute("aria-label", "移除这张参考图");
      remove.addEventListener("click", () => removeReferenceImage(index));
      wrap.appendChild(remove);
    }
    container.appendChild(wrap);
  });
}

function removeReferenceImage(index) {
  state.references.splice(index, 1);
  els.referenceImages.value = "";
  if (els.referenceFolder) els.referenceFolder.value = "";
  renderFilePreview(els.refPreview, state.references);
  flashStatus(`已移除 1 张参考图，当前 ${state.references.length} 张。`);
}

async function readFiles(fileList, limit = maxReferenceImages) {
  const files = Array.from(fileList || [])
    .filter((file) => /^image\/(png|jpe?g|webp)$/i.test(file.type))
    .slice(0, limit);
  return Promise.all(files.map(readFile));
}

function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ name: file.name, type: file.type, dataUrl: reader.result });
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function appendReferenceFiles(fileList, sourceLabel = "图片") {
  const remaining = Math.max(0, maxReferenceImages - state.references.length);
  if (!remaining) {
    flashStatus(`最多保留 ${maxReferenceImages} 张参考图，请先清空一部分。`, true);
    return;
  }
  const incoming = await readFiles(fileList, remaining);
  if (!incoming.length) {
    flashStatus("没有找到可用图片。", true);
    return;
  }
  const known = new Set(state.references.map((file) => `${file.name}-${file.dataUrl.length}`));
  const unique = incoming.filter((file) => {
    const key = `${file.name}-${file.dataUrl.length}`;
    if (known.has(key)) return false;
    known.add(key);
    return true;
  });
  state.references = [...state.references, ...unique].slice(0, maxReferenceImages);
  renderFilePreview(els.refPreview, state.references);
  setMode("edit");
  flashStatus(`已追加 ${unique.length} 张${sourceLabel}，当前 ${state.references.length} 张参考图。`);
}

function resetForm() {
  els.prompt.value = "";
  els.avoid.value = "";
  els.preset.value = "";
  els.model.value = "gpt-image-2";
  els.customModel.value = "";
  els.count.value = "1";
  els.size.value = "auto";
  els.resolutionTier.value = "auto";
  els.quality.value = "auto";
  els.promptOptimize.value = "balanced";
  els.background.value = "auto";
  els.format.value = "png";
  els.compression.value = "90";
  els.complexity.value = "auto";
  els.gifMotion.value = "smooth";
  els.frameCount.value = "16";
  els.frameDuration.value = "70";
  els.svgModel.value = "";
  els.svgReasoning.value = "auto";
  els.moderation.value = "auto";
  els.inputFidelity.value = "auto";
  state.references = [];
  state.mask = null;
  state.markup = null;
  els.referenceImages.value = "";
  if (els.referenceFolder) els.referenceFolder.value = "";
  els.maskImage.value = "";
  els.markupImage.value = "";
  renderFilePreview(els.refPreview, []);
  renderFilePreview(els.maskPreview, []);
  renderFilePreview(els.markupPreview, []);
  applyWorkflowPreset("fast", true);
  toggleCustomSize();
  toggleCustomModel();
  syncOutputOptions();
  updateGifTimingHint();
  updateCostEstimate();
  flashStatus("已重置");
}

function toggleCustomSize() {
  const show = els.size.value === "custom";
  $$(".custom-size").forEach((el) => el.classList.toggle("hidden", !show));
}

function toggleCustomModel() {
  const show = els.model.value === "custom";
  $$(".custom-model").forEach((el) => el.classList.toggle("hidden", !show));
  syncModelOptions();
  updateCostEstimate();
}

function bindEvents() {
  els.themeSelect?.addEventListener("change", () => {
    document.body.dataset.theme = els.themeSelect.value;
    localStorage.setItem("image2.theme", els.themeSelect.value);
  });
  els.quickSettings?.addEventListener("click", () => {
    hydrateSettingsForm();
    els.settingsDialog.showModal();
  });
  els.openSettings.addEventListener("click", () => {
    hydrateSettingsForm();
    els.settingsDialog.showModal();
  });
  els.openDocs.addEventListener("click", () => {
    window.open("https://platform.openai.com/docs/guides/image-generation?lang=curl", "_blank", "noopener");
  });
  els.saveKey.addEventListener("click", saveSettings);
  els.testConnection.addEventListener("click", testConnection);
  els.testCapabilities?.addEventListener("click", testEditCapabilities);
  els.forgetKey.addEventListener("click", () => {
    state.settings = { ...state.settings, apiKey: "" };
    hydrateSettingsForm();
    saveSettings();
    updateConnection();
  });
  els.modeGenerate.addEventListener("click", () => setMode("generate"));
  els.modeEdit.addEventListener("click", () => setMode("edit"));
  $$(".rail-button[data-mode-target]").forEach((button) => {
    button.addEventListener("click", () => setMode(button.dataset.modeTarget));
  });
  $$(".rail-button[data-scroll-target='history']").forEach((button) => {
    button.addEventListener("click", () => $(".inspector-history-card")?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
  });
  $$(".workflow-chip").forEach((button) => {
    button.addEventListener("click", () => applyWorkflowPreset(button.dataset.workflow));
  });
  els.size.addEventListener("change", () => {
    if (els.size.value !== tierToSize[els.resolutionTier.value]) {
      els.resolutionTier.value = "auto";
    }
    toggleCustomSize();
    updateCostEstimate();
  });
  els.sizeGroup?.addEventListener("change", syncSizeGroup);
  els.resolutionTier.addEventListener("change", syncTierToSize);
  els.count.addEventListener("input", updateCostEstimate);
  els.quality.addEventListener("change", updateCostEstimate);
  els.width.addEventListener("input", updateCostEstimate);
  els.height.addEventListener("input", updateCostEstimate);
  els.format.addEventListener("change", () => {
    syncOutputOptions();
    updateCostEstimate();
  });
  els.model.addEventListener("change", toggleCustomModel);
  els.customModel.addEventListener("input", updateCostEstimate);
  els.frameCount.addEventListener("input", () => {
    syncGifMotionPreset();
    updateCostEstimate();
  });
  els.frameDuration.addEventListener("input", () => {
    syncGifMotionPreset();
    updateCostEstimate();
  });
  els.gifMotion?.addEventListener("change", () => applyGifMotionPreset(els.gifMotion.value));
  els.historySearch?.addEventListener("input", renderHistory);
  els.historyFilter?.addEventListener("change", renderHistory);
  els.historySourceImages?.addEventListener("change", async (event) => {
    await handleHistorySourceSelection(event.target.files);
  });
  els.exportHistory?.addEventListener("click", exportFilteredHistory);
  els.generate.addEventListener("click", generateImages);
  els.resetForm.addEventListener("click", resetForm);
  els.clearResults.addEventListener("click", () => {
    els.results.innerHTML = "";
    flashStatus("作品已清空");
  });
  els.clearHistory.addEventListener("click", async () => {
    if (state.history.length && !window.confirm(`确定清空 ${state.history.length} 条历史记录吗？此操作无法撤销。`)) return;
    state.history = [];
    localStorage.removeItem("image2.history");
    try {
      await clearHistoryDb();
    } catch {
      // The in-memory list is already cleared; keep the UI responsive if storage is blocked.
    }
    renderHistory();
    flashStatus("历史已清空");
  });
  els.clearRefs.addEventListener("click", () => {
    state.references = [];
    els.referenceImages.value = "";
    if (els.referenceFolder) els.referenceFolder.value = "";
    renderFilePreview(els.refPreview, []);
  });
  els.clearMask.addEventListener("click", () => {
    state.mask = null;
    els.maskImage.value = "";
    renderFilePreview(els.maskPreview, []);
  });
  els.clearMarkup.addEventListener("click", () => {
    state.markup = null;
    els.markupImage.value = "";
    renderFilePreview(els.markupPreview, []);
  });
  $$(".template-chip").forEach((button) => {
    button.addEventListener("click", () => {
      const text = promptTemplates[button.dataset.template];
      if (!text) return;
      els.prompt.value = els.prompt.value.trim() ? `${els.prompt.value.trim()}，${text}` : text;
      flashStatus("提示词模板已加入");
    });
  });
  $("#economyMode")?.addEventListener("click", () => {
    $("#economyMode").classList.add("active");
    $("#qualityMode")?.classList.remove("active");
    applyWorkflowPreset("fast");
  });
  $("#qualityMode")?.addEventListener("click", () => {
    $("#qualityMode").classList.add("active");
    $("#economyMode")?.classList.remove("active");
    applyWorkflowPreset("standard", true);
    flashStatus("高清模式会按目标尺寸请求，生成后会完整等比例显示，不裁切上下边缘。");
  });
  els.referenceImages.addEventListener("change", async (event) => {
    await appendReferenceFiles(event.target.files, "图片");
    els.referenceImages.value = "";
  });
  els.referenceFolder?.addEventListener("change", async (event) => {
    await appendReferenceFiles(event.target.files, "文件夹图片");
    els.referenceFolder.value = "";
  });
  const dropRefs = $("#dropRefs");
  if (dropRefs) {
    ["dragenter", "dragover"].forEach((type) => {
      dropRefs.addEventListener(type, (event) => {
        event.preventDefault();
        dropRefs.classList.add("drag-over");
      });
    });
    ["dragleave", "drop"].forEach((type) => {
      dropRefs.addEventListener(type, (event) => {
        event.preventDefault();
        dropRefs.classList.remove("drag-over");
      });
    });
    dropRefs.addEventListener("drop", async (event) => {
      await appendReferenceFiles(event.dataTransfer?.files, "拖入图片");
    });
  }
  els.maskImage.addEventListener("change", async (event) => {
    const [mask] = await readFiles(event.target.files, 1);
    state.mask = mask || null;
    renderFilePreview(els.maskPreview, state.mask ? [state.mask] : []);
  });
  els.markupImage.addEventListener("change", async (event) => {
    const [markup] = await readFiles(event.target.files, 1);
    state.markup = markup || null;
    renderFilePreview(els.markupPreview, state.markup ? [state.markup] : []);
  });
  els.preset.addEventListener("change", () => {
    const value = presets[els.preset.value];
    if (!value) return;
    els.prompt.value = els.prompt.value.trim()
      ? `${els.prompt.value.trim()}，${value}`
      : value;
  });
  els.polishPrompt.addEventListener("click", () => {
    const base = els.prompt.value.trim();
    if (!base) return;
    if (base.includes("构图")) {
      flashStatus("提示词已足够完整");
      return;
    }
    els.prompt.value = enhancePromptText(base);
    flashStatus("提示词已按当前创作预设增强");
  });
}

function bindMotionEffects() {
  document.body.classList.add("no-mouse-mode");
}

function hydrateSettingsForm() {
  els.providerName.value = state.settings.providerName || "OpenAI";
  els.apiBaseUrl.value = state.settings.apiBaseUrl || "https://api.openai.com/v1";
  els.apiKey.value = state.settings.apiKey || "";
  els.organization.value = state.settings.organization || "";
  els.project.value = state.settings.project || "";
  els.rememberKey.checked = state.settings.remember !== false;
  renderSavedCapabilityResult();
}

bindEvents();
hydrateSettingsForm();
updateConnection();
initHistory();
const savedTheme = localStorage.getItem("image2.theme") || "curry";
document.body.dataset.theme = savedTheme;
if (els.themeSelect) els.themeSelect.value = savedTheme;
applyWorkflowPreset("fast", true);
toggleCustomSize();
syncModelOptions();
toggleCustomModel();
syncOutputOptions();
updateCostEstimate();
bindMotionEffects();
