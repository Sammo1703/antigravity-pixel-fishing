// Aux Pane HTML UI for Pixel Fishing (Tiny Swords top-down pond scene)
import { createFishCatalog } from './fish_catalog.mjs';
import { createPixelFishingApp, FISHING_UI_CSS } from './fishing_ui.mjs';
import { loadTinySwordsSprites } from './tiny_swords_sprites.mjs';

export function buildSidecarHtml() {
  const catalogSrc = createFishCatalog.toString();
  const appSrc = createPixelFishingApp.toString();
  const spritesJson = JSON.stringify(loadTinySwordsSprites());
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>像素垂钓 · Tiny Swords</title>
<style>
  html, body, #mount {
    margin: 0;
    padding: 0;
    width: 100%;
    height: 100%;
    overflow: hidden;
    background: #479c9d;
  }
  ${FISHING_UI_CSS}
</style>
</head>
<body>
  <div id="mount"></div>
<script>
(() => {
  ${catalogSrc}
  ${appSrc}

  const catalog = createFishCatalog();
  const sprites = ${spritesJson};

  async function sendAction(action) {
    try {
      const res = await fetch('/api/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(action),
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data && data.snapshot) app.applySnapshot(data.snapshot);
    } catch {}
  }

  const app = createPixelFishingApp(document.getElementById('mount'), {
    catalog,
    sprites,
    onAction: sendAction,
    isFocusedFn: () => document.hasFocus(),
  });

  async function poll() {
    try {
      const res = await fetch('/api/state');
      if (!res.ok) return;
      const data = await res.json();
      if (data && data.snapshot) app.applySnapshot(data.snapshot);
    } catch {}
  }

  void poll();
  setInterval(poll, 1000);
})();
</script>
</body>
</html>`;
}
