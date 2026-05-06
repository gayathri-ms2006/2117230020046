/**
 * 0/1 knapsack: choose a subset of tasks with total duration <= capacity
 * and maximum total impact score.
 *
 * Assumes each task can be either taken once or not taken at all.
 */

function countMaxDecimalPlaces(values) {
  let max = 0;
  for (const v of values) {
    if (!Number.isFinite(v)) continue;
    const s = String(v);
    const idx = s.indexOf(".");
    if (idx === -1) continue;
    max = Math.max(max, s.length - idx - 1);
  }
  return Math.min(max, 4); // cap to keep state sizes sane
}

function normalizeDurationToInt(duration, scale) {
  return Math.round(duration * scale);
}

function maxImpactWithinCapacity(tasks, capacity) {
  const taskDurations = tasks.map((t) => Number(t.duration ?? t.durationHours ?? t.hours)).filter(Number.isFinite);
  const maxDec = countMaxDecimalPlaces([capacity, ...taskDurations]);
  const scale = maxDec === 0 ? 1 : 10 ** maxDec;

  const cap = normalizeDurationToInt(capacity, scale);
  if (!Number.isFinite(cap) || cap < 0) {
    throw Object.assign(new Error("Invalid mechanicHours/capacity"), { status: 400, code: "BAD_REQUEST" });
  }

  // Convert tasks to a compact internal representation.
  const normalized = tasks.map((t, idx) => {
    const durationRaw = Number(t.duration ?? t.durationHours ?? t.hours);
    const impactRaw = Number(t.impactScore ?? t.impact ?? t.importance ?? t.value);

    if (!Number.isFinite(durationRaw) || durationRaw < 0) {
      throw Object.assign(new Error(`Invalid duration for task at index ${idx}`), { status: 400, code: "BAD_REQUEST" });
    }
    if (!Number.isFinite(impactRaw) || impactRaw < 0) {
      throw Object.assign(new Error(`Invalid impactScore for task at index ${idx}`), { status: 400, code: "BAD_REQUEST" });
    }

    return {
      idx,
      duration: normalizeDurationToInt(durationRaw, scale),
      impact: impactRaw,
      original: t,
    };
  });

  const W = cap;
  const n = normalized.length;
  if (W === 0 || n === 0) {
    return {
      totalImpactScore: 0,
      selectedTasks: [],
    };
  }

  // dp[w] = best impact achievable with capacity w (after considering items up to i).
  const dp = new Array(W + 1).fill(0);

  // take[i][w] = 1 if item i is chosen in the optimal solution for dp[i][w].
  // We keep it as bytes to reconstruct the chosen subset.
  const take = Array.from({ length: n }, () => new Uint8Array(W + 1));

  for (let i = 0; i < n; i++) {
    const { duration: dur, impact } = normalized[i];
    if (dur > W) continue;

    // Descending loop ensures each item is used at most once.
    for (let w = W; w >= dur; w--) {
      const candidate = dp[w - dur] + impact;
      if (candidate > dp[w]) {
        dp[w] = candidate;
        take[i][w] = 1;
      }
    }
  }

  // Reconstruct from the best dp[W] (monotonic weights not guaranteed, so we scan).
  let bestW = 0;
  let bestImpact = dp[0];
  for (let w = 1; w <= W; w++) {
    if (dp[w] > bestImpact) {
      bestImpact = dp[w];
      bestW = w;
    }
  }

  const selected = [];
  let remainingW = bestW;
  for (let i = n - 1; i >= 0; i--) {
    if (take[i][remainingW] === 1) {
      const item = normalized[i];
      selected.push(item.original);
      remainingW -= item.duration;
    }
  }

  selected.reverse();

  return {
    totalImpactScore: bestImpact,
    selectedTasks: selected,
  };
}

module.exports = { maxImpactWithinCapacity };

