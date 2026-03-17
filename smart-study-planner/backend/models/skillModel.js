const { getPool } = require("../config/db");

async function listAll() {
  const pool = getPool();
  const [rows] = await pool.query("SELECT * FROM skills ORDER BY name ASC");
  return rows;
}

async function listByIds(ids) {
  if (!ids.length) return [];
  const pool = getPool();
  const placeholders = ids.map(() => "?").join(",");
  const [rows] = await pool.query(`SELECT * FROM skills WHERE id IN (${placeholders})`, ids);
  return rows;
}

async function findByName(name) {
  const pool = getPool();
  const [rows] = await pool.query("SELECT * FROM skills WHERE name = ? LIMIT 1", [name]);
  return rows[0] || null;
}

async function create({ name, description, difficulty }) {
  const pool = getPool();
  const [result] = await pool.query(
    "INSERT INTO skills (name, description, difficulty) VALUES (?, ?, ?)",
    [name, description, difficulty]
  );
  const [rows] = await pool.query("SELECT * FROM skills WHERE id = ? LIMIT 1", [result.insertId]);
  return rows[0];
}

module.exports = { listAll, listByIds, findByName, create };

