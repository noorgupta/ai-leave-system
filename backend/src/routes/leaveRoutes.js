const express = require("express");
const router = express.Router();
const { protect,mentorOnly} = require("../middleware/authMiddleware");

const {
  applyLeave,
  getMyLeaves,
  getAllLeaves,
  updateLeaveStatus
} = require("../controllers/leaveController");

// Student
router.post("/apply", protect, applyLeave);
router.get("/my", protect, getMyLeaves);

// Mentor
router.get("/all", protect, getAllLeaves);
router.put("/:id/:action", protect,mentorOnly,updateLeaveStatus);

module.exports = router;
