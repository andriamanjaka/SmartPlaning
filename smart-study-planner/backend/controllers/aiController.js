const dayjs = require("dayjs");
const { z } = require("zod");
const skillModel = require("../models/skillModel");
const aiPlanner = require("../services/aiPlanner");

const generateSchema = z.object({
  start_date: z.string().min(8),
  end_date: z.string().min(8),
  hours_per_day: z.number().min(0.5).max(16),
  goals: z
    .array(
      z.object({
        skill_id: z.number().int(),
        level: z.enum(["beginner", "intermediate", "advanced"]).optional().default("beginner"),
      })
    )
    .min(1),
});

async function generatePlan(req, res, next) {
  try {
    const input = generateSchema.parse(req.body);
    const start = dayjs(input.start_date).startOf("day");
    const end = dayjs(input.end_date).startOf("day");
    if (!start.isValid() || !end.isValid() || end.isBefore(start)) {
      return res.status(400).json({ error: "Invalid dates" });
    }

    const skillIds = input.goals.map((g) => g.skill_id);
    const skills = await skillModel.listByIds(skillIds);
    if (skills.length !== skillIds.length) return res.status(400).json({ error: "Unknown skill_id in goals" });

    const preview = await aiPlanner.generatePlan({
      userId: req.user.id,
      startDate: start.format("YYYY-MM-DD"),
      endDate: end.format("YYYY-MM-DD"),
      hoursPerDay: input.hours_per_day,
      goals: input.goals.map((g) => ({
        skill: skills.find((s) => s.id === g.skill_id),
        level: g.level,
      })),
    });

    return res.json(preview);
  } catch (err) {
    if (err?.name === "ZodError") return res.status(400).json({ error: "Invalid input", details: err.errors });
    return next(err);
  }
}

const recommendSchema = z.object({
  current_skill_ids: z.array(z.number().int()).optional().default([]),
});

async function recommend(req, res, next) {
  try {
    const input = recommendSchema.parse(req.body);
    const all = await skillModel.listAll();
    const taken = new Set(input.current_skill_ids);
    const recommended = all
      .filter((s) => !taken.has(s.id))
      .sort((a, b) => a.difficulty - b.difficulty)
      .slice(0, 5);
    return res.json({ recommended });
  } catch (err) {
    if (err?.name === "ZodError") return res.status(400).json({ error: "Invalid input", details: err.errors });
    return next(err);
  }
}

module.exports = { generatePlan, recommend };

