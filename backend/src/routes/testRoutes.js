const express = require("express");
const router = express.Router();

const { generateTestForLeave, getTestByLeave ,submitTestByLeave} = require("../controllers/testController");
const { protect } = require("../middleware/authMiddleware");

router.post("/generate/:leaveId", protect, generateTestForLeave);
router.get("/:leaveId", protect, getTestByLeave);
router.post("/submit/:leaveId", protect, submitTestByLeave);

module.exports = router;
