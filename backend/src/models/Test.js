const mongoose = require("mongoose");

const testSchema = new mongoose.Schema({
  leave: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Leave",
    required: true
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  mcqs: [
    {
      question: String,
      options: [String],
      correctAnswer: String,
      studentAnswer: String
    }
  ],

  coding: [
    {
      level: String,
      question: String,
      studentCode: String,
      score: Number,
      feedback: String
    }
  ],

  finalScore: {
    type: Number,
    default: 0
  },

  recommendation: {
    type: String,
    enum: ["approve", "review", "reject"],
    default: "review"
  },

  status: {
    type: String,
    default: "pending"
  }

}, { timestamps: true });

module.exports = mongoose.model("Test", testSchema);
