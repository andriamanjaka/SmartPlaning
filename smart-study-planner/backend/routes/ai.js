const express = require("express");
const { requireAuth } = require("../middleware/auth");
const aiController = require("../controllers/aiController");

const router = express.Router();

router.post("/generate-plan", requireAuth, aiController.generatePlan);
router.post("/recommend", requireAuth, aiController.recommend);

module.exports = router;

