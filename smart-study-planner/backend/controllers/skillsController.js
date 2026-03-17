const { z } = require("zod");
const skillModel = require("../models/skillModel");

async function list(_req, res, next) {
  try {
    const skills = await skillModel.listAll();
    return res.json({ skills });
  } catch (err) {
    return next(err);
  }
}

const createSchema = z.object({
  name: z.string().min(2).max(120),
  description: z.string().max(2000).optional().default(""),
  difficulty: z.number().int().min(1).max(5).optional().default(3),
});

async function create(req, res, next) {
  try {
    const input = createSchema.parse(req.body);
    const existing = await skillModel.findByName(input.name);
    if (existing) return res.status(409).json({ error: "Skill already exists" });
    const skill = await skillModel.create(input);
    return res.status(201).json({ skill });
  } catch (err) {
    if (err?.name === "ZodError") return res.status(400).json({ error: "Invalid input", details: err.errors });
    return next(err);
  }
}

module.exports = { list, create };

