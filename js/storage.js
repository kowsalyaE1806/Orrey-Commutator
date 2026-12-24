/**
 * LocalStorage persistence for G0707 Orrery Commutator (5 levels).
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'orrery_commutator_g0707_v1';

  const LEVEL_IDS = [1, 2, 3, 4, 5];

  const DEFAULT_DATA = {
    levels: {
      1: { bestScore: 0, bestTime: null, medal: null, completed: false },
      2: { bestScore: 0, bestTime: null, medal: null, completed: false },
      3: { bestScore: 0, bestTime: null, medal: null, completed: false },
      4: { bestScore: 0, bestTime: null, medal: null, completed: false },
      5: { bestScore: 0, bestTime: null, medal: null, completed: false },
    },
    history: [],
  };

  function safeClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadRecords() {
    try {
      const raw = global.localStorage ? global.localStorage.getItem(STORAGE_KEY) : null;
      if (!raw) return safeClone(DEFAULT_DATA);
      const parsed = JSON.parse(raw);
      const merged = safeClone(DEFAULT_DATA);
      if (parsed && parsed.levels) {
        LEVEL_IDS.forEach((id) => {
          if (parsed.levels[id]) {
            merged.levels[id] = {
              bestScore: Number(parsed.levels[id].bestScore) || 0,
              bestTime: parsed.levels[id].bestTime != null ? Number(parsed.levels[id].bestTime) : null,
              medal: parsed.levels[id].medal || null,
              completed: Boolean(parsed.levels[id].completed),
            };
          }
        });
      }
      if (parsed && Array.isArray(parsed.history)) {
        merged.history = parsed.history.slice(0, 12);
      }
      return merged;
    } catch (_err) {
      return safeClone(DEFAULT_DATA);
    }
  }

  function saveRecords(data) {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      }
    } catch (_err) {
      // Ignore storage quota errors cleanly
    }
  }

  function rankMedal(medal) {
    if (medal === 'GOLD') return 3;
    if (medal === 'SILVER') return 2;
    if (medal === 'BRONZE') return 1;
    return 0;
  }

  function computeMedal(levelId, score, elapsedSec, parTime) {
    if (elapsedSec <= parTime && score >= 1600 + levelId * 350) return 'GOLD';
    if (elapsedSec <= parTime * 1.45 && score >= 1150 + levelId * 250) return 'SILVER';
    return 'BRONZE';
  }

  function recordLevelResult(levelId, levelName, score, elapsedSec, parTime) {
    const data = loadRecords();
    const entry = data.levels[levelId] || { bestScore: 0, bestTime: null, medal: null, completed: false };
    const medal = computeMedal(levelId, score, elapsedSec, parTime);

    entry.completed = true;
    if (score > entry.bestScore) entry.bestScore = score;
    if (entry.bestTime === null || elapsedSec < entry.bestTime) entry.bestTime = elapsedSec;
    if (rankMedal(medal) > rankMedal(entry.medal)) entry.medal = medal;

    data.levels[levelId] = entry;
    data.history.unshift({
      levelId,
      levelName,
      score,
      time: Math.round(elapsedSec * 10) / 10,
      medal,
      date: new Date().toLocaleDateString(),
    });
    data.history = data.history.slice(0, 12);
    saveRecords(data);
    return { medal, records: data };
  }

  function getSummaryStats() {
    const data = loadRecords();
    let completedCount = 0;
    let totalBestScore = 0;
    let goldCount = 0;
    LEVEL_IDS.forEach((id) => {
      const rec = data.levels[id];
      if (!rec) return;
      if (rec.completed) completedCount += 1;
      totalBestScore += rec.bestScore || 0;
      if (rec.medal === 'GOLD') goldCount += 1;
    });
    return { completedCount, totalBestScore, goldCount };
  }

  function clearRecords() {
    const fresh = safeClone(DEFAULT_DATA);
    saveRecords(fresh);
    return fresh;
  }

  global.OrreryStorage = {
    loadRecords,
    recordLevelResult,
    computeMedal,
    getSummaryStats,
    clearRecords,
  };
})(typeof window !== 'undefined' ? window : globalThis);
