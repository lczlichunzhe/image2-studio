# Image2 Studio

一个本地运行的 AI 生图工作台。支持自定义 `API Base URL` 和 `API Key`，可以调用 OpenAI Images API 兼容接口，用来文生图、图生图、管理历史记录和导出图片。

仓库地址：<https://github.com/lczlichunzhe/image2-studio>

## 适合谁用

- 自己电脑本地生图
- 发给朋友，让对方填写自己的 API Key 使用
- 使用 OpenAI 或兼容 OpenAI Images API 的第三方服务商

注意：这不是纯静态网页，不能只打开 `public/index.html` 完整使用。它需要本地 Node.js 服务转发 API 请求。

## 主要功能

- 文生图
- 图生图 / 多张参考图生成
- 参考图拖拽上传、点击上传、文件夹批量追加
- 参考图可单张移除，也可以一键清空
- 生成结果可直接作为参考图，支持普通参考、只借鉴风格、保持主体
- 图生图历史会保存本次输入素材，可在生成结果与原任务原型之间恢复切换
- Mask 局部编辑
- Markup 透明引导图局部编辑（仅 GPT Image 2.5 系列）
- 自定义 API Base URL
- 自定义 API Key
- OpenAI / 第三方兼容接口
- 模型选择：`gpt-image-2.6`、`gpt-image-2.6-flare`、`gpt-image-2.6-sunburst`、`gpt-image-2.5-flare`、`gpt-image-2.5-sunburst`、`gpt-image-2`、`gpt-image-1.5`、`gpt-image-1`、`gpt-image-1-mini`、自定义模型
- 固定尺寸选择：常规尺寸、小红书、电商、社媒、壁纸、收藏尺寸
- 1K / 2K / 4K 尺寸预设
- 省钱模式 / 高清模式
- 输出格式：`png`、`jpeg`、`webp`、动态 `gif`、矢量 `svg`
- GPT Image 2.6 图像复杂度、GIF 帧数与帧间隔、SVG 作者模型与推理强度
- 输出压缩、背景、审核强度、参考图保真度
- AI 提示词优化
- 提示词模板库
- 接口测试
- 失败诊断提示
- 本地历史记录
- 历史搜索、筛选、单条删除、一键清空
- 出图时间和生成耗时记录
- 查看大图、下载图片、复制图片、复用提示词
- Curry Splash / Aurora Cockpit / Clean Studio / Creator Pink 主题切换

> GPT Image 2.6 的官方显式模型名是 `gpt-image-2.6-flare` 和 `gpt-image-2.6-sunburst`。`gpt-image-2.6` 作为第三方兼容接口的通用别名保留，实际是否可用取决于服务商。

## Windows 快速启动

先安装 Node.js 20 或更高版本：<https://nodejs.org/>

然后双击项目文件夹里的：

```text
启动生图网站.vbs
```

或：

```text
启动生图网站.cmd
```

启动后打开：

```text
http://localhost:4173
```

如果页面没有变成最新版本，可以按：

```text
Ctrl + F5
```

强制刷新浏览器缓存。

## 命令行启动

```bash
npm start
```

默认地址：

```text
http://localhost:4173
```

健康检查：

```text
http://localhost:4173/api/health
```

正常会返回：

```json
{ "ok": true }
```

## API 配置

打开网站后，点击右上角钥匙按钮，填写：

```text
服务名称：OpenAI 或你的服务商名称
API Base URL：https://api.openai.com/v1
API Key：你的 API Key
Organization：可选
Project：可选
```

如果你用第三方兼容接口，把 `API Base URL` 改成服务商给你的地址，例如：

```text
https://example.com/v1
```

程序会请求：

```text
https://example.com/v1/images/generations
https://example.com/v1/images/edits
```

## 尺寸和展示

页面使用固定尺寸选择，适合直接按用途出图：

- 常规尺寸：1024x1024、1536x1024、1024x1536、2K、4K
- 小红书尺寸：头像、个人背景图、图文封面、视频封面
- 电商尺寸：主图、详情横图、海报
- 社媒尺寸：公众号头图、B 站封面、抖音封面
- 壁纸尺寸：手机壁纸、电脑壁纸

默认使用 `auto` 自适应尺寸，由接口根据提示词与模型选择合适画幅。想要固定规格时可以切到 1K / 2K / 4K、平台预设或自定义尺寸。

中间画布会完整等比例展示图片，大图会自动缩小到可视区域里，不会只露出一小块。生成后的后处理也会完整保留原图内容，必要时在目标尺寸内居中留白，不再裁掉上方或下方。

## GPT Image 2.6 新参数

接口支持时可以在页面直接使用：

- 图像复杂度：`low`、`medium`、`high`，选 `auto` 时不发送该字段
- GIF：默认流畅预设 16 帧 / 70 ms，另有高刷 16 帧 / 50 ms、自然和慢动作；不支持 Mask 和压缩参数
- SVG：仅支持文生图，每次 1 张；可以留空作者模型，由服务端选择
- Markup：图生图时可上传透明 PNG 引导局部修改，不能与 Mask 同时使用

GIF、SVG、复杂度和 Markup 需要当前 API 服务商实际开放对应参数与模型权限。GIF 模式不会发送质量、复杂度和压缩字段，因为部分兼容服务商会把这些字段视为不支持并静默退回静态图。若接口仍然返回静态图，页面会按真实格式显示并保留诊断信息，不会自动二次请求产生额外费用。

## 给别人用

把整个项目文件夹发给对方，或者让对方从 GitHub 下载 ZIP。

对方需要做：

1. 安装 Node.js 20 或更高版本
2. 解压项目
3. 双击 `启动生图网站.vbs`
4. 打开 `http://localhost:4173`
5. 填入自己的 `API Base URL` 和 `API Key`

不要只发 `public/index.html`，那样页面能打开，但生图接口不能正常工作。

## 历史记录

生成成功后，图片会保存到当前浏览器的本地历史里。

历史区支持：

- 右侧滚动列表
- 搜索提示词 / 尺寸 / 模型
- 按 1K / 2K / 4K / 今天筛选
- 单击历史卡片打开到主画布
- 双击历史卡片查看大图
- 单条删除
- 一键清空
- 复用提示词
- 查看生成时间、耗时、目标尺寸和实际接口尺寸

历史记录保存在浏览器本地，不会上传到 GitHub。

如果换浏览器、清理浏览器数据、或使用无痕模式，历史可能会消失。

## 常见问题

### 页面打开了，但不能生图

确认你打开的是：

```text
http://localhost:4173
```

不要只打开：

```text
public/index.html
```

### 提示未绑定 API Key

点击右上角钥匙按钮，填写 `API Base URL` 和 `API Key`，然后保存。

### 接口测试失败

检查：

- API Base URL 是否正确
- API Key 是否正确
- Key 是否有图像接口权限
- 当前网络是否能访问服务商
- 服务商是否兼容 OpenAI Images API

### 生成失败，但接口测试正常

可能是：

- 模型名不支持
- 当前尺寸不支持
- 质量参数不支持
- 当前服务商不支持图生图或 Mask
- 账户额度不足

可以先尝试：

```text
模型：gpt-image-2.6-flare
尺寸：auto
质量：auto
格式：png
背景：auto
```

### GIF 不流畅或只有静态

- GIF 最多只有 16 帧，流畅度主要由帧数和帧间隔决定
- 默认使用 16 帧 / 70 ms，约 14.3 FPS；需要更快可选择“高刷 16 帧 / 50 ms”（20 FPS），需要更慢可使用“自然”或“慢动作”
- 帧率由 `1000 / 帧间隔` 决定，循环时长约为 `帧数 × 帧间隔`；GIF 还受 256 色和上游动作连贯性限制，单纯提高帧数不一定更顺
- GIF 模式会同时省略质量、复杂度和压缩字段，防止部分服务商退回静态图
- 网站会检查返回文件的真实格式；如果服务商仍然返回静态 PNG/WebP，会明确提示，且不会自动重试产生额外费用
- 持续返回静态图时，需要确认 API 分组已开放当前模型的 GIF 预览能力

### 历史看不到

先按 `Ctrl + F5` 强制刷新。

如果仍然没有：

- 确认当前浏览器没有禁用 IndexedDB
- 确认不是无痕模式
- 旧版本生成的临时远程图片链接可能已经过期

新版本历史会显示为卡片，即使图片预览失效，也会显示提示词和尺寸信息。

## 部署说明

不建议直接用 GitHub Pages 部署完整版本。

原因：GitHub Pages 只能托管静态文件，不能运行 `server.js`，所以 `/api/images` 和 `/api/test` 无法工作。

推荐部署到支持 Node.js 的平台：

- Render
- Railway
- Fly.io
- Vercel
- 自己的 VPS

### Cloudflare Pages 免费在线版（推荐，无需银行卡）

项目已经包含 `functions/` 代理函数和 `wrangler.toml`，可以直接部署到 Cloudflare Pages Free：

1. 打开 Cloudflare Dashboard，进入 `Workers & Pages`
2. 点击创建，选择 `Pages`，然后连接 GitHub
3. 选择仓库 `lczlichunzhe/image2-studio`
4. Framework preset 选择 `None`
5. Build command 留空
6. Build output directory 填写 `public`
7. 保存并部署

Cloudflare 会自动识别根目录的 `functions/`。部署后会生成 `https://image2-studio.pages.dev` 地址，可以给朋友直接使用。

Cloudflare Workers Free 通常不需要绑定银行卡，每天有 100,000 次 Functions 请求额度，静态页面请求不计入额度。免费 Workers 单次 CPU 时间较短，因此本项目让 Cloudflare 只做流式代理，图片格式检查和帧数识别放在浏览器完成，避免大图和 GIF 请求被限制。

### Render 免费在线版（部分账号会要求绑卡）

仓库已经包含 `render.yaml`，可以一键创建免费 Web Service：

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https%3A%2F%2Fgithub.com%2Flczlichunzhe%2Fimage2-studio)

部署步骤：

1. 点击上面的 Deploy to Render
2. 登录 GitHub，并允许 Render 读取 `image2-studio` 仓库
3. 保持 Blueprint 中的 `Free` 方案，点击 Apply
4. 等待构建完成，Render 会生成 `https://*.onrender.com` 地址
5. 把生成后的网址发给朋友即可

Render 的某些新账号即使选择 Free 也会被要求添加银行卡验证，页面会显示 `Add Card`。不想绑卡时请使用上面的 Cloudflare Pages 方案。不要把 API Key 写进托管的环境变量，使用者在页面右上角填写自己的 Base URL 和 Key 即可。

启动命令：

```bash
npm start
```

环境变量示例：

```text
HOST=0.0.0.0
PORT=4173
```

## 项目结构

```text
image2-studio/
├── public/
│   ├── index.html
│   ├── app.js
│   └── styles.css
├── functions/
│   └── api/
│       └── [[path]].js
├── server.js
├── package.json
├── wrangler.toml
├── render.yaml
├── README.md
├── start-image2.vbs
├── 启动生图网站.vbs
└── 启动生图网站.cmd
```

## 安全说明

- API Key 保存在当前浏览器本地
- API Key 不会写入仓库文件
- 本地启动时只监听本机地址；Cloudflare 只代理请求，不会保存 API Key
- 如果部署到公网，不要把自己的 API Key 写死在代码里
- 建议每个使用者填写自己的 Key

## License

Private / Personal use by default.
