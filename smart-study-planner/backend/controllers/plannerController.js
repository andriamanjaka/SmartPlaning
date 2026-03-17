const dayjs = require("dayjs");
const { z } = require("zod");
const planModel = require("../models/planModel");
const sessionModel = require("../models/sessionModel");
const skillModel = require("../models/skillModel");
const aiPlanner = require("../services/aiPlanner");
const userModel = require("../models/userModel");

async function list(req, res, next) {
  try {
    const plans = await planModel.listByUser(req.user.id);
    const planIds = plans.map((p) => p.id);
    const sessions = planIds.length ? await sessionModel.listByPlanIds(planIds) : [];
    return res.json({ plans, sessions });
  } catch (err) {
    return next(err);
  }
}

const createSchema = z.object({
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

async function create(req, res, next) {
  try {
    const input = createSchema.parse(req.body);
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

    const plan = await planModel.create({
      user_id: req.user.id,
      start_date: start.format("YYYY-MM-DD"),
      end_date: end.format("YYYY-MM-DD"),
      hours_per_day: input.hours_per_day,
    });

    await sessionModel.bulkCreate(plan.id, preview.sessions);
    const sessions = await sessionModel.listByPlanIds([plan.id]);
    return res.status(201).json({ plan, sessions, resources: preview.resources });
  } catch (err) {
    if (err?.name === "ZodError") return res.status(400).json({ error: "Invalid input", details: err.errors });
    return next(err);
  }
}

const updateSchema = z.object({
  start_date: z.string().min(8).optional(),
  end_date: z.string().min(8).optional(),
  hours_per_day: z.number().min(0.5).max(16).optional(),
});

async function update(req, res, next) {
  try {
    const planId = Number(req.params.id);
    const input = updateSchema.parse(req.body);
    const plan = await planModel.findByIdForUser(planId, req.user.id);
    if (!plan) return res.status(404).json({ error: "Plan not found" });

    const merged = {
      start_date: input.start_date ?? plan.start_date,
      end_date: input.end_date ?? plan.end_date,
      hours_per_day: input.hours_per_day ?? plan.hours_per_day,
    };
    const start = dayjs(merged.start_date).startOf("day");
    const end = dayjs(merged.end_date).startOf("day");
    if (!start.isValid() || !end.isValid() || end.isBefore(start)) return res.status(400).json({ error: "Invalid dates" });

    const updated = await planModel.update(planId, req.user.id, merged);
    return res.json({ plan: updated });
  } catch (err) {
    if (err?.name === "ZodError") return res.status(400).json({ error: "Invalid input", details: err.errors });
    return next(err);
  }
}

const updateSessionSchema = z.object({
  status: z.enum(["todo", "in_progress", "done"]),
});

async function updateSessionStatus(req, res, next) {
  try {
    const planId = Number(req.params.planId);
    const sessionId = Number(req.params.sessionId);
    const input = updateSessionSchema.parse(req.body);

    const plan = await planModel.findByIdForUser(planId, req.user.id);
    if (!plan) return res.status(404).json({ error: "Plan not found" });

    const session = await sessionModel.findByIdForPlan(sessionId, planId);
    if (!session) return res.status(404).json({ error: "Session not found" });

    const updated = await sessionModel.updateStatus(sessionId, planId, input.status);
    if (session.status !== "done" && input.status === "done") {
      await userModel.applyStudyCompletion(req.user.id, session.date, session.duration);
    }
    return res.json({ session: updated });
  } catch (err) {
    if (err?.name === "ZodError") return res.status(400).json({ error: "Invalid input", details: err.errors });
    return next(err);
  }
}

async function remove(req, res, next) {
  try {
    const planId = Number(req.params.id);
    if (!Number.isFinite(planId)) return res.status(400).json({ error: "Invalid plan id" });

    const ok = await planModel.remove(planId, req.user.id);
    if (!ok) return res.status(404).json({ error: "Plan not found" });
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
}

module.exports = { list, create, update, remove, updateSessionStatus };
