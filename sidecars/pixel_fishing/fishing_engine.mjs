// Sidecar backend engine: persistent save state, strict auto-fishing scheduler (90-180s),
// manual catch validation/recording, and snapshot builder for both CDP overlay & Aux Pane.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { createFishCatalog } from './fish_catalog.mjs';

const AUTO_MIN_MS = 90_000;
const AUTO_MAX_MS = 180_000;
const MAX_RECENT = 80;
const MAX_AUTO_INBOX = 120;
const WINDOW_ASPECT = 1.5; // Locked 3:2 aspect ratio matching the pond scene
const DEFAULT_W = 420;
const DEFAULT_H = Math.round(DEFAULT_W / WINDOW_ASPECT);

const CROWN_RANK = { '': 0, silver: 1, gold: 2 };

export function createFishingEngine({ stateFile, onChange }) {
  const catalog = createFishCatalog();

  const defaultRods = () => ({
    [catalog.DEFAULT_ROD_ID]: { unlockedAt: Date.now(), unseen: false },
  });

  const defaults = () => ({
    version: 1,
    mode: 'auto', // 'auto' | 'manual'
    windowOpen: false,
    windowRect: { x: null, y: null, w: DEFAULT_W, h: DEFAULT_H },
    muted: true,
    unreadCount: 0,
    unreadRare: false,
    dex: {},
    rods: defaultRods(),
    equippedRodId: catalog.DEFAULT_ROD_ID,
    badges: {},
    equippedBadgeId: null,
    recentCatches: [],
    autoInbox: [],
    stats: {
      totalCaught: 0,
      autoCaught: 0,
      manualCaught: 0,
      shinyCaught: 0,
    },
  });

  function sanitizeRect(rect) {
    const fallback = { x: null, y: null, w: DEFAULT_W, h: DEFAULT_H };
    if (!rect || typeof rect !== 'object') return fallback;
    const w = Number.isFinite(Number(rect.w)) ? Math.max(240, Math.min(780, Math.round(Number(rect.w)))) : fallback.w;
    const h = Math.round(w / WINDOW_ASPECT);
    const x = rect.x === null || rect.x === undefined || !Number.isFinite(Number(rect.x)) ? null : Math.round(Number(rect.x));
    const y = rect.y === null || rect.y === undefined || !Number.isFinite(Number(rect.y)) ? null : Math.round(Number(rect.y));
    return { x, y, w, h };
  }

  const backupFile = `${stateFile}.bak`;

  function parseStateFile(filePath) {
    const text = readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
    return JSON.parse(text);
  }

  function loadState() {
    let raw = null;
    try {
      raw = parseStateFile(stateFile);
    } catch (err) {
      if (existsSync(stateFile)) {
        console.error('[pixel-fishing] failed to parse state.json, trying backup:', err.message);
      }
      try {
        if (existsSync(backupFile)) raw = parseStateFile(backupFile);
      } catch (bakErr) {
        console.error('[pixel-fishing] failed to parse state.json.bak:', bakErr.message);
      }
    }
    if (!raw || typeof raw !== 'object') {
      return defaults();
    }
    try {
      const dex = {};
      if (raw.dex && typeof raw.dex === 'object') {
        for (const [id, entry] of Object.entries(raw.dex)) {
          if (!catalog.FISH_BY_ID[id] || !entry || typeof entry !== 'object') continue;
          dex[id] = {
            count: Math.max(1, Math.floor(Number(entry.count) || 1)),
            maxCm: Math.max(0.1, Number(entry.maxCm) || catalog.FISH_BY_ID[id].minCm),
            minCm: Math.max(0.1, Number(entry.minCm) || catalog.FISH_BY_ID[id].minCm),
            shinyCount: Math.max(0, Math.floor(Number(entry.shinyCount) || 0)),
            crown: entry.crown === 'gold' || entry.crown === 'silver' ? entry.crown : '',
            unseen: Boolean(entry.unseen),
            firstCaughtAt: Number(entry.firstCaughtAt) || Date.now(),
            lastCaughtAt: Number(entry.lastCaughtAt) || Date.now(),
          };
        }
      }
      const rods = defaultRods();
      if (raw.rods && typeof raw.rods === 'object') {
        for (const [id, entry] of Object.entries(raw.rods)) {
          if (!catalog.ROD_BY_ID[id] || !entry || typeof entry !== 'object') continue;
          rods[id] = {
            unlockedAt: Number(entry.unlockedAt) || Date.now(),
            unseen: Boolean(entry.unseen),
          };
        }
      }
      const equippedRodId = raw.equippedRodId && rods[raw.equippedRodId] && catalog.ROD_BY_ID[raw.equippedRodId]
        ? raw.equippedRodId
        : catalog.DEFAULT_ROD_ID;
      const badges = {};
      if (raw.badges && typeof raw.badges === 'object') {
        for (const [id, entry] of Object.entries(raw.badges)) {
          if (!catalog.BADGE_BY_ID[id] || !entry || typeof entry !== 'object') continue;
          badges[id] = {
            unlockedAt: Number(entry.unlockedAt) || Date.now(),
            unseen: Boolean(entry.unseen),
          };
        }
      }
      // Retroactively evaluate any newly earned badges from existing dex
      const nowInit = Date.now();
      for (const b of catalog.BADGE_LIST) {
        if (!badges[b.id] && catalog.checkBadgeProgress(b, dex).unlocked) {
          badges[b.id] = { unlockedAt: nowInit, unseen: true };
        }
      }
      const equippedBadgeId = raw.equippedBadgeId && badges[raw.equippedBadgeId] && catalog.BADGE_BY_ID[raw.equippedBadgeId]
        ? raw.equippedBadgeId
        : null;
      const recent = Array.isArray(raw.recentCatches)
        ? raw.recentCatches
            .filter(c => c && typeof c === 'object' && catalog.FISH_BY_ID[c.fishId])
            .slice(0, MAX_RECENT)
        : [];
      const autoInbox = Array.isArray(raw.autoInbox)
        ? raw.autoInbox
            .filter(c => c && typeof c === 'object' && catalog.FISH_BY_ID[c.fishId])
            .slice(0, MAX_AUTO_INBOX)
        : [];
      return {
        version: 1,
        mode: raw.mode === 'manual' ? 'manual' : 'auto',
        windowOpen: Boolean(raw.windowOpen),
        windowRect: sanitizeRect(raw.windowRect),
        muted: typeof raw.muted === 'boolean' ? raw.muted : true,
        unreadCount: Math.max(0, Math.floor(Number(raw.unreadCount) || 0)),
        unreadRare: Boolean(raw.unreadRare),
        dex,
        rods,
        equippedRodId,
        badges,
        equippedBadgeId,
        recentCatches: recent,
        autoInbox,
        stats: {
          totalCaught: Math.max(0, Math.floor(Number(raw.stats?.totalCaught) || 0)),
          autoCaught: Math.max(0, Math.floor(Number(raw.stats?.autoCaught) || 0)),
          manualCaught: Math.max(0, Math.floor(Number(raw.stats?.manualCaught) || 0)),
          shinyCaught: Math.max(0, Math.floor(Number(raw.stats?.shinyCaught) || 0)),
        },
      };
    } catch {
      return defaults();
    }
  }

  let state = loadState();
  let rev = 1;
  let autoTimer = null;
  let autoNextCatchAt = null;
  let autoCastStartedAt = null;
  let lastAutoSeq = 0;
  let lastAutoCatch = null;
  let stopped = false;

  function saveState() {
    try {
      mkdirSync(dirname(stateFile), { recursive: true });
      if (existsSync(stateFile)) {
        try {
          parseStateFile(stateFile);
          copyFileSync(stateFile, backupFile);
        } catch {}
      }
      writeFileSync(stateFile, JSON.stringify(state, null, 2) + '\n', 'utf8');
    } catch (err) {
      console.error('[pixel-fishing] failed to save state:', err.message);
    }
  }

  function touch() {
    rev++;
    saveState();
    onChange?.();
  }

  function recordCatch({ fishId, cm, crown, shiny, mode, timeOfDay, weather, droppedRodId = null }) {
    const fish = catalog.FISH_BY_ID[fishId];
    if (!fish) return null;
    const now = Date.now();
    const clampedCm = Math.round(
      Math.max(fish.minCm, Math.min(fish.maxCm, Number(cm) || fish.minCm)) * 10
    ) / 10;
    const ratio = (clampedCm - fish.minCm) / Math.max(1, fish.maxCm - fish.minCm);
    const verifiedCrown =
      crown === 'gold' || ratio >= 0.94
        ? 'gold'
        : crown === 'silver' || ratio >= 0.83
          ? 'silver'
          : '';
    const isShiny = Boolean(shiny);

    const prev = state.dex[fishId];
    const isNew = !prev;
    const isRecord = !prev || clampedCm > prev.maxCm;
    if (!prev) {
      state.dex[fishId] = {
        count: 1,
        maxCm: clampedCm,
        minCm: clampedCm,
        shinyCount: isShiny ? 1 : 0,
        crown: verifiedCrown,
        unseen: true,
        firstCaughtAt: now,
        lastCaughtAt: now,
      };
    } else {
      prev.count += 1;
      if (clampedCm > prev.maxCm) prev.maxCm = clampedCm;
      if (clampedCm < prev.minCm) prev.minCm = clampedCm;
      if (isShiny) prev.shinyCount += 1;
      if (CROWN_RANK[verifiedCrown] > CROWN_RANK[prev.crown || '']) {
        prev.crown = verifiedCrown;
      }
      prev.lastCaughtAt = now;
    }

    state.stats.totalCaught += 1;
    if (mode === 'manual') state.stats.manualCaught += 1;
    else state.stats.autoCaught += 1;
    if (isShiny) state.stats.shinyCaught += 1;

    let unlockedRodId = null;
    if (droppedRodId && catalog.ROD_BY_ID[droppedRodId] && !state.rods[droppedRodId]) {
      state.rods[droppedRodId] = { unlockedAt: now, unseen: true };
      unlockedRodId = droppedRodId;
    }

    const unlockedBadgeIds = [];
    for (const b of catalog.BADGE_LIST) {
      if (!state.badges[b.id] && catalog.checkBadgeProgress(b, state.dex).unlocked) {
        state.badges[b.id] = { unlockedAt: now, unseen: true };
        unlockedBadgeIds.push(b.id);
      }
    }

    const env = catalog.getEnvironment(now);
    const entry = {
      id: `${now}-${Math.random().toString(36).slice(2, 7)}`,
      fishId,
      cm: clampedCm,
      crown: verifiedCrown,
      shiny: isShiny,
      mode: mode === 'manual' ? 'manual' : 'auto',
      rarity: fish.rarity,
      caughtAt: now,
      isNew,
      isRecord,
      droppedRodId: unlockedRodId,
      unlockedBadgeIds,
      timeOfDay: timeOfDay || env.timeOfDay,
      weather: weather || env.weather,
    };

    state.recentCatches.unshift(entry);
    if (state.recentCatches.length > MAX_RECENT) {
      state.recentCatches.length = MAX_RECENT;
    }

    if (mode === 'auto') {
      lastAutoSeq += 1;
      lastAutoCatch = entry;
      state.autoInbox.unshift(entry);
      if (state.autoInbox.length > MAX_AUTO_INBOX) {
        state.autoInbox.length = MAX_AUTO_INBOX;
      }
      if (!state.windowOpen) {
        state.unreadCount += 1;
        if (unlockedBadgeIds.length > 0 || unlockedRodId || isNew || isShiny || fish.rarity === 'epic' || fish.rarity === 'legendary') {
          state.unreadRare = true;
        }
      }
    }

    touch();
    return entry;
  }

  function clearAutoTimer() {
    if (autoTimer) {
      clearTimeout(autoTimer);
      autoTimer = null;
    }
    autoNextCatchAt = null;
    autoCastStartedAt = null;
  }

  function scheduleNextAutoCatch() {
    clearAutoTimer();
    if (stopped || state.mode !== 'auto') return;
    const rod = catalog.getRod(state.equippedRodId);
    const scale = rod.stats?.autoIntervalScale || 1;
    const minMs = Math.round(AUTO_MIN_MS * scale);
    const maxMs = Math.round(AUTO_MAX_MS * scale);
    const delayMs = minMs + Math.floor(Math.random() * (maxMs - minMs + 1));
    autoCastStartedAt = Date.now();
    autoNextCatchAt = autoCastStartedAt + delayMs;
    autoTimer = setTimeout(() => {
      autoTimer = null;
      if (stopped || state.mode !== 'auto') return;
      const rolled = catalog.rollFish({ mode: 'auto', rodId: state.equippedRodId });
      const droppedRod = catalog.rollRodDrop({ ownedRods: state.rods, mode: 'auto' });
      recordCatch({
        fishId: rolled.fish.id,
        cm: rolled.cm,
        crown: rolled.crown,
        shiny: rolled.shiny,
        mode: 'auto',
        droppedRodId: droppedRod ? droppedRod.id : null,
        timeOfDay: rolled.timeOfDay,
        weather: rolled.weather,
      });
      scheduleNextAutoCatch();
    }, delayMs);
    if (typeof autoTimer.unref === 'function') autoTimer.unref();
  }

  // Strictly only schedule auto-fishing if currently in 'auto' mode; no offline catch settlement on startup.
  if (state.mode === 'auto') {
    scheduleNextAutoCatch();
  }

  function applyAction(action) {
    if (!action || typeof action !== 'object') return null;
    switch (action.type) {
      case 'set_window_open': {
        const nextOpen = Boolean(action.open);
        if (state.windowOpen !== nextOpen || (nextOpen && (state.unreadCount > 0 || state.unreadRare))) {
          state.windowOpen = nextOpen;
          if (nextOpen) {
            state.unreadCount = 0;
            state.unreadRare = false;
          }
          touch();
        }
        return { ok: true };
      }
      case 'set_window_rect': {
        const nextRect = sanitizeRect(action.rect || action);
        state.windowRect = nextRect;
        touch();
        return { ok: true };
      }
      case 'set_mode': {
        const nextMode = action.mode === 'manual' ? 'manual' : 'auto';
        if (state.mode !== nextMode) {
          state.mode = nextMode;
          if (nextMode === 'auto') {
            scheduleNextAutoCatch();
          } else {
            clearAutoTimer();
          }
          touch();
        }
        return { ok: true };
      }
      case 'set_muted': {
        const nextMuted = Boolean(action.muted);
        if (state.muted !== nextMuted) {
          state.muted = nextMuted;
          touch();
        }
        return { ok: true };
      }
      case 'clear_unread': {
        if (state.unreadCount !== 0 || state.unreadRare) {
          state.unreadCount = 0;
          state.unreadRare = false;
          touch();
        }
        return { ok: true };
      }
      case 'clear_auto_inbox': {
        if (state.autoInbox.length > 0) {
          state.autoInbox = [];
          touch();
        }
        return { ok: true };
      }
      case 'mark_dex_seen': {
        const entry = state.dex[action.fishId];
        if (entry && entry.unseen) {
          entry.unseen = false;
          touch();
        }
        return { ok: true };
      }
      case 'mark_rod_seen': {
        const entry = state.rods[action.rodId];
        if (entry && entry.unseen) {
          entry.unseen = false;
          touch();
        }
        return { ok: true };
      }
      case 'equip_rod': {
        const rodId = action.rodId;
        if (catalog.ROD_BY_ID[rodId] && state.rods[rodId] && state.equippedRodId !== rodId) {
          state.equippedRodId = rodId;
          if (state.rods[rodId].unseen) state.rods[rodId].unseen = false;
          if (state.mode === 'auto') scheduleNextAutoCatch();
          touch();
        }
        return { ok: true };
      }
      case 'mark_badge_seen': {
        const entry = state.badges[action.badgeId];
        if (entry && entry.unseen) {
          entry.unseen = false;
          touch();
        }
        return { ok: true };
      }
      case 'equip_badge': {
        const badgeId = action.badgeId || null;
        if (badgeId === null) {
          if (state.equippedBadgeId !== null) {
            state.equippedBadgeId = null;
            touch();
          }
          return { ok: true };
        }
        if (catalog.BADGE_BY_ID[badgeId] && state.badges[badgeId]) {
          if (state.badges[badgeId].unseen) state.badges[badgeId].unseen = false;
          if (state.equippedBadgeId !== badgeId) {
            state.equippedBadgeId = badgeId;
            touch();
          } else {
            touch();
          }
        }
        return { ok: true };
      }
      case 'record_manual_catch': {
        const entry = recordCatch({
          fishId: action.fishId,
          cm: action.cm,
          crown: action.crown,
          shiny: action.shiny,
          mode: 'manual',
          droppedRodId: action.droppedRodId || null,
          timeOfDay: action.timeOfDay,
          weather: action.weather,
        });
        return { ok: Boolean(entry), entry };
      }
      case 'reset_progress': {
        state.dex = {};
        state.rods = defaultRods();
        state.equippedRodId = catalog.DEFAULT_ROD_ID;
        state.badges = {};
        state.equippedBadgeId = null;
        state.recentCatches = [];
        state.autoInbox = [];
        state.unreadCount = 0;
        state.unreadRare = false;
        state.stats = { totalCaught: 0, autoCaught: 0, manualCaught: 0, shinyCaught: 0 };
        lastAutoCatch = null;
        touch();
        return { ok: true };
      }
      default:
        return { ok: false, error: 'unknown_action' };
    }
  }

  function getSnapshot() {
    const env = catalog.getEnvironment(Date.now());
    return {
      rev,
      mode: state.mode,
      windowOpen: state.windowOpen,
      windowRect: state.windowRect,
      muted: state.muted,
      unreadCount: state.unreadCount,
      unreadRare: state.unreadRare,
      autoNextCatchAt,
      autoCastStartedAt,
      lastAutoSeq,
      lastAutoCatch,
      env,
      dex: state.dex,
      rods: state.rods,
      equippedRodId: state.equippedRodId,
      badges: state.badges,
      equippedBadgeId: state.equippedBadgeId,
      recentCatches: state.recentCatches,
      autoInbox: state.autoInbox,
      stats: state.stats,
      totalSpecies: catalog.FISH_LIST.length,
    };
  }

  function stop() {
    stopped = true;
    clearAutoTimer();
  }

  return {
    catalog,
    applyAction,
    getSnapshot,
    stop,
  };
}
