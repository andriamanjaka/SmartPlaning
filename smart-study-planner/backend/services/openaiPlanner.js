// Optional provider: keep non-default and fail closed to internal when misconfigured.
// This file is a stub to keep the repository functional without network access.

const internalPlanner = require("./internalPlanner");

async function generatePlan(params) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return internalPlanner.generatePlan(params);
  return internalPlanner.generatePlan(params);
}

module.exports = { generatePlan };

