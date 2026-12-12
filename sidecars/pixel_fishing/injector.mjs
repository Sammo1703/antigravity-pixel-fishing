// CDP injector for Pixel Fishing:
// 1. Mounts a compact toggle button inside Antigravity's composer footer (below the chat input box)
//    with a live auto-fishing indicator and unread catch badge when minimized.
// 2. Renders a sharp, borderless, draggable & 8-direction resizable 2D pixel fishing floating window
//    inside AGY's viewport (automatically syncing with AGY minimize/close) using Shadow DOM.
//    All 4 corner buttons (Auto/Manual, Dex, Minimize, Close) are rasterized on the exact Wx120 pixel grid.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { createFishCatalog } from './fish_catalog.mjs';
import { createPixelFishingApp, FISHING_UI_CSS } from './fishing_ui.mjs';
import { loopbackFetch } from './loopback_fetch.mjs';
import { loadTinySwordsSprites } from './tiny_swords_sprites.mjs';

const INSTANCE_TS = Date.now();
const OPEN_TICK_MS = 400;
const IDLE_TICK_MS = 1000;

const DEFAULT_PORT_FILE =
  process.platform === 'darwin'
    ? join(homedir(), 'Library', 'Application Support', 'Antigravity', 'DevToolsActivePort')
    : process.platform === 'win32'
      ? join(process.env.APPDATA || join(homedir(), 'AppData', 'Roaming'), 'Antigravity', 'DevToolsActivePort')
      : join(process.env.XDG_CONFIG_HOME || join(homedir(), '.config'), 'Antigravity', 'DevToolsActivePort');

const FOOTER_BTN_CSS = `
:host {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  order: 9999;
  margin-left: 4px;
  vertical-align: middle;
  font-family: "Noto Sans SC", "Microsoft YaHei UI", ui-monospace, monospace;
}
.pf-btn {
  position: relative;
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 3px;
  height: 24px;
  min-width: 24px;
  padding: 0 4px;
  border-radius: 5px;
  border: none;
  background: transparent;
  color: #38bdf8;
  font-size: 11px;
  font-weight: 600;
  line-height: 1;
  cursor: pointer;
  user-select: none;
  white-space: nowrap;
  transition: background-color 120ms ease, transform 80ms ease;
}
.pf-btn:hover {
  background: rgba(56, 189, 248, 0.14);
}
.pf-btn.open {
  background: rgba(56, 189, 248, 0.18);
}
.pf-btn:active { transform: translateY(1px); }
.pf-btn:focus-visible { outline: 2px solid #38bdf8; outline-offset: 1px; }
.pf-fish-svg { width: 18px; height: 14px; display: block; flex-shrink: 0; }
.pf-unread {
  display: none;
  align-items: center;
  justify-content: center;
  min-width: 14px;
  height: 14px;
  padding: 0 3px;
  border-radius: 7px;
  background: #38bdf8;
  color: #0b192c;
  font-size: 9.5px;
  font-weight: 700;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}
.pf-unread.show { display: inline-flex; }
.pf-unread.rare { background: #f59e0b; color: #1c1917; }
`;

const WINDOW_CSS = `
:host {
  all: initial;
  position: fixed;
  z-index: 2147483000;
  display: none;
  box-sizing: border-box;
  font-family: "Noto Sans SC", "Microsoft YaHei UI", ui-monospace, monospace;
}
:host(.open) { display: block; }
.pf-win {
  position: relative;
  width: 100%;
  height: 100%;
  border: 2px solid #1c2330;
  border-radius: 8px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
  overflow: hidden;
  user-select: none;
  background: #479c9d;
}
.pf-content {
  width: 100%;
  height: 100%;
  overflow: hidden;
}

/* Invisible top center drag strip (above overlays so pond & dex top bar stay draggable, leaves room for corner & mute buttons) */
.pf-drag-strip {
  position: absolute;
  top: 0;
  left: 112px;
  right: 106px;
  height: 36px;
  z-index: 15;
  cursor: grab;
}
.pf-drag-strip:active { cursor: grabbing; }

/* Matching Tiny Swords parchment top-right collapse/close icons (scales proportionally with window) */
.pf-win-ctrls {
  position: absolute;
  top: 0;
  right: 0;
  padding: 8px 8px 0 0;
  z-index: 16;
  display: flex;
  align-items: center;
  gap: 5px;
  transform-origin: top right;
}
.pf-win-btn {
  appearance: none;
  width: 26px;
  height: 26px;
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
.pf-win-btn:hover { background: #fff4dd; }
.pf-win-btn.close:hover { background: #e04f4f; color: #ffffff; box-shadow: inset 0 -2px 0 #a83232; }
.pf-win-btn:active { transform: translateY(1px); }
.pf-win-btn:focus-visible { outline: 2px solid #ffe066; outline-offset: 1px; }

/* Invisible 8-direction resize edges */
.pf-rz { position: absolute; z-index: 18; }
.pf-rz-n { top: 0; left: 8px; right: 8px; height: 4px; cursor: ns-resize; }
.pf-rz-s { bottom: 0; left: 8px; right: 8px; height: 4px; cursor: ns-resize; }
.pf-rz-w { left: 0; top: 8px; bottom: 8px; width: 4px; cursor: ew-resize; }
.pf-rz-e { right: 0; top: 8px; bottom: 8px; width: 4px; cursor: ew-resize; }
.pf-rz-nw { top: 0; left: 0; width: 8px; height: 8px; cursor: nwse-resize; }
.pf-rz-ne { top: 0; right: 0; width: 8px; height: 8px; cursor: nesw-resize; }
.pf-rz-sw { bottom: 0; left: 0; width: 8px; height: 8px; cursor: nesw-resize; }
.pf-rz-se { bottom: 0; right: 0; width: 10px; height: 10px; cursor: nwse-resize; }
`;

function buildPageBundle(owner) {
  const catalogSrc = createFishCatalog.toString();
  const appSrc = createPixelFishingApp.toString();
  const spritesJson = JSON.stringify(loadTinySwordsSprites());

  const body = `(() => {
  const OWNER = ${Number(owner)};
  const FOOTER_BTN_CSS = ${JSON.stringify(FOOTER_BTN_CSS)};
  const WINDOW_CSS = ${JSON.stringify(WINDOW_CSS)};
  const FISHING_UI_CSS = ${JSON.stringify(FISHING_UI_CSS)};
  const SPRITES = ${spritesJson};
  const NON_MAIN = '[data-side-panel-composer], [data-testid="side-question-tab-content"], [data-testid="subagent-tab-composer"], [data-testid="voice-dock-composer"]';

  const prev = globalThis.__agyPixelFishing;
  if (prev && prev.owner > OWNER) return 'superseded';
  try { prev?.dispose?.(); } catch {}

  ${catalogSrc}
  ${appSrc}

  const catalog = createFishCatalog();

  const ICON_FISH_SVG = '<svg class="pf-fish-svg" viewBox="0 0 16 12" shape-rendering="crispEdges" aria-hidden="true"><rect x="1" y="3" width="2" height="2" fill="#2563eb"/><rect x="1" y="7" width="2" height="2" fill="#2563eb"/><rect x="2" y="4" width="2" height="4" fill="#3b82f6"/><rect x="6" y="1" width="4" height="1" fill="#2563eb"/><rect x="5" y="2" width="7" height="2" fill="#38bdf8"/><rect x="4" y="4" width="10" height="4" fill="#60a5fa"/><rect x="14" y="5" width="1" height="2" fill="#38bdf8"/><rect x="5" y="7" width="8" height="2" fill="#bae6fd"/><rect x="6" y="9" width="5" height="1" fill="#7dd3fc"/><rect x="7" y="10" width="2" height="1" fill="#2563eb"/><rect x="11" y="4" width="1" height="1" fill="#0f172a"/><rect x="10" y="3" width="1" height="1" fill="#e0f2fe"/></svg>';
  const ICON_MIN_SVG = '<svg class="pf-svg-sm" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true"><rect x="2" y="6" width="8" height="2" fill="currentColor"/></svg>';
  const ICON_CLOSE_SVG = '<svg class="pf-svg-sm" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true"><rect x="2" y="2" width="2" height="2" fill="currentColor"/><rect x="4" y="4" width="2" height="2" fill="currentColor"/><rect x="6" y="6" width="2" height="2" fill="currentColor"/><rect x="8" y="8" width="2" height="2" fill="currentColor"/><rect x="8" y="2" width="2" height="2" fill="currentColor"/><rect x="6" y="4" width="2" height="2" fill="currentColor"/><rect x="4" y="6" width="2" height="2" fill="currentColor"/><rect x="2" y="8" width="2" height="2" fill="currentColor"/></svg>';

  let snapshot = null;
  let winHost = null;
  let winShadow = null;
  let app = null;
  let winFocused = false;
  let disposed = false;
  let actionSeq = 0;
  let pendingActions = [];
  let mutationObserver = null;
  let footerHosts = new Map();

  // Locked 3:2 aspect ratio (420x280 default, scales proportionally from all 8 edges/corners)
  const WINDOW_ASPECT = 1.5;
  const MIN_W = 240;
  const MAX_W = 780;
  let rect = { x: null, y: null, w: 420, h: 280 };
  let isOpen = false;
  let dragging = false;
  let resizing = false;

  function queueAction(act) {
    actionSeq += 1;
    pendingActions.push({ seq: actionSeq, ...act });
  }

  function getDeepActiveElement() {
    let el = document.activeElement;
    while (el && el.shadowRoot && el.shadowRoot.activeElement) {
      if (el === winHost) return null;
      el = el.shadowRoot.activeElement;
    }
    return el;
  }

  function isTypingActive() {
    const el = getDeepActiveElement();
    if (!el || el === document.body || el === document.documentElement) return false;
    const tag = el.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
    if (el.isContentEditable) return true;
    if (el.getAttribute?.('role') === 'textbox') return true;
    return false;
  }

  function clampRect(r) {
    const vw = Math.max(260, window.innerWidth || 1024);
    const vh = Math.max(180, window.innerHeight || 768);
    const maxW = Math.max(MIN_W, Math.min(MAX_W, Math.floor(Math.min(vw - 16, (vh - 16) * WINDOW_ASPECT))));
    const w = Math.max(MIN_W, Math.min(maxW, Math.round(r.w || 420)));
    const h = Math.round(w / WINDOW_ASPECT);
    let x = r.x;
    let y = r.y;
    if (x === null || x === undefined || !Number.isFinite(x)) {
      x = Math.max(12, vw - w - 28);
    }
    if (y === null || y === undefined || !Number.isFinite(y)) {
      y = Math.max(12, vh - h - 108);
    }
    x = Math.max(8, Math.min(vw - w - 8, Math.round(x)));
    y = Math.max(8, Math.min(vh - h - 8, Math.round(y)));
    return { x, y, w, h };
  }

  function applyWindowRect() {
    if (!winHost) return;
    const c = clampRect(rect);
    rect = c;
    winHost.style.left = c.x + 'px';
    winHost.style.top = c.y + 'px';
    winHost.style.width = c.w + 'px';
    winHost.style.height = c.h + 'px';
    const s = c.w / 420;
    const ctrls = winShadow?.querySelector('.pf-win-ctrls');
    if (ctrls) {
      ctrls.style.transform = 'scale(' + s.toFixed(4) + ')';
    }
    const dragStrip = winShadow?.querySelector('.pf-drag-strip');
    if (dragStrip) {
      dragStrip.style.left = Math.round(112 * s) + 'px';
      dragStrip.style.right = Math.round(106 * s) + 'px';
      dragStrip.style.height = Math.max(24, Math.round(36 * s)) + 'px';
    }
  }

  function setWindowOpenLocal(nextOpen) {
    isOpen = Boolean(nextOpen);
    if (winHost) {
      winHost.classList.toggle('open', isOpen);
      if (isOpen) {
        applyWindowRect();
        app?.onWindowShown?.();
        winFocused = true;
      } else {
        winFocused = false;
        app?.pauseManual?.();
      }
    }
    updateFooterButtons();
    queueAction({ type: 'set_window_open', open: isOpen });
  }

  function ensureWindow() {
    if (winHost && winHost.isConnected) return;
    try { winHost?.remove(); } catch {}
    winHost = document.createElement('div');
    winHost.id = 'agy-pixel-fishing-window-host';
    winHost.setAttribute('translate', 'no');
    winShadow = winHost.attachShadow({ mode: 'open' });
    winShadow.innerHTML = \`
      <style>\${WINDOW_CSS}\n\${FISHING_UI_CSS}</style>
      <div class="pf-win" role="dialog" aria-label="像素钓鱼小窗">
        <div class="pf-content" data-el="content"></div>
        <div class="pf-drag-strip" data-el="drag-strip" title="拖动移动窗口位置"></div>
        <div class="pf-win-ctrls">
          <button class="pf-win-btn" type="button" data-el="min-btn" aria-label="缩小窗口" title="缩小到对话框下方">\${ICON_MIN_SVG}</button>
          <button class="pf-win-btn close" type="button" data-el="close-btn" aria-label="关闭窗口" title="收起窗口">\${ICON_CLOSE_SVG}</button>
        </div>
        <div class="pf-rz pf-rz-n" data-dir="n"></div>
        <div class="pf-rz pf-rz-s" data-dir="s"></div>
        <div class="pf-rz pf-rz-w" data-dir="w"></div>
        <div class="pf-rz pf-rz-e" data-dir="e"></div>
        <div class="pf-rz pf-rz-nw" data-dir="nw"></div>
        <div class="pf-rz pf-rz-ne" data-dir="ne"></div>
        <div class="pf-rz pf-rz-sw" data-dir="sw"></div>
        <div class="pf-rz pf-rz-se" data-dir="se"></div>
      </div>
    \`;
    document.body.appendChild(winHost);

    const contentEl = winShadow.querySelector('[data-el="content"]');
    app = createPixelFishingApp(contentEl, {
      catalog,
      sprites: SPRITES,
      onAction: act => {
        if (act.type === 'set_mode' && snapshot) {
          snapshot = { ...snapshot, mode: act.mode };
          updateFooterButtons();
        }
        queueAction(act);
      },
      isFocusedFn: () => isOpen && winFocused && !isTypingActive(),
    });

    winShadow.querySelector('[data-el="min-btn"]').addEventListener('click', ev => {
      ev.stopPropagation();
      setWindowOpenLocal(false);
    });
    winShadow.querySelector('[data-el="close-btn"]').addEventListener('click', ev => {
      ev.stopPropagation();
      setWindowOpenLocal(false);
    });

    winHost.addEventListener('pointerdown', () => {
      winFocused = true;
    }, true);

    function startWindowDrag(ev, captureEl) {
      if (ev.button !== 0) return;
      ev.preventDefault();
      dragging = true;
      let moved = false;
      const startX = ev.clientX;
      const startY = ev.clientY;
      const base = clampRect(rect);
      captureEl?.setPointerCapture?.(ev.pointerId);

      const onMove = me => {
        if (!dragging) return;
        const dx = me.clientX - startX;
        const dy = me.clientY - startY;
        if (!moved && Math.abs(dx) + Math.abs(dy) >= 3) moved = true;
        if (!moved) return;
        rect = clampRect({
          x: base.x + dx,
          y: base.y + dy,
          w: base.w,
          h: base.h,
        });
        applyWindowRect();
      };
      const onUp = () => {
        if (!dragging) return;
        dragging = false;
        window.removeEventListener('pointermove', onMove, true);
        window.removeEventListener('pointerup', onUp, true);
        if (moved) {
          queueAction({ type: 'set_window_rect', rect: { ...rect } });
        }
      };
      window.addEventListener('pointermove', onMove, true);
      window.addEventListener('pointerup', onUp, true);
    }

    const dragStrip = winShadow.querySelector('[data-el="drag-strip"]');
    dragStrip.addEventListener('pointerdown', ev => startWindowDrag(ev, dragStrip));

    // Also allow dragging anywhere along the Encyclopedia / Trophy Wall / Auto-Loot header bar (outside buttons)
    contentEl.addEventListener('pointerdown', ev => {
      if (ev.button !== 0) return;
      if (ev.target.closest?.('button')) return;
      if (ev.target.closest?.('.pf-dex-head, .pf-loot-head, .pf-house-head')) {
        startWindowDrag(ev, contentEl);
      }
    });

    for (const handle of winShadow.querySelectorAll('.pf-rz')) {
      handle.addEventListener('pointerdown', ev => {
        if (ev.button !== 0) return;
        ev.preventDefault();
        ev.stopPropagation();
        resizing = true;
        const dir = handle.dataset.dir;
        const startX = ev.clientX;
        const startY = ev.clientY;
        const base = clampRect(rect);
        handle.setPointerCapture?.(ev.pointerId);

        const onMove = me => {
          if (!resizing) return;
          const dx = me.clientX - startX;
          const dy = me.clientY - startY;
          const vw = Math.max(260, window.innerWidth || 1024);
          const vh = Math.max(180, window.innerHeight || 768);
          const hasW = dir.includes('w');
          const hasE = dir.includes('e');
          const hasN = dir.includes('n');
          const hasS = dir.includes('s');

          let rawW = base.w;
          if ((hasE || hasW) && (hasN || hasS)) {
            const candW = hasE ? base.w + dx : base.w - dx;
            const candH = hasS ? base.h + dy : base.h - dy;
            const candWFromH = candH * WINDOW_ASPECT;
            rawW = Math.abs(candW - base.w) >= Math.abs(candWFromH - base.w) ? candW : candWFromH;
          } else if (hasE) {
            rawW = base.w + dx;
          } else if (hasW) {
            rawW = base.w - dx;
          } else if (hasS) {
            rawW = (base.h + dy) * WINDOW_ASPECT;
          } else if (hasN) {
            rawW = (base.h - dy) * WINDOW_ASPECT;
          }

          // Keep the anchored side/corner fixed within viewport bounds so aspect ratio never breaks
          const maxWByX = hasW ? (base.x + base.w - 8) : (vw - 8 - base.x);
          const maxWByY = (hasN ? (base.y + base.h - 8) : (vh - 8 - base.y)) * WINDOW_ASPECT;
          const maxW = Math.max(MIN_W, Math.min(MAX_W, Math.floor(Math.min(maxWByX, maxWByY))));
          const nextW = Math.round(Math.max(MIN_W, Math.min(maxW, rawW)));
          const nextH = Math.round(nextW / WINDOW_ASPECT);

          const nextX = hasW ? (base.x + base.w - nextW) : base.x;
          const nextY = hasN ? (base.y + base.h - nextH) : base.y;
          rect = clampRect({ x: nextX, y: nextY, w: nextW, h: nextH });
          applyWindowRect();
        };
        const onUp = () => {
          if (!resizing) return;
          resizing = false;
          window.removeEventListener('pointermove', onMove, true);
          window.removeEventListener('pointerup', onUp, true);
          queueAction({ type: 'set_window_rect', rect: { ...rect } });
        };
        window.addEventListener('pointermove', onMove, true);
        window.addEventListener('pointerup', onUp, true);
      });
    }

    winHost.classList.toggle('open', isOpen);
    applyWindowRect();
    if (snapshot) app.applySnapshot(snapshot);
  }

  function findMainFooters() {
    const out = [];
    for (const el of document.querySelectorAll('.agy-composer-footer > div:first-child')) {
      if (el.closest(NON_MAIN)) continue;
      if (typeof el.checkVisibility === 'function' && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 40 || r.height < 14) continue;
      if (Math.min(r.bottom, innerHeight) <= Math.max(r.top, 0)) continue;
      out.push(el);
    }
    return out;
  }

  function updateFooterButtons() {
    const mode = snapshot?.mode || 'auto';
    const unread = isOpen ? 0 : Math.max(0, Number(snapshot?.unreadCount) || 0);
    const unreadRare = Boolean(!isOpen && snapshot?.unreadRare);

    for (const entry of footerHosts.values()) {
      entry.btn.classList.toggle('open', isOpen);
      entry.btn.classList.toggle('auto', mode === 'auto');
      entry.unreadEl.classList.toggle('show', unread > 0);
      entry.unreadEl.classList.toggle('rare', unreadRare);
      entry.unreadEl.textContent = unread > 99 ? '99+' : String(unread);
      entry.btn.title = isOpen
        ? '点击收起像素钓鱼小窗'
        : mode === 'auto'
          ? (unread > 0 ? \`像素钓鱼（自动挂机中，新钓获 \${unread} 条）\` : '像素钓鱼（自动挂机中）')
          : '像素钓鱼（手动模式）';
    }
  }

  function syncFooterButtons() {
    const visible = new Set(findMainFooters());
    for (const [footerEl, entry] of footerHosts) {
      if (!visible.has(footerEl) || !entry.host.isConnected) {
        try { entry.host.remove(); } catch {}
        footerHosts.delete(footerEl);
      }
    }
    for (const footerEl of visible) {
      if (footerHosts.has(footerEl)) {
        const existing = footerHosts.get(footerEl);
        if (existing && footerEl.lastElementChild !== existing.host) {
          footerEl.appendChild(existing.host);
        }
        continue;
      }
      for (const stale of footerEl.querySelectorAll(':scope > [data-agy-pixel-fishing-btn]')) {
        try { stale.remove(); } catch {}
      }
      const host = document.createElement('div');
      host.setAttribute('data-agy-pixel-fishing-btn', '');
      host.setAttribute('translate', 'no');
      const shadow = host.attachShadow({ mode: 'open' });
      shadow.innerHTML = \`
        <style>\${FOOTER_BTN_CSS}</style>
        <button class="pf-btn" type="button" aria-label="打开或关闭像素钓鱼小窗">
          \${ICON_FISH_SVG}
          <span class="pf-unread" aria-live="polite">0</span>
        </button>
      \`;
      const btn = shadow.querySelector('.pf-btn');
      const unreadEl = shadow.querySelector('.pf-unread');
      btn.addEventListener('click', ev => {
        ev.preventDefault();
        ev.stopPropagation();
        ensureWindow();
        setWindowOpenLocal(!isOpen);
      });
      footerEl.appendChild(host);
      footerHosts.set(footerEl, { host, btn, unreadEl });
    }
    updateFooterButtons();
  }

  function onOutsidePointerDown(ev) {
    if (!winHost) return;
    const path = ev.composedPath ? ev.composedPath() : [];
    if (path.includes(winHost)) return;
    // Let footer toggle button clicks handle toggling themselves without double-toggling
    for (const entry of footerHosts.values()) {
      if (path.includes(entry.host)) return;
    }
    winFocused = false;
    if (isOpen && !dragging && !resizing) {
      setWindowOpenLocal(false);
    }
  }
  function onWindowResize() {
    if (isOpen) applyWindowRect();
  }

  window.addEventListener('pointerdown', onOutsidePointerDown, true);
  window.addEventListener('resize', onWindowResize);
  mutationObserver = new MutationObserver(() => {
    if (!disposed) syncFooterButtons();
  });
  mutationObserver.observe(document.body, { childList: true, subtree: true });

  syncFooterButtons();

  const api = {
    owner: OWNER,
    hash: '',
    applySnapshot(next, callerOwner) {
      if (callerOwner < OWNER) return 'superseded';
      if (!next || typeof next !== 'object') return true;
      snapshot = next;
      if (!dragging && !resizing && next.windowRect) {
        rect = clampRect(next.windowRect);
      }
      if (typeof next.windowOpen === 'boolean' && !pendingActions.some(a => a.type === 'set_window_open')) {
        const changed = isOpen !== next.windowOpen;
        isOpen = next.windowOpen;
        if (isOpen) ensureWindow();
        if (winHost) {
          winHost.classList.toggle('open', isOpen);
          if (isOpen) {
            applyWindowRect();
            if (changed) app?.onWindowShown?.();
          } else if (changed) app?.pauseManual?.();
        }
      }
      if (isOpen) ensureWindow();
      app?.applySnapshot?.(next);
      syncFooterButtons();
      return true;
    },
    readState(callerOwner) {
      if (callerOwner < OWNER) return 'superseded';
      syncFooterButtons();
      return {
        owner: OWNER,
        hash: api.hash,
        mounted: footerHosts.size > 0,
        windowOpen: isOpen,
        actions: pendingActions.slice(),
        seq: actionSeq,
      };
    },
    ackActions(callerOwner, upToSeq) {
      if (callerOwner < OWNER) return 'superseded';
      pendingActions = pendingActions.filter(a => a.seq > upToSeq);
      return true;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      window.removeEventListener('pointerdown', onOutsidePointerDown, true);
      window.removeEventListener('resize', onWindowResize);
      try { mutationObserver?.disconnect(); } catch {}
      mutationObserver = null;
      try { app?.dispose?.(); } catch {}
      app = null;
      try { winHost?.remove(); } catch {}
      winHost = null;
      for (const entry of footerHosts.values()) {
        try { entry.host.remove(); } catch {}
      }
      footerHosts.clear();
      if (globalThis.__agyPixelFishing === api) delete globalThis.__agyPixelFishing;
    },
  };

  globalThis.__agyPixelFishing = api;
  return true;
})();`;

  const hash = createHash('sha256').update(body).digest('hex').slice(0, 16);
  const code = body.replace("hash: '',", `hash: ${JSON.stringify(hash)},`);
  return { code, hash };
}

function resolveComposerOrigin(env = process.env) {
  const address = env.ANTIGRAVITY_LS_ADDRESS || '';
  const match = /^(127\.0\.0\.1|localhost):([1-9]\d{0,4})$/.exec(address);
  if (!match) return null;
  const port = Number(match[2]);
  const roots = ['antigravity', 'antigravity-ide'].map(p => join(homedir(), '.gemini', p));
  for (const root of roots) {
    try {
      const hub = JSON.parse(readFileSync(join(root, 'daemon', `hub_${port}.json`), 'utf8'));
      if (hub?.httpPort === port && Number.isInteger(hub.httpsPort)) {
        return new URL(`https://127.0.0.1:${hub.httpsPort}`).origin;
      }
    } catch {}
  }
  return null;
}

export function startFishingInjector({ getSnapshot, onAction, onStatus, portFile = DEFAULT_PORT_FILE }) {
  const owner = INSTANCE_TS;
  const bundle = buildPageBundle(owner);
  const sockets = new Map();
  let stopped = false;
  let busy = false;
  let cachedTargets = [];
  let lastTargetsAt = 0;
  let lastStatus = 'starting';
  let lastLog = '';
  let loopTimer = null;

  const logOnce = msg => {
    if (msg !== lastLog) {
      lastLog = msg;
      console.log('[pixel-fishing]', msg);
    }
  };

  const setStatus = next => {
    if (next !== lastStatus) {
      lastStatus = next;
      onStatus?.(next);
    }
  };

  const retire = (entry, id) => {
    if (entry.closed) return;
    entry.closed = true;
    for (const cb of entry.pending.values()) cb(undefined);
    entry.pending.clear();
    try { entry.ws.close(); } catch {}
    if (sockets.get(id) === entry) sockets.delete(id);
  };

  const command = (entry, method, params) => new Promise(resolve => {
    if (entry.ws.readyState !== 1) return resolve(undefined);
    const id = entry.nextId++;
    const timer = setTimeout(() => { entry.pending.delete(id); resolve(undefined); }, 3000);
    entry.pending.set(id, msg => { clearTimeout(timer); resolve(msg?.result); });
    try { entry.ws.send(JSON.stringify({ id, method, params })); }
    catch { clearTimeout(timer); entry.pending.delete(id); resolve(undefined); }
  });

  const evaluate = async (entry, ctxId, expression) => {
    if (!ctxId || ctxId !== entry.context) return undefined;
    const res = await command(entry, 'Runtime.evaluate', {
      uniqueContextId: ctxId,
      expression,
      returnByValue: true,
    });
    return res?.result?.value;
  };

  const connect = async target => {
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    const entry = {
      ws,
      pending: new Map(),
      nextId: 1,
      context: null,
      frameId: null,
      lastPushSig: '',
      origin: new URL(target.url).origin,
      closed: false,
    };
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => { retire(entry, target.id); reject(new Error('ws timeout')); }, 3000);
      ws.onopen = () => { clearTimeout(timer); resolve(); };
      ws.onerror = () => { clearTimeout(timer); retire(entry, target.id); reject(new Error('ws error')); };
    });
    if (stopped) { retire(entry, target.id); throw new Error('stopped'); }

    ws.onmessage = ev => {
      try {
        const msg = JSON.parse(ev.data);
        if (msg.method === 'Runtime.executionContextCreated') {
          const ctx = msg.params.context;
          if (ctx.auxData?.isDefault && ctx.auxData.frameId === entry.frameId) {
            entry.context = ctx.origin === entry.origin ? ctx.uniqueId : null;
            entry.lastPushSig = '';
          }
        } else if (
          msg.method === 'Runtime.executionContextsCleared' ||
          (msg.method === 'Runtime.executionContextDestroyed' && msg.params.executionContextUniqueId === entry.context)
        ) {
          entry.context = null;
        }
        const cb = entry.pending.get(msg.id);
        if (cb) { entry.pending.delete(msg.id); cb(msg); }
      } catch {}
    };
    ws.onerror = ws.onclose = () => retire(entry, target.id);
    sockets.set(target.id, entry);

    const tree = await command(entry, 'Page.getFrameTree', {});
    entry.frameId = tree?.frameTree?.frame?.id || null;
    if (!entry.frameId || !await command(entry, 'Runtime.enable', {})) {
      retire(entry, target.id);
      throw new Error('Runtime.enable failed');
    }
    return entry;
  };

  const discoverTargets = async () => {
    if (lastTargetsAt && Date.now() - lastTargetsAt < 3500) return cachedTargets;
    let port;
    try {
      port = readFileSync(portFile, 'utf8').split(/\r?\n/)[0].trim();
    } catch {
      setStatus('no-cdp-port');
      logOnce('DevToolsActivePort not found; composer overlay paused (Aux Pane still works)');
      return [];
    }
    if (!/^\d{1,5}$/.test(port)) {
      setStatus('no-cdp-port');
      return [];
    }
    try {
      const res = await loopbackFetch(`http://127.0.0.1:${port}/json/list`, {
        signal: AbortSignal.timeout(3000),
        redirect: 'error',
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const list = await res.json();
      const expectedOrigin = resolveComposerOrigin();
      const wsOrigin = `ws://127.0.0.1:${Number(port)}`;
      cachedTargets = list.filter(t => {
        if (t?.type !== 'page' || !t.id || !t.url || !t.webSocketDebuggerUrl) return false;
        let urlObj, wsObj;
        try { urlObj = new URL(t.url); wsObj = new URL(t.webSocketDebuggerUrl); } catch { return false; }
        if (wsObj.origin !== wsOrigin || wsObj.pathname !== `/devtools/page/${t.id}`) return false;
        if (expectedOrigin) return urlObj.origin === expectedOrigin;
        return urlObj.hostname === '127.0.0.1' || urlObj.hostname === 'localhost';
      });
      lastTargetsAt = Date.now();
      const activeIds = new Set(cachedTargets.map(t => t.id));
      for (const [id, entry] of sockets) {
        if (!activeIds.has(id)) retire(entry, id);
      }
      return cachedTargets;
    } catch (err) {
      setStatus('cdp-unreachable');
      logOnce(`CDP unreachable: ${err.message}`);
      return [];
    }
  };

  const stop = async () => {
    if (stopped) return;
    stopped = true;
    if (loopTimer) { clearTimeout(loopTimer); loopTimer = null; }
    await Promise.all([...sockets].map(async ([id, entry]) => {
      try {
        await evaluate(entry, entry.context, `globalThis.__agyPixelFishing?.owner===${owner}&&globalThis.__agyPixelFishing.dispose()`);
      } finally {
        retire(entry, id);
      }
    }));
  };

  const scheduleLoop = () => {
    if (stopped) return;
    if (loopTimer) clearTimeout(loopTimer);
    const delay = getSnapshot().windowOpen ? OPEN_TICK_MS : IDLE_TICK_MS;
    loopTimer = setTimeout(() => { void tick(); }, delay);
    if (typeof loopTimer.unref === 'function') loopTimer.unref();
  };

  const tick = async () => {
    if (busy || stopped) return;
    busy = true;
    try {
      const targets = await discoverTargets();
      if (!targets.length) return;
      let anyMounted = false;
      for (const target of targets) {
        if (stopped) break;
        try {
          const entry = sockets.get(target.id) || await connect(target);
          if (!entry.context) continue;
          const ctx = entry.context;
          let state = await evaluate(entry, ctx, `globalThis.__agyPixelFishing?.readState(${owner})??null`);
          if (state === 'superseded') { await stop(); return; }
          if (state?.owner !== owner || state?.hash !== bundle.hash) {
            const installed = await evaluate(entry, ctx, bundle.code);
            if (installed === 'superseded') { await stop(); return; }
            if (!installed) continue;
            entry.lastPushSig = '';
            state = await evaluate(entry, ctx, `globalThis.__agyPixelFishing?.readState(${owner})??null`);
          }
          if (state === 'superseded') { await stop(); return; }
          if (Array.isArray(state?.actions) && state.actions.length > 0) {
            for (const act of state.actions) {
              onAction?.(act);
            }
            await evaluate(entry, ctx, `globalThis.__agyPixelFishing?.ackActions(${owner},${Number(state.seq) || 0})??false`);
          }
          const snap = getSnapshot();
          const pushSig = `${snap.rev}:${snap.env.timeOfDay}:${snap.env.weather}:${snap.autoNextCatchAt || 0}`;
          if (pushSig !== entry.lastPushSig) {
            const ok = await evaluate(
              entry,
              ctx,
              `globalThis.__agyPixelFishing?.applySnapshot(${JSON.stringify(snap)},${owner})??false`
            );
            if (ok === 'superseded') { await stop(); return; }
            if (ok) entry.lastPushSig = pushSig;
          }
          if (state?.mounted) anyMounted = true;
        } catch (err) {
          const entry = sockets.get(target.id);
          if (entry) retire(entry, target.id);
          logOnce(`page error: ${err.message}`);
        }
      }
      if (!stopped) {
        setStatus(anyMounted ? 'mounted' : 'waiting-anchor');
      }
    } finally {
      busy = false;
      scheduleLoop();
    }
  };

  void tick();

  return {
    tick: () => { void tick(); },
    stop,
    status: () => lastStatus,
  };
}
