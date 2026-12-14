// Sidecar backend engine: persistent save state, strict auto-fishing scheduler (90-180s),
// manual catch validation/recording, and snapshot builder for both CDP overlay & Aux Pane.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { createFishCatalog } from './fish_catalog.mjs';

const AUTO_MIN_MS = 90_000;
const AUTO_MAX_MS = 180_000;
const MAX_RECENT = 80;
const MAX_AUTO_INBOX = 120;
const MAX_COMPANIONS = 3;
const MAX_OFFLINE_MS = 7 * 24 * 3600 * 1000; // Cap single offline settlement to 7 days
const MAX_OFFLINE_CATCHES = 4000; // Hard safety cap against abnormal clock jumps
const HEARTBEAT_MS = 30_000; // Detects OS sleep/hibernate gaps and keeps lastActiveAt fresh
const ACTIVE_PERSIST_MS = 60_000;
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
    offlineFishingEnabled: false,
    lastActiveAt: Date.now(),
    offlineSummary: null,
    companions: [null, null, null],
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
      const stats = {
        totalCaught: Math.max(0, Math.floor(Number(raw.stats?.totalCaught) || 0)),
        autoCaught: Math.max(0, Math.floor(Number(raw.stats?.autoCaught) || 0)),
        manualCaught: Math.max(0, Math.floor(Number(raw.stats?.manualCaught) || 0)),
        shinyCaught: Math.max(0, Math.floor(Number(raw.stats?.shinyCaught) || 0)),
      };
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
      // Retroactively evaluate any newly earned badges from existing dex & stats
      const nowInit = Date.now();
      let retroBadgeAdded = false;
      for (const b of catalog.BADGE_LIST) {
        if (!badges[b.id] && catalog.checkBadgeProgress(b, dex, stats).unlocked) {
          badges[b.id] = { unlockedAt: nowInit, unseen: true };
          retroBadgeAdded = true;
        }
      }
      const equippedBadgeId = raw.equippedBadgeId && badges[raw.equippedBadgeId] && catalog.BADGE_BY_ID[raw.equippedBadgeId]
        ? raw.equippedBadgeId
        : null;
      const offlineFishingEnabled = Boolean(raw.offlineFishingEnabled && badges.dream_angler);
      const savedLastActiveAt = Number(raw.lastActiveAt);
      const hasSavedLastActiveAt = Number.isFinite(savedLastActiveAt) && savedLastActiveAt > 0;
      const lastActiveAt = hasSavedLastActiveAt ? savedLastActiveAt : nowInit;
      const rawSum = raw.offlineSummary;
      const offlineSummary = rawSum && typeof rawSum === 'object' && Number(rawSum.count) > 0
        ? {
            count: Math.max(1, Math.floor(Number(rawSum.count) || 0)),
            elapsedMs: Math.max(0, Math.floor(Number(rawSum.elapsedMs) || 0)),
            newSpecies: Math.max(0, Math.floor(Number(rawSum.newSpecies) || 0)),
            shinyCount: Math.max(0, Math.floor(Number(rawSum.shinyCount) || 0)),
            epicCount: Math.max(0, Math.floor(Number(rawSum.epicCount) || 0)),
            legendaryCount: Math.max(0, Math.floor(Number(rawSum.legendaryCount) || 0)),
            rodCount: Math.max(0, Math.floor(Number(rawSum.rodCount) || 0)),
            badgeCount: Math.max(0, Math.floor(Number(rawSum.badgeCount) || 0)),
            settledAt: Number(rawSum.settledAt) || nowInit,
          }
        : null;
      const companions = [null, null, null];
      const seenComp = new Set();
      if (Array.isArray(raw.companions)) {
        for (let i = 0; i < Math.min(raw.companions.length, MAX_COMPANIONS); i++) {
          const item = raw.companions[i];
          if (!item) continue;
          const fid = typeof item === 'string' ? item : item?.fishId;
          const fish = fid && catalog.FISH_BY_ID[fid];
          const rec = fid && dex[fid];
          if (!fish || !rec || seenComp.has(fid)) continue;
          if (catalog.getFishMastery(fish, rec.count).stars < 5) continue;
          seenComp.add(fid);
          companions[i] = {
            fishId: fid,
            shiny: Boolean((typeof item === 'object' && item?.shiny) && rec.shinyCount > 0),
          };
        }
      }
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
        offlineFishingEnabled,
        lastActiveAt,
        offlineSummary,
        _meta: { hasSavedLastActiveAt, retroBadgeAdded },
        companions,
        recentCatches: recent,
        autoInbox,
        stats,
      };
    } catch {
      return defaults();
    }
  }

  const loaded = loadState();
  const startupMeta = loaded._meta || { hasSavedLastActiveAt: false, retroBadgeAdded: false };
  delete loaded._meta;
  let state = loaded;
  let rev = 1;
  let autoTimer = null;
  let heartbeatTimer = null;
  let autoNextCatchAt = null;
  let autoCastStartedAt = null;
  let lastAutoSeq = 0;
  let lastAutoCatch = null;
  let lastHeartbeatAt = Date.now();
  let lastPersistedActiveAt = Date.now();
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
      lastPersistedActiveAt = Date.now();
      writeFileSync(stateFile, JSON.stringify(state, null, 2) + '\n', 'utf8');
    } catch (err) {
      console.error('[pixel-fishing] failed to save state:', err.message);
    }
  }

  function touch() {
    rev++;
    state.lastActiveAt = Date.now();
    saveState();
    onChange?.();
  }

  function isHighlightEntry(entry) {
    if (!entry) return false;
    return Boolean(
      entry.droppedRodId
      || (Array.isArray(entry.unlockedBadgeIds) && entry.unlockedBadgeIds.length > 0)
      || entry.isNew
      || entry.shiny
      || entry.rarity === 'epic'
      || entry.rarity === 'legendary'
    );
  }

  function trimAutoInboxPreservingHighlights() {
    if (state.autoInbox.length <= MAX_AUTO_INBOX) return;
    const highlights = [];
    const normals = [];
    for (const item of state.autoInbox) {
      if (isHighlightEntry(item)) highlights.push(item);
      else normals.push(item);
    }
    const keptHighlights = highlights.slice(0, MAX_AUTO_INBOX);
    const remainingSlots = Math.max(0, MAX_AUTO_INBOX - keptHighlights.length);
    const combined = [...keptHighlights, ...normals.slice(0, remainingSlots)];
    combined.sort((a, b) => (Number(b.caughtAt) || 0) - (Number(a.caughtAt) || 0));
    state.autoInbox = combined;
  }

  function recordCatch({ fishId, cm, crown, shiny, mode, timeOfDay, weather, droppedRodId = null, bonusDouble = false, nowOverride = null, silent = false, deferTouch = false }) {
    const fish = catalog.FISH_BY_ID[fishId];
    if (!fish) return null;
    const now = Number.isFinite(nowOverride) ? nowOverride : Date.now();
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
      if (!state.badges[b.id] && catalog.checkBadgeProgress(b, state.dex, state.stats).unlocked) {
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
      bonusDouble: Boolean(bonusDouble),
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
      if (!silent && !deferTouch) {
        lastAutoSeq += 1;
        lastAutoCatch = entry;
      }
      state.autoInbox.unshift(entry);
      if (!silent && !deferTouch && state.autoInbox.length > MAX_AUTO_INBOX) {
        trimAutoInboxPreservingHighlights();
      }
      if (!state.windowOpen || silent) {
        state.unreadCount += 1;
        if (unlockedBadgeIds.length > 0 || unlockedRodId || isNew || isShiny || fish.rarity === 'epic' || fish.rarity === 'legendary') {
          state.unreadRare = true;
        }
      }
    }

    if (!silent && !deferTouch) touch();
    return entry;
  }

  function settleOfflineCatches(elapsedMs, now = Date.now()) {
    if (!state.offlineFishingEnabled || !state.badges.dream_angler) return null;
    if (!Number.isFinite(elapsedMs) || elapsedMs <= 0) return null;
    const rod = catalog.getRod(state.equippedRodId);
    const scale = rod.stats?.autoIntervalScale || 1;
    const minMs = Math.round(AUTO_MIN_MS * scale);
    const maxMs = Math.round(AUTO_MAX_MS * scale);
    const clampedElapsed = Math.min(elapsedMs, MAX_OFFLINE_MS);
    if (clampedElapsed < minMs) return null;

    let remaining = clampedElapsed;
    let cursor = Math.max(0, now - clampedElapsed);
    let count = 0;
    let newSpecies = 0;
    let shinyCount = 0;
    let epicCount = 0;
    let legendaryCount = 0;
    let rodCount = 0;
    let badgeCount = 0;

    while (count < MAX_OFFLINE_CATCHES) {
      const stepMs = minMs + Math.floor(Math.random() * (maxMs - minMs + 1));
      if (remaining < stepMs) break;
      remaining -= stepMs;
      cursor += stepMs;
      const rolled = catalog.rollFish({ mode: 'auto', rodId: state.equippedRodId, dex: state.dex });
      const droppedRod = catalog.rollRodDrop({ ownedRods: state.rods, mode: 'auto' });
      const env = catalog.getEnvironment(cursor);
      const entry = recordCatch({
        fishId: rolled.fish.id,
        cm: rolled.cm,
        crown: rolled.crown,
        shiny: rolled.shiny,
        mode: 'auto',
        droppedRodId: droppedRod ? droppedRod.id : null,
        timeOfDay: env.timeOfDay,
        weather: env.weather,
        nowOverride: cursor,
        silent: true,
      });
      if (!entry) continue;
      const entries = [entry];
      const bonus = catalog.rollDoubleCatch(rolled.fish, { mode: 'auto', rodId: state.equippedRodId, dex: state.dex });
      if (bonus && count + 1 < MAX_OFFLINE_CATCHES) {
        const bonusEntry = recordCatch({
          fishId: bonus.fish.id,
          cm: bonus.cm,
          crown: bonus.crown,
          shiny: bonus.shiny,
          mode: 'auto',
          bonusDouble: true,
          timeOfDay: env.timeOfDay,
          weather: env.weather,
          nowOverride: cursor,
          silent: true,
        });
        if (bonusEntry) entries.push(bonusEntry);
      }
      for (const item of entries) {
        count += 1;
        if (item.isNew) newSpecies += 1;
        if (item.shiny) shinyCount += 1;
        if (item.rarity === 'epic') epicCount += 1;
        if (item.rarity === 'legendary') legendaryCount += 1;
        if (item.droppedRodId) rodCount += 1;
        if (Array.isArray(item.unlockedBadgeIds)) badgeCount += item.unlockedBadgeIds.length;
      }
    }

    if (count === 0) return null;

    trimAutoInboxPreservingHighlights();
    const prev = state.offlineSummary;
    state.offlineSummary = {
      count: (prev?.count || 0) + count,
      elapsedMs: (prev?.elapsedMs || 0) + Math.round(clampedElapsed),
      newSpecies: (prev?.newSpecies || 0) + newSpecies,
      shinyCount: (prev?.shinyCount || 0) + shinyCount,
      epicCount: (prev?.epicCount || 0) + epicCount,
      legendaryCount: (prev?.legendaryCount || 0) + legendaryCount,
      rodCount: (prev?.rodCount || 0) + rodCount,
      badgeCount: (prev?.badgeCount || 0) + badgeCount,
      settledAt: now,
    };
    state.lastActiveAt = now;
    touch();
    return state.offlineSummary;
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
      const rolled = catalog.rollFish({ mode: 'auto', rodId: state.equippedRodId, dex: state.dex });
      const droppedRod = catalog.rollRodDrop({ ownedRods: state.rods, mode: 'auto' });
      const bonus = catalog.rollDoubleCatch(rolled.fish, { mode: 'auto', rodId: state.equippedRodId, dex: state.dex });
      const firstEntry = recordCatch({
        fishId: rolled.fish.id,
        cm: rolled.cm,
        crown: rolled.crown,
        shiny: rolled.shiny,
        mode: 'auto',
        droppedRodId: droppedRod ? droppedRod.id : null,
        timeOfDay: rolled.timeOfDay,
        weather: rolled.weather,
        deferTouch: Boolean(bonus),
      });
      if (bonus && firstEntry) {
        const secondEntry = recordCatch({
          fishId: bonus.fish.id,
          cm: bonus.cm,
          crown: bonus.crown,
          shiny: bonus.shiny,
          mode: 'auto',
          bonusDouble: true,
          timeOfDay: rolled.timeOfDay,
          weather: rolled.weather,
          deferTouch: true,
        });
        if (secondEntry) {
          const bestCrown = CROWN_RANK[firstEntry.crown || ''] >= CROWN_RANK[secondEntry.crown || '']
            ? firstEntry.crown
            : secondEntry.crown;
          lastAutoSeq += 1;
          lastAutoCatch = {
            ...firstEntry,
            shiny: Boolean(firstEntry.shiny || secondEntry.shiny),
            crown: bestCrown,
            unlockedBadgeIds: [
              ...(firstEntry.unlockedBadgeIds || []),
              ...(secondEntry.unlockedBadgeIds || []),
            ],
            doublePair: [
              { cm: firstEntry.cm, crown: firstEntry.crown, shiny: firstEntry.shiny },
              { cm: secondEntry.cm, crown: secondEntry.crown, shiny: secondEntry.shiny },
            ],
          };
          if (state.autoInbox.length > MAX_AUTO_INBOX) {
            trimAutoInboxPreservingHighlights();
          }
          touch();
        }
      }
      scheduleNextAutoCatch();
    }, delayMs);
    if (typeof autoTimer.unref === 'function') autoTimer.unref();
  }

  // Settle offline catches on startup only when the hidden "梦游钓客" offline switch is enabled.
  {
    const startupNow = Date.now();
    let settled = null;
    if (startupMeta.hasSavedLastActiveAt && state.offlineFishingEnabled) {
      settled = settleOfflineCatches(startupNow - state.lastActiveAt, startupNow);
    }
    if (!settled) {
      state.lastActiveAt = startupNow;
      if (startupMeta.retroBadgeAdded || !startupMeta.hasSavedLastActiveAt) {
        saveState();
      }
    }
  }

  // Heartbeat keeps lastActiveAt fresh (resilient to sudden power off) and settles OS sleep/hibernate gaps.
  heartbeatTimer = setInterval(() => {
    if (stopped) return;
    const now = Date.now();
    const gapMs = now - lastHeartbeatAt;
    lastHeartbeatAt = now;
    const rod = catalog.getRod(state.equippedRodId);
    const minMs = Math.round(AUTO_MIN_MS * (rod.stats?.autoIntervalScale || 1));
    if (state.offlineFishingEnabled && gapMs >= minMs) {
      const settled = settleOfflineCatches(gapMs, now);
      if (settled && state.mode === 'auto') {
        scheduleNextAutoCatch();
      }
      return;
    }
    state.lastActiveAt = now;
    if (now - lastPersistedActiveAt >= ACTIVE_PERSIST_MS) {
      saveState();
    }
  }, HEARTBEAT_MS);
  if (typeof heartbeatTimer.unref === 'function') heartbeatTimer.unref();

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
        if (state.autoInbox.length > 0 || state.offlineSummary) {
          state.autoInbox = [];
          state.offlineSummary = null;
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
      case 'set_offline_fishing': {
        const nextEnabled = Boolean(action.enabled);
        if (nextEnabled && !state.badges.dream_angler) {
          return { ok: false, error: 'badge_locked' };
        }
        if (state.offlineFishingEnabled !== nextEnabled) {
          state.offlineFishingEnabled = nextEnabled;
          touch();
        }
        return { ok: true };
      }
      case 'toggle_companion': {
        const fishId = action.fishId;
        const fish = fishId && catalog.FISH_BY_ID[fishId];
        const rec = fishId && state.dex[fishId];
        if (!fish || !rec) return { ok: false };
        // Ensure fixed 3-slot array [slot0(top), slot1(mid), slot2(bottom)]
        while (state.companions.length < MAX_COMPANIONS) state.companions.push(null);
        if (state.companions.length > MAX_COMPANIONS) state.companions.length = MAX_COMPANIONS;

        const curIdx = state.companions.findIndex(c => c && c.fishId === fishId);
        const hasExplicitSlot = Number.isInteger(action.slot) && action.slot >= 0 && action.slot < MAX_COMPANIONS;

        if (hasExplicitSlot) {
          if (catalog.getFishMastery(fish, rec.count).stars < 5) return { ok: false };
          const slot = action.slot;
          const useShiny = Boolean(action.shiny && rec.shinyCount > 0);
          if (curIdx === slot) {
            if (state.companions[slot].shiny !== useShiny) {
              state.companions[slot] = { fishId, shiny: useShiny };
            } else {
              state.companions[slot] = null;
            }
          } else {
            if (curIdx >= 0) state.companions[curIdx] = null;
            state.companions[slot] = { fishId, shiny: useShiny };
          }
          touch();
          return { ok: true };
        }

        if (curIdx >= 0) {
          const wantShiny = action.shiny !== undefined ? Boolean(action.shiny && rec.shinyCount > 0) : state.companions[curIdx].shiny;
          if (action.updateShinyOnly) {
            if (state.companions[curIdx].shiny !== wantShiny) {
              state.companions[curIdx].shiny = wantShiny;
              touch();
            }
          } else {
            state.companions[curIdx] = null;
            touch();
          }
          return { ok: true };
        }
        if (catalog.getFishMastery(fish, rec.count).stars < 5) return { ok: false };
        const useShiny = Boolean(action.shiny && rec.shinyCount > 0);
        const emptyIdx = state.companions.findIndex(c => !c);
        state.companions[emptyIdx >= 0 ? emptyIdx : 0] = { fishId, shiny: useShiny };
        touch();
        return { ok: true };
      }
      case 'record_manual_catch': {
        const hasBonus = Boolean(action.bonusFish && typeof action.bonusFish === 'object');
        const entry = recordCatch({
          fishId: action.fishId,
          cm: action.cm,
          crown: action.crown,
          shiny: action.shiny,
          mode: 'manual',
          droppedRodId: action.droppedRodId || null,
          timeOfDay: action.timeOfDay,
          weather: action.weather,
          deferTouch: hasBonus,
        });
        let bonusEntry = null;
        if (hasBonus && entry) {
          bonusEntry = recordCatch({
            fishId: action.fishId,
            cm: action.bonusFish.cm,
            crown: action.bonusFish.crown,
            shiny: action.bonusFish.shiny,
            mode: 'manual',
            bonusDouble: true,
            timeOfDay: action.timeOfDay,
            weather: action.weather,
          });
        }
        return { ok: Boolean(entry), entry, bonusEntry };
      }
      case 'reset_progress': {
        state.dex = {};
        state.rods = defaultRods();
        state.equippedRodId = catalog.DEFAULT_ROD_ID;
        state.badges = {};
        state.equippedBadgeId = null;
        state.offlineFishingEnabled = false;
        state.offlineSummary = null;
        state.lastActiveAt = Date.now();
        state.companions = [null, null, null];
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
      offlineFishingEnabled: state.offlineFishingEnabled,
      offlineSummary: state.offlineSummary,
      companions: state.companions,
      recentCatches: state.recentCatches,
      autoInbox: state.autoInbox,
      stats: state.stats,
      totalSpecies: catalog.FISH_LIST.length,
    };
  }

  function stop() {
    stopped = true;
    clearAutoTimer();
    if (heartbeatTimer) {
      clearInterval(heartbeatTimer);
      heartbeatTimer = null;
    }
    state.lastActiveAt = Date.now();
    saveState();
  }

  return {
    catalog,
    applyAction,
    getSnapshot,
    stop,
  };
}
