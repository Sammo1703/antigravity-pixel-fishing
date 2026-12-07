// Pixel Fishing sidecar entry:
// 1. Runs the persistent fishing engine (54-species encyclopedia + strict 90-180s background auto-fishing).
// 2. Injects the composer footer toggle button and draggable/resizable in-AGY floating window via CDP.
// 3. Serves the official Antigravity Aux Pane fallback web UI via sidecar_sdk.
import { statSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createFishingEngine } from './fishing_engine.mjs';
import { startFishingInjector } from './injector.mjs';
import { buildSidecarHtml } from './sidecar_ui.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));

const DATA_DIR = process.env.ANTIGRAVITY_EXECUTABLE_DATA_DIR
  ? process.env.ANTIGRAVITY_EXECUTABLE_DATA_DIR
  : join(homedir(), '.gemini', 'config', 'pixel-fishing');
const STATE_FILE = join(DATA_DIR, 'state.json');

let injector = null;

const engine = createFishingEngine({
  stateFile: STATE_FILE,
  onChange: () => {
    injector?.tick();
  },
});

injector = startFishingInjector({
  getSnapshot: () => engine.getSnapshot(),
  onAction: action => {
    engine.applyAction(action);
  },
  onStatus: st => console.log('[pixel-fishing] status:', st),
});

async function startWebPanel() {
  if (!process.env.ANTIGRAVITY_SIDECAR_WEB_PORT) return;
  try {
    const { SidecarApp } = await import('sidecar_sdk');
    const html = buildSidecarHtml();
    const app = new SidecarApp();
    app.page('/', () => html);
    app.api('/api/state', () => ({
      snapshot: engine.getSnapshot(),
      cdpStatus: injector.status(),
    }), 'GET');
    app.api('/api/action', data => {
      const result = engine.applyAction(data);
      injector.tick();
      return {
        result,
        snapshot: engine.getSnapshot(),
        cdpStatus: injector.status(),
      };
    }, 'POST');
    await app.run();
  } catch (err) {
    console.error('[pixel-fishing] sidecar web UI failed:', err.message);
  }
}

// Watch own files so updates cleanly restart the sidecar via restart_policy: always
const WATCHED = ['main.mjs', 'fishing_engine.mjs', 'fish_catalog.mjs', 'fishing_ui.mjs', 'tiny_swords_sprites.mjs', 'injector.mjs', 'sidecar_ui.mjs'];
const initialMtimes = new Map(
  WATCHED.map(f => [f, statSync(join(__dirname, f), { throwIfNoEntry: false })?.mtimeMs || 0])
);
let stopping = false;

async function shutdown(reason) {
  if (stopping) return;
  stopping = true;
  clearInterval(watchTimer);
  console.log('[pixel-fishing] stopping:', reason);
  engine.stop();
  try { await injector.stop(); }
  finally { process.exit(0); }
}

const watchTimer = setInterval(() => {
  for (const f of WATCHED) {
    const mtime = statSync(join(__dirname, f), { throwIfNoEntry: false })?.mtimeMs || 0;
    if (mtime !== initialMtimes.get(f)) {
      void shutdown(`file changed: ${f}`);
      return;
    }
  }
}, 2000);
watchTimer.unref();

for (const sig of ['SIGTERM', 'SIGINT']) {
  process.once(sig, () => void shutdown(sig));
}

await startWebPanel();
