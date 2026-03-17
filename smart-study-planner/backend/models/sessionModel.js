const { getPool } = require("../config/db");

async function bulkCreate(planId, sessions) {
  const pool = getPool();
  if (!sessions.length) return;
  const values = sessions.map((s) => [
    planId,
    s.date,
    s.topic,
    s.duration,
    s.status || "todo",
    s.skill_id || null,
  ]);
  await pool.query(
    "INSERT INTO study_sessions (plan_id, date, topic, duration, status, skill_id) VALUES ?",
    [values]
  );
}

async function listByPlanIds(planIds) {
  const pool = getPool();
  const placeholders = planIds.map(() => "?").join(",");
  const [rows] = await pool.query(
    `SELECT * FROM study_sessions WHERE plan_id IN (${placeholders}) ORDER BY date ASC, id ASC`,
    planIds
  );
  return rows;
}

async function findByIdForPlan(sessionId, planId) {
  const pool = getPool();
  const [rows] = await pool.query(
    "SELECT * FROM study_sessions WHERE id = ? AND plan_id = ? LIMIT 1",
    [sessionId, planId]
  );
  return rows[0] || null;
}

async function updateStatus(sessionId, planId, status) {
  const pool = getPool();
  await pool.query(
    "UPDATE study_sessions SET status = ? WHERE id = ? AND plan_id = ?",
    [status, sessionId, planId]
  );
  return findByIdForPlan(sessionId, planId);
}

module.exports = { bulkCreate, listByPlanIds, findByIdForPlan, updateStatus };

