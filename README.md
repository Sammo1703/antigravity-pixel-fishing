# Antigravity Pixel Fishing · 像素垂钓

<p align="center">
  <strong>A cozy 2D pixel fishing mini-game plugin built right into Antigravity (AGY) — 100% offline.</strong><br/>
  <strong>内置在 Antigravity (AGY) 中的治愈系 2D 像素钓鱼插件，100% 离线运行。</strong>
</p>

<p align="center">
  <a href="#中文说明">中文说明</a> · <a href="#english">English</a>
</p>

<p align="center">
  <img src="assets/preview-pond.png" alt="Tiny Swords Pixel Pond Fishing" width="48%" />
  <img src="assets/preview-dex.png" alt="160-Species Pixel Encyclopedia" width="48%" />
</p>

---

## 中文说明

在写代码、等待回复的间隙，随时在 Antigravity 对话框下方养一池像素小鱼。本插件通过 Antigravity Sidecar + 页内 Shadow DOM 浮窗运行，零外部网络请求。

### 主要特性

- **极简底栏开关 & 页内浮窗**
  - 在输入框底栏右侧挂载一枚透明背景的**蓝色像素小鱼**图标（自动挂机后台有新收获时显示轻量计数角标）。
  - 点击展开**锁定 `3:2` 比例**的页内浮窗，支持顶部拖动、四边与四角共 8 方向等比缩放并自动记忆位置与尺寸；点击窗口外任意区域自动收起最小化。
- **Tiny Swords 像素池塘场景**
  - 基于 Pixel Frog 官方 `Tiny Swords (Free Pack)` 素材搭建：平地松林、蓝顶小屋、吃草小羊、紧贴池塘左岸的带坡道高台、树桩上的蓝衣小渔夫、水波浪花、水石、小黄鸭与水下鱼影。
- **双模式垂钓**
  - **自动挂机模式**：90–180 秒随机一竿，由 Sidecar 后端持续运行；收起窗口后继续挂机，彻底退出 Antigravity 自动停止（无离线结算）。
  - **手动垂钓模式**：点击画面或按 `Space` 抛竿，3–8 秒快速咬钩 + 时机判定条小游戏（支持连击与 `PERFECT` 判定），大幅提高稀有度、闪光变体与银/金冠大体型概率。
- **挂机收获小鱼篓**
  - 自动挂机钓到鱼后，图鉴按钮右侧会出现带计数角标的黄色小鱼篓按钮；点击一次即可查看本次挂机收获列表并自动清空，下次挂机重新记录，不混入旧消息。
- **160 种像素水生与海洋图鉴（110 套手绘独立像素轮廓）**
  - 收录 **160 种**手绘 `16×10` 像素生物（普通 36 / 优良 37 / 稀有 37 / 史诗 34 / 传说 16），涵盖经典淡水/海洋鱼类，以及海葵、招潮蟹、弹涂鱼、镰鱼、刺河豚、长角牛角鱼、躄鱼、圣诞树管虫、鬼头刀、锯鳐、长尾鲨、高脚蜘蛛蟹、海鹦、褐鹈鹕、哥布林鲨、管眼鱼、水滴鱼、吸血鬼乌贼、雪人蟹、僧帽水母、彩虹栉水母、抹香鲸、蓝鲸、巨齿鲨、北海小克拉肯、深渊海蛇、潮汐珠龙、玻璃章鱼、六角恐龙、小水獭、斑海豹、帝企鹅幼崽、宽吻海豚、小白鲸、独角鲸、座头鲸、蓝龙海神等。
  - 每种均配有**专属闪光异色配色**（稀有度分页展示原色并带金色 `✦` 星标，闪光分页展示异色，详情栏支持直接点击 `切换闪光` 或鱼图对比切换）、**银冠 / 金冠**超大体型徽章（体型区间前 17% / 前 6%），以及新解锁生物的右上角红色 **`NEW`** 角标（点击后自动消失）。
  - 图鉴整页随 `3:2` 窗口严格等比缩放（固定每行 4 列不重排），支持按稀有度 / 闪光 / 彩蛋筛选并实时显示各分类解锁进度（如 `传说 5/16`、`彩蛋 6/6`），点击空白处或 `Esc` 收起详情抽屉。
- **彩蛋鱼竿 & 属性加成（图鉴「彩蛋」分类）**
  - 钓鱼过程中（自动挂机与手动垂钓均有几率）可意外钓起 **5 款彩蛋鱼竿**（连同初始**原木老竿**共 6 款）：**微风竹竿**（挂机/咬钩提速）、**深海碳素竿**（大体型银/金冠加成）、**星辉水晶竿**（闪光异色爆率 ×1.6）、**秘境黄金竿**（稀有/史诗/传说权重加成）、**星海大师竿**（全属性小幅加成）。
  - 在图鉴顶部 **`彩蛋`** 分类中可随时查看并一键切换装备，池塘里小渔夫手上的像素鱼竿握把、绕线轮、渐变竿身、导环、鱼线与专属造型浮漂都会实时同步变化。
- **内置 8-bit 音效 & 侧边栏面板**
  - Web Audio 实时合成 8-bit 音效（默认静音，可在图鉴右上角一键切换），同时提供 Antigravity 官方 Aux Pane 侧边栏兜底面板。

### 安装方式

将本仓库克隆到 Antigravity 的全局插件目录 `pixel-fishing` 中，然后重启或刷新 Antigravity 即可自动加载：

**Windows (PowerShell)**

```powershell
git clone https://github.com/Sammo1703/antigravity-pixel-fishing.git "$env:USERPROFILE\.gemini\config\plugins\pixel-fishing"
```

**macOS / Linux**

```bash
git clone https://github.com/Sammo1703/antigravity-pixel-fishing.git ~/.gemini/config/plugins/pixel-fishing
```

> 存档文件自动保存在本机用户数据目录（`state.json`），更新插件不会丢失已解锁的图鉴与纪录。

---

## English

A cozy, completely offline 2D pixel fishing mini-game plugin that lives directly inside **Antigravity (AGY)**. Cast a line or let auto-fishing idle gently in the background while you code and chat.

### Features

- **Minimal Footer Toggle & In-App Floating Window**
  - Mounts a transparent **blue pixel fish** toggle icon on the right side of Antigravity's composer footer (with a compact badge when auto-fishing catches new fish while minimized).
  - Opens a borderless floating window locked to a **`3:2` aspect ratio** with top drag-to-move, 8-direction proportional resizing, persistent window position/size, and click-outside-to-minimize.
- **Tiny Swords Top-Down Pond Scene**
  - Crafted with official Pixel Frog `Tiny Swords (Free Pack)` sprites: pine & birch meadow, blue-roofed cottage, grazing sheep, a raised walkable-ramp fishing terrace flush against the pond, animated water foam, bobbing water rock, rubber duck, swimming fish shadows, and water splash FX.
- **Auto-Idle & Manual Fishing Modes**
  - **Auto-Idle Mode**: Relaxed 90–180s interval running in the Node.js Sidecar even while minimized (automatically pauses when Antigravity exits; no offline settlement).
  - **Manual Mode**: Click the pond or press `Space` to cast, quick 3–8s bite wait, and a combo timing-bar minigame (`GOOD` / `PERFECT`) that boosts rarity, shiny odds, and silver/gold size crowns.
- **Auto-Idle Catch Basket**
  - Whenever auto-fishing reels in catches, a small yellow basket button with a count badge appears next to the Encyclopedia icon. Click once to view everything caught during that idle session and automatically clear it so the next session starts fresh.
- **160-Species Pixel Encyclopedia (110 Handcrafted Unique Silhouettes)**
  - **160 handcrafted `16×10` pixel species** across 5 rarities (36 Common, 37 Uncommon, 37 Rare, 34 Epic, 16 Legendary), featuring freshwater/ocean fish plus beloved marine & deep-sea creatures including Sea Anemone, Fiddler Crab, Mudskipper, Moorish Idol, Porcupinefish, Longhorn Cowfish, Frogfish, Christmas Tree Worm, Mahi-Mahi, Sawfish, Thresher Shark, Japanese Spider Crab, Puffin, Pelican, Goblin Shark, Barreleye, Blobfish, Vampire Squid, Yeti Crab, Portuguese Man o' War, Rainbow Comb Jelly, Sperm Whale, Blue Whale, Megalodon, Nordic Kraken, Abyssal Leviathan, Tidal Pearl Dragon, Glass Octopus, Axolotl, Sea Otter, Spotted Seal, Penguin Chick, Bottlenose Dolphin, Narwhal, Humpback Whale, and Blue Glaucus.
  - Every species has a **bespoke shiny color variant** (normal colors with a golden `✦` badge in rarity tabs, shiny colors in the Shiny tab, plus a clickable shiny toggle pill & sprite in the detail drawer), **Silver / Gold Size Crowns** (top 17% / top 6% of its cm range), and a red **`NEW`** badge on newly unlocked entries that clears once clicked.
  - Scales proportionally as a fixed 4-column layout with the `3:2` window, showing unified per-category completion stats (e.g. `传说 5/16`, `彩蛋 6/6`); click any blank area or press `Esc` to collapse the detail drawer.
- **Easter-Egg Fishing Rods & Perks (Encyclopedia "彩蛋" Tab)**
  - Fishing (both auto-idle and manual) has a random chance to reel in **5 collectible Easter-Egg rods** (6 total with the starter **Old Wooden Rod**): **Breeze Bamboo Rod** (faster idle/bite), **Deep Carbon Rod** (boosted silver/gold crowns & size), **Starlight Crystal Rod** (1.6× shiny odds), **Sanctuary Golden Rod** (higher rare/epic/legendary odds), and **Astral Master Rod** (all-around perks).
  - Switch equipped rods anytime inside the Encyclopedia's **`彩蛋`** tab — the `2px` pixel-art rod grip, reel, multi-tone shaft, guide rings, fishing line, and custom-shaped bobber update live on the pond.
- **Procedural 8-bit SFX & Aux Pane Support**
  - Built-in Web Audio 8-bit sound effects (muted by default, toggleable in the Encyclopedia) plus Antigravity's native Aux Pane fallback panel sharing the same persistent save state.

### Installation

Clone this repository into your Antigravity global plugins directory as `pixel-fishing`, then restart or reload Antigravity:

**Windows (PowerShell)**

```powershell
git clone https://github.com/Sammo1703/antigravity-pixel-fishing.git "$env:USERPROFILE\.gemini\config\plugins\pixel-fishing"
```

**macOS / Linux**

```bash
git clone https://github.com/Sammo1703/antigravity-pixel-fishing.git ~/.gemini/config/plugins/pixel-fishing
```

> Save data (`state.json`) is stored separately in your local user data directory, so updating the plugin preserves all your catches and encyclopedia progress.

---

## Credits & License

- Plugin code is licensed under the **MIT License**.
- Pond & environment pixel art by [Pixel Frog - Tiny Swords (Free Pack)](https://pixelfrog-assets.itch.io/tiny-swords) (CC0).
