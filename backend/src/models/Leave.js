const { copyWithStructuralSharing } = require("@reduxjs/toolkit/query");
const mongoose = require("mongoose");

const leaveSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  batch: {
    type: String,
    required: true
  },

  subjects: {
    type: String,
    required: true
  },

  topics: {
    type: String,
    required: true
  },

  reason: {
    type: String,
    required: true
  },

  fromDate: {
    type: Date,
    required: true
  },

  toDate: {
    type: Date,
    required: true
  },

  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending"
  },

  testReport: {
    type: Object,
    default: null
  },

  mentorComment: {
    type: String,
    default: ""
  }

}, { timestamps: true });

module.exports = mongoose.model("Leave", leaveSchema);
