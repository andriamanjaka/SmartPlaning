const express = require("express");
const { requireAuth } = require("../middleware/auth");
const plannerController = require("../controllers/plannerController");

const router = express.Router();

// Debug helper to confirm which routes are loaded by the running server.
router.get("/__meta", (_req, res) => {
  const routes = router.stack
    .filter((l) => l.route)
    .map((l) => ({
      path: l.route.path,
      methods: Object.keys(l.route.methods || {}).filter((m) => l.route.methods[m]),
    }));
  res.json({ routes });
});

router.get("/", requireAuth, plannerController.list);
router.post("/", requireAuth, plannerController.create);
router.patch("/:id", requireAuth, plannerController.update);
router.delete("/:id", requireAuth, plannerController.remove);
router.patch("/:planId/sessions/:sessionId", requireAuth, plannerController.updateSessionStatus);

module.exports = router;
