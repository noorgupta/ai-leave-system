const express = require("express");
const cors = require("cors");
require("dotenv").config();
const connectDB = require("./src/config/db");
const authRoutes = require("./src/routes/authRoutes");
const leaveRoutes = require("./src/routes/leaveRoutes");
const testRoutes = require("./src/routes/testRoutes");



const app = express();

app.use(express.json());
app.use(cors());

app.get("/", (req, res) => {
  res.send("API is running...");
});

app.use("/api/auth", authRoutes);
app.use("/api/leaves", leaveRoutes);
app.use("/api/tests", testRoutes);


// connect DB
connectDB();

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
