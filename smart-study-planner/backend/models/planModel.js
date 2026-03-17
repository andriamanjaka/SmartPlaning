const { getPool } = require("../config/db");

async function listByUser(userId) {
  const pool = getPool();
  const [rows] = await pool.query(
    "SELECT * FROM study_plans WHERE user_id = ? ORDER BY created_at DESC",
    [userId]
  );
  return rows;
}

async function findByIdForUser(planId, userId) {
  const pool = getPool();
  const [rows] = await pool.query(
    "SELECT * FROM study_plans WHERE id = ? AND user_id = ? LIMIT 1",
    [planId, userId]
  );
  return rows[0] || null;
}

async function create({ user_id, start_date, end_date, hours_per_day }) {
  const pool = getPool();
  const [result] = await pool.query(
    "INSERT INTO study_plans (user_id, start_date, end_date, hours_per_day) VALUES (?, ?, ?, ?)",
    [user_id, start_date, end_date, hours_per_day]
  );
  const [rows] = await pool.query("SELECT * FROM study_plans WHERE id = ? LIMIT 1", [result.insertId]);
  return rows[0];
}

async function update(planId, userId, { start_date, end_date, hours_per_day }) {
  const pool = getPool();
  await pool.query(
    "UPDATE study_plans SET start_date = ?, end_date = ?, hours_per_day = ? WHERE id = ? AND user_id = ?",
    [start_date, end_date, hours_per_day, planId, userId]
  );
  return findByIdForUser(planId, userId);
}

async function remove(planId, userId) {
  const pool = getPool();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [rows] = await conn.query(
      "SELECT id FROM study_plans WHERE id = ? AND user_id = ? LIMIT 1",
      [planId, userId]
    );
    if (!rows[0]) {
      await conn.rollback();
      return false;
    }

    // Be robust even if foreign keys/cascade were not applied in an existing DB.
    await conn.query("DELETE FROM study_sessions WHERE plan_id = ?", [planId]);
    const [result] = await conn.query("DELETE FROM study_plans WHERE id = ? AND user_id = ?", [planId, userId]);

    await conn.commit();
    return result.affectedRows > 0;
  } catch (e) {
    try {
      await conn.rollback();
    } catch (_e2) {
      // ignore
    }
    throw e;
  } finally {
    conn.release();
  }
}

module.exports = { listByUser, findByIdForUser, create, update, remove };
