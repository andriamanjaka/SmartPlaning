const express = require("express");
const { requireAuth } = require("../middleware/auth");
const skillsController = require("../controllers/skillsController");

const router = express.Router();

router.get("/", requireAuth, skillsController.list);
router.post("/", requireAuth, skillsController.create);

module.exports = router;

