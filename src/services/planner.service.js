const { maxImpactWithinCapacity } = require("./knapsack");

function normalizeTask(task) {
  // Accept multiple key variants to be resilient to upstream naming.
  const duration =
    task.duration ??
    task.durationHours ??
    task.hours ??
    task.Duration ??
    task.DurationHours ??
    task.Time ??
    task.time;

  const impactScore =
    task.impactScore ??
    task.impact ??
    task.importance ??
    task.value ??
    task.ImpactScore ??
    task.Impact ??
    task.Importance;

  return {
    ...task,
    duration: Number(duration),
    impactScore: Number(impactScore),
  };
}

function planForRequests({ mechanicHours, requests }) {
  const capacity = Number(mechanicHours);
  if (!Number.isFinite(capacity) || capacity < 0) {
    throw Object.assign(new Error("Invalid mechanicHours/capacity"), { status: 400, code: "BAD_REQUEST" });
  }

  const tasks = Array.isArray(requests) ? requests.map(normalizeTask) : [];
  const { totalImpactScore, selectedTasks } = maxImpactWithinCapacity(tasks, capacity);
  return {
    mechanicHours: capacity,
    totalImpactScore,
    selectedRequests: selectedTasks,
  };
}

module.exports = { planForRequests };

