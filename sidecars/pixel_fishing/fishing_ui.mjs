// Pixel Frog "Tiny Swords" Top-Down Pond Fishing UI
// Uses authentic Tiny Swords (Free Pack) animated spritesheets:
// - Lush tiled grass clearing surrounding a central teal pond
// - Animated Blue Pawn fisherman sitting right beside the pond casting into the center
// - Swaying Pine & Birch trees, Bushes, Rocks, grazing Sheep, bobbing Water Rock & Rubber Duck
// - Real 9-frame Water Splash FX on casts, bites & catches + 54-species Parchment Fish Encyclopedia

export const FISHING_UI_CSS = `
*, *::before, *::after { box-sizing: border-box; }
[hidden] { display: none !important; }
.pf-app {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #479c9d;
  color: #1c2330;
  font-family: "Noto Sans SC", "Microsoft YaHei UI", system-ui, -apple-system, sans-serif;
  font-size: 12px;
  line-height: 1.4;
  user-select: none;
}
.pf-app button { font-family: inherit; }

/* Full-bleed crisp Tiny Swords pond stage */
.pf-stage {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  outline: none;
  cursor: pointer;
}
.pf-canvas {
  display: block;
  width: 100%;
  height: 100%;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

/* Minimal icon-only Tiny Swords wood/parchment buttons (top-left, scales proportionally with window) */
.pf-float-left {
  position: absolute;
  top: 0;
  left: 0;
  padding: 8px 0 0 8px;
  z-index: 6;
  display: flex;
  align-items: center;
  gap: 6px;
  transform-origin: top left;
}
.pf-ts-btn {
  appearance: none;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 2px solid #1c2330;
  border-radius: 5px;
  background: #f5e6c8;
  color: #2b2623;
  box-shadow: inset 0 -2px 0 #c9ad7f, 0 2px 0 rgba(28, 35, 48, 0.35);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: transform 80ms ease, background-color 100ms ease;
}
.pf-ts-btn:hover { background: #fff4dd; }
.pf-ts-btn:active {
  transform: translateY(1px);
  box-shadow: inset 0 -1px 0 #c9ad7f;
}
.pf-ts-btn:focus-visible { outline: 2px solid #ffe066; outline-offset: 1px; }
.pf-ts-btn.mode-auto {
  background: #d8f3c6;
  color: #1f4d2b;
  box-shadow: inset 0 -2px 0 #8ec274, 0 2px 0 rgba(28, 35, 48, 0.35);
}
.pf-ts-btn.mode-auto:hover { background: #e8fad9; }
.pf-ts-btn.mode-manual {
  background: #ffe0a3;
  color: #7c3810;
  box-shadow: inset 0 -2px 0 #d99b43, 0 2px 0 rgba(28, 35, 48, 0.35);
}
.pf-ts-btn.mode-manual:hover { background: #ffebc2; }
.pf-loot-btn {
  position: relative;
  display: none;
  background: #ffe8a3;
  color: #7c3810;
  box-shadow: inset 0 -2px 0 #d49b3c, 0 2px 0 rgba(28, 35, 48, 0.35);
}
.pf-loot-btn:hover { background: #fff3c7; }
.pf-loot-btn.show { display: inline-flex; }
.pf-loot-badge {
  position: absolute;
  top: -5px;
  right: -5px;
  min-width: 14px;
  height: 14px;
  padding: 0 3px;
  border-radius: 7px;
  border: 1.5px solid #1c2330;
  background: #e04f4f;
  color: #ffffff;
  font-size: 8.5px;
  font-weight: 800;
  line-height: 11px;
  text-align: center;
  font-variant-numeric: tabular-nums;
  pointer-events: none;
}
.pf-svg { width: 15px; height: 15px; display: block; flex-shrink: 0; }
.pf-svg-sm { width: 12px; height: 12px; display: block; flex-shrink: 0; }

/* Brief Parchment Catch Banner (auto fades out after 2.6s) */
.pf-toast {
  position: absolute;
  left: 50%;
  bottom: 10px;
  z-index: 6;
  transform: translate(-50%, 6px);
  opacity: 0;
  pointer-events: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: calc(100% - 20px);
  padding: 4px 10px;
  border: 2px solid #1c2330;
  border-radius: 6px;
  background: #f5e6c8;
  color: #1c2330;
  box-shadow: inset 0 -2px 0 #cbb082, 0 3px 0 rgba(28, 35, 48, 0.35);
  font-size: 11.5px;
  font-weight: 700;
  white-space: nowrap;
  transition: opacity 160ms ease, transform 160ms ease;
}
.pf-toast.show {
  opacity: 1;
  transform: translate(-50%, 0);
}
.pf-toast canvas {
  width: 24px;
  height: 15px;
  image-rendering: pixelated;
  flex-shrink: 0;
}
.pf-toast-cm {
  color: #5c4938;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}

/* Manual Timing Bar (Tiny Swords wood/parchment style, shown only when reeling) */
.pf-timing {
  position: absolute;
  left: 14px;
  right: 14px;
  bottom: 10px;
  z-index: 7;
  background: #f5e6c8;
  border: 2px solid #1c2330;
  border-radius: 6px;
  box-shadow: inset 0 -2px 0 #cbb082, 0 3px 0 rgba(28, 35, 48, 0.35);
  padding: 6px 8px;
  display: none;
  flex-direction: column;
  gap: 5px;
}
.pf-timing.show { display: flex; }
.pf-timing-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  font-size: 11px;
  color: #2b2623;
  font-weight: 700;
}
.pf-hearts { display: inline-flex; align-items: center; gap: 2px; color: #d64545; }
.pf-combo { color: #b45309; font-weight: 700; font-variant-numeric: tabular-nums; }
.pf-prog-track {
  height: 6px;
  border-radius: 3px;
  border: 1px solid #1c2330;
  background: #d8c29d;
  overflow: hidden;
}
.pf-prog-fill {
  width: 100%;
  height: 100%;
  background: #4e9f50;
  transform-origin: left center;
  transform: scaleX(0);
  transition: transform 90ms ease-out;
}
.pf-bar-track {
  position: relative;
  height: 16px;
  border-radius: 4px;
  border: 2px solid #1c2330;
  background: #2f3b4c;
  overflow: hidden;
}
.pf-bar-zone {
  position: absolute;
  top: 0;
  bottom: 0;
  background: #6cc551;
  border-left: 2px solid #e9f9d6;
  border-right: 2px solid #e9f9d6;
}
.pf-bar-perfect {
  position: absolute;
  top: 0;
  bottom: 0;
  background: #f5b942;
}
.pf-bar-cursor {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 4px;
  margin-left: -2px;
  background: #ffffff;
  border-left: 1px solid #1c2330;
  border-right: 1px solid #1c2330;
  will-change: transform;
}

/* ---- Tiny Swords Parchment Encyclopedia Overlay (scales proportionally with 3:2 window) ---- */
.pf-dex-overlay {
  position: absolute;
  inset: 0;
  z-index: 12;
  background: #efe0be;
  color: #1c2330;
  display: none;
  overflow: hidden;
}
.pf-dex-overlay.open { display: block; }
.pf-dex-inner {
  position: relative;
  width: 420px;
  height: 280px;
  transform-origin: top left;
  display: flex;
  flex-direction: column;
  padding: 8px 10px 10px;
  gap: 7px;
  overflow: hidden;
}
.pf-dex-head {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
  padding-right: 62px;
  cursor: grab;
}
.pf-dex-head:active { cursor: grabbing; }
.pf-dex-title {
  font-size: 13px;
  font-weight: 800;
  color: #1c2330;
}
.pf-dex-stat {
  font-size: 11px;
  font-weight: 700;
  color: #6b4e31;
  font-variant-numeric: tabular-nums;
}
.pf-dex-spacer { flex: 1; }
.pf-filters {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: nowrap;
  overflow-x: auto;
  scrollbar-width: none;
  flex-shrink: 0;
  padding-bottom: 1px;
}
.pf-filters::-webkit-scrollbar { display: none; }
.pf-chip {
  appearance: none;
  flex-shrink: 0;
  border: 2px solid #1c2330;
  border-radius: 4px;
  background: #f8eed6;
  color: #4a3520;
  font-size: 10px;
  font-weight: 700;
  padding: 2px 6px;
  white-space: nowrap;
  cursor: pointer;
}
.pf-chip:hover { background: #fff9ea; }
.pf-chip.active {
  background: #488bd4;
  color: #ffffff;
}
.pf-dex-grid {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  grid-auto-rows: 74px;
  gap: 6px;
  align-content: start;
  padding-right: 2px;
  padding-bottom: 4px;
}
.pf-dex-grid.has-detail {
  padding-bottom: 88px;
}
.pf-dex-card {
  position: relative;
  appearance: none;
  height: 74px;
  min-height: 74px;
  border: 2px solid #1c2330;
  border-radius: 5px;
  background: #f9f1de;
  color: #1c2330;
  box-shadow: inset 0 -2px 0 #d5bc8f;
  padding: 8px 4px 5px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  cursor: pointer;
  overflow: hidden;
}
.pf-dex-card:hover { background: #fffaf0; }
.pf-dex-card.selected {
  background: #fff4d2;
  border-color: #2f6db5;
}
.pf-dex-card.locked {
  background: #dfd0ad;
  color: #7b664b;
  box-shadow: none;
}
.pf-dex-card canvas { width: 42px; height: 26px; flex-shrink: 0; image-rendering: pixelated; }
.pf-dex-bar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
}
.pf-dex-bar.common { background: #7f8c9a; }
.pf-dex-bar.uncommon { background: #4ea854; }
.pf-dex-bar.rare { background: #3b82d6; }
.pf-dex-bar.epic { background: #9b59b6; }
.pf-dex-bar.legendary { background: #e69d24; }
.pf-dex-new {
  position: absolute;
  top: 5px;
  right: 4px;
  padding: 0 3px;
  height: 11px;
  line-height: 11px;
  border-radius: 3px;
  background: #e04f4f;
  color: #ffffff;
  font-size: 7.5px;
  font-weight: 800;
  letter-spacing: 0.2px;
  pointer-events: none;
}
.pf-dex-shiny-mark {
  position: absolute;
  top: 4px;
  left: 4px;
  font-size: 10px;
  line-height: 1;
  color: #e69d24;
  text-shadow: 0 1px 0 #1c2330;
  pointer-events: none;
}
.pf-dex-card.fish-card {
  gap: 4px;
  padding-top: 8px;
}
.pf-dex-card.fish-card canvas:not(.pf-dex-gem) {
  width: 42px;
  height: 26px;
}
.pf-dex-card canvas.pf-dex-gem {
  position: absolute;
  top: 5px;
  right: 4px;
  width: 12px;
  height: 12px;
  image-rendering: pixelated;
  pointer-events: none;
}
.pf-dex-card.mastered,
.pf-dex-card.mastered.shiny-view {
  background: linear-gradient(180deg, #fffdf5 0%, #eff8ff 100%);
  border-color: #0369a1;
  box-shadow: inset 0 0 0 1px #bae6fd, inset 0 -2px 0 #7dd3fc;
}
.pf-dex-stars {
  display: inline-flex;
  align-items: center;
  gap: 1px;
  font-size: 9px;
  line-height: 1;
  flex-shrink: 0;
}
.pf-dex-stars .st-on { color: #e69d24; text-shadow: 0 1px 0 rgba(120, 53, 15, 0.35); }
.pf-dex-stars .st-max { color: #0284c7; text-shadow: 0 0 4px #67e8f9; }
.pf-dex-stars .st-off { color: #cbb692; }
.pf-dex-lore {
  font-size: 10px;
  color: #5b432a;
  background: rgba(217, 179, 114, 0.22);
  border-left: 2px solid #c9943c;
  padding: 2px 6px;
  border-radius: 0 3px 3px 0;
  line-height: 1.35;
  margin-top: 1px;
}
.pf-dex-lore-hint {
  font-size: 9.5px;
  color: #8c7355;
  font-style: italic;
}
.pf-star-row {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 1px;
}
.pf-star-bar {
  width: 66px;
  height: 5px;
  border-radius: 3px;
  background: #dfd0b1;
  border: 1px solid #8a7352;
  overflow: hidden;
  flex-shrink: 0;
}
.pf-star-fill {
  height: 100%;
  background: linear-gradient(90deg, #f59e0b, #fde047);
}
.pf-star-fill.max {
  background: linear-gradient(90deg, #0284c7, #67e8f9);
}
.pf-star-num {
  font-size: 9.5px;
  font-weight: 700;
  color: #6b5338;
  font-variant-numeric: tabular-nums;
}
.pf-comp-wrap {
  position: relative;
  margin-left: auto;
  display: inline-flex;
  align-items: center;
}
.pf-comp-btn {
  appearance: none;
  padding: 0 7px;
  height: 18px;
  border-radius: 4px;
  border: 1.5px solid #1c2330;
  background: #0284c7;
  color: #ffffff;
  font-size: 9.5px;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;
}
.pf-comp-btn:hover { background: #0369a1; }
.pf-comp-btn.active {
  background: #2f7d32;
}
.pf-comp-btn.active:hover { background: #256628; }
.pf-comp-pop {
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translate(-50%, 4px);
  padding-bottom: 6px;
  z-index: 20;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 100ms ease, transform 100ms ease, visibility 0ms linear 100ms;
}
.pf-comp-wrap.open .pf-comp-pop {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transform: translate(-50%, 0);
  transition: opacity 110ms ease, transform 110ms ease, visibility 0ms linear 0ms;
}
.pf-comp-pop-box {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 5px 6px;
  background: #efe0be;
  border: 2px solid #1c2330;
  border-radius: 6px;
  box-shadow: 0 4px 12px rgba(28, 35, 48, 0.30), inset 0 -2px 0 #d5bc8f;
}
.pf-comp-slot {
  appearance: none;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 2px solid #1c2330;
  border-radius: 5px;
  background: #f5e6c8;
  color: #2b2623;
  box-shadow: inset 0 -2px 0 #c9ad7f, 0 2px 0 rgba(28, 35, 48, 0.35);
  font-size: 12px;
  font-weight: 800;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: transform 80ms ease, background-color 100ms ease;
}
.pf-comp-slot:hover { background: #fff4dd; }
.pf-comp-slot:active {
  transform: translateY(1px);
  box-shadow: inset 0 -1px 0 #c9ad7f;
}
.pf-comp-slot.filled {
  background: #d8f3c6;
  color: #1f4d2b;
  box-shadow: inset 0 -2px 0 #8ec274, 0 2px 0 rgba(28, 35, 48, 0.35);
}
.pf-comp-slot.filled:hover { background: #e8fad9; }
.pf-comp-slot.filled:active {
  transform: translateY(1px);
  box-shadow: inset 0 -1px 0 #8ec274;
}
.pf-dex-card.shiny-view {
  background: #fff9e3;
  box-shadow: inset 0 -2px 0 #e6c36e;
}
.pf-dex-card.equipped-rod {
  background: #eef8e6;
  border-color: #2f7d32;
  box-shadow: inset 0 -2px 0 #9fd18b;
}
.pf-dex-eq-mark {
  position: absolute;
  top: 5px;
  left: 4px;
  padding: 0 3px;
  height: 11px;
  line-height: 11px;
  border-radius: 3px;
  background: #2f7d32;
  color: #ffffff;
  font-size: 7.5px;
  font-weight: 800;
  pointer-events: none;
}
.pf-dex-name {
  font-size: 11px;
  font-weight: 700;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
  flex-shrink: 0;
}
.pf-dex-meta { font-size: 10px; line-height: 1.15; color: #6b5338; font-variant-numeric: tabular-nums; flex-shrink: 0; }
.pf-dex-detail {
  position: absolute;
  left: 8px;
  right: 8px;
  bottom: 8px;
  z-index: 4;
  background: #f9f1de;
  border: 2px solid #1c2330;
  border-radius: 6px;
  box-shadow: 0 -4px 16px rgba(28, 35, 48, 0.28), inset 0 -2px 0 #d5bc8f;
  padding: 7px 26px 7px 9px;
  display: none;
  gap: 9px;
  align-items: center;
}
.pf-dex-detail.show { display: flex; }
.pf-detail-close {
  position: absolute;
  top: 4px;
  right: 4px;
  appearance: none;
  width: 20px;
  height: 20px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: #6b5338;
  font-size: 14px;
  font-weight: 800;
  line-height: 1;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.pf-detail-close:hover { background: #e8d6b0; color: #1c2330; }
.pf-dex-sprite-btn {
  appearance: none;
  border: 2px solid #1c2330;
  border-radius: 5px;
  width: 60px;
  height: 40px;
  padding: 0;
  background: #3d8e91;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  cursor: pointer;
}
.pf-dex-sprite-btn canvas { width: 52px; height: 32px; image-rendering: pixelated; }
.pf-dex-detail-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.pf-dex-detail-top {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-wrap: wrap;
}
.pf-dex-desc { font-size: 11px; color: #3d3126; line-height: 1.35; }
.pf-dex-kv { font-size: 10px; color: #6b5338; display: flex; flex-wrap: wrap; gap: 8px; font-variant-numeric: tabular-nums; }
.pf-tag {
  display: inline-flex;
  align-items: center;
  padding: 0 5px;
  height: 16px;
  border-radius: 3px;
  font-size: 10px;
  font-weight: 700;
  border: 1px solid #1c2330;
}
.pf-tag-common { background: #d5dde5; color: #1c2330; }
.pf-tag-uncommon { background: #bce8b7; color: #173d1d; }
.pf-tag-rare { background: #b8dcff; color: #153459; }
.pf-tag-epic { background: #e3c2fa; color: #3f1857; }
.pf-tag-legendary { background: #ffe07d; color: #4d3000; }
.pf-tag-new { background: #e04f4f; color: #ffffff; }
.pf-tag-shiny { background: #ffe066; color: #1c2330; }
.pf-tag-btn {
  appearance: none;
  cursor: pointer;
  line-height: 1;
}
.pf-tag-btn:hover { filter: brightness(1.06); }
.pf-tag-crown { background: #f5b942; color: #1c2330; }
.pf-tag-easter { background: #fde68a; color: #78350f; }
.pf-equip-btn {
  appearance: none;
  margin-left: auto;
  padding: 0 8px;
  height: 18px;
  border-radius: 4px;
  border: 1.5px solid #1c2330;
  background: #488bd4;
  color: #ffffff;
  font-size: 10px;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;
}
.pf-equip-btn:hover { background: #3b7cc4; }
.pf-equip-btn.active {
  background: #4ea854;
  color: #ffffff;
  cursor: default;
}
.pf-rod-perk {
  font-size: 10.5px;
  font-weight: 700;
  color: #2f6db5;
}
.pf-empty { text-align: center; color: #7b664b; padding: 20px 8px; font-size: 11px; }
.pf-dex-grid::-webkit-scrollbar { width: 5px; }
.pf-dex-grid::-webkit-scrollbar-thumb { background: #b59b6d; border-radius: 3px; }

/* ---- Auto-Idle Catch Log Modal (scales proportionally with 3:2 window) ---- */
.pf-loot-overlay {
  position: absolute;
  inset: 0;
  z-index: 13;
  background: rgba(18, 24, 34, 0.48);
  display: none;
  overflow: hidden;
}
.pf-loot-overlay.open { display: block; }
.pf-loot-inner {
  position: relative;
  width: 420px;
  height: 280px;
  transform-origin: top left;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}
.pf-loot-card {
  position: relative;
  width: 344px;
  max-height: 232px;
  background: #efe0be;
  color: #1c2330;
  border: 2px solid #1c2330;
  border-radius: 7px;
  box-shadow: 0 8px 24px rgba(14, 18, 26, 0.42), inset 0 -3px 0 #cbb082;
  padding: 8px 10px 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.pf-loot-head {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
  padding-right: 22px;
}
.pf-loot-title {
  font-size: 13px;
  font-weight: 800;
  color: #1c2330;
}
.pf-loot-sub {
  font-size: 10.5px;
  font-weight: 700;
  color: #6b4e31;
  font-variant-numeric: tabular-nums;
}
.pf-loot-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding-right: 2px;
}
.pf-loot-list::-webkit-scrollbar { width: 5px; }
.pf-loot-list::-webkit-scrollbar-thumb { background: #b59b6d; border-radius: 3px; }
.pf-loot-offline-banner {
  background: linear-gradient(90deg, #1e1b4b 0%, #312e81 100%);
  border: 2px solid #1c2330;
  border-radius: 5px;
  padding: 5px 8px;
  color: #fef9c3;
  font-size: 10.5px;
  line-height: 1.4;
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex-shrink: 0;
}
.pf-loot-offline-banner strong {
  color: #fde047;
  font-weight: 800;
}
.pf-loot-offline-meta {
  font-size: 10px;
  color: #cbd5e1;
}
.pf-loot-row {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #f9f1de;
  border: 2px solid #1c2330;
  border-radius: 5px;
  box-shadow: inset 0 -2px 0 #d5bc8f;
  padding: 4px 8px 4px 6px;
  flex-shrink: 0;
}
.pf-loot-thumb {
  width: 38px;
  height: 24px;
  border-radius: 4px;
  border: 1.5px solid #1c2330;
  background: #3d8e91;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.pf-loot-thumb canvas {
  width: 32px;
  height: 20px;
  image-rendering: pixelated;
}
.pf-loot-info {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
}
.pf-loot-name {
  font-size: 11.5px;
  font-weight: 700;
  color: #1c2330;
}
.pf-loot-cm {
  margin-left: auto;
  font-size: 10.5px;
  font-weight: 700;
  color: #6b5338;
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
}

/* ---- Fisherman's Cottage Trophy Wall Overlay (Option 3: click blue cottage to open!) ---- */
.pf-house-overlay {
  position: absolute;
  inset: 0;
  z-index: 12;
  background: #5a3c26;
  color: #1c2330;
  display: none;
  overflow: hidden;
}
.pf-house-overlay.open { display: block; }
.pf-house-inner {
  position: relative;
  width: 420px;
  height: 280px;
  transform-origin: top left;
  display: flex;
  flex-direction: column;
  padding: 7px 9px 9px;
  gap: 6px;
  overflow: hidden;
  background: linear-gradient(180deg, #6e4a2f 0%, #563822 100%);
  box-shadow: inset 0 0 0 3px #3a2416;
}
.pf-house-head {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
  padding-right: 62px;
  cursor: grab;
}
.pf-house-head:active { cursor: grabbing; }
.pf-house-title {
  font-size: 13px;
  font-weight: 800;
  color: #fff3d6;
  text-shadow: 0 1px 0 #1c2330;
}
.pf-house-stat {
  font-size: 11px;
  font-weight: 700;
  color: #f6d594;
  font-variant-numeric: tabular-nums;
}
.pf-house-bar {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}
.pf-house-equipped {
  margin-left: auto;
  font-size: 10px;
  font-weight: 700;
  color: #fde68a;
  background: rgba(28, 35, 48, 0.42);
  border: 1px solid rgba(253, 230, 138, 0.35);
  border-radius: 4px;
  padding: 2px 6px;
  white-space: nowrap;
  max-width: 170px;
  overflow: hidden;
  text-overflow: ellipsis;
}
.pf-badge-grid {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  grid-auto-rows: 74px;
  gap: 6px;
  align-content: start;
  padding: 6px;
  border-radius: 6px;
  border: 2px solid #2b1a10;
  background: #e9d7b1;
  box-shadow: inset 0 2px 6px rgba(43, 26, 16, 0.25);
}
.pf-badge-grid.has-detail { padding-bottom: 106px; }
.pf-badge-grid::-webkit-scrollbar { width: 5px; }
.pf-badge-grid::-webkit-scrollbar-thumb { background: #a88754; border-radius: 3px; }
.pf-badge-card {
  position: relative;
  appearance: none;
  height: 74px;
  min-height: 74px;
  border: 2px solid #1c2330;
  border-radius: 5px;
  background: #faf2df;
  color: #1c2330;
  box-shadow: inset 0 -2px 0 #d5bc8f;
  padding: 8px 4px 5px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  cursor: pointer;
  overflow: hidden;
}
.pf-badge-card:hover { background: #fffbf0; }
.pf-badge-card.selected { background: #fff4d2; border-color: #2f6db5; }
.pf-badge-card.equipped-badge {
  background: #eef8e6;
  border-color: #2f7d32;
  box-shadow: inset 0 -2px 0 #9fd18b;
}
.pf-badge-card.locked {
  background: #d8c7a3;
  color: #705b40;
  box-shadow: none;
}
.pf-badge-card canvas { width: 28px; height: 28px; flex-shrink: 0; image-rendering: pixelated; }
.pf-house-detail {
  position: absolute;
  left: 9px;
  right: 9px;
  bottom: 9px;
  z-index: 4;
  background: #faf2df;
  border: 2px solid #1c2330;
  border-radius: 6px;
  box-shadow: 0 -4px 16px rgba(20, 14, 10, 0.36), inset 0 -2px 0 #d5bc8f;
  padding: 7px 26px 7px 9px;
  display: none;
  gap: 9px;
  align-items: center;
}
.pf-house-detail.show { display: flex; }
.pf-badge-icon-box {
  width: 44px;
  height: 44px;
  border-radius: 5px;
  border: 2px solid #1c2330;
  background: #4e3422;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.pf-badge-icon-box canvas { width: 36px; height: 36px; image-rendering: pixelated; }
.pf-set-list {
  display: flex;
  flex-wrap: wrap;
  gap: 3px;
  margin-top: 2px;
}
.pf-set-pill {
  font-size: 9.5px;
  font-weight: 700;
  padding: 0 4px;
  height: 15px;
  line-height: 14px;
  border-radius: 3px;
  border: 1px solid #9c8462;
  background: #eadbbc;
  color: #6b5338;
}
.pf-set-pill.got {
  border-color: #2f7d32;
  background: #d6f3c8;
  color: #174a1c;
}
.pf-equip-btn.unequip {
  background: #8c6b48;
  cursor: pointer;
}
.pf-equip-btn.unequip:hover { background: #735436; }
.pf-offline-pill {
  position: absolute;
  top: 5px;
  right: 4px;
  padding: 0 4px;
  height: 12px;
  line-height: 12px;
  border-radius: 3px;
  background: #8a7962;
  color: #fffaf0;
  font-size: 7.5px;
  font-weight: 800;
  pointer-events: none;
}
.pf-offline-pill.on {
  background: #2f7d32;
  color: #ffffff;
}
.pf-offline-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  margin-top: 3px;
  padding: 3px 6px;
  border-radius: 4px;
  background: rgba(30, 27, 75, 0.08);
  border: 1px solid rgba(28, 35, 48, 0.24);
}
.pf-offline-label {
  font-size: 10px;
  font-weight: 700;
  color: #2c241c;
  white-space: nowrap;
}
.pf-offline-switch {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 7px 2px 5px;
  height: 20px;
  border-radius: 10px;
  border: 1.5px solid #1c2330;
  background: #8a7962;
  color: #ffffff;
  font-size: 10px;
  font-weight: 800;
  line-height: 1;
  cursor: pointer;
  flex-shrink: 0;
  transition: background 0.14s ease;
}
.pf-offline-switch:hover { filter: brightness(1.06); }
.pf-offline-switch.on {
  background: #2f7d32;
  flex-direction: row-reverse;
  padding: 2px 5px 2px 7px;
}
.pf-offline-knob {
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: #fffdf5;
  border: 1px solid #1c2330;
  flex-shrink: 0;
}
`;

export function createPixelFishingApp(rootEl, { catalog, sprites = {}, onAction, isFocusedFn }) {
  const {
    RARITIES, RARITY_ORDER, FISH_LIST, FISH_BY_ID,
    DEFAULT_ROD_ID, ROD_LIST, ROD_BY_ID, getRod, rollRodDrop, renderRodToCanvas,
    BADGE_SHAPES, BADGE_LIST, BADGE_BY_ID, checkBadgeProgress, renderBadgeToCanvas,
    getFishMastery, getFishLore, renderMasteryGem,
    rollFish, rollDoubleCatch, renderFishToCanvas,
  } = catalog;

  // ---------- Load Official Tiny Swords Sprites from Embedded Data URIs ----------
  const imgs = {};
  for (const [k, uri] of Object.entries(sprites || {})) {
    if (!uri) continue;
    const im = new Image();
    im.src = uri;
    imgs[k] = im;
  }
  function ready(im) {
    return Boolean(im && im.complete && im.naturalWidth > 0);
  }

  // ---------- Clean Pixel SVG Icons for the 2 Corner Controls ----------
  const ICONS = {
    auto: '<svg class="pf-svg" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true"><rect x="3" y="2" width="6" height="2" fill="currentColor"/><rect x="2" y="4" width="2" height="4" fill="currentColor"/><rect x="8" y="4" width="2" height="4" fill="currentColor"/><rect x="3" y="8" width="6" height="2" fill="currentColor"/><rect x="5" y="5" width="2" height="2" fill="currentColor"/></svg>',
    manual: '<svg class="pf-svg" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true"><rect x="6" y="1" width="3" height="2" fill="currentColor"/><rect x="4" y="3" width="4" height="2" fill="currentColor"/><rect x="3" y="5" width="6" height="2" fill="currentColor"/><rect x="5" y="7" width="3" height="2" fill="currentColor"/><rect x="4" y="9" width="2" height="2" fill="currentColor"/></svg>',
    book: '<svg class="pf-svg" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true"><rect x="2" y="1" width="8" height="10" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="4" y="3" width="4" height="1" fill="currentColor"/><rect x="4" y="5" width="4" height="1" fill="currentColor"/><rect x="4" y="7" width="3" height="1" fill="currentColor"/></svg>',
    basket: '<svg class="pf-svg" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true"><rect x="4" y="1" width="4" height="1" fill="currentColor"/><rect x="3" y="2" width="1" height="2" fill="currentColor"/><rect x="8" y="2" width="1" height="2" fill="currentColor"/><rect x="1" y="4" width="10" height="2" fill="currentColor"/><rect x="2" y="6" width="8" height="4" fill="currentColor"/><rect x="3" y="10" width="6" height="1" fill="currentColor"/><rect x="4" y="7" width="1" height="2" fill="#ffe8a3"/><rect x="7" y="7" width="1" height="2" fill="#ffe8a3"/></svg>',
    back: '<svg class="pf-svg" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true"><rect x="4" y="2" width="2" height="2" fill="currentColor"/><rect x="2" y="4" width="2" height="4" fill="currentColor"/><rect x="4" y="8" width="2" height="2" fill="currentColor"/><rect x="4" y="5" width="6" height="2" fill="currentColor"/></svg>',
    soundOn: '<svg class="pf-svg-sm" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true"><rect x="1" y="4" width="3" height="4" fill="currentColor"/><rect x="4" y="3" width="2" height="6" fill="currentColor"/><rect x="6" y="2" width="1" height="8" fill="currentColor"/><rect x="8" y="4" width="1" height="4" fill="currentColor"/><rect x="10" y="3" width="1" height="6" fill="currentColor"/></svg>',
    soundOff: '<svg class="pf-svg-sm" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true"><rect x="1" y="4" width="3" height="4" fill="currentColor"/><rect x="4" y="3" width="2" height="6" fill="currentColor"/><rect x="8" y="4" width="1" height="1" fill="currentColor"/><rect x="10" y="4" width="1" height="1" fill="currentColor"/><rect x="9" y="5" width="1" height="2" fill="currentColor"/><rect x="8" y="7" width="1" height="1" fill="currentColor"/><rect x="10" y="7" width="1" height="1" fill="currentColor"/></svg>',
    heartFull: '<svg class="pf-svg-sm" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true"><rect x="2" y="2" width="3" height="2" fill="currentColor"/><rect x="7" y="2" width="3" height="2" fill="currentColor"/><rect x="1" y="3" width="10" height="3" fill="currentColor"/><rect x="2" y="6" width="8" height="2" fill="currentColor"/><rect x="4" y="8" width="4" height="2" fill="currentColor"/><rect x="5" y="10" width="2" height="1" fill="currentColor"/></svg>',
    heartEmpty: '<svg class="pf-svg-sm" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true"><rect x="2" y="2" width="3" height="1" fill="currentColor"/><rect x="7" y="2" width="3" height="1" fill="currentColor"/><rect x="1" y="3" width="1" height="3" fill="currentColor"/><rect x="10" y="3" width="1" height="3" fill="currentColor"/><rect x="5" y="3" width="2" height="1" fill="currentColor"/><rect x="2" y="6" width="2" height="1" fill="currentColor"/><rect x="8" y="6" width="2" height="1" fill="currentColor"/><rect x="4" y="8" width="4" height="1" fill="currentColor"/><rect x="5" y="9" width="2" height="1" fill="currentColor"/></svg>',
  };

  // ---------- 8-bit Web Audio SFX Synthesizer ----------
  let audioCtx = null;
  let muted = true;

  function ensureAudio() {
    if (muted) return null;
    if (!audioCtx) {
      const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function tone(freq, dur, { type = 'square', gain = 0.045, delay = 0, slideTo = null } = {}) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function playSfx(kind) {
    if (muted) return;
    if (kind === 'cast') {
      tone(520, 0.08, { type: 'triangle', slideTo: 240, gain: 0.05 });
      tone(220, 0.09, { type: 'sine', delay: 0.12, slideTo: 120, gain: 0.04 });
    } else if (kind === 'bite') {
      tone(740, 0.07, { type: 'square', gain: 0.045 });
      tone(988, 0.11, { type: 'square', delay: 0.07, gain: 0.045 });
    } else if (kind === 'good') {
      tone(587, 0.07, { type: 'triangle', gain: 0.05 });
      tone(784, 0.08, { type: 'triangle', delay: 0.05, gain: 0.05 });
    } else if (kind === 'perfect') {
      tone(659, 0.06, { type: 'square', gain: 0.04 });
      tone(880, 0.06, { type: 'square', delay: 0.05, gain: 0.04 });
      tone(1318, 0.11, { type: 'triangle', delay: 0.1, gain: 0.05 });
    } else if (kind === 'miss') {
      tone(240, 0.13, { type: 'sawtooth', slideTo: 130, gain: 0.04 });
    } else if (kind === 'catch') {
      tone(523, 0.07, { type: 'triangle', gain: 0.05 });
      tone(659, 0.07, { type: 'triangle', delay: 0.07, gain: 0.05 });
      tone(784, 0.14, { type: 'triangle', delay: 0.14, gain: 0.055 });
    } else if (kind === 'rare') {
      [523, 659, 784, 1046, 1318].forEach((n, idx) => {
        tone(n, idx === 4 ? 0.24 : 0.075, { type: 'square', delay: idx * 0.065, gain: 0.042 });
      });
    }
  }

  // ---------- Minimal DOM Skeleton ----------
  rootEl.innerHTML = `
    <div class="pf-app">
      <div class="pf-stage" data-el="stage" tabindex="0" role="region" aria-label="Tiny Swords 像素池塘钓鱼">
        <canvas class="pf-canvas" data-el="canvas" width="448" height="304"></canvas>

        <!-- Minimal icon-only buttons: Auto/Manual toggle + Encyclopedia + Auto-idle Catch Log (shown when catches arrive) -->
        <div class="pf-float-left">
          <button class="pf-ts-btn mode-auto" type="button" data-el="mode-btn" aria-label="切换自动或手动钓鱼" title="自动钓鱼（点击切换手动）">${ICONS.auto}</button>
          <button class="pf-ts-btn" type="button" data-el="dex-btn" aria-label="打开鱼类图鉴" title="鱼类图鉴">${ICONS.book}</button>
          <button class="pf-ts-btn pf-loot-btn" type="button" data-el="loot-btn" aria-label="查看挂机收获" title="查看挂机钓到的鱼（点开后清空）">
            ${ICONS.basket}
            <span class="pf-loot-badge" data-el="loot-badge">0</span>
          </button>
        </div>

        <!-- Brief catch toast -->
        <div class="pf-toast" data-el="toast" aria-live="polite">
          <canvas data-el="toast-canvas" width="32" height="20" aria-hidden="true"></canvas>
          <span data-el="toast-text"></span>
        </div>

        <!-- Manual timing bar (only shown during active reeling) -->
        <div class="pf-timing" data-el="timing">
          <div class="pf-timing-top">
            <span class="pf-hearts" data-el="hearts"></span>
            <span class="pf-combo" data-el="combo"></span>
            <span data-el="timing-msg"></span>
          </div>
          <div class="pf-prog-track"><div class="pf-prog-fill" data-el="prog-fill"></div></div>
          <div class="pf-bar-track" data-el="bar-track">
            <div class="pf-bar-zone" data-el="bar-zone"></div>
            <div class="pf-bar-perfect" data-el="bar-perfect"></div>
            <div class="pf-bar-cursor" data-el="bar-cursor"></div>
          </div>
        </div>
      </div>

      <!-- Auto-Idle Catch Log Modal (click button once to inspect & clear; next time only shows new catches) -->
      <div class="pf-loot-overlay" data-el="loot-overlay">
        <div class="pf-loot-inner" data-el="loot-inner">
          <div class="pf-loot-card" data-el="loot-card">
            <button class="pf-detail-close" type="button" data-el="loot-close" aria-label="关闭挂机收获" title="关闭">×</button>
            <div class="pf-loot-head">
              <span class="pf-loot-title">挂机收获</span>
              <span class="pf-loot-sub" data-el="loot-sub"></span>
            </div>
            <div class="pf-loot-list" data-el="loot-list"></div>
          </div>
        </div>
      </div>

      <!-- Fisherman's Cottage Trophy Wall Overlay (Option 3: click the blue cottage in the pond scene!) -->
      <div class="pf-house-overlay" data-el="house-overlay">
        <div class="pf-house-inner" data-el="house-inner">
          <div class="pf-house-head">
            <button class="pf-ts-btn" type="button" data-el="house-back" aria-label="返回池塘" title="返回池塘">${ICONS.back}</button>
            <span class="pf-house-title">渔夫小屋 · 荣誉墙</span>
            <span class="pf-house-stat" data-el="house-stat">0/${BADGE_LIST.length}</span>
          </div>
          <div class="pf-house-bar">
            <div class="pf-filters" data-el="house-filters"></div>
            <span class="pf-house-equipped" data-el="house-equipped">未佩戴旗帜</span>
          </div>
          <div class="pf-badge-grid" data-el="badge-grid"></div>
          <div class="pf-house-detail" data-el="house-detail">
            <button class="pf-detail-close" type="button" data-el="house-detail-close" aria-label="收起详情" title="收起详情">×</button>
            <div class="pf-badge-icon-box">
              <canvas data-el="badge-detail-canvas" width="36" height="36" aria-hidden="true"></canvas>
            </div>
            <div class="pf-dex-detail-body" data-el="house-detail-body"></div>
          </div>
        </div>
      </div>

      <!-- Parchment Encyclopedia Overlay (fixed 420px logical width, scales proportionally with window) -->
      <div class="pf-dex-overlay" data-el="dex-overlay">
        <div class="pf-dex-inner" data-el="dex-inner">
          <div class="pf-dex-head">
            <button class="pf-ts-btn" type="button" data-el="dex-back" aria-label="返回池塘" title="返回池塘">${ICONS.back}</button>
            <span class="pf-dex-title">鱼类图鉴</span>
            <span class="pf-dex-stat" data-el="dex-stat">0/${FISH_LIST.length}</span>
            <div class="pf-dex-spacer"></div>
            <button class="pf-ts-btn" type="button" data-el="mute-btn" aria-label="音效开关" title="音效开关（默认静音）">${ICONS.soundOff}</button>
          </div>
          <div class="pf-filters" data-el="dex-filters"></div>
          <div class="pf-dex-grid" data-el="dex-grid"></div>
          <div class="pf-dex-detail" data-el="dex-detail">
            <button class="pf-detail-close" type="button" data-el="detail-close" aria-label="收起详情" title="收起详情">×</button>
            <button type="button" class="pf-dex-sprite-btn" data-el="detail-sprite-wrap" title="若已解锁闪光，点击切换形态">
              <canvas data-el="detail-canvas" width="48" height="30" aria-hidden="true"></canvas>
            </button>
            <div class="pf-dex-detail-body" data-el="detail-body"></div>
          </div>
        </div>
      </div>
    </div>
  `;

  const $ = sel => rootEl.querySelector(sel);
  const stageEl = $('[data-el="stage"]');
  const canvas = $('[data-el="canvas"]');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const toastCanvas = $('[data-el="toast-canvas"]');
  const toastCtx = toastCanvas.getContext('2d');
  toastCtx.imageSmoothingEnabled = false;

  const detailCanvas = $('[data-el="detail-canvas"]');
  const detailCtx = detailCanvas.getContext('2d');
  detailCtx.imageSmoothingEnabled = false;

  const badgeDetailCanvas = $('[data-el="badge-detail-canvas"]');
  const badgeDetailCtx = badgeDetailCanvas.getContext('2d');
  badgeDetailCtx.imageSmoothingEnabled = false;

  const appEl = rootEl.querySelector('.pf-app');
  const floatLeftEl = rootEl.querySelector('.pf-float-left');
  const dexInnerEl = $('[data-el="dex-inner"]');
  const lootInnerEl = $('[data-el="loot-inner"]');
  const houseInnerEl = $('[data-el="house-inner"]');
  const DEX_BASE_W = 420;

  function syncUiScale() {
    const rw = appEl.clientWidth || stageEl.clientWidth;
    const rh = appEl.clientHeight || stageEl.clientHeight;
    if (rw < 40 || rh < 40) return;
    const s = rw / DEX_BASE_W;
    const scaledH = `${(rh / s).toFixed(2)}px`;
    const tr = `scale(${s.toFixed(4)})`;
    if (dexInnerEl) {
      dexInnerEl.style.width = `${DEX_BASE_W}px`;
      dexInnerEl.style.height = scaledH;
      dexInnerEl.style.transform = tr;
    }
    if (lootInnerEl) {
      lootInnerEl.style.width = `${DEX_BASE_W}px`;
      lootInnerEl.style.height = scaledH;
      lootInnerEl.style.transform = tr;
    }
    if (houseInnerEl) {
      houseInnerEl.style.width = `${DEX_BASE_W}px`;
      houseInnerEl.style.height = scaledH;
      houseInnerEl.style.transform = tr;
    }
    if (floatLeftEl) {
      floatLeftEl.style.transform = tr;
    }
  }

  let uiResizeObs = null;
  if (typeof ResizeObserver === 'function') {
    uiResizeObs = new ResizeObserver(() => syncUiScale());
    uiResizeObs.observe(appEl);
  }
  syncUiScale();

  // ---------- Logical Tiny Swords World Geometry ----------
  const WORLD_H = 304;
  let worldW = 448;

  function syncCanvasSize() {
    const rw = stageEl.clientWidth;
    const rh = stageEl.clientHeight;
    if (rw < 40 || rh < 40) return;
    const nextW = Math.max(320, Math.min(580, Math.round(WORLD_H * (rw / rh))));
    if (canvas.width !== nextW || canvas.height !== WORLD_H) {
      worldW = nextW;
      canvas.width = nextW;
      canvas.height = WORLD_H;
      ctx.imageSmoothingEnabled = false;
    }
  }

  function getPondGeom() {
    // Center the combined [raised platform + pond] composition so the platform hugs the pond's left bank
    // while leaving open flat meadow on the far left leading cleanly up the left-side grass ramp!
    const cx = Math.floor(worldW * 0.56);
    const cy = Math.floor(WORLD_H * 0.63);
    const pw = 192; // exact 3 tiles wide
    const ph = 128; // exact 2 tiles tall
    const left = Math.floor(cx - pw / 2);
    const top = Math.floor(cy - ph / 2);
    // Raised platform sits FLUSH against the pond's left shoreline (2*56=112 wide -> right edge at left+8!)
    const platLeft = Math.max(8, left - 104);
    const platTop = top - 16;
    return {
      cx, cy, pw, ph, left, top,
      right: left + pw,
      bottom: top + ph,
      platLeft,
      platTop,
      bobberX: cx + 4,
      bobberY: cy + 8,
      // Fisherman sits perched near the pond-facing right side of the raised platform
      pawnX: platLeft + 74,
      pawnY: platTop + 28,
    };
  }

  // ---------- Local Game & Animation State ----------
  let dexOpen = false;
  let houseOpen = false;
  let hoverHouse = false;
  let lootOpen = false;
  let pendingLootClearSeq = -1;
  let snapshot = null;
  let lastSeenAutoSeq = -1;
  let lastRenderedRev = -1;
  let dexFilter = 'all';
  let houseFilter = 'all';
  let selectedFishId = null;
  let selectedRodId = null;
  let selectedBadgeId = null;
  let previewShiny = false;
  let compPopOpen = false;
  let toastTimer = null;
  let disposed = false;

  function getEquippedRod() {
    return getRod(snapshot?.equippedRodId || DEFAULT_ROD_ID);
  }
  function getOwnedRods() {
    return (snapshot && snapshot.rods) || { [DEFAULT_ROD_ID]: { unlockedAt: 0, unseen: false } };
  }
  function getOwnedBadges() {
    return (snapshot && snapshot.badges) || {};
  }
  function getEquippedBadge() {
    const id = snapshot?.equippedBadgeId;
    return id && BADGE_BY_ID[id] && getOwnedBadges()[id] ? BADGE_BY_ID[id] : null;
  }
  function getHouseBox() {
    return { x: worldW - 138, y: 2, w: 78, h: 116 };
  }
  function clientToWorld(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return { x: -1, y: -1 };
    return {
      x: ((clientX - r.left) / r.width) * worldW,
      y: ((clientY - r.top) / r.height) * WORLD_H,
    };
  }
  function isPointInHouse(clientX, clientY) {
    const pt = clientToWorld(clientX, clientY);
    const hb = getHouseBox();
    return pt.x >= hb.x + 6 && pt.x <= hb.x + hb.w - 6 && pt.y >= hb.y + 10 && pt.y <= hb.y + hb.h - 4;
  }
  function isPointInPond(clientX, clientY) {
    const pt = clientToWorld(clientX, clientY);
    const g = getPondGeom();
    return pt.x >= g.left && pt.x <= g.right && pt.y >= g.top && pt.y <= g.bottom;
  }

  const manual = {
    phase: 'idle',
    timerMs: 0,
    hookedRoll: null,
    cursor: 0.1,
    dir: 1,
    zoneCenter: 0.5,
    zoneWidth: 0.25,
    speed: 1.0,
    progress: 0,
    hearts: 3,
    combo: 0,
    perfectHits: 0,
    totalHits: 0,
    feedbackText: '',
    feedbackTimer: 0,
  };

  const anim = {
    t: 0,
    rodBend: 0,
    splashes: [], // { x, y, t, dur } plays real 9-frame Tiny Swords Water Splash.png!
    ripples: [],  // { x, y, r, maxR }
    leapingFish: null,
    nextRippleAt: 1.2,
    pondFish: [
      { ox: 22, oy: -12, vx: -8, dir: -1, size: 10 }, // 1号位（上方）
      { ox: -34, oy: 18, vx: 11, dir: 1, size: 12 },  // 2号位（中间）
      { ox: -6, oy: 36, vx: 7, dir: 1, size: 14 },    // 3号位（下方）
    ],
    compBubbles: [
      { x: 0, y: 0, life: 0.2, max: 1.7, slot: 0, active: false },
      { x: 0, y: 0, life: 1.0, max: 1.9, slot: 0, active: false },
      { x: 0, y: 0, life: 0.5, max: 1.8, slot: 1, active: false },
      { x: 0, y: 0, life: 1.3, max: 2.0, slot: 1, active: false },
      { x: 0, y: 0, life: 0.8, max: 1.7, slot: 2, active: false },
      { x: 0, y: 0, life: 1.5, max: 2.1, slot: 2, active: false },
    ],
  };

  function spawnSplash(x, y) {
    anim.splashes.push({ x: Math.round(x), y: Math.round(y), t: 0, dur: 0.62 });
  }
  function spawnRipple(x, y, maxR = 24) {
    anim.ripples.push({ x: Math.round(x), y: Math.round(y), r: 4, maxR });
  }

  function renderHeartsHtml(count) {
    let out = '';
    for (let i = 0; i < 3; i++) out += i < count ? ICONS.heartFull : ICONS.heartEmpty;
    return out;
  }

  function showBriefToast(entry) {
    const fish = entry && FISH_BY_ID[entry.fishId];
    if (!fish) return;
    const toastEl = $('[data-el="toast"]');
    const textEl = $('[data-el="toast-text"]');
    toastCtx.clearRect(0, 0, 32, 20);
    renderFishToCanvas(toastCtx, fish, { x: 0, y: 0, scale: 2, shiny: Boolean(entry.shiny) });
    const r = RARITIES[fish.rarity];
    const badges = [`<span class="pf-tag pf-tag-${fish.rarity}">${r.label}</span>`];
    const pair = Array.isArray(entry.doublePair) && entry.doublePair.length === 2 ? entry.doublePair : null;
    if (pair) badges.push('<span class="pf-tag pf-tag-easter">双鱼 ×2</span>');
    if (entry.isNew) badges.push('<span class="pf-tag pf-tag-new">NEW</span>');
    if (entry.shiny) badges.push('<span class="pf-tag pf-tag-shiny">闪光</span>');
    if (entry.crown === 'gold') badges.push('<span class="pf-tag pf-tag-crown">金冠</span>');
    else if (entry.crown === 'silver') badges.push('<span class="pf-tag pf-tag-crown">银冠</span>');
    const droppedRod = entry.droppedRodId && ROD_BY_ID[entry.droppedRodId];
    if (droppedRod) badges.push(`<span class="pf-tag pf-tag-easter">彩蛋·${droppedRod.name}</span>`);
    const badgeIds = Array.isArray(entry.unlockedBadgeIds) ? entry.unlockedBadgeIds : [];
    const firstBadge = badgeIds.length && BADGE_BY_ID[badgeIds[0]];
    if (firstBadge) badges.push(`<span class="pf-tag pf-tag-easter">徽章·${firstBadge.name}</span>`);
    const cmText = pair ? `${pair[0].cm}cm + ${pair[1].cm}cm` : `${entry.cm}cm`;
    textEl.innerHTML = `${fish.name} ${badges.join(' ')} <span class="pf-toast-cm">${cmText}</span>`;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), (droppedRod || firstBadge || pair) ? 4000 : 2600);
  }

  function triggerFishLeap(entry) {
    const fish = FISH_BY_ID[entry.fishId];
    if (!fish) return;
    const g = getPondGeom();
    anim.leapingFish = {
      fish,
      shiny: Boolean(entry.shiny),
      t: 0,
      dur: 1.05,
      startX: g.bobberX,
      startY: g.bobberY,
      endX: g.pawnX + 16,
      endY: g.pawnY - 6,
    };
    anim.rodBend = 1;
    spawnSplash(g.bobberX, g.bobberY);
    spawnRipple(g.bobberX, g.bobberY, 32);
    const hasBadge = Array.isArray(entry.unlockedBadgeIds) && entry.unlockedBadgeIds.length > 0;
    const isDouble = Array.isArray(entry.doublePair) && entry.doublePair.length === 2;
    const isBig = isDouble || hasBadge || Boolean(entry.droppedRodId) || fish.rarity === 'epic' || fish.rarity === 'legendary' || entry.shiny;
    playSfx(isBig ? 'rare' : 'catch');
    showBriefToast(entry);
  }

  // ---------- Manual Fishing Logic ----------
  function resetManualToIdle() {
    manual.phase = 'idle';
    manual.hookedRoll = null;
    manual.timerMs = 0;
    manual.combo = 0;
    manual.perfectHits = 0;
    manual.totalHits = 0;
    manual.feedbackText = '';
    manual.feedbackTimer = 0;
    updateTimingUi();
  }

  function startManualCast() {
    if (snapshot?.mode !== 'manual') return;
    const g = getPondGeom();
    const rod = getEquippedRod();
    const waitScale = rod.stats?.manualWaitScale || 1;
    manual.phase = 'waiting';
    manual.timerMs = (3000 + Math.random() * 5000) * waitScale;
    manual.hookedRoll = null;
    anim.rodBend = 0.5;
    spawnSplash(g.bobberX, g.bobberY);
    spawnRipple(g.bobberX, g.bobberY, 26);
    playSfx('cast');
    updateTimingUi();
  }

  function startReeling() {
    const g = getPondGeom();
    const rod = getEquippedRod();
    const roll = rollFish({ mode: 'manual', qualityBonus: 0, rodId: rod.id, dex: snapshot?.dex });
    const r = RARITIES[roll.fish.rarity];
    const mastery = getFishMastery(roll.fish, snapshot?.dex?.[roll.fish.id]?.count || 0);
    manual.hookedRoll = roll;
    manual.phase = 'reeling';
    manual.cursor = 0.08;
    manual.dir = 1;
    manual.zoneWidth = Math.min(0.48, r.zoneWidth * (rod.stats?.zoneWidthMult || 1) * (mastery.bonuses.zoneWidthMult || 1));
    manual.zoneCenter = 0.26 + Math.random() * 0.48;
    manual.speed = r.cursorSpeed;
    manual.progress = 12;
    manual.hearts = 3;
    manual.combo = 0;
    manual.perfectHits = 0;
    manual.totalHits = 0;
    manual.feedbackText = '';
    anim.rodBend = 0.9;
    spawnSplash(g.bobberX, g.bobberY);
    updateTimingUi();
  }

  function handleTimingStrike() {
    if (manual.phase !== 'reeling' || !manual.hookedRoll) return;
    const g = getPondGeom();
    const half = manual.zoneWidth / 2;
    const perfectHalf = half * 0.36;
    const dist = Math.abs(manual.cursor - manual.zoneCenter);
    manual.totalHits += 1;
    const r = RARITIES[manual.hookedRoll.fish.rarity];
    const baseStep = 92 / r.hitsNeeded;

    if (dist <= perfectHalf) {
      manual.combo += 1;
      manual.perfectHits += 1;
      manual.progress = Math.min(100, manual.progress + baseStep * 1.25 + Math.min(14, manual.combo * 3));
      manual.feedbackText = 'PERFECT!';
      manual.feedbackTimer = 0.6;
      spawnSplash(g.bobberX, g.bobberY);
      playSfx('perfect');
      manual.zoneCenter = Math.max(half + 0.06, Math.min(0.94 - half, 0.2 + Math.random() * 0.6));
    } else if (dist <= half) {
      manual.combo += 1;
      manual.progress = Math.min(100, manual.progress + baseStep + Math.min(8, manual.combo * 2));
      manual.feedbackText = 'GOOD';
      manual.feedbackTimer = 0.55;
      spawnRipple(g.bobberX, g.bobberY, 26);
      playSfx('good');
      manual.zoneCenter = Math.max(half + 0.06, Math.min(0.94 - half, 0.2 + Math.random() * 0.6));
    } else {
      manual.combo = 0;
      manual.hearts -= 1;
      manual.progress = Math.max(0, manual.progress - 12);
      manual.feedbackText = 'MISS';
      manual.feedbackTimer = 0.55;
      playSfx('miss');
      if (manual.hearts <= 0) {
        resetManualToIdle();
        return;
      }
    }

    if (manual.progress >= 100) {
      const qualityBonus = manual.totalHits > 0 ? manual.perfectHits / manual.totalHits : 0;
      const rod = getEquippedRod();
      const applyManualQuality = (rollObj) => {
        let { cm: rCm, crown: rCrown, shiny: rShiny } = rollObj;
        if (qualityBonus >= 0.5) {
          if (!rShiny && Math.random() < 0.055 * qualityBonus) rShiny = true;
          if (rCrown !== 'gold') {
            rCm = Math.min(fish.maxCm, Math.round((rCm + (fish.maxCm - fish.minCm) * 0.08 * qualityBonus) * 10) / 10);
            const ratio = (rCm - fish.minCm) / Math.max(1, fish.maxCm - fish.minCm);
            rCrown = ratio >= 0.94 ? 'gold' : ratio >= 0.83 ? 'silver' : rCrown;
          }
        }
        return { cm: rCm, crown: rCrown, shiny: rShiny };
      };
      const fish = manual.hookedRoll.fish;
      const first = applyManualQuality(manual.hookedRoll);
      const rawBonus = rollDoubleCatch(fish, { mode: 'manual', qualityBonus: 0, rodId: rod.id, dex: snapshot?.dex });
      const bonus = rawBonus ? applyManualQuality(rawBonus) : null;
      const crownRank = { '': 0, silver: 1, gold: 2 };
      const bestCrown = bonus && crownRank[bonus.crown || ''] > crownRank[first.crown || ''] ? bonus.crown : first.crown;
      const anyShiny = Boolean(first.shiny || bonus?.shiny);
      const maxHitCm = bonus ? Math.max(first.cm, bonus.cm) : first.cm;
      const minHitCm = bonus ? Math.min(first.cm, bonus.cm) : first.cm;
      const addCount = bonus ? 2 : 1;
      const addShiny = (first.shiny ? 1 : 0) + (bonus?.shiny ? 1 : 0);

      const isNew = !(snapshot?.dex && snapshot.dex[fish.id]);
      const droppedRod = rollRodDrop({ ownedRods: getOwnedRods(), mode: 'manual', qualityBonus });
      const droppedRodId = droppedRod ? droppedRod.id : null;
      const unlockedBadgeIds = [];
      if (snapshot) {
        const prevRec = snapshot.dex?.[fish.id];
        const mergedCrown = prevRec && crownRank[prevRec.crown || ''] > crownRank[bestCrown || ''] ? prevRec.crown : bestCrown;
        const nextDex = {
          ...(snapshot.dex || {}),
          [fish.id]: prevRec
            ? {
                ...prevRec,
                count: prevRec.count + addCount,
                maxCm: Math.max(prevRec.maxCm, maxHitCm),
                minCm: Math.min(prevRec.minCm ?? minHitCm, minHitCm),
                shinyCount: prevRec.shinyCount + addShiny,
                crown: mergedCrown,
              }
            : { count: addCount, maxCm: maxHitCm, minCm: minHitCm, shinyCount: addShiny, crown: bestCrown, unseen: true },
        };
        const nextBadges = { ...getOwnedBadges() };
        const nextStats = {
          ...(snapshot.stats || {}),
          totalCaught: (Number(snapshot.stats?.totalCaught) || 0) + addCount,
          manualCaught: (Number(snapshot.stats?.manualCaught) || 0) + addCount,
          shinyCaught: (Number(snapshot.stats?.shinyCaught) || 0) + addShiny,
        };
        for (const b of BADGE_LIST) {
          if (!nextBadges[b.id] && checkBadgeProgress(b, nextDex, nextStats).unlocked) {
            nextBadges[b.id] = { unlockedAt: Date.now(), unseen: true };
            unlockedBadgeIds.push(b.id);
          }
        }
        snapshot = {
          ...snapshot,
          dex: nextDex,
          badges: nextBadges,
          rods: droppedRodId
            ? { ...getOwnedRods(), [droppedRodId]: { unlockedAt: Date.now(), unseen: true } }
            : getOwnedRods(),
        };
      }
      const localEntry = {
        fishId: fish.id,
        cm: first.cm,
        crown: bestCrown,
        shiny: anyShiny,
        mode: 'manual',
        rarity: fish.rarity,
        caughtAt: Date.now(),
        isNew,
        droppedRodId,
        unlockedBadgeIds,
        doublePair: bonus ? [first, bonus] : null,
      };
      onAction({
        type: 'record_manual_catch',
        fishId: fish.id,
        cm: first.cm,
        crown: first.crown,
        shiny: first.shiny,
        droppedRodId,
        bonusFish: bonus ? { cm: bonus.cm, crown: bonus.crown, shiny: bonus.shiny } : null,
      });
      manual.phase = 'idle';
      manual.hookedRoll = null;
      triggerFishLeap(localEntry);
      updateTimingUi();
      return;
    }
    updateTimingUi();
  }

  function handleStageAction() {
    if (dexOpen || snapshot?.mode !== 'manual') return;
    if (manual.phase === 'idle') startManualCast();
    else if (manual.phase === 'bite') startReeling();
    else if (manual.phase === 'reeling') handleTimingStrike();
  }

  function updateTimingUi() {
    const timingEl = $('[data-el="timing"]');
    if (snapshot?.mode !== 'manual' || manual.phase !== 'reeling') {
      timingEl.classList.remove('show');
      return;
    }
    timingEl.classList.add('show');
    $('[data-el="hearts"]').innerHTML = renderHeartsHtml(Math.max(0, manual.hearts));
    $('[data-el="combo"]').textContent = manual.combo >= 2 ? `×${manual.combo}` : '';
    $('[data-el="timing-msg"]').textContent = manual.feedbackTimer > 0 ? manual.feedbackText : '';
    $('[data-el="prog-fill"]').style.transform = `scaleX(${Math.max(0, Math.min(1, manual.progress / 100))})`;
    const zoneEl = $('[data-el="bar-zone"]');
    const perfEl = $('[data-el="bar-perfect"]');
    zoneEl.style.left = `${(manual.zoneCenter - manual.zoneWidth / 2) * 100}%`;
    zoneEl.style.width = `${manual.zoneWidth * 100}%`;
    const perfW = manual.zoneWidth * 0.36;
    perfEl.style.left = `${(manual.zoneCenter - perfW / 2) * 100}%`;
    perfEl.style.width = `${perfW * 100}%`;
  }

  // =========================================================================
  // TINY SWORDS TOP-DOWN POND SCENE RENDERER (100% Official Tilemap Edges!)
  // =========================================================================
  function drawPondRecess(g, t) {
    const { left, top, pw, ph, right, bottom, cx, cy } = g;

    // 1. Fill central pond with official Tiny Swords Water Background tile
    if (ready(imgs.waterBg)) {
      for (let wy = top - 16; wy < bottom + 16; wy += 64) {
        for (let wx = left - 16; wx < right + 16; wx += 64) {
          ctx.drawImage(imgs.waterBg, wx, wy);
        }
      }
    } else {
      ctx.fillStyle = '#489fa1';
      ctx.fillRect(left - 16, top - 16, pw + 32, ph + 32);
    }

    // Subtle multi-layered pond depth gradient (shallow bright rim -> medium -> deep cool center)
    ctx.fillStyle = 'rgba(22, 88, 98, 0.16)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 8, pw * 0.41, ph * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(14, 62, 74, 0.20)';
    ctx.beginPath();
    ctx.ellipse(cx + 2, cy + 12, pw * 0.26, ph * 0.20, 0, 0, Math.PI * 2);
    ctx.fill();

    // Swimming underwater fish inside the pond (5★ companions swim as water-tinted submerged sprites; remaining slots stay subtle silhouettes)
    const companions = Array.isArray(snapshot?.companions) ? snapshot.companions : [];
    const compPositions = [];
    for (let idx = 0; idx < anim.pondFish.length; idx++) {
      const pf = anim.pondFish[idx];
      pf.ox += pf.vx * 0.016;
      if (pf.ox > pw * 0.30) { pf.ox = pw * 0.30; pf.vx = -Math.abs(pf.vx); }
      if (pf.ox < -pw * 0.30) { pf.ox = -pw * 0.30; pf.vx = Math.abs(pf.vx); }
      const fx = Math.round(cx + pf.ox);
      const fy = Math.round(cy + pf.oy + Math.sin(t * 2.4 + idx * 2.1) * 1.8);
      const comp = companions[idx];
      const compFish = comp && FISH_BY_ID[comp.fishId];
      if (compFish) {
        const flipX = pf.vx < 0;
        const cScale = 1.6;
        const sw = 16 * cScale;
        const sh = 10 * cScale;
        compPositions[idx] = { fx, fy, flipX };
        ctx.save();
        // Subtle trailing underwater wake behind the tail
        const dir = flipX ? 1 : -1;
        const tailX = fx + dir * (sw * 0.54);
        const wOff = Math.floor(t * 14 + idx * 3) % 8;
        ctx.fillStyle = 'rgba(210, 248, 246, 0.24)';
        ctx.fillRect(Math.round(tailX + dir * (2 + wOff * 0.6)), Math.round(fy - 2), 5, 1);
        ctx.fillRect(Math.round(tailX + dir * (5 + wOff * 0.9)), Math.round(fy + 2), 4, 1);
        // Submerged companion tinted into pond teal with gentle row-wave sway (no hover drop shadow)
        ctx.globalAlpha = 0.82;
        renderFishToCanvas(ctx, compFish, {
          x: fx - sw / 2,
          y: fy - sh / 2,
          scale: cScale,
          shiny: Boolean(comp.shiny),
          flipX,
          waterMix: 0.38,
          rowWave: 0.45,
          wavePhase: t * 4.2 + idx * 1.9,
        });
        ctx.restore();
      } else {
        ctx.fillStyle = 'rgba(24, 84, 92, 0.36)';
        const s = pf.size;
        ctx.fillRect(fx, fy, s, 4);
        ctx.fillRect(fx + 2, fy - 2, s - 4, 8);
        if (pf.vx >= 0) {
          ctx.fillRect(fx - 4, fy - 2, 3, 2);
          ctx.fillRect(fx - 4, fy + 4, 3, 2);
        } else {
          ctx.fillRect(fx + s + 1, fy - 2, 3, 2);
          ctx.fillRect(fx + s + 1, fy + 4, 3, 2);
        }
      }
    }

    // Gentle rising underwater bubbles drifting up from active 5★ companions
    for (let i = 0; i < anim.compBubbles.length; i++) {
      const b = anim.compBubbles[i];
      const pos = compPositions[b.slot];
      if (!pos) { b.active = false; continue; }
      b.life += 0.016;
      if (!b.active || b.life > b.max) {
        b.active = true;
        b.life = b.life > b.max ? 0 : b.life;
        b.x = pos.fx + (pos.flipX ? -6 : 6) + ((i % 3) - 1) * 2.5;
        b.y = pos.fy - 2;
      }
      const p = b.life / b.max;
      ctx.fillStyle = `rgba(225, 252, 252, ${((1 - p) * 0.56).toFixed(3)})`;
      ctx.fillRect(Math.round(b.x + Math.sin(p * 6 + i) * 1.5), Math.round(b.y - p * 12), 2, 2);
    }

    // Animated water surface shimmer bars (drawn OVER submerged companions so water glint passes above them)
    ctx.fillStyle = 'rgba(220, 250, 246, 0.36)';
    for (let i = 0; i < 6; i++) {
      const sx = left + 22 + ((i * 41 + Math.floor(t * 6)) % (pw - 44));
      const sy = top + 28 + (i % 4) * 20;
      ctx.fillRect(sx, sy, 10 + (i % 3) * 4, 2);
    }

    // Animated Tiny Swords Water Rock inside upper-right of the pond (16 frames, 64x64)
    if (ready(imgs.waterRock)) {
      const f = Math.floor(t * 9) % 16;
      ctx.drawImage(imgs.waterRock, f * 64, 0, 64, 64, right - 66, top + 16, 48, 48);
    }

    // Adorable animated Tiny Swords Rubber Duck floating in lower-right of pond (3 frames, 32x32)
    if (ready(imgs.duck)) {
      const f = Math.floor(t * 4) % 3;
      const dx = Math.round(right - 56 + Math.sin(t * 0.7) * 7);
      const dy = Math.round(bottom - 40 + Math.cos(t * 1.1) * 3);
      ctx.drawImage(imgs.duck, f * 32, 0, 32, 32, dx, dy, 26, 26);
    }

    // 2. Surround the pond with FLAT meadow grass using cooler green Tilemap_color2
    // so the raised sunlit Tilemap_color1 fishing platform pops clearly against the flat ground!
    const groundTm = ready(imgs.tilemap2) ? imgs.tilemap2 : imgs.tilemap;
    if (ready(groundTm)) {
      // Fill flat meadow grass on all 4 sides outside the pond opening
      for (let gy = top - 256; gy < top - 48; gy += 64) {
        for (let gx = left - 320; gx < right + 256; gx += 64) {
          ctx.drawImage(groundTm, 64, 64, 64, 64, gx, gy, 64, 64);
        }
      }
      for (let gy = bottom + 48; gy < WORLD_H + 64; gy += 64) {
        for (let gx = left - 320; gx < right + 256; gx += 64) {
          ctx.drawImage(groundTm, 64, 64, 64, 64, gx, gy, 64, 64);
        }
      }
      for (let gy = top - 64; gy < bottom + 64; gy += 64) {
        for (let gx = left - 320; gx < left - 48; gx += 64) {
          ctx.drawImage(groundTm, 64, 64, 64, 64, gx, gy, 64, 64);
        }
      }
      for (let gy = top - 64; gy < bottom + 64; gy += 64) {
        for (let gx = right + 48; gx < worldW + 64; gx += 64) {
          ctx.drawImage(groundTm, 64, 64, 64, 64, gx, gy, 64, 64);
        }
      }

      if (ready(imgs.waterFoam)) {
        const ff = Math.floor(t * 8) % 16;
        for (let i = 0; i < 3; i++) {
          ctx.drawImage(imgs.waterFoam, ff * 192 + 44, 108, 104, 48, left + i * 64 - 10, top - 10, 84, 34);
          ctx.drawImage(imgs.waterFoam, ff * 192 + 44, 36, 104, 48, left + i * 64 - 10, bottom - 22, 84, 32);
        }
      }

      // TOP SHORE: seamless 3-tile stone embankment + scalloped grass overhang
      for (let i = 0; i < 3; i++) {
        const tx = left + i * 64;
        const cliffSrcX = i === 0 ? 320 : i === 2 ? 448 : 384;
        ctx.drawImage(groundTm, cliffSrcX, 256, 64, 40, tx, top - 4, 64, 24);
        ctx.drawImage(groundTm, 64, 128, 64, 64, tx, top - 56, 64, 64);
      }
      for (let i = 0; i < 3; i++) {
        ctx.drawImage(groundTm, 64, 0, 64, 64, left + i * 64, bottom - 8, 64, 64);
      }
      for (let j = 0; j < 2; j++) {
        ctx.drawImage(groundTm, 128, 64, 64, 64, left - 56, top + j * 64, 64, 64);
      }
      for (let j = 0; j < 2; j++) {
        ctx.drawImage(groundTm, 0, 64, 64, 64, right - 8, top + j * 64, 64, 64);
      }

      // 4 outer corners of pond
      ctx.drawImage(groundTm, 64, 64, 64, 64, left - 64, top - 64, 64, 64);
      ctx.drawImage(groundTm, 64, 64, 64, 64, right, top - 64, 64, 64);
      ctx.drawImage(groundTm, 64, 64, 64, 64, left - 64, bottom, 64, 64);
      ctx.drawImage(groundTm, 64, 64, 64, 64, right, bottom, 64, 64);
    }
  }

  function drawFishingPlatform(g) {
    // Raised sunlit fishing platform (Tilemap_color1) sitting FLUSH against the pond's left bank,
    // with the official Tiny Swords LEFT-descending walkable grass ramp (col 0, rows 4..5: sx=0, sy=256)
    // sloping down-left onto the flat emerald meadow!
    if (!ready(imgs.tilemap)) return;
    const x0 = g.platLeft;
    const y0 = g.platTop;
    const T = 56; // crisp tile scale for the elevated platform (total width 2*T = 112)

    // 1. Soft shadow cast onto the lower meadow on the left/bottom and onto the pond water along the right cliff face
    if (ready(imgs.shadow)) {
      ctx.save();
      ctx.globalAlpha = 0.40;
      ctx.drawImage(imgs.shadow, x0 - 22, y0 + 50, 108, 92);
      ctx.drawImage(imgs.shadow, x0 + 34, y0 + 54, 104, 92);
      ctx.drawImage(imgs.shadow, x0 + T + 24, y0 + 18, 66, 108);
      ctx.restore();
    }

    // 2. Upper-left cliff projection (col 5, rows 3..4: sx=320, sy=192) peeking cleanly behind the left-side ramp!
    ctx.drawImage(imgs.tilemap, 320, 192, 64, 124, x0, y0, T, 108);

    // 3. Elevated platform top grass extending right up to the pond edge:
    //    right top corner (7,0) + middle bridge (6,0) + right side grass extension (7,1)
    ctx.drawImage(imgs.tilemap, 448, 0, 64, 64, x0 + T, y0, T, T);
    ctx.drawImage(imgs.tilemap, 384, 0, 44, 64, x0 + 22, y0, 40, T);
    ctx.drawImage(imgs.tilemap, 448, 64, 64, 48, x0 + T, y0 + 28, T, 42);

    // 4. Lower-right cliff lip & stone front wall hugging the pond edge (col 7, rows 3..4 from lip down: sx=448, sy=226)
    ctx.drawImage(imgs.tilemap, 448, 226, 64, 90, x0 + T, y0 + 54, T, 80);

    // 5. LEFT-descending walkable grass ramp! (col 0, rows 4..5: sx=0, sy=256, sw=64, sh=128)
    // Slopes down-left from the raised platform directly onto the flat emerald meadow!
    ctx.drawImage(imgs.tilemap, 0, 256, 64, 128, x0 + 8, y0 + 28, T, 106);

    // 6. Seamless interior olive grass patch bridging the platform floor into the left ramp head (no dark seam!)
    ctx.drawImage(imgs.tilemap, 384, 64, 48, 48, x0 + T - 8, y0 + 24, 34, 34);

    // 7. Little stone rock tucked snugly at the right cliff foot near the pond corner
    if (ready(imgs.rock1)) {
      ctx.drawImage(imgs.rock1, x0 + T + 6, y0 + 100, 46, 46);
    }
  }

  function drawScene(dt) {
    syncCanvasSize();
    anim.t += dt;
    const t = anim.t;
    const g = getPondGeom();

    // 1. Flat Emerald Meadow + Central Recessed Pond (Tilemap_color2)
    drawPondRecess(g, t);

    // 2. Background Trees, Cottage & Sheep — ALL standing on the FLAT ground behind the pond!
    // Left-back pine & spruce grove on flat meadow
    if (ready(imgs.treeSpruce)) {
      const f = Math.floor(t * 6.2 + 2) % 8;
      ctx.drawImage(imgs.treeSpruce, f * 192, 0, 192, 256, 62, -48, 118, 158);
    }
    if (ready(imgs.treePine)) {
      const f = Math.floor(t * 7) % 8;
      ctx.drawImage(imgs.treePine, f * 192, 0, 192, 256, -16, -34, 128, 170);
    }
    // Right-back Blue-Roofed Cottage + Birch Tree standing directly on the flat grass (roof peak fully visible!)
    if (ready(imgs.shadow)) {
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.drawImage(imgs.shadow, worldW - 144, 64, 96, 64);
      ctx.restore();
    }
    if (ready(imgs.house)) {
      const hb = getHouseBox();
      ctx.drawImage(imgs.house, hb.x, hb.y, hb.w, hb.h);
      // Warm doorway lantern glow when hovering the clickable cottage
      if (hoverHouse && !dexOpen && !houseOpen && !lootOpen) {
        ctx.fillStyle = 'rgba(255, 232, 130, 0.55)';
        ctx.fillRect(hb.x + 31, hb.y + 84, 16, 22);
        ctx.fillStyle = '#fff9db';
        ctx.fillRect(hb.x + 37, hb.y + 92, 4, 4);
      }

      // Bobbing golden notification badge on cottage's left eave (clear of top-right HUD buttons)
      const hasUnseenBadge = Object.values(getOwnedBadges()).some(b => b && b.unseen);
      if (hasUnseenBadge && !houseOpen) {
        const nx = Math.round(hb.x + 12);
        const ny = Math.round(hb.y + 22 + Math.sin(t * 5) * 2);
        ctx.fillStyle = '#1c2330';
        ctx.fillRect(nx - 6, ny - 6, 12, 12);
        ctx.fillStyle = '#e04f4f';
        ctx.fillRect(nx - 4, ny - 4, 8, 8);
        ctx.fillStyle = '#ffe066';
        ctx.fillRect(nx - 1, ny - 3, 2, 4);
        ctx.fillRect(nx - 1, ny + 2, 2, 1);
      }
    }

    // Equipped Achievement Badge Medieval Vertical Crest Banner fluttering beside the Blue Cottage! (Option A + wind ripple)
    const eqBadge = getEquippedBadge();
    if (eqBadge && eqBadge.flag) {
      const shadeHex = (hex, mult) => {
        const m = /^#([0-9a-f]{6})$/i.exec(hex || '#888888');
        if (!m) return '#1c2330';
        const n = parseInt(m[1], 16);
        const r = Math.max(0, Math.min(255, Math.round(((n >> 16) & 255) * mult)));
        const g0 = Math.max(0, Math.min(255, Math.round(((n >> 8) & 255) * mult)));
        const b0 = Math.max(0, Math.min(255, Math.round((n & 255) * mult)));
        return `rgb(${r},${g0},${b0})`;
      };

      const cx = worldW - 158;
      const baseY = 86;
      const cloth = eqBadge.flag.cloth;
      const trim = eqBadge.flag.trim;
      const clothDark = shadeHex(cloth, 0.72);
      const clothLight = shadeHex(cloth, 1.22);

      // Ground shadow under banner stand
      ctx.fillStyle = 'rgba(20, 42, 48, 0.30)';
      ctx.fillRect(cx - 10, baseY - 2, 20, 4);

      // Wooden pole behind banner + highlight
      ctx.fillStyle = '#1c2330';
      ctx.fillRect(cx - 3, baseY - 46, 6, 46);
      ctx.fillStyle = '#7c4a24';
      ctx.fillRect(cx - 1, baseY - 42, 2, 40);
      ctx.fillStyle = '#b47440';
      ctx.fillRect(cx - 1, baseY - 42, 1, 38);

      // Golden spearhead finial on top
      ctx.fillStyle = '#1c2330';
      ctx.fillRect(cx - 4, baseY - 50, 8, 6);
      ctx.fillRect(cx - 2, baseY - 52, 4, 3);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(cx - 2, baseY - 49, 4, 4);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(cx - 1, baseY - 50, 2, 3);

      // Horizontal wooden crossbar with gold end caps
      const barY = baseY - 42;
      ctx.fillStyle = '#1c2330';
      ctx.fillRect(cx - 15, barY - 2, 30, 6);
      ctx.fillStyle = '#9a5b2c';
      ctx.fillRect(cx - 11, barY, 22, 2);
      ctx.fillStyle = '#d99b62';
      ctx.fillRect(cx - 11, barY, 22, 1);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(cx - 13, barY - 1, 2, 4);
      ctx.fillRect(cx + 11, barY - 1, 2, 4);

      // Hanging vertical banner with progressive top-to-bottom breeze wave + cloth-locked emblem print! (Solution 1)
      const bx = cx - 9;
      const by = barY + 4;
      const gust = 0.72 + 0.26 * Math.sin(t * 1.45);
      const freq = 4.2;
      const rowOffset = dy => {
        if (dy < 3) return 0; // pinned at top crossbar
        const amp = Math.min(2.2, (dy / 26) * 2.2 * gust);
        return Math.round(Math.sin(t * freq - dy * 0.17) * amp);
      };

      // Pass 1: chunky Tiny Swords dark outline per 1px horizontal row
      ctx.fillStyle = '#1c2330';
      for (let dy = 0; dy < 20; dy++) {
        const dx = rowOffset(dy);
        ctx.fillRect(bx - 2 + dx, by - 1 + dy, 22, 2);
      }
      // Swallowtail bottom outline (2 forks with subtle independent wind curl)
      const tailDx = rowOffset(22);
      const tipDx = rowOffset(26);
      const leftLift = Math.sin(t * freq - 3.6) > 0.25 ? -1 : 0;
      const rightLift = Math.sin(t * freq - 4.4) > 0.25 ? -1 : 0;
      ctx.fillRect(bx - 2 + tailDx, by + 19, 10, 6 + leftLift);
      ctx.fillRect(bx + 10 + tailDx, by + 19, 10, 6 + rightLift);
      ctx.fillRect(bx + tipDx, by + 24 + leftLift, 6, 4);
      ctx.fillRect(bx + 12 + tipDx, by + 24 + rightLift, 6, 4);

      // Pass 2: trim border + inner cloth + moving wind-ripple highlight/shadow per 1px row
      for (let dy = 0; dy < 20; dy++) {
        const dx = rowOffset(dy);
        const wavePhase = Math.sin(t * freq - dy * 0.17);
        const stripFill = wavePhase > 0.5 ? clothLight : wavePhase < -0.5 ? clothDark : cloth;
        ctx.fillStyle = trim;
        ctx.fillRect(bx + dx, by + dy, 18, 1);
        ctx.fillStyle = stripFill;
        ctx.fillRect(bx + 2 + dx, by + dy, 14, 1);
        // Side fold highlight & shadow
        ctx.fillStyle = clothLight;
        ctx.fillRect(bx + 2 + dx, by + dy, 2, 1);
        ctx.fillStyle = clothDark;
        ctx.fillRect(bx + 14 + dx, by + dy, 2, 1);
      }
      // Top crossbar cast shadow under seam
      ctx.fillStyle = clothDark;
      ctx.fillRect(bx + 2, by, 14, 2);

      // Swallowtail inner trim & cloth
      ctx.fillStyle = trim;
      ctx.fillRect(bx + tailDx, by + 20, 7, 4 + leftLift);
      ctx.fillRect(bx + 11 + tailDx, by + 20, 7, 4 + rightLift);
      ctx.fillRect(bx + 1 + tipDx, by + 24 + leftLift, 4, 2);
      ctx.fillRect(bx + 13 + tipDx, by + 24 + rightLift, 4, 2);
      ctx.fillStyle = cloth;
      ctx.fillRect(bx + 2 + tailDx, by + 19, 4, 4 + leftLift);
      ctx.fillRect(bx + 12 + tailDx, by + 19, 4, 4 + rightLift);

      // Pass 3: Per-row cloth-locked badge print with synchronized wave fold shading (no dark box!)
      const bGrid = (BADGE_SHAPES && BADGE_SHAPES[eqBadge.id]) || null;
      const bPal = eqBadge.colors || {};
      if (bGrid) {
        for (let r = 0; r < bGrid.length; r++) {
          const line = bGrid[r];
          const dy = 4 + r;
          const dx = rowOffset(dy);
          const wavePhase = Math.sin(t * freq - dy * 0.17);
          const shadeMult = wavePhase > 0.5 ? 1.12 : wavePhase < -0.5 ? 0.80 : 0.96;
          for (let c = 0; c < line.length; c++) {
            const ch = line[c];
            if (ch === '.') continue;
            ctx.fillStyle = shadeHex(bPal[ch] || bPal.b, shadeMult);
            ctx.fillRect(bx + 3 + c + dx, by + dy, 1, 1);
          }
        }
      } else {
        renderBadgeToCanvas(ctx, eqBadge, { x: bx + 3 + rowOffset(10), y: by + 4, scale: 1 });
      }
    }
    if (ready(imgs.treeBirch)) {
      const f = Math.floor(t * 6.5 + 1) % 8;
      ctx.drawImage(imgs.treeBirch, f * 192, 0, 192, 192, worldW - 76, -8, 116, 116);
    }
    // Grazing Fluffy Sheep on the flat meadow between the trees & cottage (clear of shoreline bushes)
    if (ready(imgs.sheep)) {
      const f = Math.floor(t * 5.5) % 6;
      ctx.drawImage(imgs.sheep, f * 128, 0, 128, 128, g.cx - 34, g.top - 84, 72, 72);
    }

    // 3. Shoreline Ferns, Bushes & Rocks framing pond edges (clear of the platform, sheep & rod!)
    if (ready(imgs.bush3)) {
      const f = Math.floor(t * 5.5) % 8;
      ctx.drawImage(imgs.bush3, f * 128, 0, 128, 128, g.left + 2, g.top - 56, 66, 66);
      ctx.drawImage(imgs.bush3, ((f + 4) % 8) * 128, 0, 128, 128, g.right - 22, g.top + 8, 72, 72);
    }
    if (ready(imgs.bush1)) {
      const f = Math.floor(t * 6 + 2) % 8;
      ctx.drawImage(imgs.bush1, f * 128, 0, 128, 128, g.right - 34, g.top - 48, 78, 78);
    }
    if (ready(imgs.rock2)) {
      ctx.drawImage(imgs.rock2, g.right - 16, g.bottom - 22, 44, 44);
    }

    // 4. Raised Walkable Fishing Platform (with official grassy ramp!) on the left side of the pond
    drawFishingPlatform(g);

    // 5. Water Ripples inside the pond around the bobber
    for (let i = anim.ripples.length - 1; i >= 0; i--) {
      const rp = anim.ripples[i];
      rp.r += dt * 24;
      const a = Math.max(0, 1 - rp.r / rp.maxR);
      if (rp.r >= rp.maxR) {
        anim.ripples.splice(i, 1);
        continue;
      }
      ctx.strokeStyle = `rgba(235, 252, 250, ${(a * 0.78).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.52, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 6. Hero Focal Layer: Tree Stump + Blue Pawn sitting ATOP the raised platform (+ firewood beside cottage!)
    if (ready(imgs.woodRes)) {
      ctx.drawImage(imgs.woodRes, worldW - 158, 92, 34, 34);
    }
    if (ready(imgs.stump)) {
      ctx.drawImage(imgs.stump, Math.round(g.pawnX - 60), Math.round(g.pawnY - 112), 120, 160);
    }
    if (ready(imgs.pawnIdle)) {
      const f = Math.floor(t * 8) % 8;
      ctx.drawImage(imgs.pawnIdle, f * 192, 0, 192, 192, Math.round(g.pawnX - 74), Math.round(g.pawnY - 76), 148, 148);
    }

    // 7. Option B: Bespoke Tiny Swords 2px Pixel-Stepped Fishing Rod, Reel, Ornaments & Custom Bobber!
    const equippedRod = getEquippedRod();
    const rodId = equippedRod.id || DEFAULT_ROD_ID;
    anim.rodBend = Math.max(0, anim.rodBend - dt * 1.8);
    const isBiting = (snapshot?.mode === 'manual' && (manual.phase === 'bite' || manual.phase === 'reeling')) || anim.leapingFish;
    const bend = isBiting ? 9 + Math.sin(t * 18) * 3 : anim.rodBend * 10;

    // Grip sits cleanly inside the Pawn's outstretched right fist
    const P = 2;
    const buttX = Math.round(g.pawnX + 10);
    const buttY = Math.round(g.pawnY + 14 + Math.sin(t * 4) * 1);
    const rodTipX = Math.round(g.pawnX + 94);
    const rodTipY = Math.round(g.pawnY - 18 + bend);
    const rodCtrlX = Math.round(g.pawnX + 54);
    const rodCtrlY = Math.round(g.pawnY - 26 + bend * 0.35);

    const ROD_VISUALS = {
      wooden_rod: {
        gripA: '#5c3317', gripB: '#784421',
        shaft: u => (u < 0.5 ? '#a4663a' : '#c88a5b'),
        highlight: () => '#e7b98a',
        reelBody: '#b45309', reelShine: '#fde68a',
        rings: [0.42, 0.70], ringColor: '#d6d3d1', ringLoop: true,
        lineColor: '#f8f4e8',
      },
      bamboo_rod: {
        gripA: '#784421', gripB: '#9a5b2c',
        shaft: u => (Math.floor(u * 10) % 2 === 0 ? '#4ade80' : '#22c55e'),
        highlight: () => '#bbf7d0',
        reelBody: '#b45309', reelShine: '#fde68a',
        rings: [0.34, 0.58, 0.80], ringColor: '#166534', ringLoop: false,
        lineColor: '#ecfdf5',
      },
      carbon_rod: {
        gripA: '#0f172a', gripB: '#1e293b',
        shaft: u => (Math.floor(u * 12) % 2 === 0 ? '#334155' : '#4f73a8'),
        highlight: () => '#93c5fd',
        reelBody: '#64748b', reelShine: '#f8fafc',
        rings: [0.36, 0.62, 0.84], ringColor: '#facc15', ringLoop: true,
        lineColor: '#e2e8f0',
      },
      crystal_rod: {
        gripA: '#1d4ed8', gripB: '#1e3a8a',
        shaft: u => (u < 0.50 ? '#38bdf8' : u < 0.82 ? '#67e8f9' : '#e0f2fe'),
        highlight: () => '#ffffff',
        reelBody: '#60a5fa', reelShine: '#ffffff',
        rings: [0.40, 0.68], ringColor: '#e0f2fe', ringLoop: true,
        lineColor: '#e0f2fe',
      },
      golden_rod: {
        gripA: '#b91c1c', gripB: '#7f1d1d',
        shaft: u => (u < 0.55 ? '#d97706' : '#f59e0b'),
        highlight: () => '#fef08a',
        reelBody: '#fbbf24', reelShine: '#ffffff',
        rings: [0.36, 0.62, 0.84], ringColor: '#fef08a', ringLoop: true,
        lineColor: '#fef3c7',
      },
      astral_rod: {
        gripA: '#312e81', gripB: '#1e1b4b',
        shaft: u => (u < 0.48 ? '#6d28d9' : u < 0.78 ? '#8b5cf6' : '#38bdf8'),
        highlight: u => (u < 0.72 ? '#ddd6fe' : '#e0f2fe'),
        reelBody: '#f59e0b', reelShine: '#fef08a',
        rings: [0.38, 0.64, 0.84], ringColor: '#fde047', ringLoop: true,
        lineColor: '#bae6fd',
      },
    };
    const rv = ROD_VISUALS[rodId] || ROD_VISUALS.wooden_rod;

    // Sample quadratic rod curve onto crisp 2x2 pixel-art grid
    const rodPts = [];
    const seenPts = new Set();
    for (let i = 0; i <= 110; i++) {
      const u = i / 110;
      const inv = 1 - u;
      const rx0 = inv * inv * buttX + 2 * inv * u * rodCtrlX + u * u * rodTipX;
      const ry0 = inv * inv * buttY + 2 * inv * u * rodCtrlY + u * u * rodTipY;
      const gx = Math.round(rx0 / P) * P;
      const gy = Math.round(ry0 / P) * P;
      const key = `${gx},${gy}`;
      if (!seenPts.has(key)) {
        seenPts.add(key);
        rodPts.push({ x: gx, y: gy, u });
      }
    }

    // 7a. Chunky Tiny Swords dark-ink pixel outline (thicker at handle, tapered to tip)
    ctx.fillStyle = '#1c2330';
    for (const pt of rodPts) {
      const h = pt.u < 0.24 ? P * 2 : P;
      ctx.fillRect(pt.x - P, pt.y - P, P * 3, h + P * 2);
    }
    // 7b. Wrapped grip + multi-tone pixel shaft + top-edge specular highlight
    for (const pt of rodPts) {
      const u = pt.u;
      if (u < 0.17) {
        ctx.fillStyle = (Math.floor(u * 60) % 2 === 0) ? rv.gripA : rv.gripB;
        ctx.fillRect(pt.x, pt.y, P, P * 2);
      } else {
        ctx.fillStyle = rv.shaft(u);
        ctx.fillRect(pt.x, pt.y, P, u < 0.52 ? P * 2 : P);
        if (u > 0.20 && u < 0.90) {
          ctx.fillStyle = rv.highlight(u);
          ctx.fillRect(pt.x, pt.y, P, 1);
        }
      }
    }
    // 7c. Pixel fishing reel hanging cleanly under the grip
    const reelPt = rodPts[Math.min(rodPts.length - 1, Math.floor(rodPts.length * 0.20))];
    if (reelPt) {
      const rx = reelPt.x;
      const ry = reelPt.y + P * 2;
      ctx.fillStyle = '#1c2330';
      ctx.fillRect(rx - P, ry - 1, P * 4, P * 3 + 1);
      ctx.fillStyle = rv.reelBody;
      ctx.fillRect(rx, ry, P * 2, P * 2);
      ctx.fillStyle = rv.reelShine;
      ctx.fillRect(rx, ry, P, P);
    }
    // 7d. Segmented guide rings / bamboo nodes
    for (const ru of rv.rings) {
      const rp = rodPts[Math.floor(rodPts.length * ru)];
      if (!rp) continue;
      ctx.fillStyle = '#1c2330';
      ctx.fillRect(rp.x - 1, rp.y - 1, P + 2, P * 2 + 2);
      ctx.fillStyle = rv.ringColor;
      ctx.fillRect(rp.x, rp.y, P, P + 1);
      if (rv.ringLoop) ctx.fillRect(rp.x, rp.y + P + 1, P, P);
    }

    const tipPt = rodPts[rodPts.length - 1] || { x: rodTipX, y: rodTipY };
    const tx = tipPt.x;
    const ty = tipPt.y;

    const lineInWater = snapshot?.mode === 'auto' || manual.phase === 'waiting' || manual.phase === 'bite' || manual.phase === 'reeling';
    const bobX = Math.round(g.bobberX + (manual.phase === 'reeling' ? Math.sin(t * 16) * 5 : Math.sin(t * 1.5) * 2));
    const bobDip = manual.phase === 'bite' ? 4 + Math.sin(t * 24) * 2.5 : Math.sin(t * 2.6) * 1.6;
    const bobY = Math.round(g.bobberY + bobDip);

    // 7e. Crisp 1px pixel-stepped fishing line + bespoke pixel bobber
    if (lineInWater && !anim.leapingFish) {
      const sag = manual.phase === 'reeling' ? 4 : 14;
      const lx0 = tx + 1;
      const ly0 = ty + 1;
      const lcx = (lx0 + bobX) * 0.5;
      const lcy = (ly0 + bobY) * 0.5 + sag;
      ctx.fillStyle = rv.lineColor;
      for (let i = 0; i <= 90; i++) {
        const u = i / 90;
        const inv = 1 - u;
        const px = Math.round(inv * inv * lx0 + 2 * inv * u * lcx + u * u * bobX);
        const py = Math.round(inv * inv * ly0 + 2 * inv * u * lcy + u * u * (bobY - 5));
        ctx.fillRect(px, py, 1, 1);
      }

      // Bespoke Option B pixel bobber per rod!
      if (rodId === 'astral_rod') {
        ctx.fillStyle = '#1c2330';
        ctx.fillRect(bobX - 2, bobY - 9, 4, 3);
        ctx.fillRect(bobX - 6, bobY - 6, 12, 10);
        ctx.fillRect(bobX - 4, bobY + 3, 8, 3);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(bobX - 1, bobY - 7, 2, 2);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(bobX - 4, bobY - 4, 8, 4);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(bobX + 1, bobY - 4, 2, 2);
        ctx.fillStyle = '#8b5cf6';
        ctx.fillRect(bobX - 4, bobY, 8, 3);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(bobX - 2, bobY + 2, 4, 2);
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(bobX - 9, bobY + 4, 5, 2);
        ctx.fillRect(bobX + 4, bobY + 4, 5, 2);
      } else if (rodId === 'bamboo_rod') {
        ctx.fillStyle = '#1c2330';
        ctx.fillRect(bobX - 6, bobY - 5, 12, 9);
        ctx.fillStyle = '#34d399';
        ctx.fillRect(bobX - 4, bobY - 3, 8, 4);
        ctx.fillStyle = '#a7f3d0';
        ctx.fillRect(bobX - 2, bobY - 3, 4, 2);
        ctx.fillStyle = '#f0fdfa';
        ctx.fillRect(bobX - 3, bobY + 1, 6, 2);
        ctx.fillStyle = '#dcfaf6';
        ctx.fillRect(bobX - 8, bobY + 3, 4, 2);
        ctx.fillRect(bobX + 4, bobY + 3, 4, 2);
      } else if (rodId === 'carbon_rod') {
        ctx.fillStyle = '#1c2330';
        ctx.fillRect(bobX - 4, bobY - 8, 8, 13);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(bobX - 2, bobY - 6, 4, 5);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(bobX, bobY - 6, 2, 2);
        ctx.fillStyle = '#334155';
        ctx.fillRect(bobX - 2, bobY - 1, 4, 4);
        ctx.fillStyle = '#dcfaf6';
        ctx.fillRect(bobX - 8, bobY + 3, 4, 2);
        ctx.fillRect(bobX + 4, bobY + 3, 4, 2);
      } else if (rodId === 'crystal_rod') {
        ctx.fillStyle = '#1c2330';
        ctx.fillRect(bobX - 2, bobY - 8, 4, 15);
        ctx.fillRect(bobX - 5, bobY - 5, 10, 9);
        ctx.fillStyle = '#67e8f9';
        ctx.fillRect(bobX - 3, bobY - 3, 6, 4);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(bobX - 1, bobY - 6, 2, 3);
        ctx.fillStyle = '#c084fc';
        ctx.fillRect(bobX - 3, bobY + 1, 6, 2);
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(bobX - 8, bobY + 3, 4, 2);
        ctx.fillRect(bobX + 4, bobY + 3, 4, 2);
      } else if (rodId === 'golden_rod') {
        ctx.fillStyle = '#1c2330';
        ctx.fillRect(bobX - 6, bobY - 7, 12, 12);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(bobX - 4, bobY - 5, 2, 2);
        ctx.fillRect(bobX - 1, bobY - 5, 2, 2);
        ctx.fillRect(bobX + 2, bobY - 5, 2, 2);
        ctx.fillRect(bobX - 4, bobY - 3, 8, 3);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(bobX - 4, bobY, 8, 3);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(bobX - 8, bobY + 3, 4, 2);
        ctx.fillRect(bobX + 4, bobY + 3, 4, 2);
      } else {
        ctx.fillStyle = '#1c2330';
        ctx.fillRect(bobX - 5, bobY - 6, 10, 11);
        ctx.fillStyle = '#e04f4f';
        ctx.fillRect(bobX - 3, bobY - 4, 6, 4);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(bobX + 1, bobY - 4, 2, 2);
        ctx.fillStyle = '#f8f4e8';
        ctx.fillRect(bobX - 3, bobY, 6, 3);
        ctx.fillStyle = '#dcfaf6';
        ctx.fillRect(bobX - 8, bobY + 3, 4, 2);
        ctx.fillRect(bobX + 4, bobY + 3, 4, 2);
      }

      if (t >= anim.nextRippleAt) {
        spawnRipple(bobX, bobY + 3, manual.phase === 'bite' ? 28 : 20);
        anim.nextRippleAt = t + (manual.phase === 'bite' ? 0.35 : 2.4);
      }
    }

    // Bite "!" Speech Bubble above the Pawn
    if (snapshot?.mode === 'manual' && manual.phase === 'bite') {
      const bx = Math.round(g.pawnX);
      const by = Math.round(g.pawnY - 44 + Math.sin(t * 18) * 2);
      ctx.fillStyle = '#1c2330';
      ctx.fillRect(bx - 8, by - 12, 16, 20);
      ctx.fillStyle = '#ffe066';
      ctx.fillRect(bx - 6, by - 10, 12, 16);
      ctx.fillStyle = '#d64545';
      ctx.fillRect(bx - 2, by - 8, 4, 8);
      ctx.fillRect(bx - 2, by + 2, 4, 3);
    }

    // 7. Real 9-Frame Tiny Swords Water Splash FX (Water Splash.png: 1728x192)
    if (ready(imgs.splash)) {
      for (let i = anim.splashes.length - 1; i >= 0; i--) {
        const sp = anim.splashes[i];
        sp.t += dt;
        const idx = Math.floor((sp.t / sp.dur) * 9);
        if (idx >= 9) {
          anim.splashes.splice(i, 1);
          continue;
        }
        ctx.drawImage(imgs.splash, idx * 192, 0, 192, 192, sp.x - 48, sp.y - 54, 96, 96);
      }
    }

    // 8. Leaping Caught Pixel Fish Arc!
    if (anim.leapingFish) {
      const lf = anim.leapingFish;
      lf.t += dt;
      const p = Math.min(1, lf.t / lf.dur);
      const lx = lf.startX + (lf.endX - lf.startX) * p;
      const ly = lf.startY + (lf.endY - lf.startY) * p - Math.sin(p * Math.PI) * 76;
      renderFishToCanvas(ctx, lf.fish, {
        x: lx - 24,
        y: ly - 15,
        scale: 3,
        shiny: lf.shiny,
        flipX: true,
      });
      if (p >= 1) anim.leapingFish = null;
    }

    // 9. Foreground Framing Layer (larger bottom-corner bushes + soft drifting cloud shadow + subtle depth vignette!)
    if (ready(imgs.bush2)) {
      const f = Math.floor(t * 6 + 3) % 8;
      ctx.drawImage(imgs.bush2, f * 128, 0, 128, 128, -28, WORLD_H - 84, 108, 108);
      ctx.drawImage(imgs.bush2, ((f + 4) % 8) * 128, 0, 128, 128, worldW - 82, WORLD_H - 82, 110, 110);
    }
    if (ready(imgs.bush3)) {
      const f = Math.floor(t * 5.2 + 1) % 8;
      ctx.drawImage(imgs.bush3, f * 128, 0, 128, 128, 28, WORLD_H - 60, 76, 76);
    }

    // Gentle drifting cloud shadow gliding softly across the woodland clearing (classic RPG atmosphere)
    const cloudShadowX = ((t * 9) % (worldW + 240)) - 120;
    ctx.save();
    ctx.fillStyle = 'rgba(20, 42, 48, 0.08)';
    ctx.beginPath();
    ctx.ellipse(cloudShadowX, WORLD_H * 0.44, 86, 36, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ---------- Encyclopedia (Dex) Overlay ----------
  function selectDexFilter(filter) {
    dexFilter = filter;
    selectedFishId = null;
    selectedRodId = null;
    previewShiny = false;
    compPopOpen = false;
    renderDexFilters();
    renderDexGrid();
    $('[data-el="dex-grid"]').scrollTop = 0;
  }

  function renderDexFilters() {
    const el = $('[data-el="dex-filters"]');
    const items = [
      { key: 'all', label: '全部' },
      ...RARITY_ORDER.map(k => ({ key: k, label: RARITIES[k].label })),
      { key: 'shiny', label: '闪光' },
      { key: 'easter', label: '彩蛋' },
    ];
    el.innerHTML = items
      .map(it => `<button type="button" class="pf-chip ${dexFilter === it.key ? 'active' : ''}" data-filter="${it.key}">${it.label}</button>`)
      .join('');
    for (const btn of el.querySelectorAll('.pf-chip')) {
      btn.addEventListener('click', ev => {
        ev.stopPropagation();
        selectDexFilter(btn.dataset.filter);
      });
    }
  }

  function renderDexDetail() {
    const detailEl = $('[data-el="dex-detail"]');
    const gridEl = $('[data-el="dex-grid"]');
    const bodyEl = $('[data-el="detail-body"]');

    if (dexFilter === 'easter') {
      if (!selectedRodId || !ROD_BY_ID[selectedRodId]) {
        detailEl.classList.remove('show');
        gridEl.classList.remove('has-detail');
        return;
      }
      const rod = ROD_BY_ID[selectedRodId];
      const owned = getOwnedRods();
      const unlocked = Boolean(rod.starter || owned[rod.id]);
      const equipped = getEquippedRod().id === rod.id;
      const r = RARITIES[rod.rarity];

      detailEl.classList.add('show');
      gridEl.classList.add('has-detail');
      detailCtx.clearRect(0, 0, 48, 30);
      renderRodToCanvas(detailCtx, rod, { x: 0, y: 0, scale: 3, silhouette: !unlocked });

      const tags = [
        `<span class="pf-tag pf-tag-${rod.rarity}">${r.label}</span>`,
        '<span class="pf-tag pf-tag-easter">彩蛋鱼竿</span>',
      ];
      if (!unlocked) {
        bodyEl.innerHTML = `
          <div class="pf-dex-detail-top"><strong>未获得</strong>${tags.join('')}</div>
          <div class="pf-dex-desc">自动挂机或手动钓鱼时均有几率意外钓起该彩蛋鱼竿。</div>
          <div class="pf-rod-perk">效果：${rod.perkText}</div>
        `;
      } else {
        const btnHtml = equipped
          ? '<button type="button" class="pf-equip-btn active" disabled>使用中</button>'
          : '<button type="button" class="pf-equip-btn" data-el="equip-rod-btn">装备</button>';
        bodyEl.innerHTML = `
          <div class="pf-dex-detail-top"><strong>${rod.name}</strong>${tags.join('')}${btnHtml}</div>
          <div class="pf-dex-desc">${rod.desc}</div>
          <div class="pf-rod-perk">${rod.perkText}</div>
        `;
        const eqBtn = bodyEl.querySelector('[data-el="equip-rod-btn"]');
        if (eqBtn) {
          eqBtn.addEventListener('click', ev => {
            ev.stopPropagation();
            if (snapshot) snapshot = { ...snapshot, equippedRodId: rod.id };
            onAction({ type: 'equip_rod', rodId: rod.id });
            renderDexGrid();
            renderDexDetail();
          });
        }
      }
      return;
    }

    if (!selectedFishId || !FISH_BY_ID[selectedFishId]) {
      detailEl.classList.remove('show');
      gridEl.classList.remove('has-detail');
      return;
    }
    const fish = FISH_BY_ID[selectedFishId];
    const rec = snapshot?.dex?.[fish.id] || null;
    const r = RARITIES[fish.rarity];
    const unlocked = Boolean(rec);
    const hasShiny = Boolean(rec && rec.shinyCount > 0);
    const showShiny = unlocked && hasShiny && previewShiny;

    detailEl.classList.add('show');
    gridEl.classList.add('has-detail');
    detailCtx.clearRect(0, 0, 48, 30);
    renderFishToCanvas(detailCtx, fish, { x: 0, y: 0, scale: 3, shiny: showShiny, silhouette: !unlocked });

    const tags = [`<span class="pf-tag pf-tag-${fish.rarity}">${r.label}</span>`];
    if (showShiny) tags.push('<button type="button" class="pf-tag pf-tag-shiny pf-tag-btn" data-el="toggle-shiny" title="点击切换普通形态">闪光</button>');
    else if (hasShiny) tags.push('<button type="button" class="pf-tag pf-tag-shiny pf-tag-btn" data-el="toggle-shiny" title="点击切换闪光形态">切换闪光</button>');
    if (rec?.crown === 'gold') tags.push('<span class="pf-tag pf-tag-crown">金冠</span>');
    else if (rec?.crown === 'silver') tags.push('<span class="pf-tag pf-tag-crown">银冠</span>');

    if (!unlocked) {
      bodyEl.innerHTML = `
        <div class="pf-dex-detail-top"><strong>未收录</strong>${tags.join('')}</div>
        <div class="pf-dex-desc">继续垂钓即可解锁该鱼种图鉴。</div>
        <div class="pf-dex-kv"><span>栖息 ${fish.habitat}</span><span>体型 ${fish.minCm}-${fish.maxCm}cm</span></div>
      `;
    } else {
      const mastery = getFishMastery(fish, rec.count);
      const starsHtml = Array.from({ length: 5 }, (_, i) => {
        const cls = i < mastery.stars ? (mastery.stars >= 5 ? 'st-max' : 'st-on') : 'st-off';
        return `<span class="${cls}">★</span>`;
      }).join('');
      const progText = mastery.nextTarget ? `${rec.count}/${mastery.nextTarget}` : '已满星';
      const rawComps = Array.isArray(snapshot?.companions) ? snapshot.companions : [];
      const compSlots = [rawComps[0] || null, rawComps[1] || null, rawComps[2] || null];
      const activeSlotIdx = compSlots.findIndex(c => c && c.fishId === fish.id);
      const isCompanion = activeSlotIdx >= 0;
      const slotBtnsHtml = [0, 1, 2].map(si => {
        const occ = compSlots[si];
        const occFish = occ && FISH_BY_ID[occ.fishId];
        const isFilled = Boolean(occFish);
        const isSelf = isFilled && occ.fishId === fish.id;
        const tip = isSelf
          ? `${si + 1}号位：${occFish.name}（当前伴游 · 点击取消）`
          : isFilled
            ? `${si + 1}号位：${occFish.name}（点击替换）`
            : `${si + 1}号位：空置（点击放入）`;
        return `<button type="button" class="pf-comp-slot${isFilled ? ' filled' : ''}" data-comp-slot="${si}" title="${tip}" aria-label="${tip}">${si + 1}</button>`;
      }).join('');
      const compBtnHtml = mastery.stars >= 5
        ? `<span class="pf-comp-wrap${compPopOpen ? ' open' : ''}" data-el="comp-wrap">
            <div class="pf-comp-pop" data-el="comp-pop" role="group" aria-label="选择伴游位置">
              <div class="pf-comp-pop-box">${slotBtnsHtml}</div>
            </div>
            <button type="button" class="pf-comp-btn${isCompanion ? ' active' : ''}" data-el="toggle-companion" aria-expanded="${compPopOpen ? 'true' : 'false'}" title="点击选择 1 / 2 / 3 号伴游位置">${isCompanion ? `伴游中 #${activeSlotIdx + 1}` : '池塘伴游'}</button>
          </span>`
        : '';
      const loreHtml = mastery.stars >= 4
        ? `<div class="pf-dex-lore">✦ 秘闻：${getFishLore(fish)}</div>`
        : '<div class="pf-dex-lore-hint">4★ 解锁隐藏秘闻 · 5★ 解锁池塘伴游</div>';

      bodyEl.innerHTML = `
        <div class="pf-dex-detail-top"><strong>${fish.name}</strong>${tags.join('')}${compBtnHtml}</div>
        <div class="pf-dex-desc">${fish.desc}</div>
        ${loreHtml}
        <div class="pf-star-row">
          <span class="pf-dex-stars">${starsHtml}</span>
          <span class="pf-star-bar"><span class="pf-star-fill${mastery.stars >= 5 ? ' max' : ''}" style="display:block;width:${Math.round(mastery.progress * 100)}%"></span></span>
          <span class="pf-star-num">${progText}</span>
          <span class="pf-dex-kv" style="margin-left:auto"><span>最大 ${rec.maxCm}cm</span><span>闪光 ${rec.shinyCount}</span></span>
        </div>
      `;
      const toggleBtn = bodyEl.querySelector('[data-el="toggle-shiny"]');
      if (toggleBtn) {
        toggleBtn.addEventListener('click', ev => {
          ev.stopPropagation();
          previewShiny = !previewShiny;
          if (isCompanion) {
            if (snapshot) {
              const nextSlots = [compSlots[0], compSlots[1], compSlots[2]];
              if (nextSlots[activeSlotIdx]) nextSlots[activeSlotIdx] = { ...nextSlots[activeSlotIdx], shiny: Boolean(hasShiny && previewShiny) };
              snapshot = { ...snapshot, companions: nextSlots };
            }
            onAction({ type: 'toggle_companion', fishId: fish.id, shiny: previewShiny, updateShinyOnly: true });
          }
          renderDexDetail();
        });
      }
      const compBtn = bodyEl.querySelector('[data-el="toggle-companion"]');
      if (compBtn) {
        compBtn.addEventListener('click', ev => {
          ev.stopPropagation();
          compPopOpen = !compPopOpen;
          renderDexDetail();
        });
      }
      bodyEl.querySelectorAll('[data-comp-slot]').forEach(slotBtn => {
        slotBtn.addEventListener('click', ev => {
          ev.stopPropagation();
          const slot = Number(slotBtn.getAttribute('data-comp-slot'));
          if (!Number.isInteger(slot) || slot < 0 || slot > 2) return;
          const wantShiny = Boolean(hasShiny && previewShiny);
          if (snapshot) {
            const nextSlots = [compSlots[0], compSlots[1], compSlots[2]];
            const curIdx = nextSlots.findIndex(c => c && c.fishId === fish.id);
            if (curIdx === slot) {
              if (nextSlots[slot].shiny !== wantShiny) nextSlots[slot] = { fishId: fish.id, shiny: wantShiny };
              else nextSlots[slot] = null;
            } else {
              if (curIdx >= 0) nextSlots[curIdx] = null;
              nextSlots[slot] = { fishId: fish.id, shiny: wantShiny };
            }
            snapshot = { ...snapshot, companions: nextSlots };
          }
          compPopOpen = false;
          onAction({ type: 'toggle_companion', fishId: fish.id, shiny: wantShiny, slot });
          renderDexDetail();
        });
      });
    }
  }

  function renderDexGrid() {
    const grid = $('[data-el="dex-grid"]');
    grid.innerHTML = '';

    if (dexFilter === 'easter') {
      const owned = getOwnedRods();
      const equippedId = getEquippedRod().id;
      const unlockedRods = ROD_LIST.filter(r => r.starter || owned[r.id]).length;
      $('[data-el="dex-stat"]').textContent = `彩蛋 ${unlockedRods}/${ROD_LIST.length}`;

      const frag = document.createDocumentFragment();
      for (const rod of ROD_LIST) {
        const rec = owned[rod.id] || null;
        const unlocked = Boolean(rod.starter || rec);
        const isEquipped = equippedId === rod.id;
        const r = RARITIES[rod.rarity];

        const card = document.createElement('button');
        card.type = 'button';
        card.className = `pf-dex-card${unlocked ? '' : ' locked'}${isEquipped ? ' equipped-rod' : ''}${selectedRodId === rod.id ? ' selected' : ''}`;

        const bar = document.createElement('span');
        bar.className = `pf-dex-bar ${rod.rarity}`;
        bar.setAttribute('aria-hidden', 'true');
        card.appendChild(bar);

        if (isEquipped) {
          const eq = document.createElement('span');
          eq.className = 'pf-dex-eq-mark';
          eq.textContent = '使用中';
          card.appendChild(eq);
        }
        if (unlocked && rec && rec.unseen) {
          const nb = document.createElement('span');
          nb.className = 'pf-dex-new';
          nb.textContent = 'NEW';
          card.appendChild(nb);
        }

        const cv = document.createElement('canvas');
        cv.width = 32;
        cv.height = 20;
        cv.setAttribute('aria-hidden', 'true');
        const c2 = cv.getContext('2d');
        c2.imageSmoothingEnabled = false;
        renderRodToCanvas(c2, rod, { x: 0, y: 0, scale: 2, silhouette: !unlocked });
        card.appendChild(cv);

        const nm = document.createElement('span');
        nm.className = 'pf-dex-name';
        nm.textContent = unlocked ? rod.name : '???';
        card.appendChild(nm);

        const mt = document.createElement('span');
        mt.className = 'pf-dex-meta';
        mt.textContent = isEquipped ? '已装备' : unlocked ? '点开装备' : r.label;
        card.appendChild(mt);

        card.addEventListener('click', ev => {
          ev.stopPropagation();
          if (rec && rec.unseen) {
            rec.unseen = false;
            onAction({ type: 'mark_rod_seen', rodId: rod.id });
          }
          if (selectedRodId === rod.id) {
            selectedRodId = null;
          } else {
            selectedRodId = rod.id;
          }
          renderDexGrid();
          renderDexDetail();
        });
        frag.appendChild(card);
      }
      grid.appendChild(frag);
      renderDexDetail();
      return;
    }

    const dex = snapshot?.dex || {};
    const total = FISH_LIST.length;
    const unlockedCount = Object.keys(dex).length;

    const filtered = FISH_LIST.filter(f => {
      const rec = dex[f.id];
      if (dexFilter === 'all') return true;
      if (dexFilter === 'shiny') return Boolean(rec && rec.shinyCount > 0);
      return f.rarity === dexFilter;
    });

    const statEl = $('[data-el="dex-stat"]');
    if (dexFilter === 'all') {
      statEl.textContent = `全部 ${unlockedCount}/${total}`;
    } else if (dexFilter === 'shiny') {
      statEl.textContent = `闪光 ${filtered.length}/${total}`;
    } else {
      const rarityLabel = RARITIES[dexFilter]?.label || dexFilter;
      const rarityUnlocked = filtered.filter(f => Boolean(dex[f.id])).length;
      statEl.textContent = `${rarityLabel} ${rarityUnlocked}/${filtered.length}`;
    }

    if (!filtered.length) {
      grid.innerHTML = '<div class="pf-empty" style="grid-column:1/-1">暂无匹配鱼种</div>';
      renderDexDetail();
      return;
    }

    const frag = document.createDocumentFragment();
    for (const fish of filtered) {
      const rec = dex[fish.id];
      const unlocked = Boolean(rec);
      const hasShiny = Boolean(rec && rec.shinyCount > 0);
      const r = RARITIES[fish.rarity];

      const showCardShiny = dexFilter === 'shiny' && hasShiny;
      const mastery = unlocked ? getFishMastery(fish, rec.count) : { stars: 0 };
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `pf-dex-card fish-card${unlocked ? '' : ' locked'}${mastery.stars >= 5 ? ' mastered' : ''}${showCardShiny ? ' shiny-view' : ''}${selectedFishId === fish.id ? ' selected' : ''}`;

      const bar = document.createElement('span');
      bar.className = `pf-dex-bar ${fish.rarity}`;
      bar.setAttribute('aria-hidden', 'true');
      card.appendChild(bar);

      if (unlocked && hasShiny) {
        const sm = document.createElement('span');
        sm.className = 'pf-dex-shiny-mark';
        sm.textContent = '✦';
        sm.title = '已解锁闪光异色';
        card.appendChild(sm);
      }

      if (unlocked && rec.unseen) {
        const nb = document.createElement('span');
        nb.className = 'pf-dex-new';
        nb.textContent = 'NEW';
        card.appendChild(nb);
      } else if (unlocked && mastery.stars >= 3) {
        // Style 2: Pure 9x9 pixel gem corner icon (3★ Emerald, 4★ Sapphire, 5★ Prismatic Diamond — zero text!)
        const gem = document.createElement('canvas');
        gem.className = 'pf-dex-gem';
        gem.width = 18;
        gem.height = 18;
        gem.setAttribute('aria-hidden', 'true');
        const gctx = gem.getContext('2d');
        gctx.imageSmoothingEnabled = false;
        renderMasteryGem(gctx, mastery.stars, { x: 0, y: 0, scale: 2 });
        card.appendChild(gem);
      }

      const cv = document.createElement('canvas');
      cv.width = 32;
      cv.height = 20;
      cv.setAttribute('aria-hidden', 'true');
      const c2 = cv.getContext('2d');
      c2.imageSmoothingEnabled = false;
      renderFishToCanvas(c2, fish, { x: 0, y: 0, scale: 2, shiny: showCardShiny, silhouette: !unlocked });
      card.appendChild(cv);

      const nm = document.createElement('span');
      nm.className = 'pf-dex-name';
      nm.textContent = unlocked ? fish.name : '???';
      card.appendChild(nm);

      if (!unlocked) {
        const mt = document.createElement('span');
        mt.className = 'pf-dex-meta';
        mt.textContent = r.label;
        card.appendChild(mt);
      }

      card.addEventListener('click', ev => {
        ev.stopPropagation();
        if (rec && rec.unseen) {
          rec.unseen = false;
          onAction({ type: 'mark_dex_seen', fishId: fish.id });
        }
        if (selectedFishId === fish.id) {
          selectedFishId = null;
        } else {
          selectedFishId = fish.id;
          previewShiny = showCardShiny;
        }
        compPopOpen = false;
        renderDexGrid();
        renderDexDetail();
      });
      frag.appendChild(card);
    }
    grid.appendChild(frag);
    renderDexDetail();
  }

  function resetDexView() {
    syncUiScale();
    selectDexFilter('all');
    $('[data-el="dex-filters"]').scrollLeft = 0;
  }

  function setDexOpen(next) {
    dexOpen = Boolean(next);
    if (dexOpen && lootOpen) setLootOpen(false);
    if (dexOpen && houseOpen) setHouseOpen(false);
    $('[data-el="dex-overlay"]').classList.toggle('open', dexOpen);
    if (dexOpen) resetDexView();
  }

  // ---------- Fisherman's Cottage Trophy Wall (Option 3) ----------
  function selectHouseFilter(filter) {
    houseFilter = filter;
    selectedBadgeId = null;
    renderHouseFilters();
    renderHouseGrid();
    $('[data-el="badge-grid"]').scrollTop = 0;
  }

  function renderHouseFilters() {
    const el = $('[data-el="house-filters"]');
    const items = [
      { key: 'all', label: '全部' },
      { key: 'set', label: '生态套装' },
      { key: 'hidden', label: '隐藏彩蛋' },
    ];
    el.innerHTML = items
      .map(it => `<button type="button" class="pf-chip ${houseFilter === it.key ? 'active' : ''}" data-hfilter="${it.key}">${it.label}</button>`)
      .join('');
    for (const btn of el.querySelectorAll('.pf-chip')) {
      btn.addEventListener('click', ev => {
        ev.stopPropagation();
        selectHouseFilter(btn.dataset.hfilter);
      });
    }
  }

  function renderHouseDetail() {
    const detailEl = $('[data-el="house-detail"]');
    const gridEl = $('[data-el="badge-grid"]');
    const bodyEl = $('[data-el="house-detail-body"]');
    if (!selectedBadgeId || !BADGE_BY_ID[selectedBadgeId]) {
      detailEl.classList.remove('show');
      gridEl.classList.remove('has-detail');
      return;
    }
    const badge = BADGE_BY_ID[selectedBadgeId];
    const owned = getOwnedBadges();
    const unlocked = Boolean(owned[badge.id]);
    const equipped = snapshot?.equippedBadgeId === badge.id;
    const r = RARITIES[badge.rarity];
    const dex = snapshot?.dex || {};
    const prog = checkBadgeProgress(badge, dex, snapshot?.stats);

    detailEl.classList.add('show');
    gridEl.classList.add('has-detail');
    badgeDetailCtx.clearRect(0, 0, 36, 36);
    renderBadgeToCanvas(badgeDetailCtx, badge, { x: 0, y: 0, scale: 3, silhouette: !unlocked });

    const tags = [
      `<span class="pf-tag pf-tag-${badge.rarity}">${r.label}</span>`,
      `<span class="pf-tag pf-tag-easter">${badge.hidden ? '隐藏彩蛋' : '生态套装'}</span>`,
    ];

    if (!unlocked) {
      const titleText = badge.hidden ? '未发现隐藏徽章' : `${badge.name} (${prog.current}/${prog.total})`;
      const descText = badge.hidden ? (badge.hint || '继续探索海洋与池塘即可触发。') : badge.desc;
      let checklistHtml = '';
      if (Array.isArray(badge.requiredIds) && badge.requiredIds.length <= 8) {
        const pills = badge.requiredIds.map(id => {
          const f = FISH_BY_ID[id];
          const got = Boolean(dex[id]);
          return `<span class="pf-set-pill${got ? ' got' : ''}">${got ? '✓' : '○'} ${f ? f.name : id}</span>`;
        });
        checklistHtml = `<div class="pf-set-list">${pills.join('')}</div>`;
      }
      bodyEl.innerHTML = `
        <div class="pf-dex-detail-top"><strong>${titleText}</strong>${tags.join('')}</div>
        <div class="pf-dex-desc">${descText}</div>
        ${checklistHtml}
      `;
    } else {
      const btnHtml = equipped
        ? '<button type="button" class="pf-equip-btn unequip" data-el="equip-badge-btn">卸下旗帜</button>'
        : '<button type="button" class="pf-equip-btn" data-el="equip-badge-btn">佩戴旗帜</button>';
      const offlineOn = Boolean(snapshot?.offlineFishingEnabled);
      const offlineRowHtml = badge.hasOfflineToggle
        ? `<div class="pf-offline-row">
            <span class="pf-offline-label">离线挂机（关机 / 退出继续）</span>
            <button type="button" class="pf-offline-switch${offlineOn ? ' on' : ''}" data-el="offline-toggle-btn" role="switch" aria-checked="${offlineOn ? 'true' : 'false'}">
              <span class="pf-offline-knob" aria-hidden="true"></span>
              <span>${offlineOn ? '已开启' : '已关闭'}</span>
            </button>
          </div>`
        : '';
      bodyEl.innerHTML = `
        <div class="pf-dex-detail-top"><strong>${badge.name}</strong>${tags.join('')}${btnHtml}</div>
        <div class="pf-dex-desc">${badge.desc}</div>
        ${offlineRowHtml}
      `;
      const eqBtn = bodyEl.querySelector('[data-el="equip-badge-btn"]');
      if (eqBtn) {
        eqBtn.addEventListener('click', ev => {
          ev.stopPropagation();
          const nextId = equipped ? null : badge.id;
          if (snapshot) snapshot = { ...snapshot, equippedBadgeId: nextId };
          onAction({ type: 'equip_badge', badgeId: nextId });
          renderHouseGrid();
          renderHouseDetail();
        });
      }
      const offBtn = bodyEl.querySelector('[data-el="offline-toggle-btn"]');
      if (offBtn) {
        offBtn.addEventListener('click', ev => {
          ev.stopPropagation();
          const nextEnabled = !Boolean(snapshot?.offlineFishingEnabled);
          if (snapshot) snapshot = { ...snapshot, offlineFishingEnabled: nextEnabled };
          onAction({ type: 'set_offline_fishing', enabled: nextEnabled });
          renderHouseGrid();
          renderHouseDetail();
        });
      }
    }
  }

  function renderHouseGrid() {
    const owned = getOwnedBadges();
    const dex = snapshot?.dex || {};
    const eqBadge = getEquippedBadge();
    const filtered = BADGE_LIST.filter(b => {
      if (houseFilter === 'all') return true;
      return b.group === houseFilter;
    });
    const unlockedFiltered = filtered.filter(b => Boolean(owned[b.id])).length;
    const labelPrefix = houseFilter === 'set' ? '生态套装' : houseFilter === 'hidden' ? '隐藏彩蛋' : '荣誉';
    $('[data-el="house-stat"]').textContent = `${labelPrefix} ${unlockedFiltered}/${filtered.length}`;
    $('[data-el="house-equipped"]').textContent = eqBadge ? `旗帜：${eqBadge.name}` : '未佩戴旗帜';

    const grid = $('[data-el="badge-grid"]');
    grid.innerHTML = '';
    const frag = document.createDocumentFragment();
    for (const badge of filtered) {
      const rec = owned[badge.id] || null;
      const unlocked = Boolean(rec);
      const isEquipped = snapshot?.equippedBadgeId === badge.id;
      const prog = checkBadgeProgress(badge, dex, snapshot?.stats);
      const offlineOn = Boolean(badge.hasOfflineToggle && snapshot?.offlineFishingEnabled);

      const card = document.createElement('button');
      card.type = 'button';
      card.className = `pf-badge-card${unlocked ? '' : ' locked'}${isEquipped ? ' equipped-badge' : ''}${selectedBadgeId === badge.id ? ' selected' : ''}`;

      const bar = document.createElement('span');
      bar.className = `pf-dex-bar ${badge.rarity}`;
      bar.setAttribute('aria-hidden', 'true');
      card.appendChild(bar);

      if (isEquipped) {
        const eq = document.createElement('span');
        eq.className = 'pf-dex-eq-mark';
        eq.textContent = '佩戴中';
        card.appendChild(eq);
      }
      if (unlocked && rec.unseen) {
        const nb = document.createElement('span');
        nb.className = 'pf-dex-new';
        nb.textContent = 'NEW';
        card.appendChild(nb);
      } else if (unlocked && badge.hasOfflineToggle) {
        const op = document.createElement('span');
        op.className = `pf-offline-pill${offlineOn ? ' on' : ''}`;
        op.textContent = offlineOn ? '离线开' : '离线关';
        card.appendChild(op);
      }

      const cv = document.createElement('canvas');
      cv.width = 24;
      cv.height = 24;
      cv.setAttribute('aria-hidden', 'true');
      const c2 = cv.getContext('2d');
      c2.imageSmoothingEnabled = false;
      renderBadgeToCanvas(c2, badge, { x: 0, y: 0, scale: 2, silhouette: !unlocked });
      card.appendChild(cv);

      const nm = document.createElement('span');
      nm.className = 'pf-dex-name';
      nm.textContent = (unlocked || !badge.hidden) ? badge.name : '???';
      card.appendChild(nm);

      const mt = document.createElement('span');
      mt.className = 'pf-dex-meta';
      mt.textContent = isEquipped
        ? '旗帜展示中'
        : unlocked
          ? (badge.hasOfflineToggle ? (offlineOn ? '离线挂机中' : '点此开启') : '已解锁')
          : badge.hidden
            ? '隐藏彩蛋'
            : `${prog.current}/${prog.total}`;
      card.appendChild(mt);

      card.addEventListener('click', ev => {
        ev.stopPropagation();
        if (rec && rec.unseen) {
          rec.unseen = false;
          onAction({ type: 'mark_badge_seen', badgeId: badge.id });
        }
        selectedBadgeId = selectedBadgeId === badge.id ? null : badge.id;
        renderHouseGrid();
        renderHouseDetail();
      });
      frag.appendChild(card);
    }
    grid.appendChild(frag);
    renderHouseDetail();
  }

  function resetHouseView() {
    syncUiScale();
    selectHouseFilter('all');
    $('[data-el="house-filters"]').scrollLeft = 0;
  }

  function setHouseOpen(next) {
    houseOpen = Boolean(next);
    if (houseOpen && dexOpen) setDexOpen(false);
    if (houseOpen && lootOpen) setLootOpen(false);
    $('[data-el="house-overlay"]').classList.toggle('open', houseOpen);
    if (houseOpen) {
      hoverHouse = false;
      canvas.style.cursor = '';
      resetHouseView();
    }
  }

  function formatOfflineDuration(ms) {
    const totalMin = Math.max(1, Math.round((Number(ms) || 0) / 60000));
    const days = Math.floor(totalMin / 1440);
    const hours = Math.floor((totalMin % 1440) / 60);
    const mins = totalMin % 60;
    if (days > 0) return hours > 0 ? `${days}天${hours}小时` : `${days}天`;
    if (hours > 0) return mins > 0 ? `${hours}小时${mins}分` : `${hours}小时`;
    return `${mins}分钟`;
  }

  function updateLootButton() {
    const btn = $('[data-el="loot-btn"]');
    const badge = $('[data-el="loot-badge"]');
    const list = Array.isArray(snapshot?.autoInbox) ? snapshot.autoInbox : [];
    const offCount = Number(snapshot?.offlineSummary?.count) || 0;
    const count = Math.max(list.length, offCount);
    btn.classList.toggle('show', count > 0);
    badge.textContent = count > 99 ? '99+' : String(count);
  }

  function setLootOpen(next) {
    lootOpen = Boolean(next);
    $('[data-el="loot-overlay"]').classList.toggle('open', lootOpen);
    if (lootOpen) syncUiScale();
  }

  function openAutoLootLog() {
    const items = Array.isArray(snapshot?.autoInbox) ? [...snapshot.autoInbox] : [];
    const offSum = snapshot?.offlineSummary && Number(snapshot.offlineSummary.count) > 0
      ? { ...snapshot.offlineSummary }
      : null;
    if (!items.length && !offSum) return;

    // Immediately clear inbox so the button disappears on this single click and next session starts fresh!
    pendingLootClearSeq = Number(snapshot?.lastAutoSeq) || 0;
    if (snapshot) snapshot = { ...snapshot, autoInbox: [], offlineSummary: null };
    updateLootButton();
    onAction({ type: 'clear_auto_inbox' });

    const listEl = $('[data-el="loot-list"]');
    const totalCount = Math.max(items.length, offSum ? offSum.count : 0);
    $('[data-el="loot-sub"]').textContent = offSum ? `共 ${totalCount} 条（含离线）` : `本次共 ${totalCount} 条`;
    listEl.innerHTML = '';

    const frag = document.createDocumentFragment();
    if (offSum) {
      const banner = document.createElement('div');
      banner.className = 'pf-loot-offline-banner';
      const bits = [];
      if (offSum.newSpecies > 0) bits.push(`新图鉴 ${offSum.newSpecies}`);
      if (offSum.shinyCount > 0) bits.push(`闪光 ${offSum.shinyCount}`);
      if (offSum.legendaryCount > 0) bits.push(`传说 ${offSum.legendaryCount}`);
      if (offSum.epicCount > 0) bits.push(`史诗 ${offSum.epicCount}`);
      if (offSum.rodCount > 0) bits.push(`鱼竿 ${offSum.rodCount}`);
      if (offSum.badgeCount > 0) bits.push(`徽章 ${offSum.badgeCount}`);
      const extraNote = offSum.count > items.length ? ` · 精选展示 ${items.length} 条` : '';
      banner.innerHTML = `
        <div>🌙 <strong>梦游钓客 · 离线结算</strong>（离开 ${formatOfflineDuration(offSum.elapsedMs)}，共钓获 <strong>${offSum.count}</strong> 条）</div>
        ${bits.length || extraNote ? `<div class="pf-loot-offline-meta">${bits.join(' · ')}${extraNote}</div>` : ''}
      `;
      frag.appendChild(banner);
    }
    for (const entry of items) {
      const droppedRod = entry.droppedRodId && ROD_BY_ID[entry.droppedRodId];
      if (droppedRod) {
        const rRod = RARITIES[droppedRod.rarity];
        const rRow = document.createElement('div');
        rRow.className = 'pf-loot-row';
        const rThumb = document.createElement('div');
        rThumb.className = 'pf-loot-thumb';
        const rCv = document.createElement('canvas');
        rCv.width = 32;
        rCv.height = 20;
        const rC2 = rCv.getContext('2d');
        rC2.imageSmoothingEnabled = false;
        renderRodToCanvas(rC2, droppedRod, { x: 0, y: 0, scale: 2 });
        rThumb.appendChild(rCv);
        rRow.appendChild(rThumb);
        const rInfo = document.createElement('div');
        rInfo.className = 'pf-loot-info';
        rInfo.innerHTML = `<span class="pf-loot-name">${droppedRod.name}</span><span class="pf-tag pf-tag-${droppedRod.rarity}">${rRod.label}</span><span class="pf-tag pf-tag-easter">彩蛋鱼竿</span><span class="pf-tag pf-tag-new">NEW</span>`;
        rRow.appendChild(rInfo);
        frag.appendChild(rRow);
      }
      const unlockedBIds = Array.isArray(entry.unlockedBadgeIds) ? entry.unlockedBadgeIds : [];
      for (const bId of unlockedBIds) {
        const bd = BADGE_BY_ID[bId];
        if (!bd) continue;
        const rBd = RARITIES[bd.rarity];
        const bRow = document.createElement('div');
        bRow.className = 'pf-loot-row';
        const bThumb = document.createElement('div');
        bThumb.className = 'pf-loot-thumb';
        bThumb.style.background = '#4e3422';
        const bCv = document.createElement('canvas');
        bCv.width = 24;
        bCv.height = 24;
        bCv.style.width = '20px';
        bCv.style.height = '20px';
        const bC2 = bCv.getContext('2d');
        bC2.imageSmoothingEnabled = false;
        renderBadgeToCanvas(bC2, bd, { x: 0, y: 0, scale: 2 });
        bThumb.appendChild(bCv);
        bRow.appendChild(bThumb);
        const bInfo = document.createElement('div');
        bInfo.className = 'pf-loot-info';
        bInfo.innerHTML = `<span class="pf-loot-name">${bd.name}</span><span class="pf-tag pf-tag-${bd.rarity}">${rBd.label}</span><span class="pf-tag pf-tag-easter">荣誉徽章</span><span class="pf-tag pf-tag-new">NEW</span>`;
        bRow.appendChild(bInfo);
        frag.appendChild(bRow);
      }
      const fish = FISH_BY_ID[entry.fishId];
      if (!fish) continue;
      const r = RARITIES[fish.rarity];
      const row = document.createElement('div');
      row.className = 'pf-loot-row';

      const thumb = document.createElement('div');
      thumb.className = 'pf-loot-thumb';
      const cv = document.createElement('canvas');
      cv.width = 32;
      cv.height = 20;
      const c2 = cv.getContext('2d');
      c2.imageSmoothingEnabled = false;
      renderFishToCanvas(c2, fish, { x: 0, y: 0, scale: 2, shiny: Boolean(entry.shiny) });
      thumb.appendChild(cv);
      row.appendChild(thumb);

      const info = document.createElement('div');
      info.className = 'pf-loot-info';
      const tags = [`<span class="pf-tag pf-tag-${fish.rarity}">${r.label}</span>`];
      if (entry.bonusDouble) tags.push('<span class="pf-tag pf-tag-easter">双鱼</span>');
      if (entry.isNew) tags.push('<span class="pf-tag pf-tag-new">NEW</span>');
      if (entry.shiny) tags.push('<span class="pf-tag pf-tag-shiny">闪光</span>');
      if (entry.crown === 'gold') tags.push('<span class="pf-tag pf-tag-crown">金冠</span>');
      else if (entry.crown === 'silver') tags.push('<span class="pf-tag pf-tag-crown">银冠</span>');
      info.innerHTML = `<span class="pf-loot-name">${fish.name}</span>${tags.join('')}`;
      row.appendChild(info);

      const cmEl = document.createElement('span');
      cmEl.className = 'pf-loot-cm';
      cmEl.textContent = `${entry.cm}cm`;
      row.appendChild(cmEl);

      frag.appendChild(row);
    }
    listEl.appendChild(frag);
    setLootOpen(true);
  }

  // ---------- Event Bindings ----------
  const modeBtn = $('[data-el="mode-btn"]');
  modeBtn.addEventListener('click', ev => {
    ev.stopPropagation();
    const nextMode = snapshot?.mode === 'manual' ? 'auto' : 'manual';
    if (nextMode === 'auto') resetManualToIdle();
    onAction({ type: 'set_mode', mode: nextMode });
  });

  $('[data-el="dex-btn"]').addEventListener('click', ev => {
    ev.stopPropagation();
    setDexOpen(true);
  });

  $('[data-el="loot-btn"]').addEventListener('click', ev => {
    ev.stopPropagation();
    openAutoLootLog();
  });

  $('[data-el="loot-close"]').addEventListener('click', ev => {
    ev.stopPropagation();
    setLootOpen(false);
  });

  $('[data-el="loot-overlay"]').addEventListener('click', ev => {
    if (ev.target.closest('[data-el="loot-card"]')) return;
    setLootOpen(false);
  });

  $('[data-el="dex-back"]').addEventListener('click', ev => {
    ev.stopPropagation();
    setDexOpen(false);
  });

  $('[data-el="house-back"]').addEventListener('click', ev => {
    ev.stopPropagation();
    setHouseOpen(false);
  });

  $('[data-el="house-detail-close"]').addEventListener('click', ev => {
    ev.stopPropagation();
    selectedBadgeId = null;
    renderHouseGrid();
    renderHouseDetail();
  });

  $('[data-el="house-overlay"]').addEventListener('click', ev => {
    if (!selectedBadgeId) return;
    if (ev.target.closest('.pf-house-detail, .pf-badge-card, .pf-chip, .pf-ts-btn')) return;
    selectedBadgeId = null;
    renderHouseGrid();
    renderHouseDetail();
  });

  $('[data-el="mute-btn"]').addEventListener('click', ev => {
    ev.stopPropagation();
    muted = !muted;
    $('[data-el="mute-btn"]').innerHTML = muted ? ICONS.soundOff : ICONS.soundOn;
    onAction({ type: 'set_muted', muted });
  });

  canvas.addEventListener('pointermove', ev => {
    if (dexOpen || houseOpen || lootOpen) {
      hoverHouse = false;
      canvas.style.cursor = '';
      return;
    }
    const inActiveFish = snapshot?.mode === 'manual' && (manual.phase === 'bite' || manual.phase === 'reeling');
    hoverHouse = !inActiveFish && isPointInHouse(ev.clientX, ev.clientY);
    const overPondIdle = snapshot?.mode === 'manual' && manual.phase === 'idle' && isPointInPond(ev.clientX, ev.clientY);
    canvas.style.cursor = (hoverHouse || overPondIdle) ? 'pointer' : '';
  });
  canvas.addEventListener('pointerleave', () => {
    hoverHouse = false;
    canvas.style.cursor = '';
  });

  stageEl.addEventListener('pointerdown', ev => {
    if (ev.button !== 0 || dexOpen || houseOpen || lootOpen) return;
    if (ev.target.closest('button')) return;
    const isManual = snapshot?.mode === 'manual';
    const inActiveFish = isManual && (manual.phase === 'bite' || manual.phase === 'reeling');
    if (!inActiveFish && isPointInHouse(ev.clientX, ev.clientY)) {
      ev.stopPropagation();
      setHouseOpen(true);
      return;
    }
    if (!isManual) return;
    // Only clicking inside the pond area initiates casting; once fishing is underway (bite/reeling), full-stage clicks still work
    if (manual.phase === 'idle' && !isPointInPond(ev.clientX, ev.clientY)) return;
    stageEl.focus({ preventScroll: true });
    handleStageAction();
  });

  $('[data-el="detail-sprite-wrap"]').addEventListener('click', ev => {
    ev.stopPropagation();
    if (dexFilter === 'easter') return;
    const rec = selectedFishId && snapshot?.dex?.[selectedFishId];
    if (rec && rec.shinyCount > 0) {
      previewShiny = !previewShiny;
      renderDexDetail();
    }
  });

  $('[data-el="detail-close"]').addEventListener('click', ev => {
    ev.stopPropagation();
    selectedFishId = null;
    selectedRodId = null;
    compPopOpen = false;
    renderDexGrid();
    renderDexDetail();
  });

  // Clicking inside the detail drawer outside the companion selector closes the 1/2/3 popover
  $('[data-el="dex-detail"]').addEventListener('click', ev => {
    if (!compPopOpen) return;
    if (ev.target.closest('.pf-comp-wrap')) return;
    ev.stopPropagation();
    compPopOpen = false;
    renderDexDetail();
  });

  // Clicking any blank space in the Encyclopedia overlay collapses the bottom detail panel
  $('[data-el="dex-overlay"]').addEventListener('click', ev => {
    if (!selectedFishId && !selectedRodId) return;
    if (ev.target.closest('.pf-dex-detail, .pf-dex-card, .pf-chip, .pf-ts-btn')) return;
    selectedFishId = null;
    selectedRodId = null;
    compPopOpen = false;
    renderDexGrid();
    renderDexDetail();
  });

  function onKeyDown(ev) {
    if (disposed) return;
    if (lootOpen && ev.code === 'Escape') {
      ev.preventDefault();
      setLootOpen(false);
      return;
    }
    if (houseOpen && ev.code === 'Escape') {
      ev.preventDefault();
      if (selectedBadgeId) {
        selectedBadgeId = null;
        renderHouseGrid();
        renderHouseDetail();
      } else {
        setHouseOpen(false);
      }
      return;
    }
    if (dexOpen && ev.code === 'Escape' && (selectedFishId || selectedRodId)) {
      ev.preventDefault();
      if (compPopOpen) {
        compPopOpen = false;
        renderDexDetail();
        return;
      }
      selectedFishId = null;
      selectedRodId = null;
      renderDexGrid();
      renderDexDetail();
      return;
    }
    if (dexOpen || houseOpen || lootOpen) return;
    if (ev.code !== 'Space') return;
    if (typeof isFocusedFn === 'function' && !isFocusedFn()) return;
    if (snapshot?.mode !== 'manual') return;
    ev.preventDefault();
    ev.stopPropagation();
    handleStageAction();
  }
  window.addEventListener('keydown', onKeyDown, true);

  // ---------- Main Loop ----------
  let lastFrame = performance.now();
  let rafId = 0;

  function frame(now) {
    if (disposed) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
    lastFrame = now;

    if (manual.feedbackTimer > 0) {
      manual.feedbackTimer = Math.max(0, manual.feedbackTimer - dt);
      if (manual.feedbackTimer === 0 && snapshot?.mode === 'manual') updateTimingUi();
    }

    if (snapshot?.mode === 'manual' && !dexOpen && !houseOpen) {
      if (manual.phase === 'waiting') {
        manual.timerMs -= dt * 1000;
        if (manual.timerMs <= 0) {
          manual.phase = 'bite';
          manual.timerMs = 2400;
          const g = getPondGeom();
          spawnSplash(g.bobberX, g.bobberY);
          playSfx('bite');
        }
      } else if (manual.phase === 'bite') {
        manual.timerMs -= dt * 1000;
        if (manual.timerMs <= 0) resetManualToIdle();
      } else if (manual.phase === 'reeling') {
        manual.cursor += manual.dir * manual.speed * dt;
        if (manual.cursor >= 0.98) { manual.cursor = 0.98; manual.dir = -1; }
        else if (manual.cursor <= 0.02) { manual.cursor = 0.02; manual.dir = 1; }
        const trackW = $('[data-el="bar-track"]').clientWidth || 200;
        $('[data-el="bar-cursor"]').style.transform = `translateX(${(manual.cursor * trackW).toFixed(1)}px)`;
      }
    }

    if (!dexOpen && !houseOpen) drawScene(dt);
    rafId = requestAnimationFrame(frame);
  }
  rafId = requestAnimationFrame(frame);

  function updateModeButton() {
    const isManual = snapshot?.mode === 'manual';
    modeBtn.innerHTML = isManual ? ICONS.manual : ICONS.auto;
    modeBtn.classList.toggle('mode-auto', !isManual);
    modeBtn.classList.toggle('mode-manual', isManual);
    modeBtn.title = isManual ? '手动钓鱼（点击切换自动）' : '自动钓鱼（点击切换手动）';
  }

  function applySnapshot(next) {
    if (!next || typeof next !== 'object') return;
    const prevMode = snapshot?.mode;
    let normalized = next;
    if (pendingLootClearSeq >= 0) {
      const nextSeq = Number(next.lastAutoSeq) || 0;
      const nextInbox = Array.isArray(next.autoInbox) ? next.autoInbox : [];
      const nextOff = next.offlineSummary && Number(next.offlineSummary.count) > 0 ? next.offlineSummary : null;
      if ((nextInbox.length === 0 && !nextOff) || nextSeq > pendingLootClearSeq) {
        pendingLootClearSeq = -1;
      } else {
        normalized = { ...next, autoInbox: [], offlineSummary: null };
      }
    }
    snapshot = normalized;
    muted = Boolean(normalized.muted);

    $('[data-el="mute-btn"]').innerHTML = muted ? ICONS.soundOff : ICONS.soundOn;
    updateModeButton();
    updateLootButton();

    if (prevMode && prevMode !== next.mode) resetManualToIdle();

    if (lastSeenAutoSeq < 0) {
      lastSeenAutoSeq = Number(next.lastAutoSeq) || 0;
    } else if (Number(next.lastAutoSeq) > lastSeenAutoSeq && next.lastAutoCatch) {
      lastSeenAutoSeq = Number(next.lastAutoSeq);
      if (!dexOpen && !houseOpen) triggerFishLeap(next.lastAutoCatch);
    }

    updateTimingUi();

    if (next.rev !== lastRenderedRev) {
      lastRenderedRev = next.rev;
      if (dexOpen) renderDexGrid();
      if (houseOpen) renderHouseGrid();
    }
  }

  function onWindowShown() {
    // Always reopen on the pond. The dex and trophy wall reset when entered.
    if (dexOpen) setDexOpen(false);
    if (houseOpen) setHouseOpen(false);
    if (lootOpen) setLootOpen(false);
  }

  function pauseManual() {
    if (manual.phase !== 'idle') resetManualToIdle();
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    clearTimeout(toastTimer);
    if (rafId) cancelAnimationFrame(rafId);
    try { uiResizeObs?.disconnect(); } catch {}
    window.removeEventListener('keydown', onKeyDown, true);
    try { audioCtx?.close?.(); } catch {}
  }

  return {
    applySnapshot,
    onWindowShown,
    pauseManual,
    dispose,
  };
}
