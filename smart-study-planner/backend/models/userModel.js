const { getPool } = require("../config/db");
const dayjs = require("dayjs");

function toSafeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    photo: user.photo,
    xp: user.xp,
    streak_current: user.streak_current,
    streak_best: user.streak_best,
    last_study_date: user.last_study_date,
    created_at: user.created_at,
  };
}

async function findByEmail(email) {
  const pool = getPool();
  const [rows] = await pool.query("SELECT * FROM users WHERE email = ? LIMIT 1", [email]);
  return rows[0] || null;
}

async function findById(id) {
  const pool = getPool();
  const [rows] = await pool.query("SELECT * FROM users WHERE id = ? LIMIT 1", [id]);
  return rows[0] || null;
}

async function create({ name, email, password_hash, photo }) {
  const pool = getPool();
  const [result] = await pool.query(
    "INSERT INTO users (name, email, password_hash, photo) VALUES (?, ?, ?, ?)",
    [name, email, password_hash, photo]
  );
  return findById(result.insertId);
}

async function updateProfile(userId, { name, photo }) {
  const pool = getPool();
  const user = await findById(userId);
  if (!user) return null;
  const nextName = name ?? user.name;
  const nextPhoto = photo !== undefined ? photo : user.photo;
  await pool.query("UPDATE users SET name = ?, photo = ? WHERE id = ?", [nextName, nextPhoto, userId]);
  return findById(userId);
}

async function applyStudyCompletion(userId, sessionDate, durationHours) {
  const pool = getPool();
  const user = await findById(userId);
  if (!user) return null;

  const xpEarned = Math.round(Number(durationHours) * 10);
  const last = user.last_study_date ? dayjs(user.last_study_date) : null;
  const current = dayjs(sessionDate);

  let streakCurrent = Number(user.streak_current || 0);
  let streakBest = Number(user.streak_best || 0);

  if (!last || !last.isValid()) {
    streakCurrent = 1;
  } else {
    const diff = current.diff(last, "day");
    if (diff === 0) {
      // Same day: do not increment streak.
    } else if (diff === 1) {
      streakCurrent += 1;
    } else {
      streakCurrent = 1;
    }
  }

  streakBest = Math.max(streakBest, streakCurrent);
  const nextXp = Number(user.xp || 0) + xpEarned;

  await pool.query(
    "UPDATE users SET xp = ?, streak_current = ?, streak_best = ?, last_study_date = ? WHERE id = ?",
    [nextXp, streakCurrent, streakBest, current.format("YYYY-MM-DD"), userId]
  );

  return findById(userId);
}

module.exports = { toSafeUser, findByEmail, findById, create, updateProfile, applyStudyCompletion };
