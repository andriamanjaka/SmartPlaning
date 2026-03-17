const dayjs = require("dayjs");

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function estimateTotalHours(difficulty, level) {
  const base = 6 + difficulty * 6; // 12..36
  const levelFactor = level === "advanced" ? 0.6 : level === "intermediate" ? 0.8 : 1.0;
  return Math.round(base * levelFactor);
}

function topicsForSkill(skillName) {
  return [
    `${skillName}: fundamentals`,
    `${skillName}: core concepts`,
    `${skillName}: hands-on exercises`,
    `${skillName}: mini project`,
    `${skillName}: review and practice`,
  ];
}

function defaultResources(skillName) {
  return [
    { type: "course", title: `Official docs for ${skillName}`, url: "" },
    { type: "tutorial", title: `${skillName} crash course (video)`, url: "" },
    { type: "exercises", title: `${skillName} practice exercises`, url: "" },
  ];
}

async function generatePlan({ startDate, endDate, hoursPerDay, goals }) {
  const start = dayjs(startDate).startOf("day");
  const end = dayjs(endDate).startOf("day");
  const days = end.diff(start, "day") + 1;

  const perGoal = goals.map(({ skill, level }) => {
    const totalHours = estimateTotalHours(skill.difficulty, level);
    return { skill, level, totalHours, remaining: totalHours, topicIdx: 0 };
  });

  const sessions = [];
  const resources = {};
  for (const g of perGoal) resources[g.skill.id] = defaultResources(g.skill.name);

  let cursor = 0;
  for (let d = 0; d < days; d++) {
    const date = start.add(d, "day").format("YYYY-MM-DD");
    let remainingToday = hoursPerDay;
    let safety = 0;

    while (remainingToday > 0.01 && safety < 30) {
      safety += 1;
      const g = perGoal[cursor % perGoal.length];
      cursor += 1;

      if (g.remaining <= 0) {
        if (perGoal.every((x) => x.remaining <= 0)) break;
        continue;
      }

      const duration = clamp(Math.min(2, remainingToday, g.remaining), 0.5, 2);
      const topics = topicsForSkill(g.skill.name);
      const topic = topics[g.topicIdx % topics.length];
      g.topicIdx += 1;

      g.remaining = Math.max(0, g.remaining - duration);
      remainingToday = Math.max(0, remainingToday - duration);

      sessions.push({
        date,
        topic,
        duration,
        status: "todo",
        skill_id: g.skill.id,
      });
    }
  }

  return { sessions, resources };
}

module.exports = { generatePlan };

