const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { z } = require("zod");
const userModel = require("../models/userModel");

function signToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

const registerSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8).max(200),
});

async function register(req, res, next) {
  try {
    const input = registerSchema.parse(req.body);
    const existing = await userModel.findByEmail(input.email);
    if (existing) return res.status(409).json({ error: "Email already used" });

    const password_hash = await bcrypt.hash(input.password, 10);
    const user = await userModel.create({
      name: input.name,
      email: input.email,
      password_hash,
      photo: null,
    });

    return res.status(201).json({ token: signToken(user), user: userModel.toSafeUser(user) });
  } catch (err) {
    if (err?.name === "ZodError") return res.status(400).json({ error: "Invalid input", details: err.errors });
    return next(err);
  }
}

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

async function login(req, res, next) {
  try {
    const input = loginSchema.parse(req.body);
    const user = await userModel.findByEmail(input.email);
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    const ok = await bcrypt.compare(input.password, user.password_hash);
    if (!ok) return res.status(401).json({ error: "Invalid credentials" });

    return res.json({ token: signToken(user), user: userModel.toSafeUser(user) });
  } catch (err) {
    if (err?.name === "ZodError") return res.status(400).json({ error: "Invalid input", details: err.errors });
    return next(err);
  }
}

async function me(req, res, next) {
  try {
    const user = await userModel.findById(req.user.id);
    if (!user) return res.status(404).json({ error: "Not found" });
    return res.json({ user: userModel.toSafeUser(user) });
  } catch (err) {
    return next(err);
  }
}

const updateProfileSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  photo: z.string().url().nullable().optional(),
});

async function updateProfile(req, res, next) {
  try {
    const input = updateProfileSchema.parse(req.body);
    const user = await userModel.updateProfile(req.user.id, input);
    if (!user) return res.status(404).json({ error: "Not found" });
    return res.json({ user: userModel.toSafeUser(user) });
  } catch (err) {
    if (err?.name === "ZodError") return res.status(400).json({ error: "Invalid input", details: err.errors });
    return next(err);
  }
}

module.exports = { register, login, me, updateProfile };

