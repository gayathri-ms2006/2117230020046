const express = require("express");
const { asyncHandler } = require("../middleware/asyncHandler");
const { apiAuth } = require("../middleware/apiAuth");
const { planForRequests } = require("../services/planner.service");
const { fetchDepots, fetchDepotTasks } = require("../services/evaluationClient");

const router = express.Router();

router.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

// Stage 1 core scheduling API: solve knapsack for a single depot's tasks.
router.post("/plan", apiAuth, asyncHandler(async (req, res) => {
  const { mechanicHours, requests } = req.body ?? {};

  const plan = planForRequests({ mechanicHours, requests });
  res.status(200).json(plan);
}));

// Solve for all depots by fetching depots/tasks from upstream evaluation APIs.
router.get("/plans", apiAuth, asyncHandler(async (req, res) => {
  const depotApiUrl = process.env.DEPOT_API_URL;
  const taskApiUrlTemplate = process.env.TASK_API_URL_TEMPLATE;

  if (!depotApiUrl) {
    return res.status(500).json({
      error: "CONFIG_ERROR",
      message: "DEPOT_API_URL is not configured",
    });
  }
  if (!taskApiUrlTemplate) {
    return res.status(500).json({
      error: "CONFIG_ERROR",
      message: "TASK_API_URL_TEMPLATE is not configured",
    });
  }

  const depots = await fetchDepots({ depotApiUrl });

  const plans = [];
  for (const depot of depots) {
    // Fetch tasks for each depot.
    const rawTasks = await fetchDepotTasks({
      taskApiUrlTemplate,
      depotId: depot.id,
    });

    const plan = planForRequests({
      mechanicHours: depot.mechanicHours,
      requests: rawTasks,
    });

    plans.push({
      depotId: depot.id,
      mechanicHours: depot.mechanicHours,
      totalImpactScore: plan.totalImpactScore,
      selectedRequests: plan.selectedRequests,
    });
  }

  res.status(200).json({
    depots: plans,
  });
}));

module.exports = router;

