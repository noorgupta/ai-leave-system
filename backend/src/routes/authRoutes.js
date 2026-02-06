const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { registerUser, loginUser } = require("../controllers/authController");

router.get("/protected", protect, (req, res) => {
  res.json({
    message: "Protected route accessed",
    user: req.user,
  });
});

router.get("/mentor", protect, (req, res) => {
  if (req.user.role !== "mentor") {
    return res.status(403).json({ message: "Access denied: mentors only" });
  }

  res.json({
    message: "Mentor access granted",
    user: req.user,
  });
});

router.post("/register", registerUser);
router.post("/login", loginUser);

module.exports = router;
