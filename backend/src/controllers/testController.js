
const { GoogleGenerativeAI } = require("@google/generative-ai");
const Test = require("../models/Test");
const Leave = require("../models/Leave");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model:  "gemini-2.5-flash"});


// 🔹 Helper to clean AI response
function cleanAIResponse(text) {
  return text
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();
}


// ================= Generate Test =================
const generateTestForLeave = async (req, res) => {
  try {
    const { leaveId } = req.params;

    const leave = await Leave.findById(leaveId);
    if (!leave) {
      return res.status(404).json({ message: "Leave not found" });
    }

    // ===== MCQ Prompt =====
    const mcqPrompt = `
You are an exam paper generator for BCA students.

Generate exactly 5 multiple choice questions (MCQs) for:
Subject: "${leave.subjects}"
Topic: "${leave.topics}"

Rules:
- Questions must be clear and technical
- Each question must have 4 options
- Only one option is correct
- Avoid very simple or vague questions
- Difficulty: medium level
- Do NOT include explanations
- Do NOT include markdown
- Do NOT include any extra text

Return ONLY valid JSON in this format:

[
  {
    "question": "string",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": "Option A"
  }
]
`;

    const mcqResult = await model.generateContent(mcqPrompt);
    console.log("RAW MCQ AI RESPONSE:", mcqResult.response.text());

    let mcqText = mcqResult.response.text();

    mcqText = cleanAIResponse(mcqText);

    let mcqs;
    try {
      mcqs = JSON.parse(mcqText);
    } catch (err) {
      console.error("MCQ JSON parse error:", mcqText);
      return res.status(500).json({ message: "MCQ generation failed" });
    }

    // ===== Coding Prompt =====
const codingPrompt = `
You are a programming exam generator for BCA students.

Generate exactly 3 coding questions on topic: "${leave.topics}"

Rules:
- One basic, one intermediate, one advanced
- Questions must require writing code (not theory)
- Should be practical programming problems
- Do NOT include solutions
- Do NOT include explanations
- Do NOT include markdown
- Do NOT include any extra text

Return ONLY valid JSON in this format:

[
  { "level": "basic", "question": "string" },
  { "level": "intermediate", "question": "string" },
  { "level": "advanced", "question": "string" }
]
`;

    const codingResult = await model.generateContent(codingPrompt);
    console.log("RAW CODING AI RESPONSE:", codingResult.response.text());

    let codingText = codingResult.response.text();

    codingText = cleanAIResponse(codingText);

    let coding;
    try {
      coding = JSON.parse(codingText);
    } catch (err) {
      console.error("Coding JSON parse error:", codingText);
      return res.status(500).json({ message: "Coding generation failed" });
    }

    // ===== Save Test =====
    const test = await Test.create({
      leave: leaveId,
      student: leave.student,
      mcqs,
      coding,
      status: "pending"
    });

    res.status(201).json({
      message: "AI Test generated successfully",
      test
    });

  } catch (error) {
    console.error("Generate test error:", error);
    res.status(500).json({ message: "Server error while generating test" });
  }
};


// ================= Get Test =================
const getTestByLeave = async (req, res) => {
  try {
    const test = await Test.findOne({ leave: req.params.leaveId });

    if (!test) {
      return res.status(404).json({ message: "Test not found" });
    }

    res.status(200).json(test);
  } catch (error) {
    console.error("Get test error:", error);
    res.status(500).json({ message: "Server error" });
  }
};


// ================= Submit Test =================

const submitTestByLeave = async (req, res) => {
  try {
    console.log("REQ BODY:", req.body);

    const { mcqs, coding } = req.body;

    const test = await Test.findOne({ leave: req.params.leaveId });
    console.log("TEST FROM DB:", test);

    if (!test) {
      return res.status(404).json({ message: "Test not found" });
    }

    let score = 0;

    // MCQ evaluation
    test.mcqs.forEach((mcq, index) => {
      mcq.studentAnswer = mcqs[index].studentAnswer;
      if (mcq.studentAnswer === mcq.correctAnswer) score++;
    });

    // Coding evaluation (dummy)
    test.coding.forEach((q, index) => {
      q.studentCode = coding[index].studentCode;
      q.score = 1;
      q.feedback = "Submitted";
      score++;
    });

    test.finalScore = score;

    if (score >= 5) test.recommendation = "approve";
    else if (score >= 3) test.recommendation = "review";
    else test.recommendation = "reject";

    await test.save();

    res.status(200).json({
      message: "Test submitted and evaluated",
      test
    });

  } catch (error) {
    console.error("Submit test error:", error);
    res.status(500).json({ message: "Server error" });
  }
};





module.exports = {
  generateTestForLeave,
  getTestByLeave,
  submitTestByLeave
};
