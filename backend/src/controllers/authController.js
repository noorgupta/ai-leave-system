const User = require("../models/User");
const bcrypt = require("bcryptjs");

const registerUser = async (req, res) => {
  try {
    const { name, email, password, role, batch } = req.body;

    // 1️⃣ Required fields check
    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // 2️⃣ Role validation
    if (!["student", "mentor"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    // 3️⃣ Batch required for students
    if (role === "student" && !batch) {
      return res
        .status(400)
        .json({ message: "Batch is required for students" });
    }

    // 4️⃣ Duplicate email check
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // 5️⃣ Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 6️⃣ Create user
    const user = new User({
      name,
      email,
      password: hashedPassword,
      role,
      batch: role === "student" ? batch : undefined,
    });

    // 7️⃣ Save user
    await user.save();

    // 8️⃣ Success response
    res.status(201).json({
      message: "User registered successfully",
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
const jwt = require("jsonwebtoken");

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1️⃣ Check required fields
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    // 2️⃣ Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // 3️⃣ Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // 4️⃣ Generate JWT
    const token = jwt.sign(
  {
    id: user._id,
    role: user.role,
    batch: user.batch, // ✅ MUST be here
  },
  process.env.JWT_SECRET,
  { expiresIn: "1d" }
);


    // 5️⃣ Send response
    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        batch: user.batch,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error" });
  }
};



module.exports = { registerUser, loginUser };
