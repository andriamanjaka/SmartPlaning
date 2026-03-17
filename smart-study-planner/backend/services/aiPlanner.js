const internalPlanner = require("./internalPlanner");
const openaiPlanner = require("./openaiPlanner");

async function generatePlan(params) {
  const provider = (process.env.AI_PROVIDER || "internal").toLowerCase();
  if (provider === "openai") return openaiPlanner.generatePlan(params);
  return internalPlanner.generatePlan(params);
}

module.exports = { generatePlan };

