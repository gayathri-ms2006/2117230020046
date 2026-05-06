const axios = require("axios");

function buildAuthHeaders() {
  const token = process.env.API_AUTH_TOKEN;
  if (!token) return {};
  return {
    Authorization: `Bearer ${token}`,
  };
}

async function fetchJSON(url) {
  const res = await axios.get(url, {
    headers: buildAuthHeaders(),
    timeout: 15000,
    validateStatus: (s) => s >= 200 && s < 300,
  });
  return res.data;
}

async function fetchDepots({ depotApiUrl }) {
  const data = await fetchJSON(depotApiUrl);
  // The screenshot response shape looks like: { depots: [{ ID, MechanicHours }] }
  const depots = data?.depots ?? [];
  return depots.map((d) => ({
    id: d.id ?? d.ID ?? d.depotId ?? d.DeptID,
    mechanicHours: Number(d.mechanicHours ?? d.MechanicHours ?? d.mechanic_hours),
    raw: d,
  }));
}

async function fetchDepotTasks({ taskApiUrlTemplate, depotId }) {
  const url = taskApiUrlTemplate.replace("{depotId}", String(depotId));
  const data = await fetchJSON(url);

  // Commonly: { tasks: [{ durationHours, impactScore }] }
  const tasks = data?.tasks ?? data?.requests ?? data ?? [];
  if (!Array.isArray(tasks)) {
    throw Object.assign(new Error("Unexpected tasks payload shape"), { status: 502, code: "BAD_UPSTREAM" });
  }

  return tasks;
}

module.exports = { fetchDepots, fetchDepotTasks };

