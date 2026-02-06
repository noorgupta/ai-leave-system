const Leave = require("../models/Leave");

const applyLeave = async (req, res) => {
  try {
    const { subjects, topics, reason, fromDate, toDate } = req.body;
    const batch = req.user.batch;

    if (!subjects || !topics || !reason || !fromDate || !toDate) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (!batch) {
      return res.status(400).json({ message: "User batch missing" });
    }

    if (req.user.role !== "student") {
      return res.status(403).json({ message: "Only students can apply for leave" });
    }

    const leave = await Leave.create({
      student: req.user.id,
      batch,
      subjects,
      topics,
      reason,
      fromDate,
      toDate,
      status: "pending",
    });

    res.status(201).json({ message: "Leave applied successfully", leave });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};



const getMyLeaves = async (req, res) => {
  try {
    // 1️⃣ Allow only students
    if (req.user.role !== "student") {
      return res
        .status(403)
        .json({ message: "Only students can view their leaves" });
    }

    // 2️⃣ Get leaves of logged-in student
    const leaves = await Leave.find({ student: req.user.id })
      .sort({ createdAt: -1 });

    // 3️⃣ Send response
    res.status(200).json(leaves);
  } catch (error) {
    console.error("Get my leaves error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ================= MENTOR: Get All Leaves =================
const Test = require("../models/Test");

const getAllLeaves = async (req, res) => {
  try {
    const leaves = await Leave.find()
      .populate("student", "name email")
      .lean();

    const Test = require("../models/Test");

    for (let leave of leaves) {
      const test = await Test.findOne({ leave: leave._id });
      leave.test = test || null;
    }

    res.status(200).json(leaves);
  } catch (error) {
    console.error("Get leaves error:", error);
    res.status(500).json({ message: "Server error" });
  }
  console.log("USER ROLE:", req.user.role);

};




/// Mentor approve / reject leave
const updateLeaveStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { action } = req.body;
    console.log("USER:", req.user);

    console.log("ACTION:", action);
    console.log("LEAVE ID:", id);

    if (!["approve", "reject"].includes(action)) {
      return res.status(400).json({ message: "Invalid action" });
    }

    const leave = await Leave.findById(id);

    if (!leave) {
      return res.status(404).json({ message: "Leave not found" });
    }

    // Default decision
    let finalStatus = action === "approve" ? "approved" : "rejected";

    // If test exists → respect recommendation
    if (leave.test) {
       const test = await Test.findOne({ leave: leave._id });


      if (test) {
        if (test.recommendation === "approve") finalStatus = "approved";
        if (test.recommendation === "reject") finalStatus = "rejected";
        if (test.recommendation === "review") {
          finalStatus = action === "approve" ? "approved" : "rejected";
        }
      }
    }

    leave.status = finalStatus;
    await leave.save();

    res.status(200).json({
      message: `Leave ${finalStatus}`,
      leave
    });

  } catch (error) {
    console.error("Update leave status error:", error);
    res.status(500).json({ message: "Action failed" });
  }
};


module.exports = {
  applyLeave,
  getMyLeaves,
  getAllLeaves,
  updateLeaveStatus
};


